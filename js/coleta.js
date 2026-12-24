/*
 * RaçaCerta — coleta própria para aprimorar os algoritmos
 * (LGPD, fase 1 de coleta, 23/12/2026).
 *
 * Propósito
 *   Coletar, SOMENTE de quem aceita a categoria "Aprimorar os
 *   algoritmos" no modal de cookies (js/consentimento.js), os
 *   eventos que são a matéria-prima da futura rede neural do
 *   recomendador: respostas do questionário, ranking exibido,
 *   selos "faz sentido" por raça, cliques em "saiba mais" e tempo
 *   nas páginas de raça. É coleta do próprio RaçaCerta, separada
 *   do Google Analytics: o GA4 mede visitas de forma agregada e
 *   pseudônima e NÃO recebe as respostas — quem guarda resposta +
 *   ranking + selo ligados pelo mesmo código anônimo é esta
 *   coleta. Desenho completo em docs/lgpd-e-coleta-futura.md
 *   (seção 2.6) e backend preparado em coleta/ (Cloudflare
 *   Workers + D1, sem deploy por enquanto).
 *
 * Identificador
 *   Código aleatório de primeira mão ('racacerta-coleta-id' no
 *   localStorage), gerado SÓ depois do aceite da categoria — sem
 *   nome, e-mail, documento ou qualquer dado de cadastro: ele só
 *   liga os eventos da mesma pessoa entre si. Revogar a categoria
 *   apaga o identificador neste navegador, limpa a fila e para a
 *   coleta na hora; eventos já recebidos pelo servidor são
 *   eliminados a pedido pelo canal de privacidade (a pessoa
 *   informa o código, exibido na central de preferências).
 *
 * Transporte (endpoint configurável)
 *   ENDPOINT_COLETA é a constante única do transporte. Ela foi
 *   preenchida em 23/12/2026 com a URL do Worker publicado
 *   (racacerta-coleta.titorrr.workers.dev/eventos); se voltar a
 *   ficar VAZIA, a coleta desliga de fato: registrar() descarta
 *   em silêncio e nada sai do aparelho (o identificador local
 *   pode existir, mas nenhum evento é enviado). Com endpoint, os eventos vão em lote
 *   (POST JSON) com fila em memória: falha de rede mantém a fila
 *   (com teto) para a próxima tentativa, e a saída da página usa
 *   sendBeacon/fetch keepalive. Sem aceite, registrar() descarta
 *   em silêncio — mesmo padrão de resiliência do GA4: coleta
 *   nunca quebra a ferramenta.
 *
 * Entradas
 *   - Consentimento: window.RCConsentimento.categoriaPermitida(
 *     'algoritmos'), consultado a cada chamada (nunca presumido).
 *   - js/consentimento.js chama RCColeta.ativar()/parar() como
 *     efeito da categoria ao aceitar/revogar.
 *   - js/recomendador.js chama RCColeta.registrar(nome, dados)
 *     nos momentos de conclusão, selo e "saiba mais".
 *   - Páginas de raça (/racas/<slug>/): o próprio módulo mede o
 *     tempo de permanência e registra ao sair (pagehide /
 *     visibilitychange), com o mesmo identificador.
 *
 * Saídas / efeitos
 *   - window.RCColeta = { ativar(), parar(), identificador(),
 *     registrar(nome, dados) }.
 *   - Eventos aceitos (lista fechada EVENTOS_COLETA):
 *       recomendador_concluido  { respostas, ranking:
 *                                 [{raca, posicao, score}],
 *                                 mostrarAdocao, versaoRegras }
 *       recomendador_faz_sentido { raca, posicao,
 *                                 acao: 'marcar'|'desmarcar' }
 *       recomendador_saiba_mais { raca }
 *       pagina_raca             { raca, segundos }
 *     Envelope: { v, id, ts, evento, dados }. A versão das regras
 *     (window.RC_META.versao) vai em recomendador_concluido para
 *     feedback de regra antiga não contaminar o treino da nova.
 *
 * A rede em si NÃO entra nesta fase: o ranking continua sendo o
 * das regras transparentes. A coleta é só a matéria-prima, e a
 * cópia pública diz exatamente isso.
 *
 * Como testar
 *   node app/testes/coleta.test.js
 *   (núcleo com ambiente simulado; o mesmo arquivo roda no
 *   navegador e no Node via module.exports).
 */
'use strict';

/* URL do Worker de coleta (pasta coleta/ do repo). Preenchida em
   23/12/2026, com o backend ativo na Cloudflare (Worker
   racacerta-coleta + banco D1 racacerta-coleta, binding DB).
   Se um dia voltar a ficar VAZIA, a coleta desliga de fato:
   nenhum evento sai do aparelho. */
var ENDPOINT_COLETA = 'https://racacerta-coleta.titorrr.workers.dev/eventos';
var CHAVE_ID_COLETA = 'racacerta-coleta-id';
var VERSAO_COLETA = 1;
/* Teto da fila em memória: sem rede por muito tempo, descartam-se
   os eventos mais antigos em vez de crescer sem limite. */
var LIMITE_FILA = 100;

/* Lista fechada de eventos da coleta própria. Nome fora da lista
   é descartado: o servidor (coleta/worker.js) valida a mesma
   lista, e evento novo nasce aqui + lá + na política, juntos. */
var EVENTOS_COLETA = [
  'recomendador_concluido',
  'recomendador_faz_sentido',
  'recomendador_saiba_mais',
  'pagina_raca'
];

/* Código anônimo: carimbo de tempo + duas partes aleatórias em
   base36. Não deriva de nenhum dado da pessoa (nem IP, nem
   aparelho): é só um número de gaveta para ligar os eventos. */
function gerarId(agoraMs, aleatorio) {
  function parte() {
    return Math.floor(aleatorio() * 4294967295).toString(36);
  }
  return 'rc-' + agoraMs.toString(36) + '-' + parte() + parte();
}

/* Slug da raça a partir do caminho /racas/<slug>/ — usado para o
   tempo de permanência sem depender de marcação extra na página
   gerada. Fora de página de raça, devolve null. */
function detectarSlugRaca(caminho) {
  var m = String(caminho || '').match(/\/racas\/([a-z0-9-]+)(?:\/|$)/);
  return m ? m[1] : null;
}

/* ------------------------------------------------------------------
 * Coletor: estado (identificador + fila), consentimento consultado
 * a cada chamada e transporte injetável para teste.
 * ------------------------------------------------------------------ */
function criarColetor(env) {
  var storage = env.storage || null;
  var agora = env.agora || function () { return new Date(); };
  var aleatorio = env.aleatorio || Math.random;
  var endpoint = typeof env.endpoint === 'string'
    ? env.endpoint : ENDPOINT_COLETA;
  var consentido = env.consentido || function () { return false; };

  var id = null;
  try {
    if (storage) id = storage.getItem(CHAVE_ID_COLETA) || null;
  } catch (e) { id = null; }
  var fila = [];
  var enviando = false;

  /* Transporte padrão: fetch POST JSON com keepalive. O retorno
     é por callback (sucesso booleano) para o teste injetar um
     transporte síncrono e determinístico. */
  function enviarPadrao(lote, aoConcluir) {
    if (typeof env.buscar !== 'function') { aoConcluir(false); return; }
    try {
      var resposta = env.buscar(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventos: lote }),
        keepalive: true,
        credentials: 'omit',
        mode: 'cors'
      });
      if (resposta && typeof resposta.then === 'function') {
        resposta.then(function (resp) {
          aoConcluir(!!(resp && resp.ok !== false));
        }, function () { aoConcluir(false); });
      } else {
        aoConcluir(true);
      }
    } catch (e) { aoConcluir(false); }
  }
  var enviar = env.enviar || enviarPadrao;

  function tentarEnviar() {
    if (enviando || !fila.length || !endpoint) return;
    enviando = true;
    var lote = fila.slice();
    try {
      enviar(lote, function (ok) {
        enviando = false;
        if (ok) {
          /* Remove só o lote enviado; o que entrou durante o
             envio continua na fila e sai na próxima rodada. */
          fila.splice(0, lote.length);
          if (fila.length) tentarEnviar();
        }
        /* Falha: a fila fica como está e a próxima chamada de
           registrar()/descarregar() tenta de novo. */
      });
    } catch (e) {
      enviando = false;
    }
  }

  /* Efeito de permitir a categoria (chamado pelo consentimento):
     gera o identificador se ainda não existir NESTE navegador.
     Sem consentimento vigente, não gera nada. */
  function ativar() {
    if (!consentido()) return null;
    if (!id) {
      id = gerarId(agora().getTime(), aleatorio);
      try {
        if (storage) storage.setItem(CHAVE_ID_COLETA, id);
      } catch (e) { /* sem storage, o id vale só nesta página */ }
    }
    return id;
  }

  /* Efeito de revogar a categoria: apaga o identificador, limpa
     a fila e para a coleta neste navegador na hora. */
  function parar() {
    id = null;
    fila = [];
    try {
      if (storage) storage.removeItem(CHAVE_ID_COLETA);
    } catch (e) { /* idem */ }
  }

  /* O código só é exposto (central de preferências e direitos)
     enquanto o consentimento vigora. */
  function identificador() {
    return consentido() ? id : null;
  }

  /* Porta única dos eventos da coleta própria. Descarte
     silencioso, nesta ordem: sem aceite -> false; evento fora da
     lista -> false; endpoint vazio (coleta ainda desligada) ->
     false. Aceito: entra na fila e tenta enviar. */
  function registrar(nome, dados) {
    try {
      if (!consentido()) return false;
      if (EVENTOS_COLETA.indexOf(nome) === -1) return false;
      if (!endpoint) return false;
      if (!id && !ativar()) return false;
      fila.push({
        v: VERSAO_COLETA,
        id: id,
        ts: agora().toISOString(),
        evento: nome,
        dados: dados || {}
      });
      while (fila.length > LIMITE_FILA) fila.shift();
      tentarEnviar();
      return true;
    } catch (e) {
      return false; /* coleta nunca pode quebrar a ferramenta */
    }
  }

  function registrarTempoPagina(raca, segundos) {
    return registrar('pagina_raca', {
      raca: raca,
      segundos: Math.max(0, Math.round(Number(segundos) || 0))
    });
  }

  /* Saída da página: tenta esvaziar a fila pelo caminho que o
     navegador garante melhor esforço ao fechar (sendBeacon);
     sem beacon, cai para o envio normal com keepalive. */
  function descarregar() {
    if (!fila.length || !endpoint) return;
    if (typeof env.beacon === 'function') {
      try {
        if (env.beacon(endpoint, JSON.stringify({ eventos: fila }))) {
          fila = [];
          return;
        }
      } catch (e) { /* cai para o envio normal */ }
    }
    tentarEnviar();
  }

  return {
    ativar: ativar,
    parar: parar,
    identificador: identificador,
    registrar: registrar,
    registrarTempoPagina: registrarTempoPagina,
    descarregar: descarregar,
    /* Só para teste: estado interno observável. */
    _estado: function () {
      return { id: id, fila: fila.length, enviando: enviando };
    }
  };
}

/* ------------------------------------------------------------------
 * Navegador: monta com o ambiente real. Carregar DEPOIS de
 * js/consentimento.js: o consentimento é a fonte do aceite e os
 * efeitos da categoria chamam ativar/parar daqui.
 * ------------------------------------------------------------------ */
var RCColeta = null;
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  var storageColeta = null;
  try { storageColeta = window.localStorage; } catch (e) { /* sem storage */ }
  var coletorReal = criarColetor({
    window: window,
    document: document,
    storage: storageColeta,
    endpoint: ENDPOINT_COLETA,
    consentido: function () {
      return !!(window.RCConsentimento &&
        window.RCConsentimento.categoriaPermitida('algoritmos'));
    },
    buscar: (typeof window.fetch === 'function')
      ? window.fetch.bind(window) : null,
    beacon: (typeof navigator !== 'undefined' &&
        typeof navigator.sendBeacon === 'function')
      ? function (url, corpo) {
          return navigator.sendBeacon(url, new Blob([corpo],
            { type: 'application/json' }));
        }
      : null
  });
  RCColeta = {
    ativar: coletorReal.ativar,
    parar: coletorReal.parar,
    identificador: coletorReal.identificador,
    registrar: coletorReal.registrar
  };
  window.RCColeta = RCColeta;

  /* Tempo de permanência nas páginas de raça: conta da abertura
     à saída (pagehide ou aba oculta), uma vez só, e esvazia a
     fila ao sair. Sem aceite ou sem endpoint, registrar descarta
     em silêncio — a página funciona igual. */
  var slugPaginaRaca = detectarSlugRaca(window.location.pathname);
  if (slugPaginaRaca) {
    var inicioPagina = Date.now();
    var tempoRegistrado = false;
    var registrarSaida = function () {
      if (tempoRegistrado) return;
      tempoRegistrado = true;
      coletorReal.registrarTempoPagina(slugPaginaRaca,
        (Date.now() - inicioPagina) / 1000);
      coletorReal.descarregar();
    };
    window.addEventListener('pagehide', registrarSaida);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') registrarSaida();
    });
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    ENDPOINT_COLETA: ENDPOINT_COLETA,
    CHAVE_ID_COLETA: CHAVE_ID_COLETA,
    VERSAO_COLETA: VERSAO_COLETA,
    LIMITE_FILA: LIMITE_FILA,
    EVENTOS_COLETA: EVENTOS_COLETA,
    gerarId: gerarId,
    detectarSlugRaca: detectarSlugRaca,
    criarColetor: criarColetor
  };
}
