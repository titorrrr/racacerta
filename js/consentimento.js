/*
 * RaçaCerta — consentimento de cookies e medição (LGPD, fase 0).
 *
 * Propósito
 *   Modal de cookies + central de preferências compartilhados por
 *   todas as páginas (home, recomendador, páginas de raça e
 *   /privacidade/), com consentimento básico para o Google
 *   Analytics 4: NENHUMA tag de analytics carrega antes da escolha
 *   da pessoa. Por decisão do Thiago em 23/12/2026, sem escolha
 *   válida o modal fica no meio da tela, bloqueia o fundo e não
 *   tem fechar: é aceitar, recusar ou abrir as preferências.
 *   Recusar desbloqueia o site inteiro com um clique e sem perda
 *   de função — o classificador e o recomendador funcionam igual,
 *   só sem medição. Desenho completo em
 *   docs/lgpd-e-coleta-futura.md (fase 0 aprovada pelo Thiago em
 *   23/12/2026).
 *
 * Categorias de hoje (só o que existe de verdade)
 *   - Necessários: sempre ativos, explicados, sem consentimento
 *     fingido. Inclui guardar a própria escolha de cookies e o
 *     estado do questionário nesta aba (sessionStorage).
 *   - Analytics: desligado por padrão. Só com aceite o gtag.js do
 *     GA4 (G-PHYLZWSZH8) é injetado e os eventos de uso disparam.
 *     A finalidade declarada é entender o uso e aprimorar a
 *     inteligência dos algoritmos do RaçaCerta (como recomendação
 *     e seleção de raças), sem afirmar treino de rede neural com
 *     esses dados. Nenhuma informação coletada nesta fase será
 *     usada para envio de anúncios.
 *   - Aprimorar os algoritmos (fase 1 de coleta, 23/12/2026):
 *     desligada por padrão, separada do Analytics. É a coleta do
 *     próprio RaçaCerta (js/coleta.js): com aceite, guarda as
 *     respostas do questionário, o ranking exibido, os selos
 *     "faz sentido", os cliques em "saiba mais" e o tempo nas
 *     páginas de raça, ligados por um código anônimo gerado no
 *     navegador (sem nome nem e-mail), para treinar a futura rede
 *     de recomendação. O efeito da categoria é ativar/parar essa
 *     coleta; revogar apaga o código neste navegador e para os
 *     envios. O GA4 NÃO recebe as respostas — quem recebe é só
 *     esta coleta, e só com este aceite. O ranking continua sendo
 *     o das regras: a coleta é matéria-prima, não a rede no ar.
 *   Não há categoria de marketing/publicidade porque ela ainda não
 *   existe no site. A arquitetura já é configurável: CATEGORIAS
 *   descreve cada categoria (id, rótulo, descrição, obrigatória ou
 *   opcional) e a central, a escolha guardada e os efeitos são
 *   derivados dessa lista. Ativar uma finalidade futura (ex.:
 *   publicidade/remarketing) é acrescentar a categoria opcional —
 *   desligada por padrão —, ligar o efeito dela, atualizar a
 *   política e subir VERSAO_TEXTO para a pessoa escolher de novo;
 *   contemplar a capacidade no desenho NÃO é consentimento
 *   antecipado de ninguém (decisão do Thiago em 23/12/2026: manter
 *   tudo contemplado para uso futuro, sem reduzir a configuração
 *   do GA4 e sem coletar finalidade nova antes da nova escolha).
 *
 * Entradas
 *   - Atributo data-base do próprio <script>: prefixo relativo até
 *     a raiz do app ("" na home, "../" em /escolher-raca/ e
 *     /privacidade/, "../../" em /racas/<slug>/). Usado para o link
 *     da política de privacidade dentro do banner/central.
 *   - Elementos com [data-rc-abrir-preferencias] na página (link/
 *     botão permanente no rodapé): clique reabre a central.
 *   - localStorage 'racacerta-consentimento': escolha anterior.
 *
 * Saídas / efeitos
 *   - window.RCConsentimento = { analyticsPermitido(),
 *     algoritmosPermitido(), categoriaPermitida(id),
 *     abrirPreferencias(), registrarEvento(nome, parametros),
 *     escolhaAtual(), CATEGORIAS, VERSAO_TEXTO }. Quem emite
 *     evento de uso (hoje js/recomendador.js) passa por
 *     registrarEvento: sem aceite de analytics, o evento é
 *     descartado em silêncio. A coleta própria tem porta própria
 *     (window.RCColeta.registrar, em js/coleta.js), que consulta
 *     categoriaPermitida('algoritmos') a cada chamada.
 *   - Aceite de "Aprimorar os algoritmos": efeito chama
 *     RCColeta.ativar() (gera o código anônimo, se não existir);
 *     revogação chama RCColeta.parar() (apaga o código e a fila
 *     neste navegador). A central de preferências mostra o código
 *     enquanto a categoria está aceita, para a pessoa poder
 *     informá-lo ao pedir a eliminação dos eventos já recebidos
 *     pelo canal de privacidade.
 *   - Aceite de analytics: injeta o gtag.js uma única vez e
 *     configura a medição. Revogação depois do aceite: liga
 *     ga-disable-<ID>, para de registrar eventos e apaga os
 *     cookies _ga/_ga_* sob nosso controle no melhor esforço
 *     (domínio atual e domínio registrável, caminho raiz).
 *   - A escolha é guardada com versão do texto e data/hora, sem
 *     expiração curta: o modal não reaparece enquanto o
 *     armazenamento do navegador for preservado e a versão
 *     continuar a mesma. Ela pode ser revista/revogada a qualquer
 *     momento pelo rodapé — isso é direito da pessoa, não o modal
 *     reaparecendo sozinho. Mudança relevante de finalidade/texto
 *     (por exemplo, anúncios) sobe VERSAO_TEXTO e a escolha antiga
 *     deixa de valer: o modal volta a perguntar antes da coleta
 *     nova.
 *
 * Acessibilidade / sem dark pattern
 *   Sim, Não e Preferências no primeiro nível, com destaque
 *   equivalente; nada pré-marcado além do necessário (que é
 *   explicado, não vendido como escolha). Sem escolha válida, o
 *   diálogo é modal de verdade: overlay central, fundo inerte,
 *   rolagem do fundo travada, foco preso no diálogo, sem X, sem
 *   fechar por clique fora ou Esc. Ao rever uma escolha já feita
 *   pelo rodapé, Esc fecha sem alterar nada. Foco inicial no
 *   título; fechar devolve o foco a quem abriu pelo rodapé; alvos
 *   de toque de 48px+; foco visível; prefers-reduced-motion
 *   respeitado no CSS.
 *
 * Como testar
 *   node app/testes/consentimento.test.js
 *   (núcleo com DOM/storage simulados; o mesmo arquivo roda no
 *   navegador via <script defer> e no Node via module.exports).
 */
'use strict';

/* Versão do texto de consentimento exibido. Subir quando a
   finalidade, as categorias ou o texto mudarem de forma relevante:
   escolha guardada com versão antiga não vale como consentimento
   para o texto novo e o banner pergunta de novo. */
var VERSAO_TEXTO = '2026-12-23.3';
var CHAVE_ESCOLHA = 'racacerta-consentimento';
/* Sem expiração curta por decisão do Thiago em 23/12/2026: a
   escolha vale enquanto o armazenamento do navegador existir e a
   VERSAO_TEXTO for a mesma. null deixa isso explícito para quem
   consome o módulo/testes, sem prazo escondido. */
var VALIDADE_MESES = null;
var GA_ID = 'G-PHYLZWSZH8';

/* Categorias configuráveis do banner/central. Hoje existem as
   três reais abaixo; finalidade futura entra como novo item
   opcional nesta lista (desligado por padrão), com efeito próprio
   registrado no gerenciador, política atualizada e VERSAO_TEXTO
   nova — sem refazer banner, central nem formato da escolha. */
var CATEGORIAS = [
  {
    id: 'necessarios',
    rotulo: 'Necessários',
    descricao: '— sempre ativos: fazem o site funcionar, guardam ' +
      'esta escolha e mantêm o questionário nesta aba. Não medem você.',
    obrigatoria: true
  },
  {
    id: 'analytics',
    rotulo: 'Analytics',
    descricao: '— Google Analytics: visitas, páginas e eventos de ' +
      'uso, com identificador pseudônimo, principalmente para ' +
      'entender o uso e aprimorar a inteligência dos algoritmos ' +
      'do RaçaCerta. Nenhuma informação coletada será usada para ' +
      'envio de anúncios.',
    obrigatoria: false
  },
  {
    id: 'algoritmos',
    rotulo: 'Aprimorar os algoritmos',
    descricao: '— coleta do próprio RaçaCerta, separada do Google: ' +
      'guarda as suas respostas do questionário, o ranking exibido, ' +
      'os selos “faz sentido”, os cliques em “saiba mais” e o tempo ' +
      'nas páginas de raça, ligados por um código anônimo (sem nome ' +
      'nem e-mail), para treinar a futura rede de recomendação. ' +
      'Hoje o ranking ainda é por regras; esta coleta é a ' +
      'matéria-prima dela.',
    obrigatoria: false
  }
];

function categoriasOpcionais(categorias) {
  return (categorias || CATEGORIAS).filter(function (c) {
    return !c.obrigatoria;
  });
}

/* Normaliza a entrada da escolha para um mapa id -> booleano só
   das categorias opcionais. Aceita o formato legado (booleano =
   analytics) e o mapa completo; categoria ausente ou não booleana
   vira false — nunca presumir aceite de finalidade nova. */
function normalizarCategorias(entrada, categorias) {
  var mapa = {};
  categoriasOpcionais(categorias).forEach(function (c) {
    if (typeof entrada === 'boolean') {
      mapa[c.id] = c.id === 'analytics' ? entrada : false;
    } else if (entrada && typeof entrada === 'object') {
      mapa[c.id] = entrada[c.id] === true;
    } else {
      mapa[c.id] = false;
    }
  });
  return mapa;
}

/* ------------------------------------------------------------------
 * Núcleo puro: leitura/validação da escolha guardada.
 * ------------------------------------------------------------------ */

/* Uma escolha só vale se tiver a versão atual do texto, data
   válida e decisão booleana para CADA categoria opcional
   configurada. Não há expiração por tempo: ela continua valendo
   enquanto estiver guardada no navegador e a versão for a mesma.
   Escolha antiga sem decisão booleana para alguma categoria
   opcional atual não vale: foi assim que a entrada de "Aprimorar
   os algoritmos" (versão 2026-12-23.3) fez o modal voltar para
   quem só tinha decidido o Analytics — contemplar a finalidade
   não é consentimento antecipado. Qualquer desvio
   (JSON quebrado, versão antiga, data inválida) = sem escolha,
   nunca presumir aceite. */
function escolhaValida(escolha, agora, categorias) {
  if (!escolha || typeof escolha !== 'object') return false;
  if (escolha.versao !== VERSAO_TEXTO) return false;
  var mapa = (escolha.categorias &&
    typeof escolha.categorias === 'object') ? escolha.categorias : escolha;
  var completa = categoriasOpcionais(categorias).every(function (c) {
    return typeof mapa[c.id] === 'boolean';
  });
  if (!completa) return false;
  var quando = Date.parse(escolha.data || '');
  if (!isFinite(quando)) return false;
  /* `agora` fica na assinatura para compatibilidade/testes, mas
     não expira a escolha: só apagar o armazenamento do navegador
     ou mudar VERSAO_TEXTO faz o modal voltar. */
  void agora;
  return true;
}

function lerEscolha(storage, agora, categorias) {
  try {
    if (!storage) return null;
    var bruto = storage.getItem(CHAVE_ESCOLHA);
    if (!bruto) return null;
    var escolha = JSON.parse(bruto);
    if (!escolhaValida(escolha, agora, categorias)) return null;
    /* Normaliza para o mapa de categorias, mantendo o espelho
       legado analytics para quem já lia esse campo. */
    var fonte = (escolha.categorias &&
      typeof escolha.categorias === 'object')
      ? escolha.categorias : escolha;
    escolha.categorias = normalizarCategorias(fonte, categorias);
    escolha.analytics = !!escolha.categorias.analytics;
    return escolha;
  } catch (e) {
    return null; /* storage bloqueado/quebrado: tratar como sem escolha */
  }
}

function salvarEscolha(storage, entrada, agora, categorias) {
  var mapa = normalizarCategorias(entrada, categorias);
  var escolha = {
    versao: VERSAO_TEXTO,
    data: (agora || new Date()).toISOString(),
    categorias: mapa,
    /* Espelho legado: a escolha de hoje continua legível pelo
       campo analytics, sem perder o mapa extensível. */
    analytics: !!mapa.analytics
  };
  try {
    if (storage) storage.setItem(CHAVE_ESCOLHA, JSON.stringify(escolha));
  } catch (e) { /* sem storage a escolha vale só nesta página */ }
  return escolha;
}

/* ------------------------------------------------------------------
 * Gerenciador: estado, gtag sob consentimento, banner/central.
 * Recebe o ambiente por parâmetro para o teste simular navegador
 * (janela, documento, storage, relógio) sem framework.
 * ------------------------------------------------------------------ */
function criarGerenciador(env) {
  var janela = env.window;
  var documento = env.document;
  var storage = env.storage || null;
  var agora = env.agora || function () { return new Date(); };
  var base = env.base || '';
  /* Categorias configuráveis: padrão é CATEGORIAS (hoje,
     necessários + analytics); teste/futuro podem passar outra
     lista sem mudar o comportamento das categorias existentes. */
  var categorias = env.categorias || CATEGORIAS;
  var opcionais = categoriasOpcionais(categorias);

  var escolha = lerEscolha(storage, agora(), categorias);
  var gtagCarregado = false;
  var banner = null;          /* overlay/modal do banner/central */
  var painelPersonalizar = null;
  var linhaCodigoColeta = null; /* código anônimo da coleta própria */
  var caixas = {};            /* id da categoria -> checkbox */
  var ultimoAcionador = null; /* quem abriu pelo rodapé (foco volta) */
  var fundoBloqueado = false;
  var fundoAnterior = [];     /* inert/aria-hidden originais do fundo */
  var rolagemAnterior = null; /* overflow original de html/body */

  function categoriaPermitida(id) {
    return !!(escolha && escolha.categorias &&
      escolha.categorias[id] === true);
  }

  function analyticsPermitido() {
    return categoriaPermitida('analytics');
  }

  function algoritmosPermitido() {
    return categoriaPermitida('algoritmos');
  }

  /* --- Coleta própria: efeito da categoria algoritmos ------------
     O módulo js/coleta.js expõe window.RCColeta e é consultado na
     hora do efeito (nunca presumido): sem ele na página, o efeito
     é vazio e nada coleta. Ativar gera o código anônimo; revogar
     apaga o código e a fila neste navegador. */

  function ativarColeta() {
    try {
      var coleta = janela.RCColeta;
      if (coleta && typeof coleta.ativar === 'function') coleta.ativar();
    } catch (e) { /* coleta nunca pode quebrar o consentimento */ }
  }

  function pararColeta() {
    try {
      var coleta = janela.RCColeta;
      if (coleta && typeof coleta.parar === 'function') coleta.parar();
    } catch (e) { /* idem */ }
  }

  /* --- GA4: só existe depois do aceite -------------------------- */

  function carregarGtag() {
    if (gtagCarregado) {
      /* Reaceite após revogação na mesma página: religa a medição
         e registra a visita desta página, que não foi medida. */
      janela['ga-disable-' + GA_ID] = false;
      if (typeof janela.gtag === 'function') {
        janela.gtag('config', GA_ID);
      }
      return;
    }
    gtagCarregado = true;
    janela['ga-disable-' + GA_ID] = false;
    janela.dataLayer = janela.dataLayer || [];
    janela.gtag = function () { janela.dataLayer.push(arguments); };
    janela.gtag('js', new Date());
    janela.gtag('config', GA_ID);
    var script = documento.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    (documento.head || documento.body).appendChild(script);
  }

  /* Revogação: para a coleta daqui em diante e apaga os cookies
     _ga/_ga_* que estiverem sob nosso controle (melhor esforço:
     caminho raiz, host atual e domínio registrável com ponto).
     O que o Google já recebeu não volta por aqui — a política
     explica isso e o canal de direitos cobre o pedido. */
  function pararAnalytics() {
    janela['ga-disable-' + GA_ID] = true;
    try {
      var nomes = String(documento.cookie || '').split(';')
        .map(function (parte) { return parte.split('=')[0].trim(); })
        .filter(function (nome) {
          return nome === '_ga' || nome.indexOf('_ga_') === 0;
        });
      var host = (janela.location && janela.location.hostname) || '';
      var dominios = ['', host, '.' + host];
      var partes = host.split('.');
      if (partes.length > 2) {
        /* Domínio registrável: em racacerta.com.br são 3 partes
           (com.br é sufixo público), não 2 — expirar em .com.br
           não apaga nada. Heurística para sufixos de 2 níveis. */
        var sufixoDuplo = /^(com|net|org|gov|edu|mil|art|eco|emp|ind|inf|pro|psi|rec|srv|tmp|tur|vet|zlg)\.[a-z]{2}$/
          .test(partes.slice(-2).join('.'));
        var registravel = partes.slice(sufixoDuplo ? -3 : -2).join('.');
        dominios.push(registravel, '.' + registravel);
      }
      nomes.forEach(function (nome) {
        dominios.forEach(function (dominio) {
          documento.cookie = nome + '=; expires=Thu, 01 Jan 1970 ' +
            '00:00:00 GMT; path=/' +
            (dominio ? '; domain=' + dominio : '');
        });
      });
    } catch (e) { /* apagar cookie é melhor esforço, nunca quebra */ }
  }

  /* Porta única dos eventos de uso: sem aceite, descarta. */
  function registrarEvento(nome, parametros) {
    try {
      if (!analyticsPermitido()) return false;
      if (typeof janela.gtag !== 'function') return false;
      janela.gtag('event', nome, parametros || {});
      return true;
    } catch (e) {
      return false; /* medição nunca pode quebrar a ferramenta */
    }
  }

  /* --- Escolha --------------------------------------------------- */

  /* Efeito de cada categoria opcional ao permitir/revogar. Hoje
     analytics (carregar/parar o GA4) e algoritmos (ativar/parar a
     coleta própria) têm efeito embutido; categoria futura
     registra o seu em env.efeitosCategoria[id] ou na própria
     definição (aoPermitir/aoRevogar), sem tocar no banner, na
     central nem no formato da escolha. */
  function aplicarEfeito(categoria, permitido, eraPermitido) {
    var efeito = (env.efeitosCategoria &&
      env.efeitosCategoria[categoria.id]) || null;
    var permitir = (efeito && efeito.permitir) ||
      categoria.aoPermitir ||
      (categoria.id === 'analytics' ? carregarGtag :
        categoria.id === 'algoritmos' ? ativarColeta : null);
    var revogar = (efeito && efeito.revogar) ||
      categoria.aoRevogar ||
      (categoria.id === 'analytics' ? pararAnalytics :
        categoria.id === 'algoritmos' ? pararColeta : null);
    if (permitido) {
      if (permitir) permitir();
    } else if ((eraPermitido ||
        (categoria.id === 'analytics' && gtagCarregado)) && revogar) {
      revogar();
    }
  }

  /* Aceita booleano legado (analytics) ou mapa id -> booleano. */
  function definirEscolha(entrada) {
    var antes = {};
    opcionais.forEach(function (c) {
      antes[c.id] = categoriaPermitida(c.id);
    });
    escolha = salvarEscolha(storage, entrada, agora(), categorias);
    opcionais.forEach(function (c) {
      aplicarEfeito(c, categoriaPermitida(c.id), antes[c.id]);
    });
    fecharBanner();
    return escolha;
  }

  /* --- Banner / central de preferências -------------------------- */

  function el(tag, classe, texto) {
    var node = documento.createElement(tag);
    if (classe) node.className = classe;
    if (texto !== undefined && texto !== null) node.textContent = texto;
    return node;
  }

  function botao(texto, classe, aoClicar) {
    var b = el('button', 'rc-cons-btn ' + classe, texto);
    b.setAttribute('type', 'button');
    b.addEventListener('click', aoClicar);
    return b;
  }

  /* Elementos focáveis dentro do diálogo, na ordem do documento.
     O título tem tabindex=-1 (recebe foco programático, mas não
     entra no ciclo do Tab). */
  function elementosFocaveis(raiz) {
    var achados = [];
    function visitar(node) {
      if (node.hidden) return; /* painel fechado fora do ciclo */
      var tag = String(node.tagName || '').toUpperCase();
      var tabindex = node.getAttribute
        ? node.getAttribute('tabindex') : null;
      var focavel = !node.disabled && !node.hidden && (
        (tag === 'A' && node.getAttribute('href')) ||
        tag === 'BUTTON' || tag === 'INPUT' ||
        (tabindex !== null && Number(tabindex) >= 0));
      if (focavel) achados.push(node);
      Array.prototype.forEach.call(node.children || [], visitar);
    }
    visitar(raiz);
    return achados;
  }

  /* Modal de verdade: fundo inerte para mouse/teclado/leitor de
     tela e rolagem da página travada enquanto a escolha não é
     feita (ou enquanto a central é revista pelo rodapé). Os
     estados originais são guardados e restaurados ao fechar. */
  function bloquearFundo() {
    if (fundoBloqueado || !documento.body) return;
    fundoBloqueado = true;
    fundoAnterior = [];
    Array.prototype.forEach.call(documento.body.children || [],
      function (elemento) {
        if (elemento === banner) return;
        fundoAnterior.push({
          elemento: elemento,
          inert: !!elemento.inert,
          ariaHidden: elemento.getAttribute
            ? elemento.getAttribute('aria-hidden') : null
        });
        elemento.inert = true;
        if (elemento.setAttribute) {
          elemento.setAttribute('inert', '');
          elemento.setAttribute('aria-hidden', 'true');
        }
      });
    rolagemAnterior = [];
    [documento.documentElement, documento.body].forEach(function (node) {
      if (!node || rolagemAnterior.some(function (item) {
        return item.node === node;
      })) return;
      node.style = node.style || {};
      rolagemAnterior.push({ node: node, overflow: node.style.overflow || '' });
      node.style.overflow = 'hidden';
    });
  }

  function desbloquearFundo() {
    if (!fundoBloqueado) return;
    fundoAnterior.forEach(function (item) {
      item.elemento.inert = item.inert;
      if (item.elemento.removeAttribute) {
        if (!item.inert) item.elemento.removeAttribute('inert');
        if (item.ariaHidden === null) {
          item.elemento.removeAttribute('aria-hidden');
        } else if (item.elemento.setAttribute) {
          item.elemento.setAttribute('aria-hidden', item.ariaHidden);
        }
      }
    });
    fundoAnterior = [];
    (rolagemAnterior || []).forEach(function (item) {
      item.node.style.overflow = item.overflow;
    });
    rolagemAnterior = null;
    fundoBloqueado = false;
  }

  /* Trap de foco: Tab/Shift+Tab circulam só dentro do diálogo.
     Se o foco estiver no título (fora do ciclo), Tab vai para o
     primeiro controle e Shift+Tab para o último. */
  function prenderFoco(evento) {
    var focaveis = elementosFocaveis(banner);
    if (!focaveis.length) return;
    var indice = focaveis.indexOf(evento.target);
    var destino = null;
    if (evento.shiftKey) {
      destino = indice <= 0 ? focaveis[focaveis.length - 1]
        : focaveis[indice - 1];
    } else {
      destino = (indice === -1 || indice === focaveis.length - 1)
        ? focaveis[0] : focaveis[indice + 1];
    }
    if (evento.preventDefault) evento.preventDefault();
    if (destino && destino.focus) destino.focus();
  }

  function construirBanner() {
    banner = el('div', 'rc-cons-banner');
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-modal', 'true');
    banner.setAttribute('aria-labelledby', 'rc-cons-titulo');
    banner.setAttribute('aria-describedby', 'rc-cons-texto');
    banner.hidden = true;

    var cartao = el('div', 'rc-cons-cartao');
    var titulo = el('h2', 'rc-cons-titulo', 'Privacidade e cookies');
    titulo.setAttribute('id', 'rc-cons-titulo');
    titulo.setAttribute('tabindex', '-1');
    cartao.appendChild(titulo);

    var texto = el('p', 'rc-cons-texto');
    texto.setAttribute('id', 'rc-cons-texto');
    texto.appendChild(documento.createTextNode(
      'Usamos cookies necessários para o site funcionar e guardar ' +
      'a sua escolha. Com a sua permissão, duas coletas separadas ' +
      'podem acontecer: o Google Analytics mede visitas e uso, ' +
      'principalmente para entender o site e aprimorar a ' +
      'inteligência dos algoritmos do RaçaCerta; e a coleta do ' +
      'próprio RaçaCerta (categoria “Aprimorar os algoritmos”, com ' +
      'aceite próprio nas Preferências) guarda as respostas do ' +
      'questionário, o ranking exibido e os selos “faz sentido” ' +
      'com um código anônimo, para treinar a futura rede de ' +
      'recomendação — sem foto e sem vídeo. ' +
      'Nenhuma informação coletada será usada para envio de ' +
      'anúncios. Escolha uma opção para continuar: recusar libera ' +
      'o site inteiro, sem perda de função. Detalhes na '));
    var link = el('a', null, 'política de privacidade e cookies');
    link.setAttribute('href', base + 'privacidade/');
    texto.appendChild(link);
    texto.appendChild(documento.createTextNode('.'));
    cartao.appendChild(texto);

    /* Personalizar: uma linha por categoria configurada.
       Obrigatórias travadas e explicadas; opcionais desligadas
       por padrão (ou refletindo a escolha atual ao rever). */
    painelPersonalizar = el('div', 'rc-cons-categorias');
    painelPersonalizar.hidden = true;
    caixas = {};
    categorias.forEach(function (categoria) {
      var linha = el('label', 'rc-cons-categoria');
      var caixa = el('input');
      caixa.setAttribute('type', 'checkbox');
      caixa.setAttribute('data-rc-categoria', categoria.id);
      if (categoria.obrigatoria) {
        caixa.checked = true;
        caixa.disabled = true;
      } else {
        caixa.checked = categoriaPermitida(categoria.id);
      }
      caixas[categoria.id] = caixa;
      linha.appendChild(caixa);
      var textoCategoria = el('span');
      textoCategoria.appendChild(el('strong', null,
        categoria.rotulo + ' '));
      textoCategoria.appendChild(documento.createTextNode(
        categoria.descricao));
      linha.appendChild(textoCategoria);
      painelPersonalizar.appendChild(linha);
    });

    /* Código anônimo da coleta própria, visível na central só
       enquanto a categoria está aceita: é o que a pessoa informa
       ao pedir a eliminação dos eventos já recebidos pelo canal
       de privacidade (sem ele, não há como saber quais eventos
       são os dela — o código não identifica ninguém). */
    linhaCodigoColeta = el('p', 'rc-cons-coleta-id');
    linhaCodigoColeta.hidden = true;
    painelPersonalizar.appendChild(linhaCodigoColeta);

    var salvar = botao('Salvar preferências', 'rc-cons-salvar',
      function () {
        var mapa = {};
        opcionais.forEach(function (c) {
          mapa[c.id] = !!(caixas[c.id] && caixas[c.id].checked);
        });
        definirEscolha(mapa);
      });
    painelPersonalizar.appendChild(salvar);
    cartao.appendChild(painelPersonalizar);

    /* Primeiro nível: Sim, Não e Preferências com destaque
       equivalente — recusar nunca escondido, menor ou com perda
       de função. Não há X nem quarto caminho de fechar. */
    var acoes = el('div', 'rc-cons-acoes');
    /* Rótulo do aceite acompanha as categorias reais: hoje é só
       analytics; com mais opcionais, vira "Sim — aceitar todas". */
    var rotuloAceitar = (opcionais.length === 1 &&
      opcionais[0].id === 'analytics')
      ? 'Sim — aceitar analytics' : 'Sim — aceitar todas';
    acoes.appendChild(botao(rotuloAceitar, 'rc-cons-aceitar',
      function () {
        var mapa = {};
        opcionais.forEach(function (c) { mapa[c.id] = true; });
        definirEscolha(mapa);
      }));
    acoes.appendChild(botao('Não — rejeitar não necessários',
      'rc-cons-rejeitar', function () {
        var mapa = {};
        opcionais.forEach(function (c) { mapa[c.id] = false; });
        definirEscolha(mapa);
      }));
    acoes.appendChild(botao('Preferências', 'rc-cons-personalizar',
      function () {
        painelPersonalizar.hidden = !painelPersonalizar.hidden;
        if (!painelPersonalizar.hidden && opcionais.length &&
            caixas[opcionais[0].id]) {
          caixas[opcionais[0].id].focus();
        }
      }));
    cartao.appendChild(acoes);

    banner.appendChild(cartao);
    banner.addEventListener('click', function (evento) {
      /* Clique fora do cartão não fecha antes da escolha. Ao rever
         uma escolha já feita pelo rodapé, clicar no fundo fecha
         sem alterar nada — revogar continua sendo pelo salvar. */
      if (evento.target === banner && escolha) fecharBanner();
    });
    banner.addEventListener('keydown', function (evento) {
      if (evento.key === 'Tab') prenderFoco(evento);
      /* Esc não fecha antes da escolha. Só fecha quem já escolheu
         e reabriu a central pelo rodapé, sem alterar a escolha. */
      if (evento.key === 'Escape' && escolha) fecharBanner();
    });
    documento.body.appendChild(banner);
    return banner;
  }

  /* Mostra/esconde a linha do código anônimo conforme a
     categoria algoritmos e o módulo de coleta presente. */
  function atualizarCodigoColeta() {
    if (!linhaCodigoColeta) return;
    var id = null;
    try {
      var coleta = janela.RCColeta;
      if (algoritmosPermitido() && coleta &&
          typeof coleta.identificador === 'function') {
        id = coleta.identificador();
      }
    } catch (e) { id = null; }
    if (id) {
      linhaCodigoColeta.textContent =
        'Seu código anônimo da coleta “Aprimorar os algoritmos”: ' +
        id + '. Informe esse código ao pedir a eliminação dos seus ' +
        'eventos pelo canal da política de privacidade.';
      linhaCodigoColeta.hidden = false;
    } else {
      linhaCodigoColeta.textContent = '';
      linhaCodigoColeta.hidden = true;
    }
  }

  function abrirBanner(opcoes) {
    if (!banner) construirBanner();
    opcionais.forEach(function (c) {
      if (caixas[c.id]) caixas[c.id].checked = categoriaPermitida(c.id);
    });
    atualizarCodigoColeta();
    painelPersonalizar.hidden = !(opcoes && opcoes.personalizar);
    banner.hidden = false;
    bloquearFundo();
    if (opcoes && opcoes.foco) {
      var titulo = banner.children[0].children[0];
      if (titulo && titulo.focus) titulo.focus();
    }
  }

  function fecharBanner() {
    if (!banner) return;
    banner.hidden = true;
    desbloquearFundo();
    if (ultimoAcionador && ultimoAcionador.focus) {
      ultimoAcionador.focus();
    }
    ultimoAcionador = null;
  }

  /* Rever a escolha pelo rodapé: abre direto na central, com foco
     no título; fechar devolve o foco ao link/botão acionado. */
  function abrirPreferencias(acionador) {
    ultimoAcionador = acionador || null;
    abrirBanner({ personalizar: true, foco: true });
  }

  function iniciar() {
    /* Aceite anterior válido: o efeito de cada categoria aceita
       liga sem perguntar de novo. Sem escolha ou com recusa:
       nenhum efeito opcional roda (gtag nem é injetado). */
    opcionais.forEach(function (c) {
      if (categoriaPermitida(c.id)) aplicarEfeito(c, true, false);
    });
    if (!escolha) abrirBanner({ foco: true });
    var acionadores = documento.querySelectorAll
      ? documento.querySelectorAll('[data-rc-abrir-preferencias]')
      : [];
    Array.prototype.forEach.call(acionadores, function (elemento) {
      elemento.addEventListener('click', function (evento) {
        if (evento && evento.preventDefault) evento.preventDefault();
        abrirPreferencias(elemento);
      });
    });
  }

  return {
    iniciar: iniciar,
    categoriaPermitida: categoriaPermitida,
    analyticsPermitido: analyticsPermitido,
    algoritmosPermitido: algoritmosPermitido,
    registrarEvento: registrarEvento,
    abrirPreferencias: abrirPreferencias,
    definirEscolha: definirEscolha,
    escolhaAtual: function () { return escolha; },
    /* Só para teste: estado interno observável sem DOM real. */
    _estado: function () {
      return {
        bannerVisivel: !!(banner && !banner.hidden),
        modalAberto: !!(banner && !banner.hidden && fundoBloqueado),
        fundoBloqueado: fundoBloqueado,
        personalizarVisivel: !!(painelPersonalizar &&
          !painelPersonalizar.hidden),
        gtagCarregado: gtagCarregado
      };
    }
  };
}

/* ------------------------------------------------------------------
 * Navegador: monta com o ambiente real. O data-base vem do próprio
 * script; storage pode faltar (file://, bloqueio) sem quebrar.
 * ------------------------------------------------------------------ */
var RCConsentimento = null;
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  var scriptAtual = document.currentScript;
  var storageReal = null;
  try { storageReal = window.localStorage; } catch (e) { /* sem storage */ }
  var gerenciador = criarGerenciador({
    window: window,
    document: document,
    storage: storageReal,
    base: (scriptAtual && scriptAtual.getAttribute('data-base')) || ''
  });
  RCConsentimento = {
    categoriaPermitida: gerenciador.categoriaPermitida,
    analyticsPermitido: gerenciador.analyticsPermitido,
    algoritmosPermitido: gerenciador.algoritmosPermitido,
    registrarEvento: gerenciador.registrarEvento,
    abrirPreferencias: gerenciador.abrirPreferencias,
    escolhaAtual: gerenciador.escolhaAtual,
    CATEGORIAS: CATEGORIAS,
    VERSAO_TEXTO: VERSAO_TEXTO
  };
  window.RCConsentimento = RCConsentimento;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', gerenciador.iniciar);
  } else {
    gerenciador.iniciar();
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    VERSAO_TEXTO: VERSAO_TEXTO,
    CHAVE_ESCOLHA: CHAVE_ESCOLHA,
    VALIDADE_MESES: VALIDADE_MESES,
    GA_ID: GA_ID,
    CATEGORIAS: CATEGORIAS,
    categoriasOpcionais: categoriasOpcionais,
    normalizarCategorias: normalizarCategorias,
    escolhaValida: escolhaValida,
    lerEscolha: lerEscolha,
    salvarEscolha: salvarEscolha,
    criarGerenciador: criarGerenciador
  };
}
