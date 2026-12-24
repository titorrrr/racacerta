/*
 * RaçaCerta — recomendador "Qual a melhor raça de cachorro pra eu ter
 * na minha casa?" (motor de pontuação + interface).
 *
 * Propósito
 *   A partir de 18 respostas sobre moradia, rotina e preferências
 *   (17 + orçamento opcional; segundo feedback do Thiago em
 *   23/12/2026 acrescentou porte preferido, dentro/fora de casa,
 *   adestramento e aparência, e deu granularidade à moradia; o
 *   feedback seguinte, no mesmo dia — "TEMPERATURA da cidade onde
 *   mora!" — acrescentou o clima da cidade; o seguinte —
 *   "expectativa de vida! se a pessoa se importa ou não" —
 *   acrescentou a longevidade, também exibida nos cards; e o
 *   seguinte observou que a serra fluminense, fria sem geada nem
 *   neve na rotina, não cabia nas faixas de clima — a pergunta
 *   ganhou a faixa intermediária "frio de serra"; e a pergunta
 *   seguinte, ainda em 23/12/2026 — "quais respostas estão ativando
 *   o SRD no topo?" — mostrou o vira-lata liderando perfis demais
 *   pela ficha genérica, e o formulário ganhou a pergunta direta se
 *   a pessoa aceita SRD nas indicações; e a decisão seguinte, no
 *   mesmo dia, tirou o SRD do ranking de vez: ele aparece num bloco
 *   de destaque de adoção logo acima dos cards — sem posição, sem
 *   barrinha e sem "saiba mais" — para quem aceita adoção; e o
 *   feedback seguinte transformou porte preferido em filtro real:
 *   portes específicos marcados mostram só raças desses portes; e
 *   o seguinte trocou a pergunta global de feedback por um selo
 *   "Faz sentido pra mim" em cada card, sinal por raça para
 *   aprimorar o algoritmo),
 *   ordenar as raças da base por compatibilidade com o que a pessoa
 *   respondeu, explicando em português de leigo por que cada raça
 *   entrou (pontos a favor), onde ela perde pontos (atenções) e quais
 *   foram eliminadas por incompatibilidade dura (hard filters).
 *   Desenho aprovado em docs/mvp-recomendador.md (seções 5, 7, 8, 9.1
 *   e 10); este arquivo implementa esse desenho, sem coletar nada.
 *
 * Entradas
 *   - Motor (funções puras, sem DOM): a lista de raças e o objeto de
 *     respostas chegam como parâmetros — nenhum dado de raça é
 *     embutido aqui. Schema de cada raça (gerado de app/dados/racas.json
 *     para window.RC_RACAS por js/recomendador-dados.js):
 *       { slug, nome, nomeCanonico,
 *         origem: texto do país de origem conforme o padrão citado
 *           em fontes (FCI/AKC/UKC/CBKC); origem disputada ou
 *           compartilhada nomeia os dois lados e vem marcada em
 *           `estimativas`; SRD não tem país de origem. Exibida nos
 *           cards, NÃO pontua (pedido do Thiago em 23/12/2026;
 *           decisão em docs/decisoes.md),
 *         porte: 'mini'|'pequeno'|'medio'|'grande'|'gigante'|'variavel',
 *         pesoKg: [min, max], alturaCm: [min, max],
 *         energia, peloQueda, escovacao, latido, solidao, criancas,
 *         caes, gatos, treino, guarda, caca, custo, calor, frio
 *           (todos 1–5; solidao/criancas/caes/gatos/treino/calor/frio:
 *            5 = bom, tolera bem; energia/peloQueda/escovacao/latido/
 *            guarda/caca/custo: 5 = muito; calor e frio são síntese
 *            editorial registrada na metodologia de racas.json),
 *         aparencia: ['lobo'|'focinho-curto'|'pelo-longo'|'pelo-curto'|
 *           'orelhas-em-pe'|'visual-fofo'] (curadoria visual editorial,
 *           registrada na metodologia de racas.json; SRD = []),
 *         vidaAnos: [min, max] (expectativa de vida típica em anos;
 *           faixa da ficha da raça citada em fontes — em geral AKC — ou
 *           estimativa marcada em `estimativas` quando a fonte não
 *           publica longevidade; ver metodologia de racas.json),
 *         saude, temperamento, resumo,
 *         presenca: { nivel: 1|2|3, texto, fonte, data },
 *         fontes: [{ rotulo, url? }], estimativas: [...],
 *         foto: { src, autor, licenca, fonteUrl } | null }
 *   - Respostas: { moradia, clima, portePreferido, dentroFora, solidao,
 *       exercicio, criancas, outrosAnimais, alergia, pelo, latido,
 *       experiencia, adestramento, objetivo, aparencia, longevidade,
 *       aceitaSrd, orcamento? }
 *       com os valores definidos em PERGUNTAS abaixo (orcamento é
 *       opcional; ausente ou 'pular' = sem pontuação de custo;
 *       aceitaSrd ausente = 'tanto-faz': o bloco de destaque de
 *       adoção aparece; 'nao' esconde até o bloco. O SRD nunca entra
 *       no ranking, responda a pessoa o que responder;
 *       portePreferido com portes específicos = recorte real do
 *       resultado: só raças desses portes são avaliadas e aparecem
 *       (cards, próximas 5 e eliminadas); 'sem-preferencia' ou
 *       ausência = todos os portes).
 *       Perguntas de múltipla escolha (portePreferido, criancas,
 *       outrosAnimais, alergia, objetivo e aparencia — feedbacks do
 *       Thiago em 23/12/2026) chegam como ARRAY de valores; o motor
 *       também aceita string única nessas perguntas, para respostas
 *       antigas/testes continuarem válidos. Opções marcadas
 *       `exclusiva: true` ("Não", "Um pouco de tudo") desmarcam as
 *       demais na interface e são descartadas na normalização se
 *       vierem junto de outra opção. Experiência (pergunta 12) é
 *       escolha única — um nível, não um conjunto (feedback de
 *       23/12/2026); array antigo dessa pergunta é reduzido ao valor
 *       válido de maior nível na normalização.
 *   - Interface: só roda se existir #rec-app no DOM e lê as raças de
 *     window.RC_RACAS. NENHUMA resposta do formulário sai do
 *     navegador na versão atual: o motor não envia respostas nem usa
 *     localStorage de perfil (o GA4 da página é outra camada; ver
 *     docs/lgpd-e-coleta-futura.md).
 *     Para o botão Voltar do navegador não jogar a pessoa no início
 *     do formulário depois de ela abrir a página de uma raça
 *     (feedback do Thiago em 23/12/2026), o estado da sessão
 *     (respostas, etapa, lotes já revelados, rolagem exata do clique
 *     em "saiba mais") fica no sessionStorage DESTA aba — some ao
 *     fechar a aba e não é enviado ao RaçaCerta na versão atual —
 *     com um marcador leve por etapa no histórico (History API),
 *     para voltar/avançar andarem
 *     pelas perguntas e pelo resultado. Sem sessionStorage (ex.:
 *     file:// restrito), o snapshot viaja no próprio marcador do
 *     histórico. Restauração automática é SÓ no voltar/avançar do
 *     navegador, pousando na posição exata salva; F5 e chegada por
 *     link abrem a página do começo, no topo, e apenas OFERECEM
 *     retomar o estado salvo, sem sequestrar tela nem rolagem
 *     (feedback seguinte do Thiago, no mesmo dia: "só de dar um F5,
 *     ele já me levou pro formulário automaticamente, e pulou o
 *     começo da página. não pode"). Ver a seção 6.1 (persistência)
 *     e o comportamento em docs/decisoes.md.
 *     A apresentação pré-perguntas (título, tagline, destaque de
 *     metodologia, link cruzado e título/intro da seção, marcados
 *     com data-rec-apresentacao no HTML) só aparece nas etapas de
 *     pergunta: no resultado ela some via hidden, ficando só o logo
 *     como topo mínimo — ali ela é completamente desnecessária e
 *     empurrava os cards para baixo (feedback do Thiago em
 *     23/12/2026). Ver atualizarApresentacao.
 *     Os eventos externos do módulo vão ao GA4 via window.gtag, se
 *     ele existir, sem as respostas do questionário (ver
 *     dispararEvento e docs/lgpd-e-coleta-futura.md).
 *
 * Saídas
 *   - recomendar(racas, respostas) devolve
 *     { resultados, eliminadas, melhorScore, totalEmpateTecnico,
 *       mostrarAdocao, portesSelecionados }. portesSelecionados é
 *     a lista de portes específicos marcados (recorte aplicado)
 *     ou null quando todos os portes entram. O SRD (porte
 *     'variavel') nunca entra em
 *     resultados nem em eliminadas: mostrarAdocao diz à interface
 *     se o bloco de destaque de adoção aparece acima dos cards
 *     (aceitaSrd 'sim'/'tanto-faz'/ausente) ou não ('nao').
 *     Cada item: { raca, score (inteiro 0–100), pros[2–3],
 *     atencoes[1–2], eliminada, motivosEliminacao[], empateTecnico,
 *     posicao (1-based nos resultados; null nas eliminadas),
 *     parciais: { dimensao: nota 0–1 } }.
 *     O score é compatibilidade com as respostas — nunca
 *     probabilidade de "dar certo" (honestidade do número, desenho
 *     seção 7.2).
 *   - No navegador, a UI renderiza formulário passo a passo e cards
 *     rankeados dentro de #rec-app.
 *
 * Como testar
 *   node app/testes/recomendador.test.js
 *   node app/testes/recomendador-ui.test.js
 *   node app/testes/recomendador-navegacao.test.js
 *   (o motor é exportado para Node pelo guard no fim do arquivo;
 *   o segundo arquivo exercita a interface com DOM simulado, incl.
 *   revelar o próximo lote sem roubar a rolagem; o terceiro cobre
 *   F5/link abrindo no topo com oferta de retomada e o voltar
 *   pousando no ponto exato; abrir app/escolher-raca/index.html no
 *   navegador testa a interface real).
 */
'use strict';

/* =====================================================================
 * 1. PERGUNTAS — fonte única do formulário e da validação do motor.
 *    Cada pergunta ganha o seu lugar: alimenta hard filter, pontuação
 *    ou os dois (desenho, seção 5). Os valores (valor) são o contrato
 *    com o objeto de respostas; os rótulos são texto de leigo.
 * ===================================================================== */
var PERGUNTAS = [
  {
    /* Moradia com granularidade real (complemento do Thiago em
       23/12/2026): "casa com quintal" sozinho não diz quase nada —
       quintal pequeno não é campo, cobertura com terraço não é
       apartamento apertado e chácara/sítio/fazenda muda o jogo para
       trabalho, pastoreio, guarda e cão de fora. Moradia é CONTEXTO
       de espaço, não prisão de porte: quem recorta os portes que
       aparecem é a pergunta seguinte; dentro do recorte, filtro
       duro por moradia só dispara na combinação inviável de
       verdade (ver motivosEliminacao). */
    id: 'moradia',
    titulo: 'Onde você mora?',
    ajuda: 'Pense no espaço real que o cachorro vai ter no dia a dia — quintal pequeno e fazenda são mundos diferentes.',
    opcoes: [
      { valor: 'apto-pequeno', rotulo: 'Apartamento pequeno', descricao: 'Pouco espaço livre para o cão circular, sem área externa' },
      { valor: 'apto-amplo', rotulo: 'Apartamento amplo', descricao: 'Espaço interno generoso, sem área externa própria' },
      { valor: 'cobertura-terraco', rotulo: 'Cobertura ou apartamento com terraço amplo', descricao: 'Área externa própria, mesmo morando em prédio' },
      { valor: 'casa-sem-quintal', rotulo: 'Casa sem quintal', descricao: 'Casa, mas sem área externa própria' },
      { valor: 'casa-quintal-pequeno', rotulo: 'Casa com quintal pequeno', descricao: 'Área externa modesta: tomar sol e fazer as necessidades, sem correr' },
      { valor: 'casa-quintal-grande', rotulo: 'Casa com quintal grande', descricao: 'Espaço externo de verdade para correr e brincar' },
      { valor: 'chacara-sitio-fazenda', rotulo: 'Chácara, sítio ou fazenda', descricao: 'Área rural ampla, com ou sem outros animais de criação' }
    ]
  },
  {
    /* Clima da cidade (feedback do Thiago em 23/12/2026: "TEMPERATURA
       da cidade onde mora!"). Sem esta pergunta, o motor tratava o
       Brasil inteiro como um clima só: Samoieda em Manaus e Chihuahua
       na serra gaúcha recebiam o mesmo bônus leve de calor. As faixas
       são em linguagem de leigo, com cidades de referência — ninguém
       precisa saber graus para responder. A pontuação cruza o clima
       com a tolerância a calor E a frio da ficha e com dentro/fora
       (ver parcialClima e o filtro duro em motivosEliminacao).

       Cinco faixas, não quatro (feedback seguinte, também em
       23/12/2026): a serra fluminense é fria, não "amena" como São
       Paulo ou Belo Horizonte, mas geada e neve não fazem parte da
       rotina — quem mora lá ficava órfão entre o ameno e o frio com
       geada. A faixa "frio de serra" cobre esse meio: verão ameno,
       inverno frio de verdade e noites bem geladas, com geada como
       exceção (em pontos altos ela pode aparecer; o que a faixa diz
       é que ela não é a rotina da cidade). Os exemplos das outras
       faixas também foram revistos para ninguém ficar órfão:
       interior do Nordeste muito quente (Teresina), altitude média
       quente (Campinas, Londrina) e litoral sul de estações
       marcadas (Florianópolis, Porto Alegre). */
    id: 'clima',
    titulo: 'Como é o clima da cidade onde você mora?',
    ajuda: 'Pense no ano inteiro, não só hoje. Calor e frio pesam de verdade: pelo denso em cidade quente e pelo curto em cidade fria cobram preço do cachorro.',
    opcoes: [
      { valor: 'muito-quente', rotulo: 'Muito quente o ano todo', descricao: 'Calor forte quase sempre, inverno quase não existe — tipo Manaus, Belém, Fortaleza, Teresina, Cuiabá' },
      { valor: 'quente', rotulo: 'Quente, com inverno ameno', descricao: 'Verão bem quente e inverno curto e leve, com noites frescas de vez em quando — tipo Rio de Janeiro, Goiânia, Vitória, Campo Grande, Campinas, Londrina' },
      { valor: 'ameno', rotulo: 'Ameno, com estações marcadas', descricao: 'Verão quente ou moderado e inverno de verdade, sem frio extremo — tipo São Paulo, Belo Horizonte, Brasília, Florianópolis, Porto Alegre' },
      { valor: 'frio-serra', rotulo: 'Frio de serra', descricao: 'Verão ameno e inverno frio de verdade, com noites bem geladas; geada, quando aparece, é exceção, não rotina — tipo serra fluminense (Petrópolis, Teresópolis, Nova Friburgo), Ouro Preto, Poços de Caldas' },
      { valor: 'frio', rotulo: 'Frio, com geada', descricao: 'Inverno rigoroso, geada faz parte da rotina e neve pode aparecer em alguns lugares — tipo Curitiba, Gramado e a serra gaúcha, Campos do Jordão, São Joaquim' }
    ]
  },
  {
    /* Porte como FILTRO real (feedback do Thiago, 23/12/2026: "se
       eu selecionei que prefiro cães de porte grande e gigante,
       acho que ele não deveria sequer me mostrar cães de outros
       portes"). Antes era preferência suave na pontuação — e quem
       marcava grande+gigante ainda via pequeno no ranking, o que
       quebra a confiança na resposta dada. Agora a pergunta diz a
       verdade nova: portes específicos marcados recortam a
       avaliação inteira (cards, próximas 5 e eliminadas); só
       "sem preferência" mostra todos. Dentro do recorte, espaço
       e rotina continuam pontuando e eliminando o inviável. */
    id: 'portePreferido',
    titulo: 'Quais portes você quer ver nas indicações?',
    ajuda: 'Marque todos que você teria com prazer: só raças dos portes marcados entram no resultado. Se tamanho não importa, marque que não tem preferência e veja todos os portes.',
    multipla: true,
    opcoes: [
      { valor: 'mini', rotulo: 'Mini', descricao: 'Até uns 7 kg: colo, bolsa de transporte, apartamento' },
      { valor: 'pequeno', rotulo: 'Pequeno', descricao: 'Uns 7–14 kg: fácil de carregar e de manejar' },
      { valor: 'medio', rotulo: 'Médio', descricao: 'Uns 14–27 kg: o meio-termo clássico' },
      { valor: 'grande', rotulo: 'Grande', descricao: 'Uns 27–45 kg: presença, força e espaço' },
      { valor: 'gigante', rotulo: 'Gigante', descricao: 'Acima de uns 45 kg: um urso gentil (ou nem tão gentil)' },
      { valor: 'sem-preferencia', rotulo: 'Não tenho preferência de porte', descricao: 'Mostra raças de todos os portes: o que combinar com a minha vida está ótimo', exclusiva: true }
    ]
  },
  {
    id: 'dentroFora',
    titulo: 'O cachorro vai ficar dentro ou fora de casa?',
    ajuda: 'Isso muda tudo: pelo solto dentro de casa, calor e solidão lá fora. Fora de casa só com abrigo, sombra, água e companhia de verdade — nunca isolado ou acorrentado.',
    opcoes: [
      { valor: 'dentro', rotulo: 'Dentro de casa', descricao: 'Mora dentro, sai para passear e fazer as necessidades' },
      { valor: 'fora', rotulo: 'Fora de casa', descricao: 'Quintal/área externa como base, com abrigo e convívio diário' },
      { valor: 'ambos', rotulo: 'Dentro e fora', descricao: 'Circula livremente entre a casa e a área externa' }
    ]
  },
  {
    id: 'solidao',
    titulo: 'Quanto tempo o cachorro fica sozinho por dia?',
    ajuda: 'Algumas raças sofrem muito sozinhas; isso pesa bastante na conta.',
    opcoes: [
      { valor: 'quase-nunca', rotulo: 'Quase nunca', descricao: 'Sempre tem alguém em casa' },
      { valor: 'ate-4h', rotulo: 'Até 4 horas', descricao: 'Saídas curtas no dia a dia' },
      { valor: '4-8h', rotulo: 'De 4 a 8 horas', descricao: 'Um turno de trabalho fora' },
      { valor: 'mais-8h', rotulo: 'Mais de 8 horas', descricao: 'O dia todo fora de casa' }
    ]
  },
  {
    id: 'exercicio',
    titulo: 'Quanto exercício você quer fazer com ele?',
    ajuda: 'Vale para os dois lados: cão agitado sem gasto destrói a casa; cão calmo forçado a correr sofre.',
    opcoes: [
      { valor: 'leve', rotulo: 'Passeio leve', descricao: 'Voltinhas curtas, sem pressa' },
      { valor: '1h', rotulo: 'Cerca de 1 hora por dia', descricao: 'Passeio caprichado e brincadeira' },
      { valor: 'esportista', rotulo: 'Esportista', descricao: 'Corre, pedala ou faz trilha comigo' }
    ]
  },
  {
    id: 'criancas',
    titulo: 'Tem crianças em casa?',
    ajuda: 'Marque todas que se aplicam: pode ter bebê e criança maior ao mesmo tempo. Bebês pedem raça paciente e sem fragilidade extrema.',
    multipla: true,
    opcoes: [
      { valor: 'nao', rotulo: 'Não', descricao: 'Só adultos (visitas ocasionais não contam)', exclusiva: true },
      { valor: 'bebes', rotulo: 'Bebês ou crianças bem pequenas', descricao: 'Até uns 4 anos, colo e chão' },
      { valor: 'maiores', rotulo: 'Crianças maiores', descricao: 'Já entendem como tratar um cachorro' }
    ]
  },
  {
    id: 'outrosAnimais',
    titulo: 'Tem outros animais em casa?',
    ajuda: 'Marque todas que se aplicam: cachorro, gato e bicho pequeno podem morar juntos. Instinto de caça alto combina mal com gato e bicho pequeno.',
    multipla: true,
    opcoes: [
      { valor: 'nao', rotulo: 'Não', descricao: 'Seria o único animal da casa', exclusiva: true },
      { valor: 'caes', rotulo: 'Outro(s) cachorro(s)', descricao: 'Vai conviver com cão que já mora aí' },
      { valor: 'gatos', rotulo: 'Gato(s)', descricao: 'Precisa respeitar o gato da casa' },
      { valor: 'outros', rotulo: 'Outros bichos', descricao: 'Coelho, ave, roedor e afins' }
    ]
  },
  {
    id: 'alergia',
    titulo: 'Alguém em casa tem alergia a pelo de cachorro?',
    ajuda: 'Marque todas que se aplicam: pode haver uma pessoa com alergia leve e outra com alergia forte. Nenhuma raça é 100% hipoalergênica, mas a queda de pelo varia muito — e vale a alergia mais forte da casa.',
    multipla: true,
    opcoes: [
      { valor: 'nao', rotulo: 'Não', descricao: 'Ninguém espirra por causa de cachorro', exclusiva: true },
      { valor: 'leve', rotulo: 'Alguém com alergia leve', descricao: 'Incomoda um pouco, dá para conviver' },
      { valor: 'forte', rotulo: 'Alguém com alergia forte', descricao: 'Pelo solto é problema sério' }
    ]
  },
  {
    id: 'pelo',
    titulo: 'Quanto pelo e escovação você tolera?',
    ajuda: 'Raça que solta muito pelo pede escovação frequente e aspirador amigo.',
    opcoes: [
      { valor: 'praticidade', rotulo: 'Quero praticidade', descricao: 'Quanto menos pelo e escovação, melhor' },
      { valor: 'normal', rotulo: 'Normal', descricao: 'Escovar de vez em quando está ótimo' },
      { valor: 'adoro-cuidar', rotulo: 'Adoro cuidar', descricao: 'Escovar e cuidar do pelo é prazer, não tarefa' }
    ]
  },
  {
    id: 'latido',
    titulo: 'Latido incomoda onde você mora?',
    ajuda: 'Vizinho parede com parede muda o que é aceitável.',
    opcoes: [
      { valor: 'silencio', rotulo: 'Preciso de silêncio', descricao: 'Vizinho perto, prédio com regra rígida' },
      { valor: 'normal', rotulo: 'Normal', descricao: 'Latido ocasional não é problema' },
      { valor: 'sem-problema', rotulo: 'Sem problema', descricao: 'Quintal e distância dos vizinhos' }
    ]
  },
  {
    /* Experiência é escolha ÚNICA (feedback do Thiago em 23/12/2026:
       "a pergunta 12 NÃO pode ser múltipla escolha"). É um nível de
       condição, não um conjunto: a pessoa escolhe a opção que melhor
       descreve o momento dela. "Tenho outro(s) cachorro(s) hoje"
       continua sendo um nível próprio — rotina conhecida e fato de
       convivência — e quem é experiente e também tem cão hoje marca
       "Sou experiente" aqui e conta o cão na pergunta de outros
       animais. Array antigo (da fase múltipla) é reduzido na
       normalização ao valor válido de maior nível, preservando a
       convivência com cães quando "tenho-hoje" estava marcado. */
    id: 'experiencia',
    titulo: 'Qual é a sua experiência com cachorro?',
    ajuda: 'Escolha a opção que melhor descreve você hoje. Raça teimosa ou muito independente pede tutor experiente — e quem já tem cachorro em casa precisa de raça que conviva bem com ele.',
    opcoes: [
      { valor: 'primeiro', rotulo: 'Seria o primeiro', descricao: 'Nunca cuidei de um cachorro meu' },
      { valor: 'ja-tive', rotulo: 'Já tive cachorro', descricao: 'Hoje não tenho, mas conheço o básico da rotina' },
      { valor: 'tenho-hoje', rotulo: 'Tenho outro(s) cachorro(s) hoje', descricao: 'O novo cão vai conviver com quem já mora aí' },
      { valor: 'experiente', rotulo: 'Sou experiente', descricao: 'Já lidei com raça difícil e adestramento' }
    ]
  },
  {
    /* Adestramento (segundo feedback, 23/12/2026): experiência passada
       não é o mesmo que condição presente. Raça teimosa ou de guarda
       forte só lidera para quem declara tempo/vontade/dinheiro para
       adestrar; sem condição, ela é penalizada e o card explica. */
    id: 'adestramento',
    titulo: 'Você teria como adestrar o cachorro?',
    ajuda: 'Vale tempo, vontade e dinheiro juntos. Raça teimosa ou de guarda forte sem adestramento vira problema — e o resultado leva isso a sério.',
    opcoes: [
      { valor: 'profissional', rotulo: 'Posso contratar adestrador', descricao: 'Tenho tempo para acompanhar e orçamento para profissional' },
      { valor: 'por-conta', rotulo: 'Adestro eu mesmo, com dedicação', descricao: 'Estudo, treino todo dia e levo a sério, sem profissional' },
      { valor: 'basico', rotulo: 'Só o básico', descricao: 'Ensino o essencial, mas sem muito tempo nem orçamento' },
      { valor: 'sem-condicoes', rotulo: 'Sem condições de adestrar agora', descricao: 'Nem tempo, nem vontade, nem dinheiro para isso no momento' }
    ]
  },
  {
    id: 'objetivo',
    titulo: 'O que você procura num cachorro?',
    ajuda: 'Marque todas que se aplicam: companhia, alerta, guarda, trabalho e esporte pedem temperamentos diferentes, e o resultado procura quem equilibra o conjunto — sem fingir que algum cão faz tudo perfeito.',
    multipla: true,
    opcoes: [
      { valor: 'companhia', rotulo: 'Companhia', descricao: 'Um parceiro grudado no dia a dia' },
      { valor: 'familia', rotulo: 'Parceiro da família', descricao: 'Conviver bem com crianças, visitas e a casa cheia' },
      { valor: 'alerta', rotulo: 'Alerta', descricao: 'Latir e avisar quando alguém chega ou algo muda' },
      { valor: 'guarda', rotulo: 'Guarda', descricao: 'Proteger a casa e impor respeito a estranho' },
      { valor: 'trabalho', rotulo: 'Trabalho', descricao: 'Cão com função: tarefas, rotina e comando' },
      { valor: 'pastoreio', rotulo: 'Pastoreio', descricao: 'Lidar com rebanho ou viver em ambiente rural' },
      { valor: 'esporte', rotulo: 'Corrida e aventura', descricao: 'Parceiro de corrida, trilha e ar livre' },
      { valor: 'agility', rotulo: 'Agility e obediência', descricao: 'Treino, truques, esporte canino e competição' },
      { valor: 'caca', rotulo: 'Caça', descricao: 'Acompanhar em campo, farejar e buscar' },
      { valor: 'terapia', rotulo: 'Terapia e apoio emocional', descricao: 'Presença calma e sociável (exige seleção e treino próprios)' },
      { valor: 'exposicao', rotulo: 'Exposição', descricao: 'Pista e apresentação (pedigree e padrão não são medidos aqui)' },
      { valor: 'criacao', rotulo: 'Criação responsável', descricao: 'Reprodução planejada (saúde e genética exigem exame próprio)' },
      { valor: 'tudo', rotulo: 'Um pouco de tudo', descricao: 'Companhia, presença e disposição', exclusiva: true }
    ]
  },
  {
    /* Aparência (segundo feedback, 23/12/2026): preferência estética
       ordena, não elimina — ninguém deveria perder a raça perfeita
       para a rotina só pelo visual, nem ganhar uma incompatível só
       porque é bonita. Focinho curto vem com atenção honesta de
       saúde no card, mesmo quando é exatamente o que a pessoa quer. */
    id: 'aparencia',
    titulo: 'Você se importa com a aparência do cachorro?',
    ajuda: 'Marque os visuais que fazem seu olho brilhar. Isso ordena o resultado, mas não elimina raça nenhuma — rotina e bem-estar continuam pesando mais.',
    multipla: true,
    opcoes: [
      { valor: 'lobo', rotulo: 'Parecido com lobo', descricao: 'Tipo primitivo: focinho alongado, orelhas em pé, ar selvagem' },
      { valor: 'focinho-curto', rotulo: 'Focinho curto', descricao: 'Cara achatada e expressiva, tipo Pug e Bulldog' },
      { valor: 'pelo-longo', rotulo: 'Pelo longo ou denso', descricao: 'Pelagem cheia, daquelas que pedem escova' },
      { valor: 'pelo-curto', rotulo: 'Pelo curto', descricao: 'Visual limpo, manutenção simples' },
      { valor: 'orelhas-em-pe', rotulo: 'Orelhas em pé', descricao: 'Orelhas eretas e atentas' },
      { valor: 'visual-fofo', rotulo: 'Visual fofo', descricao: 'Olhos grandes, cara de filhote, vontade de apertar' },
      { valor: 'nao-me-importo', rotulo: 'Não me importo com aparência', descricao: 'O que importa é combinar com a minha vida', exclusiva: true }
    ]
  },
  {
    /* Longevidade (feedback do Thiago em 23/12/2026: "expectativa de
       vida! se a pessoa se importa ou não. e ter essa info nos cards
       tb"). Fica no bloco do desejo, entre aparência e orçamento:
       é preferência sobre a relação, não sobre a rotina. Quem faz
       muita questão ordena por vida longa com peso real; quem não se
       importa tira a dimensão da conta; nunca elimina sozinha —
       raça de vida curta pode ser exatamente a certa para a casa, só
       precisa ser escolha informada (o card sempre mostra a faixa). */
    id: 'longevidade',
    titulo: 'Você se importa com a expectativa de vida do cachorro?',
    ajuda: 'Raça grande e algumas raças específicas vivem menos, em média. É média de raça, não promessa: linhagem, saúde e cuidado pesam muito. A faixa de cada raça aparece nos cards, responda o que responder.',
    opcoes: [
      { valor: 'muita-questao', rotulo: 'Faço muita questão', descricao: 'Quero um companheiro por muitos anos; longevidade pesa de verdade na escolha' },
      { valor: 'prefiro', rotulo: 'Prefiro, mas não é decisivo', descricao: 'Vida longa é bem-vinda, mas não troco o encaixe com a minha rotina por isso' },
      { valor: 'nao-me-importo', rotulo: 'Não me importo', descricao: 'Longevidade não entra na minha decisão' }
    ]
  },
  {
    /* Aceita SRD (decisões do Thiago em 23/12/2026, em duas
       etapas): primeiro a investigação "quais respostas estão
       ativando o SRD no topo?" mostrou o vira-lata em 1º em ~39% de
       4.000 perfis sintéticos e no top-5 em ~89% — ficha sem
       fraqueza registrada (nenhuma nota 1–2), bônus estruturais do
       porte 'variavel' e imunidade a todos os hard filters fazem
       dele um coringa que quase nunca perde; a resposta foi
       perguntar. Depois, no mesmo dia, a decisão final: o SRD não
       aparece nos cards de rankeamento — aparece logo acima, em
       bloco de destaque de adoção, sem posição, sem barrinha e sem
       "saiba mais", para mostrar que o site é responsável diante
       dos muitos cães em abrigos no Brasil. Quem diz "não" não vê
       nem o destaque, sem constrangimento; quem diz "sim" ou
       "tanto faz" vê o bloco acima das raças rankeadas. Fica no
       bloco do desejo, entre longevidade e orçamento: é preferência
       sobre a indicação, não sobre a rotina. */
    id: 'aceitaSrd',
    titulo: 'Você consideraria adotar um vira-lata (SRD)?',
    ajuda: 'SRD é o cachorro sem raça definida, o mais comum do Brasil, adotado em ONG, feira ou direto de quem resgatou. Ele não entra no ranking das raças: aparece num destaque de adoção logo acima do resultado, porque adotando adulto você escolhe tamanho, temperamento e pelagem conhecendo o cão. Se preferir só raças definidas, nem o destaque aparece.',
    opcoes: [
      { valor: 'sim', rotulo: 'Sim, quero ver', descricao: 'Adoção é uma possibilidade real para mim' },
      { valor: 'tanto-faz', rotulo: 'Tanto faz', descricao: 'Pode mostrar o destaque de adoção acima das raças' },
      { valor: 'nao', rotulo: 'Não, só raças definidas', descricao: 'Sem destaque de adoção: só raças com padrão e origem conhecidos' }
    ]
  },
  {
    id: 'orcamento',
    titulo: 'Orçamento mensal para o cachorro (opcional)',
    ajuda: 'Ração, tosa e veterinário: raça grande ou de pelo exigente custa mais. Pode pular.',
    opcoes: [
      { valor: 'apertado', rotulo: 'Apertado', descricao: 'Preciso economizar no custo mensal' },
      { valor: 'medio', rotulo: 'Médio', descricao: 'Gasto normal de cachorro está ok' },
      { valor: 'confortavel', rotulo: 'Confortável', descricao: 'Custo não é o fator decisivo' },
      { valor: 'pular', rotulo: 'Prefiro não responder', descricao: 'Não leva custo em conta no resultado' }
    ]
  }
];

/* =====================================================================
 * 2. PESOS do soft score (desenho, seção 7.2).
 *
 *    Cada dimensão gera uma nota parcial de 0 a 1; o score final é a
 *    média ponderada das dimensões APLICÁVEIS × 100. Dimensão que não
 *    se aplica à pessoa (sem crianças, sem outros animais, orçamento
 *    pulado) sai da conta e os pesos restantes são renormalizados —
 *    ninguém perde ponto por uma característica que não vive.
 *
 *    Rotina e espaço pesam mais (energia, espaço, solidão = 44 de
 *    ~136): é o que decide se o cão cabe na vida real da pessoa.
 *    Porte não pontua mais: virou recorte do resultado (só os
 *    portes marcados aparecem), então pontuar de novo seria
 *    redundante. Aparência ordena com peso moderado, sem
 *    atropelar rotina e bem-estar. Clima pesa 8 (era
 *    bônus leve de 3 quando não havia pergunta de temperatura): com
 *    a cidade declarada, tolerância a calor/frio × exposição
 *    dentro/fora é bem-estar, não detalhe — mas continua abaixo de
 *    rotina e espaço, porque sombra, água, abrigo e horário de
 *    passeio administram parte do problema. Longevidade pesa 12
 *    (acima de aparência e objetivo): para quem declara fazer muita
 *    questão, a diferença entre viver em média 8–10 e 14–16 anos é
 *    emocionalmente maior que qualquer função ou visual — mas a nota
 *    é comprimida para quem só "prefere" e a dimensão sai da conta
 *    para quem não se importa (ver parcialLongevidade). Os valores
 *    são relativos, não percentuais — a renormalização cuida da
 *    escala.
 * ===================================================================== */
var PESOS = {
  espaco: 14,        // porte × moradia (contexto, não prisão)
  dentroFora: 8,     // onde o cão vive × pelo, calor, solidão, porte
  energia: 16,       // energia da raça × exercício oferecido (dois lados)
  solidao: 14,       // tolerância a ficar sozinho × horas sozinho
  criancas: 10,      // sociabilidade com crianças (só se houver crianças)
  outrosAnimais: 8,  // sociabilidade/caça (só se houver outros animais)
  pelo: 10,          // queda de pelo + escovação × tolerância e alergia
  latido: 8,         // latido × necessidade de silêncio
  experiencia: 8,    // facilidade de treino × experiência do tutor
  adestramento: 8,   // teimosia/guarda × condição de adestrar
  objetivo: 10,      // guarda/energia/companhia × o que a pessoa procura
  aparencia: 8,      // visual da raça × preferência estética declarada
  longevidade: 12,   // expectativa de vida × importância declarada (fora da conta se não se importa)
  custo: 6,          // custo mensal × orçamento (só se respondido)
  clima: 8           // clima da cidade × tolerância a calor/frio × dentro/fora
};

/* Diferença até aqui (pontos) em relação ao líder é empate técnico:
   apresentar como ranking de precisão falsa seria desonesto (7.2). */
var MARGEM_EMPATE_TECNICO = 2;

/* Rótulo em palavras da barrinha (desenho, seção 7.3): comprimento +
   número + palavra são o canal principal; a cor é só reforço. */
function rotuloCompatibilidade(score) {
  if (score >= 80) return 'combina muito';
  if (score >= 65) return 'combina bem';
  if (score >= 50) return 'combina parcialmente';
  return 'combina pouco';
}

/* --- Utilidades puras ------------------------------------------------ */
function clamp01(x) { return Math.max(0, Math.min(1, x)); }
/* Escala 1–5 (5 = bom) para 0–1, com piso para não zerar uma raça por
   uma característica só: 1→0,10 · 2→0,325 · 3→0,55 · 4→0,775 · 5→1. */
function normBom(v) { return 0.1 + 0.9 * ((v - 1) / 4); }
/* Escala 1–5 (5 = muito) invertida: 1→1 · 5→0,10. */
function normPouco(v) { return 0.1 + 0.9 * ((5 - v) / 4); }

/* =====================================================================
 * 2.1 NORMALIZAÇÃO das respostas de múltipla escolha.
 *
 *    Perguntas com `multipla: true` aceitam array de valores (o que a
 *    interface envia) ou string única (respostas antigas e testes).
 *    normalizarRespostas devolve uma CÓPIA em que toda pergunta
 *    múltipla vira array sem duplicatas e sem opção exclusiva junto de
 *    outra ("Não" + "Gato(s)" = só "Gato(s)": a marcação concreta
 *    vence a negação). As demais perguntas passam intactas. Todo o
 *    motor abaixo trabalha sobre a cópia normalizada — é isso que
 *    garante que filtro duro dispare por qualquer item marcado e que
 *    nenhuma dimensão puna duas vezes pelo mesmo motivo: cada
 *    dimensão lê o CONJUNTO uma única vez e combina os itens dentro
 *    da própria nota (ver parciais de crianças, outros animais,
 *    alergia via pelo e objetivo). Experiência saiu da múltipla
 *    escolha em 23/12/2026 (pergunta 12 é um nível, não um conjunto);
 *    array antigo dela é reduzido aqui a um valor único.
 * ===================================================================== */
/* Valores antigos de moradia (antes da granularidade de 23/12/2026)
   continuam aceitos e viram o equivalente atual: apartamento grande
   é o amplo de hoje; "casa com quintal" sem tamanho vira quintal
   grande, que era a leitura generosa da v1. */
var ALIASES_MORADIA = {
  'apto-grande': 'apto-amplo',
  'casa-com-quintal': 'casa-quintal-grande'
};
function normalizarRespostas(respostas) {
  var copia = {};
  Object.keys(respostas || {}).forEach(function (k) { copia[k] = respostas[k]; });
  if (ALIASES_MORADIA[copia.moradia]) copia.moradia = ALIASES_MORADIA[copia.moradia];
  /* Perguntas novas são opcionais para respostas antigas/testes:
     ausência vira o padrão neutro de cada uma, sem inventar
     preferência que a pessoa não declarou. */
  /* Sem clima declarado (resposta anterior à pergunta), assume-se
     'quente': é o Brasil majoritário e preserva o comportamento que
     o filtro duro de calor tinha antes da pergunta existir. */
  if (!copia.clima) copia.clima = 'quente';
  if (!copia.portePreferido) copia.portePreferido = ['sem-preferencia'];
  if (!copia.dentroFora) copia.dentroFora = 'ambos';
  if (!copia.adestramento) copia.adestramento = 'basico';
  if (!copia.aparencia) copia.aparencia = ['nao-me-importo'];
  /* Sem longevidade declarada (resposta anterior à pergunta), não se
     inventa preferência: a dimensão sai da conta, como se a pessoa
     tivesse dito que não se importa. */
  if (!copia.longevidade) copia.longevidade = 'nao-me-importo';
  /* Sem aceitaSrd declarado (resposta anterior à pergunta), o SRD
     compete normalmente, como antes de a pergunta existir: ausência
     não é recusa. */
  if (!copia.aceitaSrd) copia.aceitaSrd = 'tanto-faz';
  PERGUNTAS.forEach(function (p) {
    if (!p.multipla) return;
    var bruto = copia[p.id];
    if (bruto === undefined || bruto === null || bruto === '') { copia[p.id] = []; return; }
    var lista = Array.isArray(bruto) ? bruto.slice() : [bruto];
    /* Sem duplicatas, preservando a ordem das opções da pergunta. */
    lista = p.opcoes.map(function (o) { return o.valor; })
      .filter(function (v) { return lista.indexOf(v) !== -1; });
    /* Exclusiva só sobrevive sozinha. */
    var exclusivas = p.opcoes.filter(function (o) { return o.exclusiva; })
      .map(function (o) { return o.valor; });
    if (lista.length > 1) {
      lista = lista.filter(function (v) { return exclusivas.indexOf(v) === -1; });
    }
    copia[p.id] = lista;
  });
  /* Experiência (pergunta 12) é escolha única desde 23/12/2026.
     Resposta antiga em array (fase múltipla) é reduzida ao valor
     válido de maior nível — experiente > tenho-hoje > ja-tive >
     primeiro — que é o que o motor antigo efetivamente lia. Valor
     inválido dentro do array antigo é ignorado se houver um válido;
     array sem nenhum válido fica como veio, para a validação lançar
     o erro claro. */
  var tinhaTenhoHoje = false;
  if (Array.isArray(copia.experiencia)) {
    tinhaTenhoHoje = copia.experiencia.indexOf('tenho-hoje') !== -1;
    var prioridade = ['experiente', 'tenho-hoje', 'ja-tive', 'primeiro'];
    for (var i = 0; i < prioridade.length; i++) {
      if (copia.experiencia.indexOf(prioridade[i]) !== -1) {
        copia.experiencia = prioridade[i];
        break;
      }
    }
  }
  /* "Tenho outro(s) cachorro(s) hoje" também é fato de convivência:
     mesmo se a pergunta de outros animais vier "Não" ou vazia, o cão
     novo vai morar com outro cão, então a dimensão de outros animais
     precisa enxergar 'caes'. Vale para o valor único atual e para o
     array antigo em que "tenho-hoje" veio junto de "experiente" —
     a redução ao nível maior não pode apagar a convivência. */
  if ((copia.experiencia === 'tenho-hoje' || tinhaTenhoHoje) &&
      copia.outrosAnimais.indexOf('caes') === -1) {
    copia.outrosAnimais = copia.outrosAnimais
      .filter(function (v) { return v !== 'nao'; })
      .concat(['caes']);
  }
  return copia;
}
/* Atalhos de leitura do conjunto normalizado. */
function tem(respostas, id, valor) {
  var v = respostas[id];
  return Array.isArray(v) ? v.indexOf(valor) !== -1 : v === valor;
}
/* Alergia efetiva da casa: a mais forte marcada. Marcar leve + forte
   (pessoas diferentes) NÃO soma penalidade: vale só a forte. */
function alergiaEfetiva(respostas) {
  if (tem(respostas, 'alergia', 'forte')) return 'forte';
  if (tem(respostas, 'alergia', 'leve')) return 'leve';
  return 'nao';
}
/* Nível de experiência efetivo a partir do valor único da pergunta
   12 (array antigo já foi reduzido na normalização). "Tenho
   cachorro hoje" conta como 'ja-tive' (rotina conhecida), não como
   'experiente' — conviver com um cão não prova lidar com raça
   difícil. */
function experienciaEfetiva(respostas) {
  if (tem(respostas, 'experiencia', 'experiente')) return 'experiente';
  if (tem(respostas, 'experiencia', 'ja-tive') ||
      tem(respostas, 'experiencia', 'tenho-hoje')) return 'ja-tive';
  return 'primeiro';
}

/* =====================================================================
 * 3. HARD FILTERS (desenho, seção 7.1) — eliminação com motivo em
 *    português. Devolve a lista de motivos (vazia = raça sobrevive).
 *    Uma raça pode acumular mais de um motivo; mostramos todos.
 *
 *    SRD (porte 'variavel') NUNCA é eliminado pela regra de moradia:
 *    porte e energia de um vira-lata variam por indivíduo, e a pessoa
 *    pode escolher um cão adulto do tamanho e temperamento que cabem
 *    na casa dela. As demais regras (alergia, latido etc.) valem pela
 *    característica típica registrada na ficha.
 * ===================================================================== */
function motivosEliminacao(raca, respostasBrutas) {
  var respostas = normalizarRespostas(respostasBrutas);
  var motivos = [];

  /* Moradia × porte, rebalanceado (segundo feedback, 23/12/2026):
     moradia é contexto, não prisão. Apartamento pequeno só elimina
     o inviável de verdade — gigante sempre (não há onde deitar e
     circular), grande/energia máxima apenas quando nem exercício a
     pessoa oferece para compensar. Com 1h ou ritmo esportista, o
     grande em apartamento pequeno sobrevive no ranking, penalizado
     no espaço e com atenção explicada: cobertura, rotina e
     compromisso reais existem, e quem decide é a pessoa informada. */
  if (respostas.moradia === 'apto-pequeno' && raca.porte !== 'variavel') {
    if (raca.porte === 'gigante') {
      motivos.push('Porte gigante em apartamento pequeno: falta espaço físico para o cão se movimentar, deitar e descansar.');
    } else if (raca.porte === 'grande' && respostas.exercicio === 'leve') {
      motivos.push('Porte grande em apartamento pequeno e só com passeio leve: sem espaço em casa nem gasto fora dela, o cão tende a ficar ansioso e destrutivo.');
    } else if (raca.energia >= 5 && respostas.exercicio === 'leve') {
      motivos.push('Energia máxima em apartamento pequeno e só com passeio leve: sem espaço para gastar, o cão tende a ficar ansioso e destrutivo.');
    }
  }

  /* Cão de fora × intolerância extrema ao calor × cidade quente:
     raça que não tolera calor (nota 1 — em geral focinho curto e/ou
     pelo denso) vivendo fora de casa em cidade quente ou muito
     quente é risco de superaquecimento, não preferência. Com a
     pergunta de clima (23/12/2026), o filtro ficou preciso: a mesma
     raça fora de casa em cidade amena, de frio de serra ou fria
     (Samoieda na serra fluminense ou na gaúcha) NÃO é eliminada —
     pontua pelo clima e recebe atenção se caber.
     Dentro ou dentro-e-fora em cidade quente, ela sobrevive com
     penalidade forte e atenção forçada no card, sem veto: sombra,
     água, ambiente ventilado e passeio fora do pico administram,
     embora ar-condicionado não seja premissa. Não há filtro duro
     simétrico para frio: geada com abrigo seco e protegido é
     administrável de um jeito que superaquecimento não é — frio
     penaliza e avisa, não elimina. */
  if (respostas.dentroFora === 'fora' && raca.calor <= 1 &&
      (respostas.clima === 'quente' || respostas.clima === 'muito-quente')) {
    motivos.push('Não tolera calor e viveria fora de casa em cidade quente: risco real de superaquecimento.');
  }

  /* Guarda máxima × primeiro cachorro sem adestramento: segurança
     de quem mora na casa e de quem visita. Com adestrador ou treino
     dedicado declarado, a mesma raça sobrevive — penalizada se a
     experiência for pouca, mas sem veto. */
  if (raca.guarda >= 5 && experienciaEfetiva(respostas) === 'primeiro' &&
      (respostas.adestramento === 'sem-condicoes' || respostas.adestramento === 'basico')) {
    motivos.push('Instinto de guarda máximo para um primeiro cachorro sem adestramento de verdade: risco para visitas e para a própria família.');
  }

  /* Alergia forte × queda de pelo alta: saúde de quem mora na casa. */
  if (alergiaEfetiva(respostas) === 'forte' && raca.peloQueda >= 4) {
    motivos.push('Solta muito pelo, e há alergia forte em casa.');
  }

  /* Bebês × tolerância baixa a crianças ou miniatura frágil.
     Critério deliberado (documentado a pedido do desenho): mini só
     elimina se a tolerância a crianças for baixa (<= 2). Miniatura
     paciente e sociável (Shih Tzu, Maltês e afins, tolerância 4–5)
     NÃO é eliminada só pelo tamanho — entra no ranking, com a
     atenção de fragilidade no card. Já tolerância 1 elimina em
     qualquer porte: bebê não entende limite e a raça não tolera. */
  if (tem(respostas, 'criancas', 'bebes')) {
    if (raca.criancas <= 1) {
      motivos.push('Tolerância muito baixa a crianças, e há bebê em casa.');
    } else if (raca.porte === 'mini' && raca.criancas <= 2) {
      motivos.push('Miniatura frágil e pouco paciente com crianças: risco para o cão e para o bebê.');
    }
  }

  /* Silêncio necessário × latido máximo: conflito com vizinhança. */
  if (respostas.latido === 'silencio' && raca.latido >= 5) {
    motivos.push('Late muito, e você precisa de silêncio onde mora.');
  }

  /* Mais de 8h sozinho × tolerância mínima a solidão. Mesmo quem
     sobrevive recebe o alerta de bem-estar na tela de resultado:
     nenhuma raça resolve 8h+ de solidão diária (desenho, 7.1). */
  if (respostas.solidao === 'mais-8h' && raca.solidao <= 1) {
    motivos.push('Sofre muito ficando sozinho, e ele passaria mais de 8 horas só por dia.');
  }

  return motivos;
}

/* =====================================================================
 * 4. NOTAS PARCIAIS (0–1) por dimensão.
 *    Cada função devolve null quando a dimensão não se aplica à
 *    pessoa (sai da média ponderada). Tabelas explícitas em vez de
 *    fórmula opaca: dá para ler, discutir e ajustar raça a raça.
 * ===================================================================== */

/* Espaço: porte × moradia. 'variavel' (SRD) pontua alto em qualquer
   moradia porque o indivíduo é escolhível; não é 1,00 no apartamento
   pequeno porque a escolha exige critério (adulto, porte conhecido). */
var NOTA_ESPACO = {
  'apto-pequeno':        { mini: 1.00, pequeno: 1.00, medio: 0.70, grande: 0.20, gigante: 0.05, variavel: 0.90 },
  'apto-amplo':          { mini: 1.00, pequeno: 1.00, medio: 0.95, grande: 0.65, gigante: 0.35, variavel: 0.95 },
  'cobertura-terraco':   { mini: 1.00, pequeno: 1.00, medio: 1.00, grande: 0.85, gigante: 0.60, variavel: 1.00 },
  'casa-sem-quintal':    { mini: 1.00, pequeno: 1.00, medio: 1.00, grande: 0.80, gigante: 0.55, variavel: 1.00 },
  'casa-quintal-pequeno':{ mini: 1.00, pequeno: 1.00, medio: 1.00, grande: 0.85, gigante: 0.60, variavel: 1.00 },
  'casa-quintal-grande': { mini: 1.00, pequeno: 1.00, medio: 1.00, grande: 1.00, gigante: 1.00, variavel: 1.00 },
  /* Rural amplo: grande e gigante em casa; mini perde um pouco —
     predador, gado, cerca e distância do veterinário são riscos
     reais para cão muito pequeno solto na área. */
  'chacara-sitio-fazenda': { mini: 0.85, pequeno: 0.95, medio: 1.00, grande: 1.00, gigante: 1.00, variavel: 1.00 }
};
function parcialEspaco(raca, r) {
  var nota = NOTA_ESPACO[r.moradia][raca.porte];
  /* Energia alta em espaço pequeno agrava: porte médio agitado em
     apartamento pequeno sofre mais que o porte sozinho sugere. */
  if (r.moradia === 'apto-pequeno' && raca.porte !== 'variavel' && raca.energia >= 4) {
    nota *= 0.85;
  }
  return clamp01(nota);
}

/* Recorte de porte (feedback do Thiago, 23/12/2026): portes
   específicos marcados são filtro real, não preferência suave.
   Devolve a lista de portes que entram na avaliação, na ordem da
   pergunta, ou null quando todos entram ("sem preferência",
   resposta antiga sem a pergunta ou marcação vazia/inválida já
   saneada pela normalização). Quem chama (recomendar) filtra as
   candidatas ANTES de avaliar: raça de outro porte não aparece
   nos cards, nas próximas 5 nem nas eliminadas — e não recebe
   score, porque não foi avaliada para esta pessoa. Por isso não
   existe mais dimensão portePreferido no soft score: dentro do
   recorte ela seria redundante (todas tirariam a mesma nota) e
   fora dele ninguém aparece para ser punido. */
var PORTES_VALIDOS = ['mini', 'pequeno', 'medio', 'grande', 'gigante'];
function portesSelecionados(respostasBrutas) {
  var r = normalizarRespostas(respostasBrutas);
  var marcados = PORTES_VALIDOS.filter(function (v) {
    return tem(r, 'portePreferido', v);
  });
  return marcados.length ? marcados : null;
}
/* "grande e gigante" a partir da lista de portes do recorte. */
function listaPortes(portes) {
  var nomes = (portes || []).map(function (v) {
    return ROTULO_PORTE[v].replace('porte ', '');
  });
  if (nomes.length <= 1) return nomes[0] || '';
  return nomes.slice(0, -1).join(', ') + ' e ' + nomes[nomes.length - 1];
}
/* Texto discreto do recorte aplicado, exibido no resultado para a
   pessoa entender por que a lista encolheu. Sem recorte, ''. */
function formatarRecortePorte(portes) {
  if (!Array.isArray(portes) || portes.length === 0) return '';
  return 'Mostrando só porte ' + listaPortes(portes) + ', como você escolheu.';
}

/* Dentro/fora de casa: onde o cão vive de verdade.
   - Dentro: queda de pelo é o atrito principal (sofá, roupa, cama).
   - Fora: calor manda (exposição), pelo denso agrava, raça que sofre
     sozinha não vira "cão de quintal" sem custo emocional, miniatura
     solta fora é frágil, e latido fora incomoda vizinho — menos no
     rural, onde distância resolve.
   - Ambos: o cão escolhe o melhor dos dois mundos na maior parte do
     tempo; nota inclinada ao melhor lado, sem fingir perfeição. */
function parcialDentroFora(raca, r) {
  var dentro = clamp01(0.65 + 0.35 * normPouco(raca.peloQueda));
  var fora = 0.30 + 0.70 * normBom(raca.calor);
  if (raca.peloQueda >= 4 && raca.calor <= 2) fora *= 0.80;
  if (raca.solidao <= 2) fora *= 0.85;
  if (raca.porte === 'mini') fora *= 0.80;
  if (raca.latido >= 4 && r.moradia !== 'chacara-sitio-fazenda') fora *= 0.90;
  fora = clamp01(fora);
  if (r.dentroFora === 'dentro') return dentro;
  if (r.dentroFora === 'fora') return fora;
  return clamp01(0.65 * Math.max(dentro, fora) + 0.35 * Math.min(dentro, fora));
}

/* Adestramento: condição presente de treinar × dificuldade real da
   raça (teimosia = treino baixo; risco = guarda alta). Profissional
   contratado resolve quase tudo; treino por conta própria resolve
   bem se a pessoa já é experiente; sem condições, raça teimosa ou de
   guarda forte é penalizada com força — e o card diz por quê. */
var NOTA_ADESTRAMENTO = {
  'profissional':   { 1: 0.90, 2: 0.95, 3: 1.00, 4: 1.00, 5: 1.00 },
  'por-conta':      { 1: 0.60, 2: 0.75, 3: 0.90, 4: 1.00, 5: 1.00 },
  'basico':         { 1: 0.35, 2: 0.55, 3: 0.80, 4: 0.95, 5: 1.00 },
  'sem-condicoes':  { 1: 0.15, 2: 0.35, 3: 0.65, 4: 0.90, 5: 1.00 }
};
function parcialAdestramento(raca, r) {
  var nota = NOTA_ADESTRAMENTO[r.adestramento][raca.treino];
  /* Experiente treinando por conta própria aproxima do profissional. */
  if (r.adestramento === 'por-conta' && experienciaEfetiva(r) === 'experiente') {
    nota = Math.max(nota, NOTA_ADESTRAMENTO['profissional'][raca.treino] - 0.10);
  }
  /* Guarda alta sem treino é o risco que a pergunta existe para
     capturar: penalidade extra conforme a condição declarada. */
  if (raca.guarda >= 4) {
    if (r.adestramento === 'sem-condicoes') nota *= raca.guarda >= 5 ? 0.55 : 0.70;
    else if (r.adestramento === 'basico') nota *= raca.guarda >= 5 ? 0.75 : 0.85;
  }
  return clamp01(nota);
}

/* Aparência: etiquetas de curadoria visual da ficha (campo
   `aparencia`) × preferência declarada. Ordena, nunca elimina.
   Sem preferência ("não me importo"), a dimensão sai da conta.
   SRD pontua bem: dá para escolher um indivíduo com o visual
   desejado — inclusive cara de lobo, comum em vira-lata. */
var ROTULO_APARENCIA = {
  'lobo': 'parecido com lobo', 'focinho-curto': 'focinho curto',
  'pelo-longo': 'pelo longo ou denso', 'pelo-curto': 'pelo curto',
  'orelhas-em-pe': 'orelhas em pé', 'visual-fofo': 'visual fofo'
};
function parcialAparencia(raca, r) {
  var prefs = (Array.isArray(r.aparencia) ? r.aparencia : [r.aparencia])
    .filter(function (v) { return ROTULO_APARENCIA[v] !== undefined; });
  if (prefs.length === 0) return null;
  if (raca.porte === 'variavel') return 0.70;
  var tags = raca.aparencia || [];
  var acertos = prefs.filter(function (v) { return tags.indexOf(v) !== -1; }).length;
  if (acertos === prefs.length) return 1.00;
  if (acertos === 0) return 0.20;
  return clamp01(0.35 + 0.55 * (acertos / prefs.length));
}

/* Energia × exercício, dos DOIS lados: excesso sem gasto vira
   destruição; falta para o esportista vira cão exausto ou machucado. */
var NOTA_ENERGIA = {
  'leve':       { 1: 1.00, 2: 0.95, 3: 0.70, 4: 0.40, 5: 0.15 },
  '1h':         { 1: 0.60, 2: 0.85, 3: 1.00, 4: 0.85, 5: 0.55 },
  'esportista': { 1: 0.25, 2: 0.45, 3: 0.70, 4: 0.95, 5: 1.00 }
};
function parcialEnergia(raca, r) { return NOTA_ENERGIA[r.exercicio][raca.energia]; }

/* Solidão: quem quase nunca deixa o cão só combina até com raça que
   exige companhia (é o que ela quer). No outro extremo, nem a raça
   mais independente tira 1,00 em 'mais-8h' — teto honesto de 0,95. */
var NOTA_SOLIDAO = {
  'quase-nunca': { 1: 1.00, 2: 1.00, 3: 0.95, 4: 0.92, 5: 0.90 },
  'ate-4h':      { 1: 0.45, 2: 0.70, 3: 0.90, 4: 1.00, 5: 1.00 },
  '4-8h':        { 1: 0.15, 2: 0.45, 3: 0.70, 4: 0.90, 5: 1.00 },
  'mais-8h':     { 1: 0.00, 2: 0.30, 3: 0.55, 4: 0.80, 5: 0.95 }
};
function parcialSolidao(raca, r) { return NOTA_SOLIDAO[r.solidao][raca.solidao]; }

/* Crianças: sem crianças, dimensão fora da conta (null). Com bebês,
   miniatura que sobreviveu ao filtro ainda perde um pouco pela
   fragilidade física (pisão, queda do colo) — atenção, não veto. */
function parcialCriancas(raca, r) {
  var bebes = tem(r, 'criancas', 'bebes');
  var maiores = tem(r, 'criancas', 'maiores');
  if (!bebes && !maiores) return null;
  /* Bebê + criança maior: manda o critério mais exigente (bebê).
     A nota é uma só — marcar os dois não pune duas vezes. */
  var nota = normBom(raca.criancas);
  if (bebes && raca.porte === 'mini') nota *= 0.90;
  if (bebes && raca.porte === 'gigante') nota *= 0.92;
  return clamp01(nota);
}

/* Outros animais: cães usam a sociabilidade com cães; gatos combinam
   tolerância a gatos com instinto de caça baixo; bicho pequeno é
   quase só instinto de caça (presa em potencial). */
function parcialOutrosAnimais(raca, r) {
  var subnotas = [];
  if (tem(r, 'outrosAnimais', 'caes')) subnotas.push(normBom(raca.caes));
  if (tem(r, 'outrosAnimais', 'gatos')) {
    subnotas.push(clamp01(0.7 * normBom(raca.gatos) + 0.3 * normPouco(raca.caca)));
  }
  if (tem(r, 'outrosAnimais', 'outros')) {
    subnotas.push(clamp01(0.7 * normPouco(raca.caca) + 0.3 * normBom(raca.gatos)));
  }
  if (subnotas.length === 0) return null;
  if (subnotas.length === 1) return subnotas[0];
  /* Vários animais: a convivência é tão boa quanto o elo mais fraco,
     mas sem somar punições — média inclinada ao mínimo, dentro do
     mesmo peso da dimensão. Gato + bicho pequeno compartilham o
     instinto de caça nas subnotas e mesmo assim a dimensão conta
     uma vez só no score. */
  var media = subnotas.reduce(function (a, b) { return a + b; }, 0) / subnotas.length;
  var minima = Math.min.apply(null, subnotas);
  return clamp01(0.4 * media + 0.6 * minima);
}

/* Pelo: carga de manutenção = média de queda de pelo e escovação.
   Quem adora cuidar não é punido por raça exigente (nem premiado por
   raça prática: cuidar faz parte do prazer). Alergia multiplica:
   leve penaliza conforme a queda; forte penaliza forte mesmo nas
   raças que sobreviveram ao filtro (queda <= 3). */
function parcialPelo(raca, r) {
  var carga = (raca.peloQueda + raca.escovacao) / 2; /* 1–5 */
  var nota;
  if (r.pelo === 'praticidade') nota = 1 - 0.22 * (carga - 1);      /* carga 5 → 0,12 */
  else if (r.pelo === 'normal') nota = 1 - 0.12 * (carga - 1);      /* carga 5 → 0,52 */
  else nota = carga <= 1.5 ? 0.85 : (carga >= 4.5 ? 0.95 : 1.00);   /* adoro-cuidar */
  var alergia = alergiaEfetiva(r);
  if (alergia === 'leve') nota *= 1 - 0.12 * (raca.peloQueda - 1);
  if (alergia === 'forte') nota *= 1 - 0.25 * (raca.peloQueda - 1);
  return clamp01(nota);
}

/* Latido: sem problema de vizinhança, latido não penaliza ninguém
   (nota 1 para todos; o texto do card é que diferencia). */
var NOTA_LATIDO = {
  'silencio':     { 1: 1.00, 2: 0.90, 3: 0.65, 4: 0.35, 5: 0.10 },
  'normal':       { 1: 1.00, 2: 1.00, 3: 0.90, 4: 0.65, 5: 0.40 },
  'sem-problema': { 1: 1.00, 2: 1.00, 3: 1.00, 4: 1.00, 5: 1.00 }
};
function parcialLatido(raca, r) { return NOTA_LATIDO[r.latido][raca.latido]; }

/* Experiência × facilidade de treino: tutor experiente não é punido
   por raça teimosa (piso 0,85); primeiro cão é fortemente guiado
   para raça que aprende fácil. */
var NOTA_EXPERIENCIA = {
  'primeiro':    { 1: 0.20, 2: 0.45, 3: 0.70, 4: 0.90, 5: 1.00 },
  'ja-tive':     { 1: 0.50, 2: 0.70, 3: 0.90, 4: 1.00, 5: 1.00 },
  'experiente':  { 1: 0.85, 2: 0.90, 3: 0.95, 4: 1.00, 5: 1.00 }
};
function parcialExperiencia(raca, r) { return NOTA_EXPERIENCIA[experienciaEfetiva(r)][raca.treino]; }

/* Objetivo (pergunta 10, múltipla escolha ampliada em 23/12/2026):
   cada função desejada tem uma leitura própria a partir das
   características que a ficha JÁ tem (guarda, caça, energia, treino,
   sociabilidade, latido, escovação) — nenhuma nota nova foi inventada
   nas fichas. Limites honestos: exposição e criação responsável não
   são medidos pela ficha (pedigree, padrão, saúde e genética não
   estão nela); a nota dessas duas opções reflete só manejo, treino e
   temperamento estável, e o texto do card diz isso. Terapia idem:
   presença calma e sociável, sem prometer cão de assistência.
   Marcar várias funções combina as leituras com inclinação ao elo
   mais fraco (quem quer companhia E guarda precisa das duas), dentro
   do mesmo peso da dimensão — não é soma de punições. */
var ROTULO_OBJETIVO = {
  companhia: 'companhia', familia: 'parceiro da família', alerta: 'alerta',
  guarda: 'guarda', trabalho: 'trabalho', pastoreio: 'pastoreio',
  esporte: 'corrida e aventura', agility: 'agility e obediência',
  caca: 'caça', terapia: 'terapia e apoio emocional',
  exposicao: 'exposição', criacao: 'criação responsável',
  tudo: 'um pouco de tudo'
};
function notasObjetivo(raca) {
  var presencaPorte = { mini: 0.60, pequeno: 0.80, medio: 0.95, grande: 1.00, gigante: 1.00, variavel: 0.90 }[raca.porte];
  var sociavel = normBom((raca.criancas + raca.caes) / 2);
  var companhia = clamp01(0.55 * sociavel + 0.45 * (1 - 0.15 * (raca.guarda - 1)));
  var guarda = clamp01(normBom(raca.guarda) * presencaPorte);
  var esporte = clamp01(0.85 * NOTA_ENERGIA['esportista'][raca.energia] + 0.15 * normBom(raca.calor));
  /* Energia "de função": trabalho/pastoreio/agility/caça pedem fôlego
     sem exigir o extremo do corredor; terapia pede o contrário. */
  var energiaFuncao = { 1: 0.20, 2: 0.50, 3: 0.80, 4: 1.00, 5: 0.95 }[raca.energia];
  /* Pastoreio/agility/caça pedem fôlego de verdade: energia 3 é
     pouco, não "quase lá". E latido/caça usam escala direta (sem o
     piso de normBom) para a função marcada diferenciar de verdade,
     mesmo com o peso moderado da dimensão objetivo. */
  var energiaIntensa = { 1: 0.05, 2: 0.25, 3: 0.55, 4: 0.90, 5: 1.00 }[raca.energia];
  var latidoDireto = 0.05 + 0.90 * ((raca.latido - 1) / 4);
  var cacaDireta = 0.05 + 0.90 * ((raca.caca - 1) / 4);
  var energiaCalma = { 1: 1.00, 2: 1.00, 3: 0.80, 4: 0.45, 5: 0.20 }[raca.energia];
  return {
    companhia: companhia,
    familia: clamp01(0.65 * normBom(raca.criancas) + 0.35 * sociavel),
    alerta: clamp01(0.65 * latidoDireto + 0.35 * normBom(raca.guarda)),
    guarda: guarda,
    trabalho: clamp01(0.45 * normBom(raca.treino) + 0.35 * energiaFuncao + 0.20 * normBom(raca.guarda)),
    pastoreio: clamp01(0.40 * normBom(raca.treino) + 0.35 * energiaIntensa + 0.25 * cacaDireta),
    esporte: esporte,
    agility: clamp01(0.55 * normBom(raca.treino) + 0.45 * energiaIntensa),
    caca: clamp01(0.70 * cacaDireta + 0.30 * energiaIntensa),
    terapia: clamp01(0.40 * sociavel + 0.30 * energiaCalma + 0.30 * normPouco(raca.latido)),
    exposicao: clamp01(0.45 * normBom(raca.treino) + 0.35 * normBom(raca.escovacao) + 0.20 * sociavel),
    criacao: clamp01(0.50 * sociavel + 0.50 * normBom(raca.treino)),
    tudo: clamp01((companhia + guarda + esporte) / 3)
  };
}
function parcialObjetivo(raca, r) {
  var notas = notasObjetivo(raca);
  /* Contexto de moradia (complemento de 23/12/2026): área rural ampla
     potencializa função de verdade — trabalho, pastoreio, guarda e
     caça têm onde acontecer; quintal pequeno e apartamento fazem o
     contrário com pastoreio/trabalho, que viram promessa sem campo.
     Ajuste moderado e só nessas funções: companhia e família não
     dependem de hectare. */
  var rural = r.moradia === 'chacara-sitio-fazenda';
  var semCampo = r.moradia === 'apto-pequeno' || r.moradia === 'apto-amplo' ||
    r.moradia === 'casa-sem-quintal' || r.moradia === 'casa-quintal-pequeno';
  ['trabalho', 'pastoreio', 'guarda', 'caca'].forEach(function (f) {
    if (rural) notas[f] = clamp01(notas[f] + (1 - notas[f]) * 0.25);
  });
  if (semCampo) {
    notas.pastoreio = clamp01(notas.pastoreio * 0.70);
    notas.trabalho = clamp01(notas.trabalho * 0.85);
  }
  var marcados = (Array.isArray(r.objetivo) ? r.objetivo : [r.objetivo])
    .filter(function (v) { return notas[v] !== undefined; });
  if (marcados.length === 0) return null;
  if (marcados.length === 1) return notas[marcados[0]];
  var valores = marcados.map(function (v) { return notas[v]; });
  var media = valores.reduce(function (a, b) { return a + b; }, 0) / valores.length;
  return clamp01(0.5 * media + 0.5 * Math.min.apply(null, valores));
}

/* Custo × orçamento: só entra se a pessoa respondeu (não 'pular').
   Orçamento confortável praticamente não penaliza. */
var NOTA_CUSTO = {
  'apertado':    { 1: 1.00, 2: 0.85, 3: 0.60, 4: 0.35, 5: 0.15 },
  'medio':       { 1: 1.00, 2: 1.00, 3: 0.90, 4: 0.65, 5: 0.40 },
  'confortavel': { 1: 1.00, 2: 1.00, 3: 1.00, 4: 0.95, 5: 0.90 }
};
function parcialCusto(raca, r) {
  if (!r.orcamento || r.orcamento === 'pular') return null;
  return NOTA_CUSTO[r.orcamento][raca.custo];
}

/* Clima da cidade × tolerância da raça × exposição (feedback
   "TEMPERATURA da cidade onde mora!", 23/12/2026). Substitui o
   antigo bônus leve de calor, que tratava o Brasil como um clima só.
   Duas leituras da ficha, combinadas por produto (as duas precisam
   passar; uma não compensa a outra):
   - tolerância a CALOR manda em cidade quente/muito quente e quase
     não importa em cidade fria;
   - tolerância a FRIO (campo novo das fichas, mesma síntese
     editorial do calor) manda em cidade fria e quase não importa
     em cidade quente.
   A faixa "frio de serra" (serra fluminense e similares, feedback
   de 23/12/2026) interpola entre o ameno e o frio com geada nas
   duas leituras: verão ameno ainda cobra alguma coisa de quem não
   tolera calor (nota 1 fica em 0,75, não nos 0,90 do frio com
   geada), e as noites geladas cobram de verdade de quem não tolera
   frio (nota 1 fica em 0,35 — bem abaixo dos 0,70 do ameno, sem
   chegar aos 0,10 da geada rotineira). Com a exposição, Chihuahua
   fora de casa na serra fluminense cai para ~0,22 (atenção forçada
   no card, sem eliminação) e Samoieda fora fica em ~0,70 (o pelo
   denso ainda sente o verão ameno, sem drama).
   Depois, a exposição dentro/fora escala a PENALIDADE: fora de casa
   amplifica (sem escapatória do clima), dentro amortece sem apagar
   (ar-condicionado não é premissa: passeio, quintal e dia de calor
   extremo continuam existindo), dentro-e-fora fica no meio. Piso de
   0,05: a dimensão pesa, mas não zera uma raça sozinha — quem zera
   é o filtro duro, e só no caso de risco real. */
var NOTA_CLIMA_CALOR = {
  'muito-quente': { 1: 0.05, 2: 0.25, 3: 0.55, 4: 0.85, 5: 1.00 },
  'quente':       { 1: 0.20, 2: 0.45, 3: 0.75, 4: 0.95, 5: 1.00 },
  'ameno':        { 1: 0.55, 2: 0.75, 3: 0.90, 4: 1.00, 5: 1.00 },
  'frio-serra':   { 1: 0.75, 2: 0.88, 3: 0.96, 4: 1.00, 5: 1.00 },
  'frio':         { 1: 0.90, 2: 0.95, 3: 1.00, 4: 1.00, 5: 1.00 }
};
var NOTA_CLIMA_FRIO = {
  'muito-quente': { 1: 1.00, 2: 1.00, 3: 1.00, 4: 1.00, 5: 1.00 },
  'quente':       { 1: 0.95, 2: 1.00, 3: 1.00, 4: 1.00, 5: 1.00 },
  'ameno':        { 1: 0.70, 2: 0.85, 3: 0.95, 4: 1.00, 5: 1.00 },
  'frio-serra':   { 1: 0.35, 2: 0.60, 3: 0.82, 4: 0.95, 5: 1.00 },
  'frio':         { 1: 0.10, 2: 0.35, 3: 0.65, 4: 0.90, 5: 1.00 }
};
var FATOR_EXPOSICAO_CLIMA = { dentro: 0.80, ambos: 1.00, fora: 1.20 };
function parcialClima(raca, r) {
  /* Ficha antiga sem 'frio' (ou sintética de teste): 3 neutro, sem
     inventar tolerância que ninguém registrou. */
  var frio = raca.frio >= 1 && raca.frio <= 5 ? raca.frio : 3;
  var nota = NOTA_CLIMA_CALOR[r.clima][raca.calor] * NOTA_CLIMA_FRIO[r.clima][frio];
  var fator = FATOR_EXPOSICAO_CLIMA[r.dentroFora] || 1.00;
  return clamp01(Math.max(0.05, 1 - (1 - nota) * fator));
}

/* Longevidade (feedback do Thiago, 23/12/2026): expectativa de vida
   típica da ficha (vidaAnos) × importância declarada.
   - 'nao-me-importo' (ou resposta antiga sem a pergunta): null, a
     dimensão sai da conta — a faixa continua visível no card.
   - 'muita-questao': nota cheia a partir do ponto médio da faixa,
     mapeado de 7 anos (piso, nota 0,10) a 16 anos (topo da base,
     nota 1,00). Na base atual isso separa de verdade: Bernês/Dogue
     Alemão (7–10, média 8,5) ≈ 0,17; Golden (10–12) ≈ 0,44; Shiba
     (13–16) ≈ 0,83; Poodle pequeno (14–18) = 1,00.
   - 'prefiro': a mesma nota comprimida para 0,60–1,00 — ordena a
     favor de vida longa sem punir quem combina em todo o resto.
   Nunca elimina: vida curta é escolha informada, não veto. Ficha
   sem vidaAnos válido sai da conta em vez de inventar faixa. */
function mediaVidaAnos(raca) {
  var v = raca && raca.vidaAnos;
  if (!Array.isArray(v) || v.length < 2 ||
      !(v[0] > 0) || !(v[1] >= v[0])) return null;
  return (v[0] + v[1]) / 2;
}
function formatarVidaAnos(raca) {
  if (mediaVidaAnos(raca) === null) return '';
  var v = raca.vidaAnos;
  return v[0] === v[1] ? v[0] + ' anos' : v[0] + '–' + v[1] + ' anos';
}

/* Origem (país) da raça, exibida no card a pedido do Thiago
   (23/12/2026): informação para decidir, não critério — o
   formulário não pergunta preferência de país, então origem NÃO
   entra em nenhuma dimensão do score (decisão em
   docs/decisoes.md). Texto vem da ficha (país do padrão citado em
   fontes; disputada/compartilhada nomeia os dois lados e vem
   marcada em estimativas). Ficha sem origem válida devolve ''
   e o card simplesmente não mostra a linha. */
function formatarOrigem(raca) {
  var o = raca && raca.origem;
  if (typeof o !== 'string' || !o.trim()) return '';
  return 'Origem: ' + o.trim();
}
function parcialLongevidade(raca, r) {
  if (r.longevidade !== 'muita-questao' && r.longevidade !== 'prefiro') return null;
  var media = mediaVidaAnos(raca);
  if (media === null) return null;
  var nota = clamp01(Math.max(0.10, (media - 7) / 9));
  if (r.longevidade === 'prefiro') nota = 0.60 + 0.40 * nota;
  return clamp01(nota);
}

/* Mapa dimensão → função parcial, na ordem de leitura do card. */
var PARCIAIS = {
  espaco: parcialEspaco,
  dentroFora: parcialDentroFora,
  energia: parcialEnergia,
  solidao: parcialSolidao,
  criancas: parcialCriancas,
  outrosAnimais: parcialOutrosAnimais,
  pelo: parcialPelo,
  latido: parcialLatido,
  experiencia: parcialExperiencia,
  adestramento: parcialAdestramento,
  objetivo: parcialObjetivo,
  aparencia: parcialAparencia,
  longevidade: parcialLongevidade,
  custo: parcialCusto,
  clima: parcialClima
};

/* =====================================================================
 * 5. TEXTOS de prós e atenções (português de leigo).
 *    Cada dimensão sabe dizer o lado bom e o lado de atenção de forma
 *    VERDADEIRA para o valor real da característica — mesmo quando a
 *    dimensão entra como "atenção" só por ser a menor nota de uma raça
 *    ótima, o texto continua honesto (cuidado de rotina, não defeito
 *    inventado). A seleção (quais dimensões viram pró/atenção) está em
 *    montarProsEAtencoes, a partir das maiores/menores parciais.
 * ===================================================================== */
var ROTULO_PORTE = {
  mini: 'porte mini', pequeno: 'porte pequeno', medio: 'porte médio',
  grande: 'porte grande', gigante: 'porte gigante', variavel: 'porte variável'
};

var TEXTOS = {
  espaco: {
    pro: function (raca, r) {
      if (raca.porte === 'variavel') {
        return 'É SRD (vira-lata): dá para escolher um indivíduo adulto do porte e do temperamento que cabem na sua casa.';
      }
      if (r.moradia === 'chacara-sitio-fazenda') return 'O ' + ROTULO_PORTE[raca.porte] + ' tem área rural de sobra para viver e trabalhar.';
      if (r.moradia === 'casa-quintal-grande' || r.moradia === 'cobertura-terraco') return 'O ' + ROTULO_PORTE[raca.porte] + ' aproveita bem a sua área externa.';
      return 'O ' + ROTULO_PORTE[raca.porte] + ' cabe bem no seu espaço.';
    },
    atencao: function (raca, r) {
      if (raca.porte === 'variavel') return 'Como o porte varia, escolha um cão adulto já com tamanho definido.';
      if (raca.porte === 'mini' && r.moradia === 'chacara-sitio-fazenda') return 'Miniatura em área rural pede cerca segura e supervisão: predador, gado e fuga são riscos reais.';
      if ((raca.porte === 'grande' || raca.porte === 'gigante') && r.moradia === 'apto-pequeno') {
        return 'É um cão ' + (raca.porte === 'gigante' ? 'gigante' : 'grande') + ' em apartamento pequeno: só funciona com o exercício diário que você declarou, sem falhar — e um canto de descanso só dele.';
      }
      if (raca.porte === 'grande' || raca.porte === 'gigante') return 'É um cão ' + (raca.porte === 'gigante' ? 'gigante' : 'grande') + ': precisa de espaço para circular, deitar e descansar.';
      return 'Confira se há um canto tranquilo para ele descansar longe da circulação.';
    }
  },
  dentroFora: {
    pro: function (raca, r) {
      if (r.dentroFora === 'fora') return 'Aguenta bem viver fora de casa, com abrigo, sombra e água sempre.';
      if (r.dentroFora === 'dentro') return 'Combina com vida dentro de casa, perto da família.';
      return 'Se adapta bem a circular entre dentro e fora de casa.';
    },
    atencao: function (raca, r) {
      if (r.dentroFora === 'fora' && raca.calor <= 2) return 'Sofre com calor vivendo fora: sombra de verdade, água fresca e abrigo ventilado são inegociáveis.';
      if (r.dentroFora === 'fora' && raca.solidao <= 2) return 'Não é cão para ficar isolado no quintal: sofre sem companhia, mesmo com espaço.';
      if (r.dentroFora === 'fora' && raca.porte === 'mini') return 'Miniatura fora de casa é frágil: cerca segura, abrigo protegido e supervisão.';
      if (r.dentroFora === 'dentro' && raca.peloQueda >= 4) return 'Solta muito pelo dentro de casa: sofá, cama e roupa vão contar essa história.';
      return 'Onde quer que ele fique, abrigo, água e convívio diário são o mínimo.';
    }
  },
  energia: {
    pro: function (raca, r) {
      if (r.exercicio === 'leve') return 'Energia baixa a moderada: passeio leve dá conta do recado.';
      if (r.exercicio === 'esportista') return 'Energia de sobra para acompanhar seu ritmo esportista.';
      return 'Energia na medida de um passeio caprichado por dia.';
    },
    atencao: function (raca, r) {
      if (raca.energia >= 4 && r.exercicio === 'leve') return 'É bem agitado para passeio leve: sem gasto de energia, tende a aprontar em casa.';
      if (raca.energia <= 2 && r.exercicio === 'esportista') return 'Não acompanha ritmo esportista: forçar pode machucar articulação e coração.';
      if (raca.energia >= 5) return 'Energia máxima: dia sem exercício vira destruição ou ansiedade.';
      return 'A energia dele pede rotina de passeio consistente, faça chuva ou sol.';
    }
  },
  solidao: {
    pro: function (raca, r) {
      if (r.solidao === 'quase-nunca' && raca.solidao <= 2) return 'Adora companhia — e na sua casa quase sempre tem alguém.';
      return 'Fica bem sozinho por algumas horas, sem sofrer.';
    },
    atencao: function (raca) {
      if (raca.solidao <= 2) return 'Sofre ficando sozinho: treino gradual e enriquecimento do ambiente são essenciais.';
      return 'Mesmo tolerando ficar só, precisa de companhia e rotina previsível.';
    }
  },
  criancas: {
    pro: function (raca, r) {
      if (tem(r, 'criancas', 'bebes') && tem(r, 'criancas', 'maiores')) {
        return 'Paciente e sociável com crianças, do bebê à criança maior.';
      }
      return 'Paciente e sociável com crianças.';
    },
    atencao: function (raca, r) {
      if (raca.porte === 'mini' && tem(r, 'criancas', 'bebes')) return 'É miniatura e frágil: bebê precisa de supervisão para não machucar o cão sem querer.';
      if (raca.criancas <= 2) return 'Pouca paciência com criança: convivência pede supervisão e limites claros.';
      return 'Como todo cão, convivência com criança pede supervisão de adulto.';
    }
  },
  outrosAnimais: {
    pro: function (raca, r) {
      var partes = [];
      if (tem(r, 'outrosAnimais', 'caes')) partes.push('costuma se dar bem com outros cachorros');
      if (tem(r, 'outrosAnimais', 'gatos')) partes.push('tende a respeitar gatos da casa');
      if (tem(r, 'outrosAnimais', 'outros')) partes.push('tem instinto de caça baixo para bichos pequenos');
      if (partes.length === 0) return 'Convive bem com outros animais.';
      var texto = partes.join(', ');
      return texto.charAt(0).toUpperCase() + texto.slice(1) + ', com apresentação cuidadosa.';
    },
    atencao: function (raca, r) {
      var temPresa = tem(r, 'outrosAnimais', 'gatos') || tem(r, 'outrosAnimais', 'outros');
      if (raca.caca >= 4 && temPresa) return 'Instinto de caça alto: gato e bicho pequeno podem virar presa aos olhos dele.';
      if (tem(r, 'outrosAnimais', 'caes') && raca.caes <= 2) {
        return tem(r, 'experiencia', 'tenho-hoje')
          ? 'Nem sempre aceita outro cachorro: com o cão que você já tem, apresentação lenta e supervisionada é essencial.'
          : 'Nem sempre aceita outro cachorro: apresentação lenta e supervisionada.';
      }
      return 'Apresentação a outro animal deve ser gradual, nunca de uma vez.';
    }
  },
  pelo: {
    pro: function (raca) {
      if (raca.peloQueda <= 2 && raca.escovacao <= 2) return 'Solta pouco pelo e pede pouca escovação: manutenção prática.';
      if (raca.escovacao >= 4) return 'Pelo que recompensa quem gosta de escovar e cuidar.';
      return 'Manutenção do pelo sem exagero para a sua rotina.';
    },
    atencao: function (raca) {
      if (raca.peloQueda >= 4) return 'Solta bastante pelo: roupa, sofá e aspirador vão sentir.';
      if (raca.escovacao >= 4) return 'Pede escovação frequente (e tosa, conforme o corte) para não embolar.';
      return 'Mesmo soltando pouco pelo, escovação de rotina mantém pele e pelo saudáveis.';
    }
  },
  latido: {
    pro: function (raca) {
      if (raca.latido <= 2) return 'Late pouco: bom para vizinhança perto.';
      return 'Latido dentro do que a sua moradia tolera.';
    },
    atencao: function (raca) {
      if (raca.latido >= 4) return 'Late bastante: avisa visita, barulho e movimento na rua.';
      return 'Qualquer cão pode latir com campainha e visita; treino ajuda.';
    }
  },
  experiencia: {
    pro: function (raca, r) {
      if (raca.treino >= 4) return 'Aprende fácil: bom para quem está começando.';
      if (tem(r, 'experiencia', 'tenho-hoje')) return 'Você já vive a rotina de ter cachorro: o treino dele é administrável.';
      return 'Com a sua experiência, o treino dele é administrável.';
    },
    atencao: function (raca, r) {
      if (raca.treino <= 2) return 'Teimoso ou independente no treino: pede paciência, constância e reforço positivo.';
      if (tem(r, 'experiencia', 'tenho-hoje')) return 'Com outro cão em casa, treine também separado: cada um precisa da sua rotina e atenção.';
      return 'Educação básica desde filhote (ou desde a adoção) evita problema depois.';
    }
  },
  objetivo: {
    pro: function (raca, r) {
      var notas = notasObjetivo(raca);
      var marcados = (Array.isArray(r.objetivo) ? r.objetivo : [r.objetivo])
        .filter(function (v) { return notas[v] !== undefined; });
      var fortes = marcados.filter(function (v) { return notas[v] >= 0.70; })
        .map(function (v) { return ROTULO_OBJETIVO[v]; });
      if (fortes.length) {
        return 'Combina com o que você procura: ' + fortes.join(', ') + '.';
      }
      return 'Perfil próximo do que você procura num cachorro.';
    },
    atencao: function (raca, r) {
      var notas = notasObjetivo(raca);
      var marcados = (Array.isArray(r.objetivo) ? r.objetivo : [r.objetivo])
        .filter(function (v) { return notas[v] !== undefined; });
      /* Ressalvas que a ficha não mede vêm primeiro: são o limite
         honesto da indicação, não defeito da raça. */
      if (marcados.indexOf('criacao') !== -1) {
        return 'Criação responsável não se decide por esta ficha: exige exames de saúde, genética, pedigree e acompanhamento veterinário.';
      }
      if (marcados.indexOf('exposicao') !== -1) {
        return 'Exposição não se decide por esta ficha: pedigree, padrão da raça e linhagem precisam de avaliação própria.';
      }
      if (marcados.indexOf('terapia') !== -1 && notas.terapia >= 0.70) {
        return 'Para terapia, temperamento calmo ajuda, mas seleção individual e treino profissional são indispensáveis.';
      }
      var fracos = marcados.filter(function (v) { return notas[v] <= 0.45; })
        .map(function (v) { return ROTULO_OBJETIVO[v]; });
      if (fracos.length) {
        return 'Não é o forte dele: ' + fracos.join(', ') + '.';
      }
      return 'Nenhum cão faz tudo perfeito; o temperamento individual também conta.';
    }
  },
  adestramento: {
    pro: function (raca, r) {
      if (r.adestramento === 'profissional') return 'Com adestrador contratado, a educação dele fica bem encaminhada.';
      if (raca.treino >= 4) return 'Aprende fácil: não exige adestramento pesado para conviver bem.';
      return 'Com a dedicação que você declarou, o treino dele é viável.';
    },
    atencao: function (raca, r) {
      if (raca.guarda >= 4 && (r.adestramento === 'sem-condicoes' || r.adestramento === 'basico')) {
        return 'Guarda forte sem adestramento de verdade é risco: socialização e comando precisam entrar no plano (e no orçamento).';
      }
      if (raca.treino <= 2) return 'Teimoso no treino: sem constância diária, ele aprende a mandar na casa.';
      return 'Educação básica desde o início evita problema depois, mesmo em raça fácil.';
    }
  },
  aparencia: {
    pro: function (raca, r) {
      var prefs = (Array.isArray(r.aparencia) ? r.aparencia : [r.aparencia])
        .filter(function (v) { return ROTULO_APARENCIA[v] !== undefined; });
      var tags = raca.aparencia || [];
      var acertos = prefs.filter(function (v) { return tags.indexOf(v) !== -1; })
        .map(function (v) { return ROTULO_APARENCIA[v]; });
      if (raca.porte === 'variavel') return 'Entre os SRDs há indivíduos de todo visual — inclusive o que você procura.';
      if (acertos.length) return 'Tem o visual que você procura: ' + acertos.join(', ') + '.';
      return 'Visual próximo do que você procura.';
    },
    atencao: function (raca) {
      if ((raca.aparencia || []).indexOf('focinho-curto') !== -1) {
        return 'Focinho curto cobra preço em saúde: respiração, ronco, intolerância a calor e risco maior em anestesia. Escolha criador responsável e prepare o bolso para acompanhamento veterinário.';
      }
      return 'Aparência é o que menos importa no dia a dia: temperamento e rotina pesam mais que o visual.';
    }
  },
  longevidade: {
    pro: function (raca) {
      var faixa = formatarVidaAnos(raca);
      if (raca.porte === 'variavel') {
        return 'Expectativa de vida típica de ' + faixa + ' — em SRD varia muito por porte e indivíduo, então conhecer o cão adulto e o histórico dele ajuda mais que a média.';
      }
      if (mediaVidaAnos(raca) >= 13) {
        return 'Expectativa de vida longa para um cão: em média ' + faixa + '. Mais anos de companhia, se a saúde ajudar.';
      }
      return 'Expectativa de vida de ' + faixa + ', na média das raças da base.';
    },
    atencao: function (raca, r) {
      var faixa = formatarVidaAnos(raca);
      if (raca.porte === 'variavel') {
        return 'A faixa típica de ' + faixa + ' é estimativa ampla: em SRD, porte, saúde e histórico do indivíduo mandam mais que a média.';
      }
      if (mediaVidaAnos(raca) <= 10) {
        return 'Expectativa de vida curta para um cão: em média ' + faixa + '. É média de raça, não promessa — linhagem, peso, saúde e cuidado veterinário pesam muito' +
          (r.longevidade === 'muita-questao'
            ? ' — mas, para quem faz muita questão de longevidade, é o ponto fraco dele.'
            : '.');
      }
      return 'Expectativa de vida de ' + faixa + ' é média de raça, não promessa: indivíduo, linhagem e cuidado pesam tanto quanto a raça.';
    }
  },
  custo: {
    pro: function (raca) {
      if (raca.custo <= 2) return 'Custo mensal tende a ser dos mais baixos.';
      return 'Custo mensal compatível com o orçamento que você indicou.';
    },
    atencao: function (raca) {
      if (raca.custo >= 4) return 'Custo mensal alto entre as raças da base: ração, tosa e veterinário pesam.';
      return 'Reserve uma margem para veterinário e imprevistos de saúde.';
    }
  },
  clima: {
    pro: function (raca, r) {
      if ((r.clima === 'muito-quente' || r.clima === 'quente') && raca.calor >= 4) {
        return 'Lida bem com o calor da sua cidade' +
          (r.clima === 'muito-quente' ? ', mesmo sendo quente o ano todo.' : '.');
      }
      if (r.clima === 'frio' && (raca.frio || 3) >= 4) {
        return 'Pelagem e constituição para o frio da sua cidade: geada não é problema para ele.';
      }
      if (r.clima === 'frio-serra' && (raca.frio || 3) >= 4) {
        return 'Pelagem e constituição combinam com o frio de serra da sua cidade: casaco natural para as noites geladas.';
      }
      if (r.clima === 'ameno') return 'O clima ameno da sua cidade combina bem com ele.';
      return 'O clima da sua cidade não é obstáculo para ele.';
    },
    atencao: function (raca, r) {
      var frio = raca.frio || 3;
      if ((r.clima === 'muito-quente' || r.clima === 'quente') && raca.calor <= 2) {
        return 'Na sua cidade quente, ele sofre com calor' +
          (raca.peloQueda >= 4 ? ' — o pelo denso pede' : ': pede') +
          ' sombra, água fresca, ambiente ventilado e passeio fora do pico de calor' +
          (r.dentroFora === 'fora'
            ? '; fora de casa, abrigo fresco e ventilado é inegociável.'
            : '; dentro de casa ajuda, mas ar-condicionado não pode ser a única defesa.');
      }
      if (r.clima === 'frio' && frio <= 2) {
        return 'Na sua cidade fria, ele tem pouca proteção contra o frio' +
          (r.dentroFora === 'fora'
            ? ': fora de casa em noite de geada pede abrigo seco, protegido do vento e bem isolado — e dormir dentro nos dias mais frios.'
            : ': em noite de geada, dormir dentro de casa e roupinha não são frescura.');
      }
      if (r.clima === 'frio-serra' && frio <= 2) {
        return 'No frio de serra da sua cidade, ele tem pouca proteção contra o frio' +
          (r.dentroFora === 'fora'
            ? ': fora de casa, as noites geladas pedem abrigo seco, protegido do vento e bem isolado — e dormir dentro nas noites mais frias.'
            : ': nas noites geladas, caminha protegida do vento e roupinha não são frescura.');
      }
      if (r.clima === 'frio-serra' && raca.calor <= 2) {
        return 'O verão ameno da serra ajuda, mas em dia quente ele sofre: sombra, água fresca e passeio cedo ou no fim da tarde.';
      }
      if (r.clima === 'ameno' && raca.calor <= 2) {
        return 'Em onda de calor, ele sofre: sombra, água fresca e passeio cedo ou no fim da tarde.';
      }
      return 'Em dia de clima extremo, ajuste horário de passeio, sombra e água.';
    }
  }
};

/* Seleção de prós/atenções a partir das parciais aplicáveis:
   prós = maiores notas (>= 0,70, até 3; completa até 2 se faltar);
   atenções = menores notas (<= 0,65, até 2; ao menos 1, a menor de
   todas, para nenhum card fingir perfeição). Uma dimensão não aparece
   dos dois lados. */
function montarProsEAtencoes(raca, respostas, parciais) {
  var dims = Object.keys(parciais).filter(function (d) { return parciais[d] !== null; });
  var porNotaDesc = dims.slice().sort(function (a, b) { return parciais[b] - parciais[a]; });
  var porNotaAsc = dims.slice().sort(function (a, b) { return parciais[a] - parciais[b]; });

  var prosDims = porNotaDesc.filter(function (d) { return parciais[d] >= 0.70; }).slice(0, 3);
  for (var i = 0; prosDims.length < 2 && i < porNotaDesc.length; i++) {
    if (prosDims.indexOf(porNotaDesc[i]) === -1) prosDims.push(porNotaDesc[i]);
  }
  var atencoesDims = porNotaAsc.filter(function (d) {
    return parciais[d] <= 0.65 && prosDims.indexOf(d) === -1;
  }).slice(0, 2);
  if (atencoesDims.length === 0) {
    var menor = porNotaAsc.filter(function (d) { return prosDims.indexOf(d) === -1; })[0];
    if (menor) atencoesDims.push(menor);
  }
  /* Atenções de honestidade que entram mesmo quando a dimensão pontua
     bem (segundo feedback, 23/12/2026): focinho curto sempre avisa o
     custo de saúde; guarda forte sem adestramento sempre avisa o
     risco. Porte não entra aqui: é recorte do resultado, e raça de
     outro porte nem aparece. Entram na frente e respeitam o teto
     de 2 atenções. */
  var forcadas = [];
  if ((raca.aparencia || []).indexOf('focinho-curto') !== -1 &&
      parciais.aparencia !== null && tem(respostas, 'aparencia', 'focinho-curto')) {
    forcadas.push('aparencia');
  }
  if (raca.guarda >= 4 &&
      (respostas.adestramento === 'sem-condicoes' || respostas.adestramento === 'basico')) {
    forcadas.push('adestramento');
  }
  /* Clima em zona de risco (nota <= 0,35: pelo denso em cidade muito
     quente, pelo curto fora de casa no frio de serra ou na geada)
     sempre é dito, mesmo
     se outras dimensões forem ainda menores. Entra por último na
     lista porque o unshift abaixo coloca a última forçada na frente
     das atenções: bem-estar climático vem primeiro. */
  if (parciais.clima !== null && parciais.clima <= 0.35) {
    forcadas.push('clima');
  }
  /* Longevidade curta para quem declarou fazer muita questão sempre
     é dita (feedback de 23/12/2026), mesmo se o resto do card for
     ótimo: despedida cedo é exatamente o que a pessoa pediu para
     evitar. Entra por último porque o unshift coloca a última
     forçada na frente das atenções. */
  if (respostas.longevidade === 'muita-questao' &&
      parciais.longevidade !== null && parciais.longevidade <= 0.45) {
    forcadas.push('longevidade');
  }
  forcadas.forEach(function (d) {
    if (atencoesDims.indexOf(d) === -1) atencoesDims.unshift(d);
    prosDims = prosDims.filter(function (p) { return p !== d; });
  });
  atencoesDims = atencoesDims.slice(0, 2);
  /* Simétrico: quem faz muita questão de longevidade e a raça é
     longeva vê isso como pró, mesmo se outras dimensões também
     tirarem nota máxima e ocuparem o top 3. */
  if (respostas.longevidade === 'muita-questao' &&
      parciais.longevidade !== null && parciais.longevidade >= 0.75 &&
      prosDims.indexOf('longevidade') === -1) {
    prosDims.unshift('longevidade');
    prosDims = prosDims.slice(0, 3);
    atencoesDims = atencoesDims.filter(function (d) { return d !== 'longevidade'; });
  }
  return {
    pros: prosDims.map(function (d) { return TEXTOS[d].pro(raca, respostas); }),
    atencoes: atencoesDims.map(function (d) { return TEXTOS[d].atencao(raca, respostas); })
  };
}

/* =====================================================================
 * 6. AVALIAÇÃO de uma raça e RECOMENDAÇÃO completa.
 * ===================================================================== */

/* Valida respostas contra PERGUNTAS: pergunta obrigatória ausente ou
   valor desconhecido é erro de programação, não do usuário — lançar
   com mensagem clara em vez de pontuar no escuro. */
function validarRespostas(respostas) {
  if (!respostas || typeof respostas !== 'object') {
    throw new TypeError('recomendador: respostas deve ser um objeto.');
  }
  PERGUNTAS.forEach(function (p) {
    var v = respostas[p.id];
    if (v === undefined || v === null || v === '' ||
        (Array.isArray(v) && v.length === 0)) {
      /* Orçamento sempre foi opcional; as perguntas do segundo
         feedback também aceitam ausência (padrão neutro na
         normalização), para respostas antigas continuarem válidas. */
      if (['orcamento', 'clima', 'portePreferido', 'dentroFora', 'adestramento', 'aparencia', 'longevidade', 'aceitaSrd']
          .indexOf(p.id) !== -1) return;
      throw new TypeError('recomendador: falta a resposta de "' + p.id + '".');
    }
    if (p.id === 'moradia' && ALIASES_MORADIA[v]) return; /* valor antigo válido */
    /* Múltipla escolha: array de valores (string única também vale,
       por compatibilidade). Escolha única: só string — com uma
       exceção de compatibilidade: experiência (pergunta 12) já foi
       múltipla, então array antigo dela é aceito se tiver ao menos
       um valor válido (a normalização reduz ao maior nível). */
    var valores = Array.isArray(v) ? v : [v];
    if (!p.multipla && Array.isArray(v) && p.id !== 'experiencia') {
      throw new TypeError('recomendador: "' + p.id + '" é de escolha única, não array.');
    }
    if (p.id === 'experiencia' && Array.isArray(v)) {
      var algumValido = valores.some(function (valor) {
        return p.opcoes.some(function (o) { return o.valor === valor; });
      });
      if (!algumValido) {
        throw new TypeError('recomendador: valor inválido para "experiencia": ' + valores.join(','));
      }
      return;
    }
    valores.forEach(function (valor) {
      var ok = p.opcoes.some(function (o) { return o.valor === valor; });
      if (!ok) throw new TypeError('recomendador: valor inválido para "' + p.id + '": ' + valor);
    });
  });
}

/* Avalia uma raça: hard filters + média ponderada das parciais
   aplicáveis. Raça eliminada também recebe score (para a seção
   "ver mesmo assim" mostrar o tamanho da incompatibilidade), mas
   nunca entra no ranking. */
function avaliarRaca(raca, respostasBrutas) {
  var respostas = normalizarRespostas(respostasBrutas);
  var motivos = motivosEliminacao(raca, respostas);
  var parciais = {};
  var somaPonderada = 0, somaPesos = 0;
  Object.keys(PARCIAIS).forEach(function (dim) {
    var nota = PARCIAIS[dim](raca, respostas);
    parciais[dim] = nota;
    if (nota !== null) {
      somaPonderada += nota * PESOS[dim];
      somaPesos += PESOS[dim];
    }
  });
  var score = somaPesos > 0 ? Math.round((somaPonderada / somaPesos) * 100) : 0;
  score = Math.max(0, Math.min(100, score));
  var textos = montarProsEAtencoes(raca, respostas, parciais);
  return {
    raca: raca,
    score: score,
    pros: textos.pros,
    atencoes: textos.atencoes,
    eliminada: motivos.length > 0,
    motivosEliminacao: motivos,
    empateTecnico: false, /* marcado em recomendar, que conhece o líder */
    posicao: null,
    parciais: parciais
  };
}

/* Recomendação completa sobre a lista de raças recebida.
   Ordenação: score decrescente; desempate alfabético pelo nome para
   resultado determinístico (mesma entrada, mesma saída). */
function recomendar(racas, respostas) {
  validarRespostas(respostas);
  /* O SRD não aparece nos cards de rankeamento (decisão do Thiago
     em 23/12/2026, substituindo o caminho de ajustar bônus/ficha):
     ele sai da avaliação inteira em qualquer perfil — fora do
     ranking, fora das próximas 5 e fora da seção de eliminadas —
     e vira bloco de destaque de adoção logo acima dos cards, sem
     posição nem barrinha. Quem responde "não, só raças definidas"
     não vê nem o destaque; "sim", "tanto faz" e resposta antiga
     sem a pergunta veem o bloco. A identificação é estrutural:
     porte 'variavel' é só o SRD na base. A contagem de raças
     exibidas se ajusta sozinha (a UI conta resultados.length). */
  var normalizadas = normalizarRespostas(respostas);
  /* Recorte de porte (feedback do Thiago, 23/12/2026): portes
     específicos marcados filtram as candidatas antes da avaliação.
     Raça de outro porte não aparece em lugar nenhum do resultado
     — nem nos cards, nem nas próximas 5, nem nas eliminadas — e
     a contagem exibida é só a do recorte. "Sem preferência" ou
     resposta antiga sem a pergunta: todos os portes, como antes.
     Combinação impossível dentro do recorte (ex.: apartamento
     pequeno + só gigante) devolve resultados vazio e melhorScore
     null: a UI diz isso com todas as letras e oferece editar as
     respostas, sem fingir vencedor nem mostrar porte não pedido. */
  var portes = portesSelecionados(normalizadas);
  var candidatas = (racas || []).filter(function (raca) {
    if (raca.porte === 'variavel') return false;
    return portes === null || portes.indexOf(raca.porte) !== -1;
  });
  var avaliadas = candidatas.map(function (raca) { return avaliarRaca(raca, respostas); });
  function ordenar(a, b) {
    if (b.score !== a.score) return b.score - a.score;
    return String(a.raca.nome).localeCompare(String(b.raca.nome), 'pt-BR');
  }
  var resultados = avaliadas.filter(function (x) { return !x.eliminada; }).sort(ordenar);
  var eliminadas = avaliadas.filter(function (x) { return x.eliminada; }).sort(ordenar);

  var melhorScore = resultados.length ? resultados[0].score : null;
  var totalEmpate = 0;
  resultados.forEach(function (x, i) {
    x.posicao = i + 1;
    /* Empate técnico: a <= MARGEM_EMPATE_TECNICO pontos do líder,
       incluindo o próprio líder (a UI só exibe o selo se houver
       mais de um no grupo). */
    x.empateTecnico = melhorScore !== null && (melhorScore - x.score) <= MARGEM_EMPATE_TECNICO;
    if (x.empateTecnico) totalEmpate++;
  });

  return {
    resultados: resultados,
    eliminadas: eliminadas,
    melhorScore: melhorScore,
    totalEmpateTecnico: totalEmpate,
    /* Bloco de destaque de adoção acima dos cards: aparece para
       quem aceita SRD ('sim'/'tanto-faz'/resposta antiga) e some
       para quem disse 'nao' — sem card escondido nem sermão. */
    mostrarAdocao: normalizadas.aceitaSrd !== 'nao',
    /* Recorte de porte aplicado (lista) ou null = todos os
       portes. A UI usa para o aviso discreto no resultado e para
       a mensagem honesta de ranking vazio. */
    portesSelecionados: portes
  };
}

/* =====================================================================
 * 6.1. PERSISTÊNCIA DA SESSÃO — voltar do navegador sem perder o
 *      resultado (feedback do Thiago em 23/12/2026: abriu a página
 *      de um card sugerido, clicou em Voltar e caiu no formulário).
 *
 *    Na versão atual, o estado vive só nesta aba: sessionStorage
 *    (some ao fechar a aba e não é enviado ao RaçaCerta) + um
 *    marcador leve por etapa no
 *    histórico do navegador (History API), para voltar/avançar
 *    andarem pelas perguntas e pelo resultado. As respostas NÃO vão
 *    no marcador quando há sessionStorage — assim "Refazer do zero"
 *    apaga o estado salvo e entradas antigas do histórico não
 *    ressuscitam respostas apagadas. Sem sessionStorage (file://
 *    restrito, modo privado antigo), o snapshot viaja no marcador
 *    como degradação graciosa: voltar continua funcionando, só o
 *    refazer não alcança entradas antigas do histórico.
 *
 *    Quem restaura automaticamente é só o voltar/avançar do
 *    navegador (tipo de navegação back_forward, ou popstate dentro
 *    da página): pousa na etapa e na rolagem exatas salvas. F5
 *    (reload) e chegada por link (navigate) NÃO restauram sozinhos
 *    — a página abre do começo, no topo, como qualquer página, e o
 *    estado salvo vira um aviso discreto de retomada ("ver meu
 *    resultado" / "continuar de onde parei" / "começar de novo").
 *    Marcador nosso no histórico, sozinho, não prova retorno: ele
 *    sobrevive ao F5, e foi ele (somado ao foco no título) que
 *    sequestrava o recarregar. Sem evidência positiva de
 *    voltar/avançar, nunca mover a rolagem sem ação da pessoa.
 *
 *    Funções puras/testáveis: snapshotEstado monta o objeto
 *    serializável, restaurarSnapshot valida/normaliza o que voltou
 *    (dado adulterado ou de versão antiga vira null ou é saneado,
 *    nunca quebra a página) e criarPersistencia encapsula um
 *    Storage qualquer (sessionStorage no navegador, fake nos
 *    testes) com try/catch em tudo — armazenamento é conveniência,
 *    nunca pode derrubar a ferramenta.
 * ===================================================================== */
var CHAVE_ESTADO_REC = 'racacerta-recomendador-estado-v1';
var VERSAO_ESTADO_REC = 1;

/* Primeira pergunta ainda sem resposta válida (orçamento é opcional
   e não conta como pendência). -1 = formulário completo. */
function primeiraPerguntaSemResposta(respostas) {
  for (var i = 0; i < PERGUNTAS.length; i++) {
    var p = PERGUNTAS[i];
    if (p.id === 'orcamento') continue;
    var v = (respostas || {})[p.id];
    if (v === undefined || v === null || v === '' ||
        (Array.isArray(v) && v.length === 0)) return i;
  }
  return -1;
}

/* Estado da interface -> objeto serializável (JSON). Cópia profunda
   das respostas para o snapshot não mudar junto com o estado vivo. */
function snapshotEstado(estado) {
  if (!estado || typeof estado !== 'object') return null;
  var respostas = {};
  Object.keys(estado.respostas || {}).forEach(function (k) {
    var v = estado.respostas[k];
    respostas[k] = Array.isArray(v) ? v.slice() : v;
  });
  return {
    v: VERSAO_ESTADO_REC,
    respostas: respostas,
    passo: estado.passo,
    tela: estado.tela,
    mostrarAte: estado.mostrarAte,
    racasFazemSentido: Array.isArray(estado.racasFazemSentido)
      ? estado.racasFazemSentido.slice() : [],
    rolagem: estado.rolagem || 0,
    eliminadasAbertas: !!estado.eliminadasAbertas
  };
}

/* Objeto (ou JSON) salvo -> estado saneado, ou null se inutilizável.
   Só aceita respostas de perguntas conhecidas com valores válidos;
   etapa fora do intervalo é limitada; "resultado" com formulário
   incompleto rebaixa para a primeira pergunta sem resposta. */
function restaurarSnapshot(bruto) {
  var obj = bruto;
  if (typeof bruto === 'string') {
    try { obj = JSON.parse(bruto); } catch (e) { return null; }
  }
  if (!obj || typeof obj !== 'object' || obj.v !== VERSAO_ESTADO_REC) return null;
  if (!obj.respostas || typeof obj.respostas !== 'object' ||
      Array.isArray(obj.respostas)) return null;

  var respostas = {};
  PERGUNTAS.forEach(function (p) {
    var v = obj.respostas[p.id];
    if (v === undefined || v === null) return;
    var validos = p.opcoes.map(function (o) { return o.valor; });
    if (Array.isArray(v)) {
      var lista = v.filter(function (x) { return validos.indexOf(x) !== -1; });
      if (lista.length) respostas[p.id] = p.multipla ? lista : lista[0];
    } else if (validos.indexOf(v) !== -1) {
      respostas[p.id] = v;
    }
    /* Valor inválido é descartado em silêncio: a pergunta volta a
       ficar sem resposta, em vez de a página quebrar. */
  });

  var passo = Math.floor(Number(obj.passo));
  if (!isFinite(passo)) passo = 0;
  passo = Math.max(0, Math.min(PERGUNTAS.length - 1, passo));

  var tela = obj.tela === 'resultado' ? 'resultado' : 'pergunta';
  var pendente = primeiraPerguntaSemResposta(respostas);
  if (tela === 'resultado' && pendente !== -1) {
    tela = 'pergunta';
    passo = pendente;
  }

  var mostrarAte = Math.ceil(Number(obj.mostrarAte) / 5) * 5;
  if (!isFinite(mostrarAte) || mostrarAte < 5) mostrarAte = 5;
  mostrarAte = Math.min(mostrarAte, 500);

  var rolagem = Number(obj.rolagem);
  if (!isFinite(rolagem) || rolagem < 0) rolagem = 0;

  return {
    respostas: respostas,
    passo: passo,
    tela: tela,
    mostrarAte: mostrarAte,
    /* Feedback por raça: slugs marcados no selo de cada card.
       Estado antigo com feedback global ('sim'/'mais-ou-menos'/
       'nao') é ignorado sem quebrar a restauração — a pergunta
       global saiu do resultado (feedback do Thiago, 23/12/2026).
       Slug fora do padrão, duplicado ou excesso é saneado. */
    racasFazemSentido: (Array.isArray(obj.racasFazemSentido)
      ? obj.racasFazemSentido : [])
      .filter(function (slug, i, lista) {
        return typeof slug === 'string' &&
          /^[a-z0-9][a-z0-9-]*$/.test(slug) &&
          lista.indexOf(slug) === i;
      })
      .slice(0, 500),
    rolagem: rolagem,
    eliminadasAbertas: !!obj.eliminadasAbertas
  };
}

/* Persistência sobre um Storage (sessionStorage ou fake de teste).
   disponivel() sonda com escrita real: em alguns contextos o objeto
   existe mas setItem lança (file://, cota, modo privado). */
function criarPersistencia(storage) {
  var funciona = false;
  try {
    if (storage) {
      storage.setItem(CHAVE_ESTADO_REC + '-sonda', '1');
      storage.removeItem(CHAVE_ESTADO_REC + '-sonda');
      funciona = true;
    }
  } catch (e) { funciona = false; }
  return {
    disponivel: function () { return funciona; },
    salvar: function (estado) {
      if (!funciona) return false;
      try {
        storage.setItem(CHAVE_ESTADO_REC, JSON.stringify(snapshotEstado(estado)));
        return true;
      } catch (e) { funciona = false; return false; }
    },
    carregar: function () {
      if (!funciona) return null;
      try { return restaurarSnapshot(storage.getItem(CHAVE_ESTADO_REC)); }
      catch (e) { return null; }
    },
    limpar: function () {
      if (!funciona) return;
      try { storage.removeItem(CHAVE_ESTADO_REC); } catch (e) { /* idem */ }
    }
  };
}

/* =====================================================================
 * 7. INTERFACE (só no navegador, só se existir #rec-app).
 *
 *    Privacidade na versão atual (desenho, seções 2 e 9.1):
 *    respostas vivem apenas nesta aba (memória + sessionStorage;
 *    ver seção 6.1), sem localStorage de perfil. Os eventos externos
 *    do módulo vão ao GA4 e nenhum deles carrega as respostas do
 *    questionário:
 *      recomendador_concluido        (terminou o formulário)
 *      recomendador_adocao_exibido   (concluiu vendo o bloco de
 *                                     adoção; só na conclusão, nunca
 *                                     na restauração pelo voltar)
 *      recomendador_proximas5        (pediu o lote seguinte)
 *      recomendador_saiba_mais       { raca: slug }
 *      recomendador_faz_sentido      { raca: slug, posicao: N,
 *                                      acao: 'marcar'|'desmarcar' }
 *                                     (selo por card; sem respostas
 *                                     do questionário atreladas)
 *    Se window.gtag não existir (bloqueador, file://, teste), nada
 *    acontece — a ferramenta funciona igual. Desde a fase 0 de
 *    LGPD (23/12/2026), o gtag só é injetado após o aceite de
 *    analytics no banner (js/consentimento.js) e dispararEvento
 *    descarta o evento sem esse aceite.
 *
 *    Coleta própria (LGPD fase 1, 23/12/2026) — pipeline SEPARADO
 *    do GA4, pela porta dispararColeta (js/coleta.js): só sai de
 *    quem aceitou a categoria "Aprimorar os algoritmos" no banner,
 *    com código anônimo e sem identificação. É ela — não o GA4 —
 *    que guarda o que a futura rede de recomendação precisa:
 *      recomendador_concluido   { respostas (cópia), ranking:
 *                                 [{raca, posicao, score}],
 *                                 mostrarAdocao, versaoRegras }
 *      recomendador_faz_sentido { raca, posicao, acao }
 *      recomendador_saiba_mais  { raca }
 *    Sem esse aceite, dispararColeta descarta em silêncio, igual
 *    ao GA4. O ranking exibido continua sendo o das regras: a
 *    coleta é matéria-prima de treino futuro, não a rede no ar.
 *
 *    Acessibilidade: opções são radios/checkboxes de verdade (teclado
 *    nativo; múltipla escolha usa checkbox com "marque todas que se
 *    aplicam" e opção exclusiva desmarcando as demais), barra de
 *    progresso e de compatibilidade com
 *    role=progressbar, foco movido para o título a cada passo, foco
 *    visível no CSS e prefers-reduced-motion respeitado lá também.
 *    Decisão de UX: selecionar NÃO avança sozinho (seta do teclado
 *    explorando opções não pode pular de pergunta); o avanço é pelo
 *    botão "Continuar", grande e sempre no mesmo lugar.
 *    No resultado, revelar o próximo lote e marcar o selo de uma
 *    raça são atualizações NO LUGAR, sem re-renderizar a tela (feedback
 *    do Thiago em 23/12/2026: "ver as próximas 5" voltava ao topo).
 *    Quem usa mouse/toque fica exatamente onde estava; quem ativa
 *    pelo teclado cai no título do primeiro card novo, com
 *    preventScroll — foco anda, rolagem não.
 *    Carga da página (F5 ou link) nunca foca título nem rola: abre
 *    no topo, no começo da página. Foco com rolagem é só para troca
 *    de tela pedida pela pessoa (continuar, editar, refazer) e para
 *    o retorno via voltar do navegador, que pousa onde ela estava.
 * ===================================================================== */
function dispararEvento(nome, parametros) {
  try {
    if (typeof window === 'undefined') return;
    /* Consentimento (LGPD fase 0): com o módulo de consentimento
       na página, evento só sai com aceite de analytics — sem
       aceite, é descartado aqui, sem quebrar a experiência. O
       caminho direto ao gtag fica para teste/bloqueador, onde o
       módulo não carregou (e, sem ele, o gtag nem é injetado). */
    if (window.RCConsentimento &&
        typeof window.RCConsentimento.registrarEvento === 'function') {
      window.RCConsentimento.registrarEvento(nome, parametros || {});
    } else if (typeof window.gtag === 'function') {
      window.gtag('event', nome, parametros || {});
    }
  } catch (e) { /* medição nunca pode quebrar a ferramenta */ }
}

/* Porta única da coleta própria (js/coleta.js): sem aceite da
   categoria "Aprimorar os algoritmos", sem o módulo na página ou
   com o endpoint ainda vazio, o evento é descartado em silêncio
   lá dentro — aqui só encaminhamos. NUNCA usar esta porta para
   evento do GA4 nem vice-versa: são pipelines e consentimentos
   separados. */
function dispararColeta(nome, dados) {
  try {
    if (typeof window === 'undefined') return;
    if (window.RCColeta &&
        typeof window.RCColeta.registrar === 'function') {
      window.RCColeta.registrar(nome, dados || {});
    }
  } catch (e) { /* coleta nunca pode quebrar a ferramenta */ }
}

/* Versão das regras/dados que geraram o ranking (fonte única:
   window.RC_META de js/recomendador-dados.js). Vai junto do
   evento de conclusão da coleta própria para o feedback de uma
   versão nunca contaminar o treino da seguinte. */
function versaoRegras() {
  try {
    if (typeof window !== 'undefined' && window.RC_META &&
        window.RC_META.versao) {
      return 'regras-' + window.RC_META.versao;
    }
  } catch (e) { /* sem meta, segue com o marcador abaixo */ }
  return 'regras-desconhecida';
}

/* Criação de elemento só com textContent para dado vindo da base
   (nome, texto de presença etc.): nada de innerHTML com dado externo. */
function el(tag, classe, texto) {
  var node = document.createElement(tag);
  if (classe) node.className = classe;
  if (texto !== undefined && texto !== null) node.textContent = texto;
  return node;
}

function formatarPeso(raca) {
  if (!raca.pesoKg || raca.pesoKg.length < 2) return '';
  function num(n) { return String(n).replace('.', ','); }
  if (raca.porte === 'variavel') return 'peso varia por indivíduo';
  return num(raca.pesoKg[0]) + '–' + num(raca.pesoKg[1]) + ' kg';
}

/* Total de perguntas onde ele ainda aparece: fonte única é
   PERGUNTAS. Tagline e selos do topo não exibem o número (decisão
   do Thiago em 23/12/2026); ele fica no progresso funcional
   ("Pergunta X de N"), no aviso de retomada e, estruturalmente, na
   FAQ/JSON-LD. O HTML traz o número estático nesses pontos (SEO e
   leitura sem JavaScript) e esta sincronização o reescreve a partir
   de PERGUNTAS.length ao carregar — FAQ visível marcada com
   data-total-perguntas, meta description e JSON-LD quando citarem o
   total. Assim, uma pergunta nova não deixa contador para trás. O teste do motor ainda confere o HTML estático e o
   ?v= (hash do conteúdo) dos assets, para HTML novo nunca rodar
   com JS velho em cache — foi assim que a página chegou a dizer
   "18 perguntas" abrindo em "Pergunta 1 de 17" (23/12/2026). */
function sincronizarTotalPerguntas(doc) {
  if (!doc || typeof doc.querySelectorAll !== 'function') return;
  var total = String(PERGUNTAS.length);
  function corrigir(texto) {
    return String(texto).replace(/\d+ perguntas/g, total + ' perguntas');
  }
  Array.prototype.forEach.call(
    doc.querySelectorAll('[data-total-perguntas]'),
    function (no) { no.textContent = total; });
  Array.prototype.forEach.call(
    doc.querySelectorAll('meta[name="description"]'),
    function (no) {
      if (no.content) no.content = corrigir(no.content);
    });
  Array.prototype.forEach.call(
    doc.querySelectorAll('script[type="application/ld+json"]'),
    function (no) { no.textContent = corrigir(no.textContent); });
}

function iniciarInterface() {
  var raiz = document.getElementById('rec-app');
  if (!raiz) return; /* página sem o módulo: motor continua utilizável */
  sincronizarTotalPerguntas(document);

  var racas = (typeof window !== 'undefined' && Array.isArray(window.RC_RACAS))
    ? window.RC_RACAS : [];

  /* Estado da sessão: memória + sessionStorage da aba + marcador
     por etapa no histórico (seção 6.1). resultado é sempre
     recalculado das respostas ao restaurar — determinístico, então
     o ranking restaurado é exatamente o mesmo, sem re-disparar o
     evento de conclusão no GA4. */
  var estado = {
    respostas: {},
    passo: 0,              /* índice em PERGUNTAS */
    tela: 'pergunta',      /* 'pergunta' | 'resultado' */
    mostrarAte: 5,         /* cards visíveis: 5 por vez (desenho, 8.1) */
    resultado: null,
    racasFazemSentido: [], /* slugs marcados no selo por card */
    rolagem: 0,            /* scrollY do resultado, p/ voltar no lugar */
    eliminadasAbertas: false,
    profundidade: 0        /* entradas nossas empilhadas no histórico */
  };

  var persistencia = criarPersistencia((function () {
    try { return window.sessionStorage; } catch (e) { return null; }
  })());

  /* Oferta de retomada pendente (F5 ou chegada por link com estado
     salvo nesta aba): o snapshot fica guardado aqui, fora do estado
     vivo, até a pessoa escolher retomar ou começar de novo. Enquanto
     a oferta está pendente, NADA sobrescreve o estado salvo — nem o
     pagehide de um novo F5, nem a renderização inicial. Se a pessoa
     simplesmente começar a responder a pergunta 1, isso é começar
     de novo: a oferta é descartada e o estado novo passa a valer. */
  var snapshotOferta = null;
  var elementoOferta = null;

  /* Rolagem é nossa: foco no título a cada troca de tela pedida e
     posição exata restaurada no retorno via voltar; a restauração
     automática do navegador brigaria com os dois — e no F5 ela
     também tiraria a página do topo, que é onde ela tem que abrir. */
  try { window.history.scrollRestoration = 'manual'; } catch (e) { /* opcional */ }

  function descartarOferta() {
    snapshotOferta = null;
    if (elementoOferta && elementoOferta.parentNode) {
      elementoOferta.parentNode.removeChild(elementoOferta);
    }
    elementoOferta = null;
  }

  function salvarEstado() {
    if (snapshotOferta) {
      var comecouDeNovo = estado.tela === 'resultado' || estado.passo > 0 ||
        Object.keys(estado.respostas).length > 0;
      if (!comecouDeNovo) return; /* preserva o estado salvo da oferta */
      descartarOferta();
      registrarHistorico(true);
    }
    if (estado.tela === 'resultado') estado.rolagem = window.scrollY || 0;
    persistencia.salvar(estado);
  }

  /* Marcador leve da etapa no histórico. Com sessionStorage, as
     respostas NÃO vão no marcador (refazer apaga de verdade); sem
     ele, o snapshot viaja aqui como degradação graciosa. Sem URL no
     pushState/replaceState: funciona igual em https e file://. */
  function registrarHistorico(substituir) {
    try {
      var marcador = {
        rcRecomendador: 1,
        passo: estado.passo,
        tela: estado.tela,
        mostrarAte: estado.mostrarAte,
        profundidade: estado.profundidade
      };
      if (!persistencia.disponivel()) marcador.estado = snapshotEstado(estado);
      if (substituir) window.history.replaceState(marcador, '');
      else window.history.pushState(marcador, '');
    } catch (e) { /* histórico é conveniência, nunca quebra a ferramenta */ }
  }

  /* Navegação interna que empilha etapa: avançar de pergunta, ver
     resultado e editar respostas viram entradas do histórico, para
     voltar/avançar do navegador andarem pelo fluxo. */
  function empilharEtapa() {
    estado.profundidade++;
    salvarEstado();
    registrarHistorico(false);
  }

  if (racas.length === 0) {
    raiz.textContent = '';
    var aviso = el('p', 'rec-aviso rec-aviso-erro',
      'A base de raças não carregou agora. Recarregue a página; se continuar, tente de novo em alguns minutos.');
    aviso.setAttribute('role', 'alert');
    raiz.appendChild(aviso);
    return;
  }

  function focarTitulo(node) {
    node.setAttribute('tabindex', '-1');
    node.focus({ preventScroll: false });
  }

  /* Foco sem rolagem: para atualizações no lugar (próximo lote,
     fim da lista). O foco precisa andar para quem navega por
     teclado/leitor de tela não ficar órfão quando o botão some ou
     os cards novos entram ANTES do botão no DOM — mas a tela não
     pode pular para acompanhar (feedback do Thiago em 23/12/2026:
     revelar as próximas 5 voltava ao topo da página). */
  function focarSemRolar(node) {
    if (!node) return;
    node.setAttribute('tabindex', '-1');
    try { node.focus({ preventScroll: true }); }
    catch (e) { node.focus(); }
  }

  /* Ativação por teclado (Enter/Espaço num botão) gera click com
     detail 0; mouse e toque geram detail >= 1. É o sinal para
     mover o foco ao conteúdo novo só para quem navega por teclado:
     quem clicou com o mouse continua com o foco no botão e a tela
     exatamente onde estava. Tecnologia assistiva que sintetiza
     click também cai no detail 0 — comportamento desejado. */
  function ativacaoPorTeclado(evento) {
    return !evento || !evento.detail;
  }

  /* ---------- Apresentação pré-perguntas por etapa ----------
     Título principal, tagline, destaque "Sem achismo", link
     cruzado para o classificador e título/intro da seção são
     apresentação de ANTES das perguntas: no resultado, são
     completamente desnecessários e empurravam adoção e cards
     para baixo (feedback do Thiago em 23/12/2026, com print).
     No resultado eles somem via atributo hidden — fora da vista
     E da árvore de acessibilidade, não só visual — e voltam nas
     etapas de pergunta (inclusive editar e refazer). Fica só o
     logo como topo mínimo (body.rec-etapa-resultado encolhe o
     cabeçalho no CSS). O conteúdo continua no HTML para
     indexação; só a exibição por etapa muda. Se o foco estiver
     dentro de um bloco que vai sumir (ex.: link cruzado focado
     por teclado), ele é solto antes — foco preso em elemento
     oculto deixaria a navegação por teclado órfã; quem chama
     foca o título da nova etapa logo em seguida. */
  function atualizarApresentacao(noResultado) {
    if (document.body && document.body.classList) {
      if (noResultado) document.body.classList.add('rec-etapa-resultado');
      else document.body.classList.remove('rec-etapa-resultado');
    }
    if (typeof document.querySelectorAll !== 'function') return;
    Array.prototype.forEach.call(
      document.querySelectorAll('[data-rec-apresentacao]'),
      function (no) {
        if (noResultado) {
          var ativo = document.activeElement;
          if (ativo && ativo !== no &&
              typeof no.contains === 'function' && no.contains(ativo) &&
              typeof ativo.blur === 'function') {
            ativo.blur();
          }
          if (ativo === no && typeof no.blur === 'function') no.blur();
          no.hidden = true;
        } else {
          no.hidden = false;
        }
      });
  }

  /* ---------- Aviso discreto de retomada ----------
     F5 e chegada por link com estado salvo nesta aba: a página abre
     do começo, no topo, com o formulário novo — e este aviso, logo
     acima dele, oferece retomar. Nada é restaurado, focado ou
     rolado sem o clique da pessoa. Retomar pousa exatamente onde
     ela estava (resultado com a rolagem salva do "saiba mais", ou a
     pergunta em andamento); começar de novo apaga o estado salvo. */
  function criarOfertaRetomada() {
    var snap = snapshotOferta;
    var caixa = el('div', 'rec-retomar');
    caixa.setAttribute('role', 'region');
    caixa.setAttribute('aria-label', 'Formulário salvo nesta aba');
    var texto = snap.tela === 'resultado'
      ? 'Você tem um resultado salvo nesta aba.'
      : 'Você tem um formulário em andamento nesta aba (pergunta ' +
        (snap.passo + 1) + ' de ' + PERGUNTAS.length + ').';
    caixa.appendChild(el('p', 'rec-retomar-texto', texto));

    var acoes = el('div', 'rec-retomar-acoes');
    var retomar = el('button', 'rec-btn',
      snap.tela === 'resultado' ? 'Ver meu resultado' : 'Continuar de onde parei');
    retomar.type = 'button';
    retomar.addEventListener('click', function () {
      var guardado = snapshotOferta;
      descartarOferta();
      aplicarSnapshot(guardado);
      /* Clique da pessoa: pousar onde ela estava é o pedido. No
         resultado, rolagem exata salva e foco no título sem rolar;
         na pergunta, foco no título como em qualquer troca de tela.
         Sem evento de conclusão novo no GA4: é o mesmo resultado. */
      if (estado.tela === 'resultado' && estado.resultado) {
        renderizarResultado({ restaurar: true, focoSemRolar: true });
      } else {
        estado.tela = 'pergunta';
        renderizarPergunta();
      }
      salvarEstado();
      registrarHistorico(true);
    });
    var recomecar = el('button', 'rec-btn rec-btn-alt', 'Começar de novo');
    recomecar.type = 'button';
    recomecar.addEventListener('click', function () {
      descartarOferta();
      estado.respostas = {}; estado.passo = 0; estado.resultado = null;
      estado.mostrarAte = 5; estado.racasFazemSentido = [];
      estado.rolagem = 0; estado.eliminadasAbertas = false;
      persistencia.limpar();
      renderizarPergunta();
      registrarHistorico(true);
    });
    acoes.appendChild(retomar);
    acoes.appendChild(recomecar);
    caixa.appendChild(acoes);
    elementoOferta = caixa;
    return caixa;
  }

  /* ---------- Formulário passo a passo ---------- */
  /* opcoes.semFoco: carga da página (F5, link, primeira visita) —
     renderiza sem focar o título, para a página abrir no topo, no
     começo, sem pular o cabeçalho. Troca de tela pedida pela pessoa
     (continuar, voltar interno, editar, refazer, retomar) foca o
     título como sempre. */
  function renderizarPergunta(opcoes) {
    estado.tela = 'pergunta';
    /* Pergunta (inclusive editar/refazer/retomar): apresentação
       pré-perguntas de volta, inteira. */
    atualizarApresentacao(false);
    raiz.textContent = '';
    elementoOferta = null;
    if (snapshotOferta) raiz.appendChild(criarOfertaRetomada());
    var pergunta = PERGUNTAS[estado.passo];
    var total = PERGUNTAS.length;
    var pct = Math.round(((estado.passo + 1) / total) * 100);

    var caixa = el('div', 'rec-form');

    var progresso = el('div', 'rec-progresso');
    progresso.appendChild(el('p', 'rec-progresso-texto',
      'Pergunta ' + (estado.passo + 1) + ' de ' + total));
    var trilho = el('div', 'rec-progresso-trilho');
    trilho.setAttribute('role', 'progressbar');
    trilho.setAttribute('aria-label', 'Progresso do formulário');
    trilho.setAttribute('aria-valuemin', '0');
    trilho.setAttribute('aria-valuemax', '100');
    trilho.setAttribute('aria-valuenow', String(pct));
    var preenchido = el('i', 'rec-progresso-fill');
    preenchido.style.width = pct + '%';
    trilho.appendChild(preenchido);
    progresso.appendChild(trilho);
    caixa.appendChild(progresso);

    var titulo = el('h2', 'rec-pergunta-titulo', pergunta.titulo);
    caixa.appendChild(titulo);
    if (pergunta.ajuda) caixa.appendChild(el('p', 'rec-pergunta-ajuda', pergunta.ajuda));

    /* Radios/checkboxes de verdade dentro de fieldset/legend: leitor
       de tela e teclado funcionam sem truque. O legend repete o
       título para o grupo fazer sentido fora de contexto visual.
       Pergunta múltipla: checkbox, estado como array de valores e
       opção exclusiva ("Não", "Um pouco de tudo") desmarcando as
       demais — e vice-versa. Escolha única (incl. experiência,
       pergunta 12): radio, estado como valor único. */
    if (pergunta.multipla) {
      caixa.appendChild(el('p', 'rec-multipla-dica',
        'Múltipla escolha: marque todas as opções que se aplicam.'));
    }
    var grupo = el('fieldset', 'rec-opcoes');
    var legenda = el('legend', 'rec-sr-only',
      pergunta.titulo + (pergunta.multipla ? ' (marque todas que se aplicam)' : ''));
    grupo.appendChild(legenda);
    var entradas = [];
    pergunta.opcoes.forEach(function (opcao) {
      var rotulo = el('label', 'rec-opcao');
      var entrada = document.createElement('input');
      entrada.type = pergunta.multipla ? 'checkbox' : 'radio';
      entrada.name = 'rec-' + pergunta.id;
      entrada.value = opcao.valor;
      var atual = estado.respostas[pergunta.id];
      entrada.checked = Array.isArray(atual)
        ? atual.indexOf(opcao.valor) !== -1
        : atual === opcao.valor;
      entrada.addEventListener('change', function () {
        if (!pergunta.multipla) {
          estado.respostas[pergunta.id] = opcao.valor;
        } else {
          if (entrada.checked && opcao.exclusiva) {
            entradas.forEach(function (e) { if (e !== entrada) e.checked = false; });
          } else if (entrada.checked) {
            entradas.forEach(function (e) {
              var outra = pergunta.opcoes.filter(function (o) { return o.valor === e.value; })[0];
              if (outra && outra.exclusiva) e.checked = false;
            });
          }
          estado.respostas[pergunta.id] = entradas
            .filter(function (e) { return e.checked; })
            .map(function (e) { return e.value; });
        }
        salvarEstado();
        atualizarContinuar();
      });
      entradas.push(entrada);
      var textos = el('span', 'rec-opcao-textos');
      textos.appendChild(el('b', null, opcao.rotulo));
      if (opcao.descricao) textos.appendChild(el('span', 'rec-opcao-desc', opcao.descricao));
      rotulo.appendChild(entrada);
      rotulo.appendChild(textos);
      grupo.appendChild(rotulo);
    });
    caixa.appendChild(grupo);

    var acoes = el('div', 'rec-acoes');
    var voltar = el('button', 'rec-btn rec-btn-alt', 'Voltar');
    voltar.type = 'button';
    voltar.disabled = estado.passo === 0;
    voltar.addEventListener('click', function () {
      if (estado.passo === 0) return;
      /* Com etapas empilhadas, o Voltar interno é o voltar do
         navegador (popstate renderiza a pergunta anterior e o
         avançar continua possível). Sem pilha (ex.: página
         recarregada no meio do formulário), anda na mão e só
         atualiza o marcador. */
      if (estado.profundidade > 0) window.history.back();
      else {
        estado.passo--;
        renderizarPergunta();
        salvarEstado();
        registrarHistorico(true);
      }
    });
    var continuar = el('button', 'rec-btn', estado.passo === total - 1 ? 'Ver meu resultado' : 'Continuar');
    continuar.type = 'button';
    continuar.addEventListener('click', avancar);
    acoes.appendChild(voltar);
    acoes.appendChild(continuar);
    caixa.appendChild(acoes);
    /* Nota de privacidade sob as ações: o estado nesta aba é o
       comportamento padrão. Quem aceitou a categoria "Aprimorar
       os algoritmos" no banner precisa ler aqui também que as
       respostas são enviadas à coleta própria — prometer "fica
       tudo nesta aba" para essa pessoa seria mentira. */
    var notaPrivacidade =
      'Suas respostas ficam guardadas nesta aba para você poder voltar ' +
      'da página de uma raça sem perder o resultado; somem ao fechar a aba.';
    try {
      if (typeof window !== 'undefined' && window.RCConsentimento &&
          window.RCConsentimento.categoriaPermitida('algoritmos')) {
        notaPrivacidade +=
          ' Como você aceitou a categoria “Aprimorar os algoritmos”, ' +
          'elas também são enviadas ao RaçaCerta com um código anônimo ' +
          'para treinar a futura recomendação — detalhes na política ' +
          'de privacidade, e revogável nas preferências de cookies.';
      }
    } catch (e) { /* sem módulo de consentimento, vale a nota padrão */ }
    caixa.appendChild(el('p', 'rec-privacidade', notaPrivacidade));

    raiz.appendChild(caixa);
    atualizarContinuar();
    if (!(opcoes && opcoes.semFoco)) focarTitulo(titulo);

    function atualizarContinuar() {
      /* Orçamento é opcional: sem seleção vale como 'pular'.
         Múltipla escolha exige ao menos uma opção marcada. */
      var v = estado.respostas[pergunta.id];
      var respondido = Array.isArray(v) ? v.length > 0 : !!v;
      continuar.disabled = !(respondido || pergunta.id === 'orcamento');
    }
    function avancar() {
      if (pergunta.id === 'orcamento' && !estado.respostas.orcamento) {
        estado.respostas.orcamento = 'pular';
      }
      if (estado.passo < total - 1) {
        estado.passo++;
        renderizarPergunta();
        empilharEtapa();
      } else {
        estado.resultado = recomendar(racas, estado.respostas);
        estado.mostrarAte = 5;
        estado.racasFazemSentido = [];
        estado.eliminadasAbertas = false;
        estado.rolagem = 0;
        dispararEvento('recomendador_concluido');
        if (estado.resultado.mostrarAdocao) {
          dispararEvento('recomendador_adocao_exibido');
        }
        /* Coleta própria (só com aceite da categoria algoritmos):
           o exemplo completo de treino — respostas + ranking que
           a pessoa viu + versão das regras. Cópia profunda das
           respostas: o objeto do estado continua editável ("editar
           respostas") e o evento precisa congelar o que gerou
           ESTE ranking. */
        dispararColeta('recomendador_concluido', {
          respostas: JSON.parse(JSON.stringify(estado.respostas)),
          ranking: estado.resultado.resultados.map(function (item) {
            return {
              raca: item.raca.slug,
              posicao: item.posicao,
              score: Math.round(item.score * 10) / 10
            };
          }),
          mostrarAdocao: !!estado.resultado.mostrarAdocao,
          versaoRegras: versaoRegras()
        });
        renderizarResultado();
        empilharEtapa();
      }
    }
  }

  /* ---------- Card de raça ---------- */
  function renderizarCard(item, mostrarPosicao) {
    var raca = item.raca;
    var card = el('article', 'rec-card');

    var topo = el('div', 'rec-card-topo');
    if (mostrarPosicao) topo.appendChild(el('span', 'rec-posicao', item.posicao + 'º'));
    if (item.empateTecnico && estado.resultado.totalEmpateTecnico > 1) {
      topo.appendChild(el('span', 'rec-selo-empate', 'empate técnico no topo'));
    }
    card.appendChild(topo);

    /* Foto de exemplo ou placeholder sem imagem quebrada: inicial da
       raça + pata em CSS/emoji, decorativo (o nome vem logo abaixo). */
    if (raca.foto && raca.foto.src) {
      var img = document.createElement('img');
      img.className = 'rec-foto';
      /* foto.src é relativo à raiz do app (img/racas/<slug>.jpg);
         esta página vive em escolher-raca/, um nível abaixo. */
      img.src = '../' + raca.foto.src;
      img.alt = 'Foto de exemplo: ' + raca.nome;
      img.loading = 'lazy';
      card.appendChild(img);
      if (raca.foto.autor || raca.foto.licenca) {
        var credito = el('p', 'rec-credito',
          'Foto: ' + [raca.foto.autor, raca.foto.licenca].filter(Boolean).join(' · '));
        if (raca.foto.fonteUrl) {
          credito.appendChild(document.createTextNode(' '));
          var fonte = el('a', null, '(fonte)');
          fonte.href = raca.foto.fonteUrl;
          fonte.rel = 'noopener';
          credito.appendChild(fonte);
        }
        card.appendChild(credito);
      }
    } else {
      var placeholder = el('div', 'rec-foto rec-foto-placeholder');
      placeholder.setAttribute('aria-hidden', 'true');
      placeholder.appendChild(el('span', 'rec-placeholder-pata', '🐾'));
      placeholder.appendChild(el('span', 'rec-placeholder-inicial',
        String(raca.nome || '?').charAt(0).toUpperCase()));
      card.appendChild(placeholder);
    }

    /* Cabeçalho do card: nome e selo de feedback lado a lado.
       Feedback visual do Thiago (23/12/2026, com print do rodapé):
       o selo estava grande demais e escondido no fim do card,
       competindo com o "saiba mais". Agora é uma pílula compacta
       e forte logo ao lado do nome — visível antes da leitura do
       card, sem empurrar o conteúdo. Nome longo pode quebrar em
       mais de uma linha no mobile; o selo não encolhe nem some. */
    var cabecalho = el('div', 'rec-card-cabecalho');
    cabecalho.appendChild(el('h3', 'rec-card-nome', raca.nome));

    /* Selo por raça (feedback do Thiago, 23/12/2026): no lugar da
       pergunta global "esse resultado fez sentido?", cada card tem
       o seu "Faz sentido" ligável/desligável — sinal por raça,
       matéria-prima futura para aprimorar o algoritmo. Hoje o
       clique vira só evento GA4 agregado (raça, posição, ação),
       sem respostas do questionário; ligar o sinal ao perfil só
       com consentimento e desenho LGPD aprovado (ver
       docs/decisoes.md e docs/lgpd-e-coleta-futura.md). Estado na
       aba (sessionStorage), restaurado no voltar/retomar sem
       re-disparar evento; atualização no lugar, sem roubar
       rolagem nem foco. Cards das próximas 5 nascem com o selo,
       porque ele faz parte de renderizarCard. O texto visível é
       curto ("♥ Faz sentido"); o rótulo acessível continua
       completo e nomeando a raça. */
    var marcado = estado.racasFazemSentido.indexOf(raca.slug) !== -1;
    var seloSentido = el('button', 'rec-selo-sentido');
    seloSentido.type = 'button';
    var iconeSentido = el('span', 'rec-selo-sentido-icone');
    iconeSentido.setAttribute('aria-hidden', 'true');
    seloSentido.appendChild(iconeSentido);
    seloSentido.appendChild(document.createTextNode('Faz sentido'));
    function pintarSeloSentido() {
      seloSentido.setAttribute('aria-pressed', marcado ? 'true' : 'false');
      seloSentido.setAttribute('aria-label', marcado
        ? 'Desmarcar ' + raca.nome + ' como raça que faz sentido para mim'
        : 'Marcar ' + raca.nome + ' como raça que faz sentido para mim');
      if (marcado) seloSentido.classList.add('rec-selo-sentido-marcado');
      else seloSentido.classList.remove('rec-selo-sentido-marcado');
      iconeSentido.textContent = marcado ? '✓' : '♥';
    }
    pintarSeloSentido();
    seloSentido.addEventListener('click', function () {
      marcado = !marcado;
      if (marcado) {
        if (estado.racasFazemSentido.indexOf(raca.slug) === -1) {
          estado.racasFazemSentido.push(raca.slug);
        }
      } else {
        estado.racasFazemSentido = estado.racasFazemSentido
          .filter(function (slug) { return slug !== raca.slug; });
      }
      pintarSeloSentido();
      dispararEvento('recomendador_faz_sentido', {
        raca: raca.slug,
        posicao: item.posicao,
        acao: marcado ? 'marcar' : 'desmarcar'
      });
      /* Mesmo selo na coleta própria (consentimento separado):
         é o rótulo por raça que a futura rede aprende. */
      dispararColeta('recomendador_faz_sentido', {
        raca: raca.slug,
        posicao: item.posicao,
        acao: marcado ? 'marcar' : 'desmarcar'
      });
      salvarEstado();
    });
    cabecalho.appendChild(seloSentido);
    card.appendChild(cabecalho);

    var meta = [ROTULO_PORTE[raca.porte] || raca.porte, formatarPeso(raca)]
      .filter(Boolean).join(' · ');
    card.appendChild(el('p', 'rec-card-meta', meta));
    /* Expectativa de vida sempre no card (pedido do Thiago em
       23/12/2026), responda a pessoa o que responder sobre
       longevidade: é informação para decidir, não só critério de
       ordenação. Sem sensacionalismo: faixa típica da raça, com a
       ressalva de variação no SRD. */
    var faixaVida = formatarVidaAnos(raca);
    if (faixaVida) {
      card.appendChild(el('p', 'rec-card-vida',
        'Vive em média ' + faixaVida +
        (raca.porte === 'variavel' ? ' (varia muito por indivíduo)' : '')));
    }
    /* Origem (país) no card (pedido do Thiago, 23/12/2026): linha
       própria junto de porte e expectativa de vida, sem poluir —
       mesma hierarquia do meta. Raças brasileiras já vêm destacadas
       no texto da ficha; SRD declara não ter país de origem. */
    var origem = formatarOrigem(raca);
    if (origem) card.appendChild(el('p', 'rec-card-origem', origem));
    if (raca.resumo) card.appendChild(el('p', 'rec-card-resumo', raca.resumo));

    /* Barrinha: comprimento + número + palavra (cor é reforço). */
    var rotulo = rotuloCompatibilidade(item.score);
    var barraWrap = el('div', 'rec-barra-wrap');
    var barraHead = el('div', 'rec-barra-head');
    barraHead.appendChild(el('span', null, 'Compatibilidade com suas respostas'));
    barraHead.appendChild(el('b', null, item.score + '%'));
    barraWrap.appendChild(barraHead);
    var trilho = el('div', 'rec-barra');
    trilho.setAttribute('role', 'progressbar');
    trilho.setAttribute('aria-label', 'Compatibilidade de ' + raca.nome + ': ' + item.score + '%, ' + rotulo);
    trilho.setAttribute('aria-valuemin', '0');
    trilho.setAttribute('aria-valuemax', '100');
    trilho.setAttribute('aria-valuenow', String(item.score));
    var fill = el('i', 'rec-barra-fill');
    fill.style.width = item.score + '%';
    /* --rec-score posiciona o gradiente vermelho→âmbar→verde na
       escala inteira: a cor da ponta reflete o valor, não o trecho. */
    fill.style.setProperty('--rec-score', String(Math.max(item.score, 1)));
    trilho.appendChild(fill);
    barraWrap.appendChild(trilho);
    barraWrap.appendChild(el('p', 'rec-barra-rotulo', rotulo));
    card.appendChild(barraWrap);

    function lista(titulo, itens, classe) {
      if (!itens.length) return;
      var bloco = el('div', 'rec-lista ' + classe);
      bloco.appendChild(el('h4', null, titulo));
      var ul = el('ul');
      itens.forEach(function (t) { ul.appendChild(el('li', null, t)); });
      bloco.appendChild(ul);
      card.appendChild(bloco);
    }
    lista('A favor', item.pros, 'rec-pros');
    lista('Atenção', item.atencoes, 'rec-atencoes');

    /* Selo de presença no Brasil (desenho, seção 3): texto da ficha
       sempre; nível 3 ganha aviso explícito de provável importação,
       sem esconder a raça do ranking. */
    if (raca.presenca && raca.presenca.texto) {
      var selo = el('div', 'rec-presenca rec-presenca-' + raca.presenca.nivel);
      selo.appendChild(el('b', null, 'Presença no Brasil: '));
      selo.appendChild(document.createTextNode(raca.presenca.texto));
      if (raca.presenca.nivel === 3) {
        selo.appendChild(el('p', 'rec-presenca-alerta',
          'Sem canil oficial localizado no Brasil na checagem: conseguir um cão dessa raça provavelmente exigiria importação (custo, burocracia sanitária e espera) ou busca muito cuidadosa.'));
      }
      var detalhe = [raca.presenca.fonte, raca.presenca.data].filter(Boolean).join(' · ');
      if (detalhe) selo.appendChild(el('p', 'rec-presenca-fonte', detalhe));
      card.appendChild(selo);
    }

    /* "Saiba mais" padronizado (feedback visual do Thiago,
       23/12/2026): texto visível igual em todos os cards — antes
       o nome da raça fazia o botão quebrar em duas linhas em
       nomes longos — com fundo forte no verde do "Ver as
       próximas", uma linha só e 100% centralizado (CSS). O
       rótulo acessível continua nomeando a raça, para leitor de
       tela e navegação por links não perderem o destino. */
    var saiba = el('a', 'rec-btn rec-saiba-mais', 'Saiba mais sobre esta raça');
    saiba.setAttribute('aria-label', 'Saiba mais sobre ' + raca.nome);
    saiba.href = '../racas/' + encodeURIComponent(raca.slug) + '/';
    saiba.addEventListener('click', function () {
      /* Salva a posição EXATA de rolagem no momento do clique (e o
         pagehide salva de novo ao sair): voltar da página da raça
         tem que pousar neste mesmo ponto, com este card no mesmo
         lugar da tela — não só "no resultado" em geral. */
      salvarEstado();
      dispararEvento('recomendador_saiba_mais', { raca: raca.slug });
      dispararColeta('recomendador_saiba_mais', { raca: raca.slug });
    });
    card.appendChild(saiba);
    return card;
  }

  /* ---------- Bloco de destaque de adoção (SRD fora do ranking) ----------
     Decisão do Thiago em 23/12/2026: o vira-lata não aparece nos
     cards de rankeamento; aparece logo acima, com destaque, para
     mostrar que o site é responsável — o Brasil tem muitos cães
     esperando em abrigos, e adoção é a oportunidade de salvar uma
     vida escolhendo tamanho, temperamento e pelagem conhecendo o
     cão. Não é um card de raça disfarçado: sem posição, sem
     barrinha de compatibilidade, sem "saiba mais" e sem link por
     enquanto (o futuro "conheça os melhores institutos para
     adoção responsável" entra aqui quando existir, sem link morto
     nem promessa vazia no ar). Texto qualitativo, sem número de
     abrigos/cães que não possamos sustentar com fonte; tom
     caloroso, sem culpa nem sermão. Quem respondeu "não, só raças
     definidas" não vê nem o bloco (recomendar devolve
     mostrarAdocao=false). */
  function renderizarBlocoAdocao() {
    var bloco = el('aside', 'rec-adocao');
    bloco.setAttribute('aria-label', 'Adoção de vira-lata (SRD)');

    /* Foto do SRD da base, só ilustração do bloco — sem link, nem
       no crédito (autor e licença em texto, como nos cards). Sem
       foto na base, o bloco funciona só com texto. */
    var srd = null;
    racas.forEach(function (raca) {
      if (raca.porte === 'variavel') srd = raca;
    });
    if (srd && srd.foto && srd.foto.src) {
      var figura = el('figure', 'rec-adocao-foto');
      var img = document.createElement('img');
      img.src = '../' + srd.foto.src;
      img.alt = 'Vira-lata caramelo, o cachorro sem raça definida mais comum do Brasil';
      img.loading = 'lazy';
      figura.appendChild(img);
      if (srd.foto.autor || srd.foto.licenca) {
        figura.appendChild(el('figcaption', 'rec-credito',
          'Foto: ' + [srd.foto.autor, srd.foto.licenca].filter(Boolean).join(' · ')));
      }
      bloco.appendChild(figura);
    }

    var textos = el('div', 'rec-adocao-textos');
    textos.appendChild(el('p', 'rec-adocao-selo', 'Antes do ranking, um convite'));
    textos.appendChild(el('h3', 'rec-adocao-titulo',
      'E um vira-lata adotado?'));
    textos.appendChild(el('p', 'rec-adocao-texto',
      'O SRD — sem raça definida — é o cachorro mais comum do Brasil, e os abrigos e ONGs do país estão cheios deles esperando uma família. ' +
      'Adotar é salvar uma vida e, de quebra, escolher com os olhos abertos: em ONG, feira de adoção ou lar temporário, você conhece o cão adulto e escolhe o tamanho, o temperamento e a pelagem que cabem na sua casa — sem surpresa de filhote que cresce diferente do esperado.'));
    textos.appendChild(el('p', 'rec-adocao-texto',
      'Por isso ele não compete no ranking abaixo: não é uma raça a mais na lista, é outro caminho para ter um cachorro. ' +
      'Se fizer sentido para você, visite um abrigo ou ONG da sua cidade e conheça os cães pessoalmente — a conexão costuma decidir melhor que qualquer percentual.'));
    bloco.appendChild(textos);
    return bloco;
  }

  /* ---------- Tela de resultado ---------- */
  /* opcoes.restaurar: vindo do voltar do navegador ou do clique em
     retomar — rolagem restaurada para a posição exata salva no
     clique em "saiba mais", sem foco que puxe a tela para o título.
     opcoes.focoSemRolar: retomar pelo aviso — o botão clicado some,
     então o foco vai ao título com preventScroll e a rolagem pousa
     no ponto salvo. Sem opcoes, é chegada nova ao resultado (fim do
     formulário): pousa no topo da página (logo mínimo, título do
     resultado, adoção e cards) com foco no título sem rolar —
     focar rolando pararia no meio do cabeçalho. Recarregar (F5)
     nunca cai aqui sozinho: abre no topo e oferece retomar. */
  function renderizarResultado(opcoes) {
    var restaurar = !!(opcoes && opcoes.restaurar);
    estado.tela = 'resultado';
    /* Resultado (conclusão, voltar/avançar ou retomar):
       apresentação pré-perguntas some antes de desenhar, para a
       altura da página já nascer sem ela — a rolagem salva do
       "saiba mais" foi medida neste mesmo layout enxuto. */
    atualizarApresentacao(true);
    raiz.textContent = '';
    var res = estado.resultado;

    /* Editar respostas empilha etapa: voltar do navegador retorna
       ao resultado, avançar volta à edição. Usado pelo aviso de
       recorte de porte e pelo botão no fim do resultado. */
    function editarRespostas() {
      estado.passo = 0;
      renderizarPergunta();
      empilharEtapa();
    }

    var titulo = el('h2', 'rec-resultado-titulo', 'Raças que combinam com a sua casa');
    raiz.appendChild(titulo);
    raiz.appendChild(el('p', 'rec-resultado-intro',
      'O percentual é compatibilidade com o que você respondeu — não é promessa de que vai dar certo. ' +
      'Cada card mostra por que a raça entrou e onde ela perde pontos.'));

    /* Recorte de porte visível, de forma discreta (feedback do
       Thiago, 23/12/2026): quem marcou portes específicos precisa
       entender por que a lista encolheu — e ter o caminho de volta
       a um clique, sem caçar o botão no fim da página. */
    if (res.portesSelecionados) {
      var recorte = el('p', 'rec-recorte-porte');
      recorte.appendChild(document.createTextNode(
        formatarRecortePorte(res.portesSelecionados) + ' '));
      var editarRecorte = el('button', 'rec-recorte-editar', 'Editar respostas');
      editarRecorte.type = 'button';
      editarRecorte.addEventListener('click', editarRespostas);
      recorte.appendChild(editarRecorte);
      raiz.appendChild(recorte);
    }

    /* Alerta de bem-estar: cão de fora (segundo feedback, 23/12/2026).
       Fora de casa só é recomendação com abrigo, sombra, água e
       convívio — isolado no quintal não é vida de cachorro. */
    if (estado.respostas.dentroFora === 'fora') {
      var foraAviso = el('p', 'rec-aviso rec-aviso-bemestar',
        'Um aviso honesto sobre cão de fora: ele precisa de abrigo contra chuva e sol, sombra, água fresca sempre, ' +
        'cerca segura e convívio diário com a família. Cachorro isolado ou acorrentado no quintal adoece, late e sofre — ' +
        'se a ideia é companhia só de vez em quando, talvez ainda não seja a hora de ter um.');
      foraAviso.setAttribute('role', 'alert');
      raiz.appendChild(foraAviso);
    }

    /* Alerta de bem-estar: mais de 8h sozinho (desenho, 7.1/10). */
    if (estado.respostas.solidao === 'mais-8h') {
      var bemEstar = el('p', 'rec-aviso rec-aviso-bemestar',
        'Um aviso honesto: nenhum cachorro deveria ficar mais de 8 horas sozinho todo dia. ' +
        'As raças abaixo são as que melhor toleram, mas considere creche, passeador, alguém em casa parte do dia — ou esperar o momento certo.');
      bemEstar.setAttribute('role', 'alert');
      raiz.appendChild(bemEstar);
    }

    /* Nenhuma raça forte: dizer com todas as letras (desenho, 7.2).
       Ranking vazio dentro do recorte de porte (ex.: apartamento
       pequeno + só gigante) é dito como o que é — combinação que
       não fecha — sem fingir vencedor nem mostrar porte que a
       pessoa não pediu; o caminho é editar as respostas. */
    if (res.melhorScore === null) {
      var textoVazio;
      if (res.portesSelecionados && res.eliminadas.length) {
        textoVazio = 'Nenhuma raça de porte ' + listaPortes(res.portesSelecionados) +
          ' passou nos seus filtros. Não mostramos outros portes porque foi o que você escolheu: ' +
          'vale editar as respostas para ampliar os portes ou rever o que pesou — ' +
          'as raças desse recorte que ficaram fora estão abaixo, com os motivos.';
      } else if (res.portesSelecionados) {
        textoVazio = 'Nenhuma raça de porte ' + listaPortes(res.portesSelecionados) +
          ' para mostrar dentro desse recorte. Não mostramos outros portes porque foi o que você escolheu: ' +
          'vale editar as respostas para ampliar os portes.';
      } else {
        textoVazio = 'Nenhuma raça da base passou nos seus filtros. Vale rever as respostas — ou olhar as eliminadas abaixo para entender o que pesou.';
      }
      raiz.appendChild(el('p', 'rec-aviso rec-aviso-fraco', textoVazio));
    } else if (res.melhorScore < 60) {
      raiz.appendChild(el('p', 'rec-aviso rec-aviso-fraco',
        'Nenhuma raça combinou forte com as suas respostas (a melhor ficou em ' + res.melhorScore + '%). ' +
        'Isso costuma indicar rotina apertada para um cachorro agora, ou respostas que vale rever. O ranking abaixo é o melhor encaixe disponível, não um vencedor folgado.'));
    }

    /* Destaque de adoção logo acima dos cards do ranking (decisão
       do Thiago em 23/12/2026) — só para quem aceitou SRD na
       pergunta; "não" não vê nem o bloco. */
    if (res.mostrarAdocao) raiz.appendChild(renderizarBlocoAdocao());

    if (res.totalEmpateTecnico > 1) {
      raiz.appendChild(el('p', 'rec-empate-nota',
        'As ' + res.totalEmpateTecnico + ' primeiras estão em empate técnico (diferença de até ' +
        MARGEM_EMPATE_TECNICO + ' pontos): combinam igualmente com você — a escolha entre elas é estilo de vida, não precisão do ranking.'));
    }

    /* Disclaimer do selo por raça (feedback do Thiago,
       23/12/2026): logo acima dos cards e abaixo do bloco de
       adoção quando ele aparece (sem SRD, direto acima dos
       cards). Na revisão visual do mesmo dia, ele pediu BEM mais
       destaque — bloco próprio, cor forte e chamativa e símbolo
       de atenção — porque o bloquinho discreto anterior passava
       despercebido. Curto e direto, sem prometer rede neural já
       ativa: hoje cada clique conta só raça e posição, sem
       guardar as respostas, para ajudar a aprimorar o algoritmo
       de seleção. Sem cards (ranking vazio), o aviso não
       aparece: não há selo para clicar. */
    if (res.resultados.length) {
      var avisoSelo = el('aside', 'rec-selo-aviso');
      avisoSelo.setAttribute('aria-label', 'Atenção: ajude a aprimorar as indicações');
      var iconeAviso = el('span', 'rec-selo-aviso-icone', '⚠');
      iconeAviso.setAttribute('aria-hidden', 'true');
      avisoSelo.appendChild(iconeAviso);
      var textosAviso = el('div', 'rec-selo-aviso-textos');
      textosAviso.appendChild(el('strong', 'rec-selo-aviso-titulo',
        'Atenção: ajude a aprimorar as indicações'));
      textosAviso.appendChild(el('p', 'rec-selo-aviso-texto',
        'Clique em “♥ Faz sentido” nas raças que combinam com você. ' +
        'Cada clique conta só a raça e a posição dela, sem guardar ' +
        'suas respostas — e ajuda a melhorar o algoritmo de seleção.'));
      avisoSelo.appendChild(textosAviso);
      raiz.appendChild(avisoSelo);
    }

    var grade = el('div', 'rec-grade');
    res.resultados.slice(0, estado.mostrarAte).forEach(function (item) {
      grade.appendChild(renderizarCard(item, true));
    });
    raiz.appendChild(grade);

    if (estado.mostrarAte < res.resultados.length) {
      var proximas = el('button', 'rec-btn rec-proximas',
        'Ver as próximas 5 (' + (res.resultados.length - estado.mostrarAte) + ' restantes)');
      proximas.type = 'button';
      /* Anúncio discreto do lote novo para leitor de tela: os cards
         entram na grade sem re-renderizar a tela, então sem isto a
         pessoa não saberia que algo apareceu abaixo. */
      var statusLote = el('p', 'rec-sr-only');
      statusLote.setAttribute('role', 'status');
      statusLote.setAttribute('aria-live', 'polite');
      proximas.addEventListener('click', function (evento) {
        /* Correção de UX (feedback do Thiago em 23/12/2026): o
           clique redesenhava o resultado inteiro e focava o título,
           jogando a pessoa de volta ao topo. Agora os cards novos
           são ANEXADOS à grade existente — os já visíveis nem são
           tocados — e a rolagem é restaurada para o pixel exato de
           antes do clique, mesmo se a ancoragem de rolagem do
           navegador tentar compensar o crescimento da grade acima
           do botão (o CSS também desliga overflow-anchor no app). */
        var rolagemAntes = window.scrollY || 0;
        var inicio = estado.mostrarAte;
        var fim = Math.min(inicio + 5, res.resultados.length);
        var primeiroNovo = null;
        res.resultados.slice(inicio, fim).forEach(function (item) {
          var card = renderizarCard(item, true);
          if (!primeiroNovo) primeiroNovo = card;
          grade.appendChild(card);
        });
        estado.mostrarAte = fim;
        dispararEvento('recomendador_proximas5');
        statusLote.textContent = 'Mais ' + (fim - inicio) + ' raças exibidas: posições ' +
          (inicio + 1) + ' a ' + fim + ' de ' + res.resultados.length + '.';
        if (fim < res.resultados.length) {
          proximas.textContent = 'Ver as próximas 5 (' +
            (res.resultados.length - fim) + ' restantes)';
        } else {
          /* Fim da lista: o botão vira aviso visível no mesmo lugar,
             depois dos cards novos. */
          var fimLista = el('p', 'rec-fim-lista',
            'Você viu todas as ' + res.resultados.length + ' raças que passaram nos seus filtros.');
          proximas.parentNode.insertBefore(fimLista, proximas);
          proximas.parentNode.removeChild(proximas);
        }
        window.scrollTo(0, rolagemAntes);
        /* Teclado: foco no título do primeiro card novo, sem rolar
           — o Tab seguinte cai no "saiba mais" dele, na ordem de
           leitura (vale também no lote final, quando o botão some).
           Mouse/toque: foco e tela ficam onde estavam. */
        if (ativacaoPorTeclado(evento) && primeiroNovo) {
          focarSemRolar(primeiroNovo.querySelector('.rec-card-nome'));
        }
        /* Lote revelado faz parte do estado: voltar da página de
           uma raça mostra os mesmos cards, e o marcador da etapa
           acompanha (replace, sem empilhar entrada nova). */
        salvarEstado();
        registrarHistorico(true);
      });
      raiz.appendChild(proximas);
      raiz.appendChild(statusLote);
    }

    /* Eliminadas: recolhidas, com motivos — "ver mesmo assim".
       <details> nativo expande abaixo do summary sem re-renderizar
       nada: a rolagem de quem clicou não é tocada (só salvamos o
       estado aberto/fechado para a restauração). */
    if (res.eliminadas.length) {
      var detalhes = el('details', 'rec-eliminadas');
      detalhes.open = !!estado.eliminadasAbertas;
      detalhes.addEventListener('toggle', function () {
        estado.eliminadasAbertas = detalhes.open;
        salvarEstado();
      });
      detalhes.appendChild(el('summary', null,
        'Fora da lista por incompatibilidade com suas respostas (' + res.eliminadas.length + ') — ver mesmo assim'));
      var listaElim = el('ul', 'rec-eliminadas-lista');
      res.eliminadas.forEach(function (item) {
        var li = el('li');
        li.appendChild(el('b', null, item.raca.nome + ' '));
        li.appendChild(el('span', 'rec-eliminada-score', '(' + item.score + '% se não fosse o filtro)'));
        var motivos = el('ul');
        item.motivosEliminacao.forEach(function (m) { motivos.appendChild(el('li', null, m)); });
        li.appendChild(motivos);
        listaElim.appendChild(li);
      });
      detalhes.appendChild(listaElim);
      raiz.appendChild(detalhes);
    }

    /* Refazer / editar: editar volta ao passo 1 com respostas intactas;
       refazer limpa tudo. Aqui a troca de tela é o pedido da pessoa,
       então focar o título da pergunta (e rolar até ele) é o
       comportamento certo — diferente das atualizações no lugar
       acima, que não podem roubar a rolagem. */
    var acoes = el('div', 'rec-acoes');
    var editar = el('button', 'rec-btn rec-btn-alt', 'Editar respostas');
    editar.type = 'button';
    editar.addEventListener('click', editarRespostas);
    var refazer = el('button', 'rec-btn rec-btn-alt', 'Refazer do zero');
    refazer.type = 'button';
    refazer.addEventListener('click', function () {
      /* Refazer limpa o estado salvo de verdade: sessionStorage
         apagado e marcador atual substituído pelo formulário
         vazio. Entradas antigas do histórico não têm respostas
         (só o marcador da etapa), então voltar não as ressuscita. */
      estado.respostas = {}; estado.passo = 0; estado.resultado = null;
      estado.mostrarAte = 5; estado.racasFazemSentido = [];
      estado.rolagem = 0; estado.eliminadasAbertas = false;
      persistencia.limpar();
      renderizarPergunta();
      registrarHistorico(true);
    });
    acoes.appendChild(editar);
    acoes.appendChild(refazer);
    raiz.appendChild(acoes);

    if (restaurar) {
      /* Pousa EXATAMENTE onde a pessoa estava ao clicar em "saiba
         mais" — mesmo ponto da página, card clicado no mesmo lugar
         da tela. A rolagem é aplicada já, de forma síncrona, e não
         no próximo frame: esperar um frame mostraria o topo antes
         do salto. As fotos têm aspect-ratio no CSS, então a altura
         da grade já nasce reservada e a posição não muda quando
         elas carregam. */
      if (opcoes && opcoes.focoSemRolar) focarSemRolar(titulo);
      window.scrollTo(0, estado.rolagem || 0);
    } else {
      /* Chegada nova: topo da página, resultado começando logo
         abaixo do logo mínimo; foco no título sem rolar, para a
         tela não parar no meio do cabeçalho. */
      window.scrollTo(0, 0);
      focarSemRolar(titulo);
    }
  }

  /* ---------- Restauração: voltar, avançar e recarregar ---------- */
  function aplicarSnapshot(snap) {
    estado.respostas = snap.respostas;
    estado.passo = snap.passo;
    estado.tela = snap.tela;
    estado.mostrarAte = snap.mostrarAte;
    estado.racasFazemSentido = (snap.racasFazemSentido || []).slice();
    estado.rolagem = snap.rolagem;
    estado.eliminadasAbertas = snap.eliminadasAbertas;
    /* Resultado recalculado, nunca salvo pronto: mesmo ranking,
       sem evento de conclusão novo no GA4. */
    estado.resultado = snap.tela === 'resultado'
      ? recomendar(racas, estado.respostas) : null;
  }

  function renderizarEstadoAtual(restaurar) {
    if (estado.tela === 'resultado' && estado.resultado) {
      renderizarResultado({ restaurar: !!restaurar });
    } else {
      estado.tela = 'pergunta';
      renderizarPergunta();
    }
  }

  /* Voltar/avançar do navegador entre etapas nossas. O marcador
     manda na etapa; as respostas vêm do sessionStorage (as mais
     recentes — editar uma resposta e andar pelo histórico não
     desfaz a edição, que é o comportamento esperado de formulário).
     Entrada sem marcador nosso não é nossa: o navegador cuida. */
  window.addEventListener('popstate', function (evento) {
    var marcador = evento.state;
    if (!marcador || marcador.rcRecomendador !== 1) return;
    /* Voltar/avançar decide pela pessoa: a oferta de retomada, se
       estava pendente, deixa de existir — a etapa do histórico é o
       destino. */
    snapshotOferta = null;
    elementoOferta = null;
    var snap = persistencia.carregar() || restaurarSnapshot(marcador.estado);
    if (snap) {
      aplicarSnapshot(snap);
    } else {
      /* Estado apagado (refazer do zero): voltar não ressuscita. */
      estado.respostas = {}; estado.resultado = null; estado.racasFazemSentido = [];
      estado.mostrarAte = 5; estado.rolagem = 0; estado.eliminadasAbertas = false;
    }
    /* Sem snapshot (refazer apagou), a etapa do marcador não vale:
       pousa na pergunta 1 vazia, não na última pergunta órfã. */
    estado.passo = snap ? Math.max(0, Math.min(PERGUNTAS.length - 1,
      Math.floor(Number(marcador.passo)) || 0)) : 0;
    estado.tela = marcador.tela === 'resultado' && snap ? 'resultado' : 'pergunta';
    if (estado.tela === 'resultado') {
      estado.mostrarAte = Math.max(5, Math.floor(Number(marcador.mostrarAte)) || 5);
      estado.resultado = recomendar(racas, estado.respostas);
    }
    estado.profundidade = Math.max(0, Math.floor(Number(marcador.profundidade)) || 0);
    renderizarEstadoAtual(true);
    salvarEstado();
  });

  /* Sair da página (página da raça, fechar, trocar de aba): salva
     a posição e o estado mais recentes. */
  window.addEventListener('pagehide', salvarEstado);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') salvarEstado();
  });

  /* Rolagem do resultado salva com respiro, para o avançar do
     navegador também pousar no lugar certo. */
  var timerRolagem = null;
  window.addEventListener('scroll', function () {
    if (estado.tela !== 'resultado') return;
    window.clearTimeout(timerRolagem);
    timerRolagem = window.setTimeout(salvarEstado, 150);
  }, { passive: true });

  /* Carga da página — quem restaura automaticamente é SÓ o
     voltar/avançar do navegador. F5 (reload) e chegada por link
     (navigate) abrem a página do começo, no topo, sem focar o
     formulário nem rolar para ele; havendo estado salvo nesta aba,
     ele vira o aviso discreto de retomada acima da pergunta 1.
     Marcador nosso no histórico NÃO é evidência de retorno: ele
     sobrevive ao F5 — tratá-lo (e o reload) como restauração era o
     defeito relatado pelo Thiago em 23/12/2026 ("só de dar um F5,
     ele já me levou pro formulário automaticamente, e pulou o
     começo da página"). Link clicado na página de uma raça também
     é navegação comum: abre no topo e oferece retomar; só o botão
     Voltar pousa direto no resultado, na posição exata salva. */
  var marcadorAtual = null;
  try {
    if (window.history.state && window.history.state.rcRecomendador === 1) {
      marcadorAtual = window.history.state;
    }
  } catch (e) { marcadorAtual = null; }
  var tipoNavegacao = null;
  try {
    var entradas = window.performance &&
      window.performance.getEntriesByType('navigation');
    if (entradas && entradas[0]) tipoNavegacao = entradas[0].type;
  } catch (e) { tipoNavegacao = null; }

  var snapshotSalvo = persistencia.carregar() ||
    (marcadorAtual ? restaurarSnapshot(marcadorAtual.estado) : null);
  var temProgressoSalvo = !!snapshotSalvo &&
    (snapshotSalvo.tela === 'resultado' || snapshotSalvo.passo > 0 ||
     Object.keys(snapshotSalvo.respostas).length > 0);

  if (tipoNavegacao === 'back_forward' && snapshotSalvo) {
    /* Retorno pelo voltar/avançar: pousa na etapa e na rolagem
       exatas de onde a pessoa saiu. */
    aplicarSnapshot(snapshotSalvo);
    if (marcadorAtual) {
      estado.passo = Math.max(0, Math.min(PERGUNTAS.length - 1,
        Math.floor(Number(marcadorAtual.passo)) || 0));
      estado.profundidade = Math.max(0,
        Math.floor(Number(marcadorAtual.profundidade)) || 0);
      if (marcadorAtual.tela === 'resultado' && estado.tela === 'resultado') {
        estado.mostrarAte = Math.max(5,
          Math.floor(Number(marcadorAtual.mostrarAte)) || estado.mostrarAte);
      } else if (marcadorAtual.tela !== 'resultado') {
        estado.tela = 'pergunta';
        estado.resultado = null;
      }
    }
    renderizarEstadoAtual(true);
    salvarEstado();
    registrarHistorico(true);
  } else if (temProgressoSalvo) {
    /* F5 ou link com sessão em andamento: topo da página, pergunta
       1 nova e aviso de retomada. O estado salvo fica intacto até a
       pessoa escolher (salvarEstado preserva enquanto a oferta está
       pendente); a profundidade do marcador é mantida para o voltar
       interno continuar coerente se ela retomar. */
    snapshotOferta = snapshotSalvo;
    if (marcadorAtual) {
      estado.profundidade = Math.max(0,
        Math.floor(Number(marcadorAtual.profundidade)) || 0);
    }
    renderizarPergunta({ semFoco: true });
    /* Com marcador nosso (F5), a entrada atual fica como está: ela
       descreve a etapa salva e, sem sessionStorage, é onde o
       snapshot da oferta mora — substituí-la apagaria a retomada.
       Sem marcador (chegada por link), registra a etapa inicial. */
    if (!marcadorAtual) registrarHistorico(true);
  } else {
    /* Primeira visita (ou estado vazio/inutilizável): formulário
       novo, página no topo, sem foco roubado. */
    persistencia.limpar();
    renderizarPergunta({ semFoco: true });
    registrarHistorico(true);
  }
}

/* =====================================================================
 * 8. EXPORTS — navegador e Node (testes) a partir do mesmo arquivo.
 * ===================================================================== */
var RCRecomendador = {
  PERGUNTAS: PERGUNTAS,
  PESOS: PESOS,
  MARGEM_EMPATE_TECNICO: MARGEM_EMPATE_TECNICO,
  rotuloCompatibilidade: rotuloCompatibilidade,
  formatarVidaAnos: formatarVidaAnos,
  formatarOrigem: formatarOrigem,
  normalizarRespostas: normalizarRespostas,
  portesSelecionados: portesSelecionados,
  formatarRecortePorte: formatarRecortePorte,
  motivosEliminacao: motivosEliminacao,
  avaliarRaca: avaliarRaca,
  recomendar: recomendar,
  CHAVE_ESTADO_REC: CHAVE_ESTADO_REC,
  snapshotEstado: snapshotEstado,
  restaurarSnapshot: restaurarSnapshot,
  criarPersistencia: criarPersistencia,
  primeiraPerguntaSemResposta: primeiraPerguntaSemResposta,
  sincronizarTotalPerguntas: sincronizarTotalPerguntas
};
if (typeof window !== 'undefined') window.RCRecomendador = RCRecomendador;
if (typeof module !== 'undefined' && module.exports) module.exports = RCRecomendador;

/* Interface: defer garante DOM pronto, mas o guard cobre qualquer
   ordem de carregamento. Em Node não há document: nada roda. */
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciarInterface);
  } else {
    iniciarInterface();
  }
}
