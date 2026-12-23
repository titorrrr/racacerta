/*
  recomendador-dados.js — GERADO por gerar_paginas.py a partir de
  dados/racas.json + dados/fotos-creditos.json. NÃO EDITE À MÃO:
  edite a ficha em dados/racas.json e rode `python3 gerar_paginas.py`.

  Os dados vão embutidos (e não via fetch de JSON) para o recomendador
  funcionar também aberto como arquivo local (file://), igual ao
  classificador. Nenhuma resposta do formulário sai do navegador.
*/
window.RC_META = {
 "versao": "1.4.0",
 "dataAtualizacao": "2026-12-23",
 "metodologia": "Base de características das 41 raças populares do recorte v1 do recomendador + card de adoção SRD (desenho em docs/mvp-recomendador.md, seções 3, 4 e 6). Porte, peso e altura vêm de modelo/portes.json (referências AKC/FCI/Wikidata por raça), com ajustes marcados em 'estimativas' quando a faixa original era degenerada ou a variedade difere (Poodle toy/miniatura, Spitz Alemão Anão, Buldogue Campeiro e SRD). As notas 1-5 são síntese editorial a partir do padrão FCI/CBKC, das fichas da AKC e de consenso veterinário: 1 = muito baixo/fraco, 5 = muito alto/forte na característica nomeada (em 'solidao', 'criancas', 'caes', 'gatos', 'treino', 'calor' e 'frio', 5 é o polo favorável: tolera bem ficar sozinho, convive bem, aprende fácil, tolera calor, tolera frio). Não são medições científicas: descrevem a tendência típica da raça, e o indivíduo, a socialização e o manejo pesam tanto quanto a raça. Campos mais opinativos (custo relativo sem valor em R$, solidao, calor, frio, gatos e ajustes de faixa) estão listados em 'estimativas' de cada raça. 'presenca' é o selo de presença no Brasil da seção 3 do desenho: nível 1 só com evidência nomeável (top 10 do PetCenso 2025 ou raça brasileira CBKC/FCI), nível 2 para o restante do recorte sem checagem datada de ranking CBKC nesta versão, nível 3 apenas sem nenhuma evidência (nenhuma raça do recorte). Nunca há número de canis: a CBKC não publica base aberta de afixos. Saúde traz predisposições conhecidas sem alarmismo e sem promessa: não substitui avaliação veterinária nem testes genéticos dos pais. O campo 'aparencia' (23/12/2026, segundo feedback do formulário) é curadoria visual editorial — etiquetas como 'lobo' (tipo primitivo/spitz/pastor de orelhas em pé e focinho alongado), 'focinho-curto' (braquicefálico ou focinho visivelmente curto), 'pelo-longo', 'pelo-curto', 'orelhas-em-pe' e 'visual-fofo' — a partir do padrão da raça e da aparência típica; não é medição nem promessa sobre o indivíduo (SRD fica sem etiqueta porque varia). O campo 'frio' (23/12/2026, feedback 'temperatura da cidade onde mora') é a tolerância típica ao frio (5 = tolera bem), síntese editorial a partir de pelagem e subpelo, massa corporal, focinho e origem da raça, no mesmo estatuto do campo 'calor': raça de subpelo denso e origem fria (Husky, Samoieda, Malamute, Akitas, Chow Chow, Bernês) fica no topo; miniatura de pelo curto e sem subpelo (Chihuahua, Pinscher Miniatura) fica na base. Está listado em 'estimativas' de cada raça e cruza com o clima da cidade declarado no formulário. O campo 'vidaAnos' (faixa de expectativa de vida em anos, exibida nos cards e nas páginas de raça e cruzada com a pergunta de longevidade do formulário a partir de 23/12/2026) é a faixa típica publicada na ficha da raça quando a fonte da ficha a traz — em geral a ficha da AKC citada em 'fontes'. Padrão FCI/CBKC/UKC não publica longevidade: para Akita Inu, American Pit Bull Terrier, Terrier Brasileiro, Buldogue Campeiro e Fila Brasileiro a faixa é síntese editorial de consenso de clubes e literatura veterinária, listada em 'estimativas' dessas raças. No SRD a faixa também é estimativa e varia muito por porte e indivíduo. Expectativa de vida é média de raça, não promessa individual: linhagem, saúde, peso, cuidado veterinário e sorte pesam tanto quanto a raça. O campo 'origem' (23/12/2026, pedido do Thiago: origem do cão nos cards) é o país de origem da raça conforme o padrão citado em 'fontes' de cada ficha (FCI, AKC, UKC ou CBKC), exibido nos cards do resultado e na ficha técnica da página da raça. Quando a origem é disputada ou compartilhada entre países (Shih Tzu, Spitz Alemão Anão, Maltês, Bulldog Francês, Poodle, Labrador, Husky Siberiano e American Pit Bull Terrier), o texto nomeia os dois lados e 'origem' está listado em 'estimativas' dessas fichas, como curadoria editorial. As três raças brasileiras do recorte (Terrier Brasileiro, Buldogue Campeiro e Fila Brasileiro) vêm destacadas como brasileiras. O SRD não tem país de origem: é o cachorro brasileiro por adoção, e a formulação também está marcada em 'estimativas'. Origem é informação para decidir, não critério de pontuação: o formulário não pergunta preferência de país, então ela não entra no score (decisão registrada em docs/decisoes.md).",
 "fontesGerais": [
  {
   "rotulo": "PetCenso 2025 (Petlove) — top 10 de cães no Brasil e metodologia (base de 1,8 milhão de pets do ecossistema Petlove)"
  },
  {
   "rotulo": "CBKC — ranking de criadores (top 5 por raça) e padrões oficiais das raças brasileiras"
  },
  {
   "rotulo": "FCI — padrões oficiais das raças (números citados em cada ficha)"
  },
  {
   "rotulo": "AKC — fichas de raça (temperamento, cuidados, saúde e faixas de porte)",
   "url": "https://www.akc.org/dog-breeds/"
  },
  {
   "rotulo": "modelo/portes.json (base interna do projeto) — porte, peso e altura de referência"
  }
 ]
};
window.RC_RACAS = [
 {
  "slug": "shih-tzu",
  "nome": "Shih Tzu",
  "nomeCanonico": "Shih Tzu",
  "origem": "Tibete (China)",
  "porte": "mini",
  "pesoKg": [
   4.1,
   7.3
  ],
  "alturaCm": [
   22.9,
   26.7
  ],
  "energia": 2,
  "peloQueda": 2,
  "escovacao": 4,
  "latido": 3,
  "solidao": 3,
  "criancas": 4,
  "caes": 4,
  "gatos": 4,
  "treino": 3,
  "guarda": 2,
  "caca": 1,
  "custo": 3,
  "calor": 2,
  "frio": 3,
  "vidaAnos": [
   10,
   16
  ],
  "saude": "Predisposição a problemas oculares, respiratórios (focinho curto) e de pele; exige atenção com calor e com os olhos.",
  "temperamento": "Companheiro afetuoso e sociável, feito para ficar perto das pessoas; teimosia leve no treino e pouca necessidade de exercício.",
  "resumo": "Mini de companhia, calmo e carinhoso; pede escovação frequente e cuidado com o calor.",
  "presenca": {
   "nivel": 1,
   "texto": "Criação ativa confirmada no Brasil",
   "fonte": "PetCenso 2025 (Petlove) — top 10 de cães no Brasil (2º lugar, 17%)",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "AKC — ficha da raça Shih Tzu",
    "url": "https://www.akc.org/dog-breeds/shih-tzu/"
   },
   {
    "rotulo": "FCI — padrão oficial nº 208 (Shih Tzu)"
   }
  ],
  "estimativas": [
   "calor",
   "custo",
   "frio",
   "gatos",
   "origem",
   "solidao"
  ],
  "aparencia": [
   "focinho-curto",
   "pelo-longo",
   "visual-fofo"
  ],
  "foto": {
   "src": "img/racas/shih-tzu.jpg",
   "autor": "claralieu",
   "licenca": "CC BY 2.0",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:Shih_Tzu_Reference_-12.jpg"
  }
 },
 {
  "slug": "yorkshire-terrier",
  "nome": "Yorkshire Terrier",
  "nomeCanonico": "Yorkshire Terrier",
  "origem": "Inglaterra (Reino Unido)",
  "porte": "mini",
  "pesoKg": [
   2.0,
   3.2
  ],
  "alturaCm": [
   17.8,
   20.3
  ],
  "energia": 3,
  "peloQueda": 1,
  "escovacao": 4,
  "latido": 4,
  "solidao": 2,
  "criancas": 3,
  "caes": 3,
  "gatos": 3,
  "treino": 3,
  "guarda": 3,
  "caca": 3,
  "custo": 3,
  "calor": 3,
  "frio": 2,
  "vidaAnos": [
   11,
   15
  ],
  "saude": "Predisposição a luxação de patela, colapso de traqueia e problemas dentários; corpo frágil pede manejo cuidadoso.",
  "temperamento": "Pequeno com alma de terrier: alerta, corajoso e grudado no dono; late para avisar e não gosta de ficar sozinho.",
  "resumo": "Mini valente e apegado, solta pouco pelo; late bastante e é frágil para crianças pequenas.",
  "presenca": {
   "nivel": 1,
   "texto": "Criação ativa confirmada no Brasil",
   "fonte": "PetCenso 2025 (Petlove) — top 10 de cães no Brasil (3º lugar, 6%)",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "AKC — ficha da raça Yorkshire Terrier",
    "url": "https://www.akc.org/dog-breeds/yorkshire-terrier/"
   },
   {
    "rotulo": "FCI — padrão oficial nº 86 (Yorkshire Terrier)"
   }
  ],
  "estimativas": [
   "calor",
   "custo",
   "frio",
   "gatos",
   "pesoKg",
   "solidao"
  ],
  "aparencia": [
   "pelo-longo",
   "orelhas-em-pe",
   "visual-fofo"
  ],
  "foto": {
   "src": "img/racas/yorkshire-terrier.jpg",
   "autor": "George2001hi",
   "licenca": "CC BY-SA 3.0",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:Billy_the_Yorkshire_Terrier_(Black_and_Tan).JPG"
  }
 },
 {
  "slug": "spitz-alemao-anao",
  "nome": "Spitz Alemão Anão (Lulu)",
  "nomeCanonico": "Pomeranian",
  "origem": "Alemanha (variedade anã desenvolvida na Inglaterra)",
  "porte": "mini",
  "pesoKg": [
   1.8,
   3.5
  ],
  "alturaCm": [
   18,
   24
  ],
  "energia": 3,
  "peloQueda": 3,
  "escovacao": 4,
  "latido": 4,
  "solidao": 2,
  "criancas": 3,
  "caes": 3,
  "gatos": 3,
  "treino": 3,
  "guarda": 3,
  "caca": 2,
  "custo": 3,
  "calor": 2,
  "frio": 4,
  "vidaAnos": [
   12,
   16
  ],
  "saude": "Predisposição a luxação de patela, colapso de traqueia, alopecia X e problemas dentários; pelagem densa sofre no calor.",
  "temperamento": "Vivo, esperto e muito apegado; late como alarme da casa e pode ser possessivo se não for socializado.",
  "resumo": "Bolinha de pelo alerta e grudada no dono; late muito e pede escovação e socialização.",
  "presenca": {
   "nivel": 1,
   "texto": "Criação ativa confirmada no Brasil",
   "fonte": "PetCenso 2025 (Petlove) — top 10 de cães no Brasil (Spitz Alemão, 4º lugar, 5%)",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "AKC — ficha da raça Pomeranian",
    "url": "https://www.akc.org/dog-breeds/pomeranian/"
   },
   {
    "rotulo": "FCI — padrão oficial nº 97 (Spitz Alemão, variedade Anão)"
   }
  ],
  "estimativas": [
   "alturaCm",
   "calor",
   "custo",
   "frio",
   "gatos",
   "origem",
   "pesoKg",
   "solidao"
  ],
  "aparencia": [
   "lobo",
   "pelo-longo",
   "orelhas-em-pe",
   "visual-fofo"
  ],
  "foto": {
   "src": "img/racas/spitz-alemao-anao.jpg",
   "autor": "Anja",
   "licenca": "CC BY-SA 4.0",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:Pomeranian_baby.jpg"
  }
 },
 {
  "slug": "lhasa-apso",
  "nome": "Lhasa Apso",
  "nomeCanonico": "Lhasa Apso",
  "origem": "Tibete",
  "porte": "mini",
  "pesoKg": [
   5.4,
   8.2
  ],
  "alturaCm": [
   25.4,
   27.9
  ],
  "energia": 2,
  "peloQueda": 2,
  "escovacao": 4,
  "latido": 3,
  "solidao": 3,
  "criancas": 3,
  "caes": 3,
  "gatos": 3,
  "treino": 2,
  "guarda": 4,
  "caca": 2,
  "custo": 3,
  "calor": 3,
  "frio": 4,
  "vidaAnos": [
   12,
   15
  ],
  "saude": "Predisposição a problemas oculares, renais e de pele; pelagem longa exige manutenção constante.",
  "temperamento": "Independente e desconfiado com estranhos, herança de cão de guarda de mosteiro; fiel à família e teimoso no treino.",
  "resumo": "Mini guardião, calmo dentro de casa e reservado com estranhos; pelo longo pede cuidado diário.",
  "presenca": {
   "nivel": 1,
   "texto": "Criação ativa confirmada no Brasil",
   "fonte": "PetCenso 2025 (Petlove) — top 10 de cães no Brasil (5º lugar, 3%)",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "AKC — ficha da raça Lhasa Apso",
    "url": "https://www.akc.org/dog-breeds/lhasa-apso/"
   },
   {
    "rotulo": "FCI — padrão oficial nº 227 (Lhasa Apso)"
   }
  ],
  "estimativas": [
   "calor",
   "custo",
   "frio",
   "gatos",
   "solidao"
  ],
  "aparencia": [
   "focinho-curto",
   "pelo-longo"
  ],
  "foto": {
   "src": "img/racas/lhasa-apso.jpg",
   "autor": "Svenska Mässan from Sweden",
   "licenca": "CC BY 2.0",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:LHASA_APSO,_NO_JV-15_An_Tan_wu%E2%80%99s_Congac_(23664055233).jpg"
  }
 },
 {
  "slug": "golden-retriever",
  "nome": "Golden Retriever",
  "nomeCanonico": "Golden Retriever",
  "origem": "Escócia (Reino Unido)",
  "porte": "grande",
  "pesoKg": [
   24.9,
   34.0
  ],
  "alturaCm": [
   54.6,
   61.0
  ],
  "energia": 4,
  "peloQueda": 5,
  "escovacao": 3,
  "latido": 2,
  "solidao": 2,
  "criancas": 5,
  "caes": 5,
  "gatos": 4,
  "treino": 5,
  "guarda": 2,
  "caca": 3,
  "custo": 4,
  "calor": 3,
  "frio": 4,
  "vidaAnos": [
   10,
   12
  ],
  "saude": "Predisposição a displasia de quadril/cotovelo, câncer (risco acima da média) e problemas de pele e ouvido.",
  "temperamento": "Dócil, paciente e apaixonado por gente; quer agradar, aprende fácil e sofre se ficar muito tempo sozinho.",
  "resumo": "Grande coração de família: sociável e fácil de treinar, mas solta muito pelo e precisa de exercício.",
  "presenca": {
   "nivel": 1,
   "texto": "Criação ativa confirmada no Brasil",
   "fonte": "PetCenso 2025 (Petlove) — top 10 de cães no Brasil (6º lugar, 3%)",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "AKC — ficha da raça Golden Retriever",
    "url": "https://www.akc.org/dog-breeds/golden-retriever/"
   },
   {
    "rotulo": "FCI — padrão oficial nº 111 (Golden Retriever)"
   }
  ],
  "estimativas": [
   "calor",
   "custo",
   "frio",
   "gatos",
   "solidao"
  ],
  "aparencia": [
   "pelo-longo"
  ],
  "foto": {
   "src": "img/racas/golden-retriever.jpg",
   "autor": "Barras",
   "licenca": "CC BY 3.0",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:A_Golden_Retriever-9_(Barras).JPG"
  }
 },
 {
  "slug": "pinscher-miniatura",
  "nome": "Pinscher Miniatura",
  "nomeCanonico": "Miniature Pinscher",
  "origem": "Alemanha",
  "porte": "mini",
  "pesoKg": [
   3.6,
   4.5
  ],
  "alturaCm": [
   25.4,
   31.8
  ],
  "energia": 4,
  "peloQueda": 2,
  "escovacao": 1,
  "latido": 5,
  "solidao": 2,
  "criancas": 2,
  "caes": 3,
  "gatos": 2,
  "treino": 3,
  "guarda": 4,
  "caca": 4,
  "custo": 2,
  "calor": 4,
  "frio": 1,
  "vidaAnos": [
   12,
   16
  ],
  "saude": "Predisposição a luxação de patela e problemas oculares; corpo pequeno e frágil para quedas e crianças agitadas.",
  "temperamento": "Energia em miniatura: destemido, alerta e dono do pedaço; late muito e adora perseguir o que se move.",
  "resumo": "Mini elétrico e valente, de pelo curto e fácil; late bastante e não combina com solidão.",
  "presenca": {
   "nivel": 1,
   "texto": "Criação ativa confirmada no Brasil",
   "fonte": "PetCenso 2025 (Petlove) — top 10 de cães no Brasil (Pinscher, 7º lugar, 3%)",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "AKC — ficha da raça Miniature Pinscher",
    "url": "https://www.akc.org/dog-breeds/miniature-pinscher/"
   },
   {
    "rotulo": "FCI — padrão oficial nº 185 (Zwergpinscher)"
   }
  ],
  "estimativas": [
   "calor",
   "custo",
   "frio",
   "gatos",
   "solidao"
  ],
  "aparencia": [
   "pelo-curto",
   "orelhas-em-pe"
  ],
  "foto": {
   "src": "img/racas/pinscher-miniatura.jpg",
   "autor": "Sebastian Wallin",
   "licenca": "CC BY 3.0",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:Miniature_pinscher.jpg"
  }
 },
 {
  "slug": "dachshund",
  "nome": "Dachshund (Salsicha)",
  "nomeCanonico": "Dachshund",
  "origem": "Alemanha",
  "porte": "mini",
  "pesoKg": [
   5.0,
   14.5
  ],
  "alturaCm": [
   12.7,
   22.9
  ],
  "energia": 3,
  "peloQueda": 2,
  "escovacao": 2,
  "latido": 4,
  "solidao": 2,
  "criancas": 3,
  "caes": 3,
  "gatos": 2,
  "treino": 2,
  "guarda": 3,
  "caca": 5,
  "custo": 2,
  "calor": 3,
  "frio": 2,
  "vidaAnos": [
   12,
   16
  ],
  "saude": "Predisposição forte a doença do disco intervertebral (coluna longa): evitar escadas, saltos e sobrepeso.",
  "temperamento": "Teimoso, corajoso e grudado no dono; nasceu para caçar em toca, late alto e persegue o que se mexe.",
  "resumo": "Salsicha teimoso e carinhoso; late bastante e a coluna pede cuidado redobrado.",
  "presenca": {
   "nivel": 1,
   "texto": "Criação ativa confirmada no Brasil",
   "fonte": "PetCenso 2025 (Petlove) — top 10 de cães no Brasil (8º lugar, 2%)",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "AKC — ficha da raça Dachshund",
    "url": "https://www.akc.org/dog-breeds/dachshund/"
   },
   {
    "rotulo": "FCI — padrão oficial nº 148 (Dachshund)"
   }
  ],
  "estimativas": [
   "alturaCm",
   "calor",
   "custo",
   "frio",
   "gatos",
   "pesoKg",
   "solidao"
  ],
  "aparencia": [
   "pelo-curto"
  ],
  "foto": {
   "src": "img/racas/dachshund.jpg",
   "autor": "Katemil94",
   "licenca": "CC BY-SA 4.0",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:%EB%8B%A5%EC%8A%A4%ED%9B%88%ED%8A%B8(%EB%8B%A8%EB%AA%A8%EC%A2%85)_(Dachshund_(Short)).jpg"
  }
 },
 {
  "slug": "pug",
  "nome": "Pug",
  "nomeCanonico": "Pug",
  "origem": "China",
  "porte": "mini",
  "pesoKg": [
   6.4,
   8.2
  ],
  "alturaCm": [
   25.4,
   33.0
  ],
  "energia": 2,
  "peloQueda": 4,
  "escovacao": 1,
  "latido": 2,
  "solidao": 2,
  "criancas": 4,
  "caes": 4,
  "gatos": 4,
  "treino": 3,
  "guarda": 2,
  "caca": 1,
  "custo": 3,
  "calor": 1,
  "frio": 2,
  "vidaAnos": [
   12,
   15
  ],
  "saude": "Focinho muito curto: síndrome braquicefálica, dificuldade para respirar e tolerar calor/exercício; olhos expostos e tendência a obesidade.",
  "temperamento": "Palhaço carinhoso que vive para companhia; calmo dentro de casa e infeliz longe das pessoas.",
  "resumo": "Mini de colo, dócil e engraçado; solta pelo, ronca e sofre muito com calor.",
  "presenca": {
   "nivel": 1,
   "texto": "Criação ativa confirmada no Brasil",
   "fonte": "PetCenso 2025 (Petlove) — top 10 de cães no Brasil (9º lugar, 2%)",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "AKC — ficha da raça Pug",
    "url": "https://www.akc.org/dog-breeds/pug/"
   },
   {
    "rotulo": "FCI — padrão oficial nº 253 (Pug)"
   }
  ],
  "estimativas": [
   "calor",
   "custo",
   "frio",
   "gatos",
   "solidao"
  ],
  "aparencia": [
   "focinho-curto",
   "pelo-curto",
   "visual-fofo"
  ],
  "foto": {
   "src": "img/racas/pug.jpg",
   "autor": "Xidrep",
   "licenca": "CC BY-SA 3.0",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:Mops-duke-mopszucht-vom-maegdebrunnen.jpg"
  }
 },
 {
  "slug": "maltes",
  "nome": "Maltês",
  "nomeCanonico": "Maltese",
  "origem": "Bacia do Mediterrâneo (Itália/Malta)",
  "porte": "mini",
  "pesoKg": [
   2.0,
   3.2
  ],
  "alturaCm": [
   17.8,
   22.9
  ],
  "energia": 2,
  "peloQueda": 1,
  "escovacao": 5,
  "latido": 3,
  "solidao": 2,
  "criancas": 3,
  "caes": 3,
  "gatos": 4,
  "treino": 3,
  "guarda": 2,
  "caca": 1,
  "custo": 3,
  "calor": 3,
  "frio": 2,
  "vidaAnos": [
   12,
   15
  ],
  "saude": "Predisposição a luxação de patela, problemas dentários e de fígado (shunt); lágrima mancha o pelo branco.",
  "temperamento": "Doce, brincalhão e totalmente voltado às pessoas; pelo branco longo pede escovação diária ou tosa curta.",
  "resumo": "Mini branco de colo, quase não solta pelo; exige escovação/tosa e não gosta de solidão.",
  "presenca": {
   "nivel": 1,
   "texto": "Criação ativa confirmada no Brasil",
   "fonte": "PetCenso 2025 (Petlove) — top 10 de cães no Brasil (10º lugar, 2%)",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "AKC — ficha da raça Maltese",
    "url": "https://www.akc.org/dog-breeds/maltese/"
   },
   {
    "rotulo": "FCI — padrão oficial nº 65 (Maltês)"
   }
  ],
  "estimativas": [
   "calor",
   "custo",
   "frio",
   "gatos",
   "origem",
   "pesoKg",
   "solidao"
  ],
  "aparencia": [
   "pelo-longo",
   "visual-fofo"
  ],
  "foto": {
   "src": "img/racas/maltes.jpg",
   "autor": "Alfredo Borba",
   "licenca": "CC BY-SA 4.0",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:Maltese_Dog_1.jpg"
  }
 },
 {
  "slug": "bulldog-frances",
  "nome": "Bulldog Francês",
  "nomeCanonico": "French Bulldog",
  "origem": "França (a partir de bulldogs ingleses)",
  "porte": "pequeno",
  "pesoKg": [
   8.0,
   14.0
  ],
  "alturaCm": [
   27.9,
   33.0
  ],
  "energia": 2,
  "peloQueda": 3,
  "escovacao": 1,
  "latido": 2,
  "solidao": 2,
  "criancas": 4,
  "caes": 4,
  "gatos": 3,
  "treino": 3,
  "guarda": 3,
  "caca": 2,
  "custo": 4,
  "calor": 1,
  "frio": 2,
  "vidaAnos": [
   10,
   12
  ],
  "saude": "Braquicefálico: respiração difícil, intolerância grave ao calor, problemas de coluna, pele e alergias; partos frequentemente por cesárea.",
  "temperamento": "Companheiro engraçado e apegado, de pouca energia; quer estar junto e pode ser teimoso no treino.",
  "resumo": "Pequeno musculoso e carinhoso, calmo em apartamento; sofre com calor e pede orçamento de saúde.",
  "presenca": {
   "nivel": 2,
   "texto": "Presença provável no Brasil, sem confirmação recente localizada",
   "fonte": "Raça muito popular no Brasil (demanda de busca e criação registrada), sem checagem datada de ranking CBKC nesta versão",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "AKC — ficha da raça French Bulldog",
    "url": "https://www.akc.org/dog-breeds/french-bulldog/"
   },
   {
    "rotulo": "FCI — padrão oficial nº 101 (Bouledogue Français)"
   }
  ],
  "estimativas": [
   "calor",
   "custo",
   "frio",
   "gatos",
   "origem",
   "pesoKg",
   "solidao"
  ],
  "aparencia": [
   "focinho-curto",
   "pelo-curto",
   "orelhas-em-pe",
   "visual-fofo"
  ],
  "foto": {
   "src": "img/racas/bulldog-frances.jpg",
   "autor": "Ildar Sagdejev",
   "licenca": "CC BY-SA 4.0",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:2008-07-28_Dog_at_Frolick_Field.jpg"
  }
 },
 {
  "slug": "poodle",
  "nome": "Poodle (toy/miniatura)",
  "nomeCanonico": "Poodle",
  "origem": "França (origem disputada com a Alemanha)",
  "porte": "pequeno",
  "pesoKg": [
   3.0,
   7.0
  ],
  "alturaCm": [
   24,
   35
  ],
  "energia": 3,
  "peloQueda": 1,
  "escovacao": 5,
  "latido": 3,
  "solidao": 2,
  "criancas": 4,
  "caes": 4,
  "gatos": 4,
  "treino": 5,
  "guarda": 3,
  "caca": 2,
  "custo": 3,
  "calor": 3,
  "frio": 3,
  "vidaAnos": [
   14,
   18
  ],
  "saude": "Predisposição a luxação de patela e atrofia progressiva de retina nas variedades menores; pelo que não cai exige tosa regular.",
  "temperamento": "Um dos cães mais inteligentes e treináveis; ativo, sensível e muito ligado à família, aprende truques com facilidade.",
  "resumo": "Pequeno gênio de pelo que quase não cai; pede tosa frequente e companhia.",
  "presenca": {
   "nivel": 2,
   "texto": "Presença provável no Brasil, sem confirmação recente localizada",
   "fonte": "Raça tradicional e presente no Brasil, sem checagem datada de ranking CBKC nesta versão",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "AKC — ficha da raça Poodle",
    "url": "https://www.akc.org/dog-breeds/poodle/"
   },
   {
    "rotulo": "FCI — padrão oficial nº 172 (Caniche/Poodle)"
   }
  ],
  "estimativas": [
   "alturaCm",
   "calor",
   "custo",
   "frio",
   "gatos",
   "origem",
   "pesoKg",
   "solidao"
  ],
  "aparencia": [
   "pelo-longo",
   "visual-fofo"
  ],
  "foto": {
   "src": "img/racas/poodle.jpg",
   "autor": "Tim Wilson from Blaine, MN, USA",
   "licenca": "CC BY 2.0",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:Full_attention_(8067543690).jpg"
  }
 },
 {
  "slug": "labrador",
  "nome": "Labrador",
  "nomeCanonico": "Labrador Retriever",
  "origem": "Canadá (Terra Nova), desenvolvido na Inglaterra",
  "porte": "grande",
  "pesoKg": [
   24.9,
   36.3
  ],
  "alturaCm": [
   54.6,
   62.2
  ],
  "energia": 5,
  "peloQueda": 5,
  "escovacao": 2,
  "latido": 2,
  "solidao": 2,
  "criancas": 5,
  "caes": 5,
  "gatos": 4,
  "treino": 5,
  "guarda": 2,
  "caca": 3,
  "custo": 4,
  "calor": 3,
  "frio": 4,
  "vidaAnos": [
   11,
   13
  ],
  "saude": "Predisposição a displasia de quadril/cotovelo, obesidade (apetite enorme) e problemas oculares.",
  "temperamento": "Extrovertido, paciente e apaixonado por água e por gente; filhote e jovem são bem agitados e mastigam tudo.",
  "resumo": "Grande parceiro de família e esporte; solta muito pelo e precisa gastar energia todo dia.",
  "presenca": {
   "nivel": 2,
   "texto": "Presença provável no Brasil, sem confirmação recente localizada",
   "fonte": "Raça muito popular no Brasil, sem checagem datada de ranking CBKC nesta versão",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "AKC — ficha da raça Labrador Retriever",
    "url": "https://www.akc.org/dog-breeds/labrador-retriever/"
   },
   {
    "rotulo": "FCI — padrão oficial nº 122 (Labrador Retriever)"
   }
  ],
  "estimativas": [
   "calor",
   "custo",
   "frio",
   "gatos",
   "origem",
   "solidao"
  ],
  "aparencia": [
   "pelo-curto"
  ],
  "foto": {
   "src": "img/racas/labrador.jpg",
   "autor": "IDS.photos from Tiverton, UK",
   "licenca": "CC BY-SA 2.0",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:Labrador_on_Quantock_(2175262184).jpg"
  }
 },
 {
  "slug": "border-collie",
  "nome": "Border Collie",
  "nomeCanonico": "Border Collie",
  "origem": "Grã-Bretanha (fronteira Inglaterra–Escócia)",
  "porte": "medio",
  "pesoKg": [
   13.6,
   24.9
  ],
  "alturaCm": [
   45.7,
   55.9
  ],
  "energia": 5,
  "peloQueda": 4,
  "escovacao": 2,
  "latido": 3,
  "solidao": 1,
  "criancas": 3,
  "caes": 3,
  "gatos": 3,
  "treino": 5,
  "guarda": 3,
  "caca": 4,
  "custo": 3,
  "calor": 3,
  "frio": 4,
  "vidaAnos": [
   12,
   15
  ],
  "saude": "Predisposição a anomalia do olho do collie, epilepsia e sensibilidade a medicamentos (gene MDR1).",
  "temperamento": "Inteligência e energia de trabalho: precisa de tarefa, esporte e estímulo mental diário, senão inventa o que fazer (e destrói).",
  "resumo": "Médio atleta e gênio do treino; só combina com rotina muito ativa.",
  "presenca": {
   "nivel": 2,
   "texto": "Presença provável no Brasil, sem confirmação recente localizada",
   "fonte": "Raça popular no Brasil, inclusive no meio rural e esportivo, sem checagem datada de ranking CBKC nesta versão",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "AKC — ficha da raça Border Collie",
    "url": "https://www.akc.org/dog-breeds/border-collie/"
   },
   {
    "rotulo": "FCI — padrão oficial nº 297 (Border Collie)"
   }
  ],
  "estimativas": [
   "calor",
   "custo",
   "frio",
   "gatos",
   "solidao"
  ],
  "aparencia": [
   "lobo",
   "pelo-longo",
   "orelhas-em-pe"
  ],
  "foto": {
   "src": "img/racas/border-collie.jpg",
   "autor": "Rebeccakhawk",
   "licenca": "CC BY-SA 4.0",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:Border_Collie_at_beach.jpg"
  }
 },
 {
  "slug": "pastor-alemao",
  "nome": "Pastor Alemão",
  "nomeCanonico": "German Shepherd Dog",
  "origem": "Alemanha",
  "porte": "grande",
  "pesoKg": [
   22.7,
   40.8
  ],
  "alturaCm": [
   55.9,
   66.0
  ],
  "energia": 4,
  "peloQueda": 5,
  "escovacao": 2,
  "latido": 3,
  "solidao": 2,
  "criancas": 4,
  "caes": 3,
  "gatos": 3,
  "treino": 5,
  "guarda": 5,
  "caca": 3,
  "custo": 4,
  "calor": 3,
  "frio": 5,
  "vidaAnos": [
   9,
   13
  ],
  "saude": "Predisposição a displasia de quadril/cotovelo, mielopatia degenerativa e torção gástrica.",
  "temperamento": "Leal, inteligente e protetor; aprende rápido e precisa de socialização, exercício e um trabalho para a cabeça.",
  "resumo": "Grande guarda e parceiro fiel; solta muito pelo e exige treino e atividade.",
  "presenca": {
   "nivel": 2,
   "texto": "Presença provável no Brasil, sem confirmação recente localizada",
   "fonte": "Raça tradicional e presente no Brasil, sem checagem datada de ranking CBKC nesta versão",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "AKC — ficha da raça German Shepherd Dog",
    "url": "https://www.akc.org/dog-breeds/german-shepherd-dog/"
   },
   {
    "rotulo": "FCI — padrão oficial nº 166 (Pastor Alemão)"
   }
  ],
  "estimativas": [
   "calor",
   "custo",
   "frio",
   "gatos",
   "solidao"
  ],
  "aparencia": [
   "lobo",
   "pelo-longo",
   "orelhas-em-pe"
  ],
  "foto": {
   "src": "img/racas/pastor-alemao.jpg",
   "autor": "Jakub Hałun",
   "licenca": "CC BY-SA 4.0",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:20110425_German_Shepherd_Dog_8505.jpg"
  }
 },
 {
  "slug": "rottweiler",
  "nome": "Rottweiler",
  "nomeCanonico": "Rottweiler",
  "origem": "Alemanha",
  "porte": "grande",
  "pesoKg": [
   36.3,
   61.2
  ],
  "alturaCm": [
   55.9,
   68.6
  ],
  "energia": 3,
  "peloQueda": 3,
  "escovacao": 1,
  "latido": 2,
  "solidao": 3,
  "criancas": 3,
  "caes": 2,
  "gatos": 2,
  "treino": 4,
  "guarda": 5,
  "caca": 3,
  "custo": 4,
  "calor": 3,
  "frio": 4,
  "vidaAnos": [
   9,
   11
  ],
  "saude": "Predisposição a displasia, câncer ósseo (osteossarcoma), problemas cardíacos e torção gástrica.",
  "temperamento": "Calmo e confiante com a família, guardião nato; força enorme exige socialização precoce e tutor experiente.",
  "resumo": "Grande guardião tranquilo em casa; pede experiência, socialização e espaço.",
  "presenca": {
   "nivel": 2,
   "texto": "Presença provável no Brasil, sem confirmação recente localizada",
   "fonte": "Raça presente no Brasil, sem checagem datada de ranking CBKC nesta versão",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "AKC — ficha da raça Rottweiler",
    "url": "https://www.akc.org/dog-breeds/rottweiler/"
   },
   {
    "rotulo": "FCI — padrão oficial nº 147 (Rottweiler)"
   }
  ],
  "estimativas": [
   "calor",
   "custo",
   "frio",
   "gatos",
   "solidao"
  ],
  "aparencia": [
   "pelo-curto"
  ],
  "foto": {
   "src": "img/racas/rottweiler.jpg",
   "autor": "Dr. Manfred Herrmann Allgemeiner Deutscher Rottweiler-Klub (ADRK) e.V. http://www.ADRK.de",
   "licenca": "CC BY-SA 3.0",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:Rottweiler_standing_facing_left.jpg"
  }
 },
 {
  "slug": "beagle",
  "nome": "Beagle",
  "nomeCanonico": "Beagle",
  "origem": "Inglaterra (Reino Unido)",
  "porte": "pequeno",
  "pesoKg": [
   5.9,
   13.6
  ],
  "alturaCm": [
   33.0,
   38.1
  ],
  "energia": 4,
  "peloQueda": 3,
  "escovacao": 1,
  "latido": 5,
  "solidao": 2,
  "criancas": 5,
  "caes": 5,
  "gatos": 4,
  "treino": 2,
  "guarda": 2,
  "caca": 5,
  "custo": 3,
  "calor": 4,
  "frio": 3,
  "vidaAnos": [
   12,
   15
  ],
  "saude": "Predisposição a obesidade, epilepsia, hipotireoidismo e problemas de ouvido; apetite sem freio.",
  "temperamento": "Alegre, sociável e guiado pelo nariz: uiva/late alto, foge atrás de cheiro e treina no ritmo dele.",
  "resumo": "Pequeno farejador feliz com todos; barulhento, faminto e difícil de chamar de volta.",
  "presenca": {
   "nivel": 2,
   "texto": "Presença provável no Brasil, sem confirmação recente localizada",
   "fonte": "Raça popular no Brasil, sem checagem datada de ranking CBKC nesta versão",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "AKC — ficha da raça Beagle",
    "url": "https://www.akc.org/dog-breeds/beagle/"
   },
   {
    "rotulo": "FCI — padrão oficial nº 161 (Beagle)"
   }
  ],
  "estimativas": [
   "calor",
   "custo",
   "frio",
   "gatos",
   "solidao"
  ],
  "aparencia": [
   "pelo-curto"
  ],
  "foto": {
   "src": "img/racas/beagle.jpg",
   "autor": "Slyronit",
   "licenca": "CC BY-SA 4.0",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:Beagle_at_Hua_Hin_beach_03.jpg"
  }
 },
 {
  "slug": "boxer",
  "nome": "Boxer",
  "nomeCanonico": "Boxer",
  "origem": "Alemanha",
  "porte": "grande",
  "pesoKg": [
   25,
   32
  ],
  "alturaCm": [
   54.6,
   63.5
  ],
  "energia": 4,
  "peloQueda": 3,
  "escovacao": 1,
  "latido": 2,
  "solidao": 2,
  "criancas": 5,
  "caes": 4,
  "gatos": 3,
  "treino": 3,
  "guarda": 4,
  "caca": 3,
  "custo": 4,
  "calor": 2,
  "frio": 2,
  "vidaAnos": [
   10,
   12
  ],
  "saude": "Predisposição a câncer, cardiomiopatia, torção gástrica e problemas respiratórios leves pelo focinho curto.",
  "temperamento": "Eterno filhote: brincalhão, paciente com crianças e protetor sem ser agressivo; energia alta por anos.",
  "resumo": "Grande brincalhão e guarda da família; precisa de exercício e sofre com calor.",
  "presenca": {
   "nivel": 2,
   "texto": "Presença provável no Brasil, sem confirmação recente localizada",
   "fonte": "Raça tradicional no Brasil, sem checagem datada de ranking CBKC nesta versão",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "AKC — ficha da raça Boxer",
    "url": "https://www.akc.org/dog-breeds/boxer/"
   },
   {
    "rotulo": "FCI — padrão oficial nº 144 (Boxer)"
   }
  ],
  "estimativas": [
   "calor",
   "custo",
   "frio",
   "gatos",
   "solidao"
  ],
  "aparencia": [
   "focinho-curto",
   "pelo-curto"
  ],
  "foto": {
   "src": "img/racas/boxer.jpg",
   "autor": "Autor não identificado",
   "licenca": "Public domain",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:Boxer_brindle_sitting_beach.jpg"
  }
 },
 {
  "slug": "chow-chow",
  "nome": "Chow Chow",
  "nomeCanonico": "Chow Chow",
  "origem": "China",
  "porte": "medio",
  "pesoKg": [
   20.4,
   31.8
  ],
  "alturaCm": [
   43.2,
   50.8
  ],
  "energia": 2,
  "peloQueda": 5,
  "escovacao": 4,
  "latido": 2,
  "solidao": 4,
  "criancas": 2,
  "caes": 2,
  "gatos": 2,
  "treino": 2,
  "guarda": 4,
  "caca": 3,
  "custo": 3,
  "calor": 1,
  "frio": 5,
  "vidaAnos": [
   8,
   12
  ],
  "saude": "Predisposição a displasia, entrópio (pálpebra virada), hipotireoidismo e intolerância ao calor pela pelagem dupla densa.",
  "temperamento": "Reservado e independente, quase felino; leal a poucas pessoas, desconfiado de estranhos e pouco tolerante a manuseio.",
  "resumo": "Médio peludo e independente, calmo em casa; solta muito pelo e não é cão de colo nem de calor.",
  "presenca": {
   "nivel": 2,
   "texto": "Presença provável no Brasil, sem confirmação recente localizada",
   "fonte": "Raça presente no Brasil, sem checagem datada de ranking CBKC nesta versão",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "AKC — ficha da raça Chow Chow",
    "url": "https://www.akc.org/dog-breeds/chow-chow/"
   },
   {
    "rotulo": "FCI — padrão oficial nº 205 (Chow Chow)"
   }
  ],
  "estimativas": [
   "calor",
   "custo",
   "frio",
   "gatos",
   "solidao"
  ],
  "aparencia": [
   "lobo",
   "pelo-longo",
   "orelhas-em-pe",
   "visual-fofo"
  ],
  "foto": {
   "src": "img/racas/chow-chow.jpg",
   "autor": "Томасина",
   "licenca": "CC BY-SA 3.0",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:Chow-chow_in_Tallinn.JPG"
  }
 },
 {
  "slug": "husky-siberiano",
  "nome": "Husky Siberiano",
  "nomeCanonico": "Siberian Husky",
  "origem": "Sibéria (Rússia), desenvolvido no Alasca (EUA)",
  "porte": "medio",
  "pesoKg": [
   15.9,
   27.2
  ],
  "alturaCm": [
   50.8,
   59.7
  ],
  "energia": 5,
  "peloQueda": 5,
  "escovacao": 3,
  "latido": 3,
  "solidao": 1,
  "criancas": 4,
  "caes": 4,
  "gatos": 2,
  "treino": 2,
  "guarda": 1,
  "caca": 5,
  "custo": 3,
  "calor": 1,
  "frio": 5,
  "vidaAnos": [
   12,
   14
  ],
  "saude": "Predisposição a problemas oculares (catarata, atrofia de retina) e displasia; pelagem de neve sofre no calor brasileiro.",
  "temperamento": "Atlético, sociável e teimoso: uiva em vez de latir, foge se tiver chance e persegue animais pequenos.",
  "resumo": "Médio de trenó, lindo e elétrico; solta pelo demais, foge fácil e detesta calor e solidão.",
  "presenca": {
   "nivel": 2,
   "texto": "Presença provável no Brasil, sem confirmação recente localizada",
   "fonte": "Raça popular no Brasil apesar do clima, sem checagem datada de ranking CBKC nesta versão",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "AKC — ficha da raça Siberian Husky",
    "url": "https://www.akc.org/dog-breeds/siberian-husky/"
   },
   {
    "rotulo": "FCI — padrão oficial nº 270 (Husky Siberiano)"
   }
  ],
  "estimativas": [
   "calor",
   "custo",
   "frio",
   "gatos",
   "origem",
   "solidao"
  ],
  "aparencia": [
   "lobo",
   "pelo-longo",
   "orelhas-em-pe"
  ],
  "foto": {
   "src": "img/racas/husky-siberiano.jpg",
   "autor": "xJaM",
   "licenca": "CC BY-SA 3.0",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:Husky_L.jpg"
  }
 },
 {
  "slug": "akita-inu",
  "nome": "Akita Inu",
  "nomeCanonico": "Akita",
  "origem": "Japão",
  "porte": "grande",
  "pesoKg": [
   30,
   40
  ],
  "alturaCm": [
   61.0,
   67.0
  ],
  "energia": 3,
  "peloQueda": 5,
  "escovacao": 2,
  "latido": 2,
  "solidao": 4,
  "criancas": 2,
  "caes": 1,
  "gatos": 1,
  "treino": 2,
  "guarda": 5,
  "caca": 4,
  "custo": 4,
  "calor": 2,
  "frio": 5,
  "vidaAnos": [
   10,
   13
  ],
  "saude": "Predisposição a doenças autoimunes, hipotireoidismo, displasia e torção gástrica.",
  "temperamento": "Digno, silencioso e muito leal; reservado com estranhos e frequentemente intolerante com outros cães, sobretudo do mesmo sexo.",
  "resumo": "Grande guardião silencioso e independente; não combina com outros cães nem com tutor inexperiente.",
  "presenca": {
   "nivel": 2,
   "texto": "Presença provável no Brasil, sem confirmação recente localizada",
   "fonte": "Raça presente no Brasil, sem checagem datada de ranking CBKC nesta versão",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "FCI — padrão oficial nº 255 (Akita)"
   },
   {
    "rotulo": "CBKC — padrão oficial da raça Akita"
   }
  ],
  "estimativas": [
   "calor",
   "custo",
   "frio",
   "gatos",
   "solidao",
   "vidaAnos"
  ],
  "aparencia": [
   "lobo",
   "pelo-longo",
   "orelhas-em-pe"
  ],
  "foto": {
   "src": "img/racas/akita-inu.jpg",
   "autor": "Biser Yanev",
   "licenca": "CC BY-SA 4.0",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:Akita_Inu_dog.jpg"
  }
 },
 {
  "slug": "akita-americano",
  "nome": "Akita Americano",
  "nomeCanonico": "American Akita",
  "origem": "Estados Unidos (a partir do Akita japonês)",
  "porte": "grande",
  "pesoKg": [
   31.8,
   59.0
  ],
  "alturaCm": [
   61.0,
   71.1
  ],
  "energia": 3,
  "peloQueda": 5,
  "escovacao": 2,
  "latido": 2,
  "solidao": 3,
  "criancas": 3,
  "caes": 1,
  "gatos": 1,
  "treino": 2,
  "guarda": 5,
  "caca": 4,
  "custo": 4,
  "calor": 2,
  "frio": 5,
  "vidaAnos": [
   10,
   13
  ],
  "saude": "Predisposição a displasia, doenças autoimunes, hipotireoidismo e torção gástrica.",
  "temperamento": "Poderoso e protetor, afetuoso com a família e reservado com estranhos; tendência a conflito com outros cães pede manejo experiente.",
  "resumo": "Grande guardião leal e imponente; solta muito pelo e exige experiência e socialização.",
  "presenca": {
   "nivel": 2,
   "texto": "Presença provável no Brasil, sem confirmação recente localizada",
   "fonte": "Raça presente no Brasil (inclusive criação nacional conhecida), sem checagem datada de ranking CBKC nesta versão",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "AKC — ficha da raça Akita (tipo americano)",
    "url": "https://www.akc.org/dog-breeds/akita/"
   },
   {
    "rotulo": "FCI — padrão oficial nº 344 (Akita Americano)"
   }
  ],
  "estimativas": [
   "calor",
   "custo",
   "frio",
   "gatos",
   "solidao"
  ],
  "aparencia": [
   "lobo",
   "pelo-longo",
   "orelhas-em-pe"
  ],
  "foto": {
   "src": "img/racas/akita-americano.jpg",
   "autor": "Canarian",
   "licenca": "CC BY-SA 4.0",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:Americanakita-grey%26white3.jpg"
  }
 },
 {
  "slug": "cocker-spaniel-ingles",
  "nome": "Cocker Spaniel Inglês",
  "nomeCanonico": "English Cocker Spaniel",
  "origem": "Inglaterra (Reino Unido)",
  "porte": "pequeno",
  "pesoKg": [
   11.8,
   15.4
  ],
  "alturaCm": [
   38.1,
   43.2
  ],
  "energia": 4,
  "peloQueda": 3,
  "escovacao": 4,
  "latido": 3,
  "solidao": 2,
  "criancas": 4,
  "caes": 4,
  "gatos": 4,
  "treino": 4,
  "guarda": 2,
  "caca": 4,
  "custo": 3,
  "calor": 3,
  "frio": 3,
  "vidaAnos": [
   12,
   14
  ],
  "saude": "Predisposição a otite (orelhas longas), problemas oculares e displasia; pelo pede tosa/escovação regular.",
  "temperamento": "Alegre, abanando o rabo o tempo todo; adora gente, passeio e farejar, e fica triste sozinho.",
  "resumo": "Pequeno spaniel feliz e sociável; pede exercício, escovação e companhia.",
  "presenca": {
   "nivel": 2,
   "texto": "Presença provável no Brasil, sem confirmação recente localizada",
   "fonte": "Raça presente no Brasil, sem checagem datada de ranking CBKC nesta versão",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "AKC — ficha da raça English Cocker Spaniel",
    "url": "https://www.akc.org/dog-breeds/english-cocker-spaniel/"
   },
   {
    "rotulo": "FCI — padrão oficial nº 5 (Cocker Spaniel Inglês)"
   }
  ],
  "estimativas": [
   "calor",
   "custo",
   "frio",
   "gatos",
   "solidao"
  ],
  "aparencia": [
   "pelo-longo",
   "visual-fofo"
  ],
  "foto": {
   "src": "img/racas/cocker-spaniel-ingles.jpg",
   "autor": "Jean-Pol GRANDMONT",
   "licenca": "CC BY 4.0",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:0_Bill_-_Cocker_spaniel_anglais_(1).JPG"
  }
 },
 {
  "slug": "cavalier-king-charles",
  "nome": "Cavalier King Charles",
  "nomeCanonico": "Cavalier King Charles Spaniel",
  "origem": "Inglaterra (Reino Unido)",
  "porte": "pequeno",
  "pesoKg": [
   5.9,
   8.2
  ],
  "alturaCm": [
   30.5,
   33.0
  ],
  "energia": 2,
  "peloQueda": 3,
  "escovacao": 3,
  "latido": 2,
  "solidao": 1,
  "criancas": 5,
  "caes": 5,
  "gatos": 5,
  "treino": 4,
  "guarda": 1,
  "caca": 2,
  "custo": 4,
  "calor": 2,
  "frio": 3,
  "vidaAnos": [
   12,
   15
  ],
  "saude": "Predisposição importante a doença valvar mitral (coração) e siringomielia; acompanhamento cardiológico é parte do pacote.",
  "temperamento": "Doçura em forma de cão: ama todo mundo, adapta-se a colo ou passeio e sofre muito se ficar sozinho.",
  "resumo": "Pequeno de colo, gentil com todos; não tolera solidão e pede atenção ao coração.",
  "presenca": {
   "nivel": 2,
   "texto": "Presença provável no Brasil, sem confirmação recente localizada",
   "fonte": "Raça em crescimento no Brasil, sem checagem datada de ranking CBKC nesta versão",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "AKC — ficha da raça Cavalier King Charles Spaniel",
    "url": "https://www.akc.org/dog-breeds/cavalier-king-charles-spaniel/"
   },
   {
    "rotulo": "FCI — padrão oficial nº 136 (Cavalier King Charles Spaniel)"
   }
  ],
  "estimativas": [
   "calor",
   "custo",
   "frio",
   "gatos",
   "solidao"
  ],
  "aparencia": [
   "focinho-curto",
   "pelo-longo",
   "visual-fofo"
  ],
  "foto": {
   "src": "img/racas/cavalier-king-charles.jpg",
   "autor": "Bene Riobó",
   "licenca": "CC BY-SA 4.0",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:Cavalier_king_charles_spaniel_en_St%C3%A5nga.jpg"
  }
 },
 {
  "slug": "chihuahua",
  "nome": "Chihuahua",
  "nomeCanonico": "Chihuahua",
  "origem": "México",
  "porte": "mini",
  "pesoKg": [
   1.5,
   3.0
  ],
  "alturaCm": [
   12.7,
   20.3
  ],
  "energia": 3,
  "peloQueda": 2,
  "escovacao": 1,
  "latido": 4,
  "solidao": 2,
  "criancas": 2,
  "caes": 2,
  "gatos": 3,
  "treino": 3,
  "guarda": 3,
  "caca": 2,
  "custo": 2,
  "calor": 4,
  "frio": 1,
  "vidaAnos": [
   14,
   16
  ],
  "saude": "Predisposição a luxação de patela, colapso de traqueia, hipoglicemia e problemas dentários; muito frágil a quedas.",
  "temperamento": "Mini com autoestima gigante: alerta, apegado a uma pessoa e desconfiado de estranhos; late para avisar.",
  "resumo": "O menor dos cães: portátil e valente, late bastante e é frágil para crianças pequenas.",
  "presenca": {
   "nivel": 2,
   "texto": "Presença provável no Brasil, sem confirmação recente localizada",
   "fonte": "Raça presente no Brasil, sem checagem datada de ranking CBKC nesta versão",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "AKC — ficha da raça Chihuahua",
    "url": "https://www.akc.org/dog-breeds/chihuahua/"
   },
   {
    "rotulo": "FCI — padrão oficial nº 218 (Chihuahua)"
   }
  ],
  "estimativas": [
   "calor",
   "custo",
   "frio",
   "gatos",
   "pesoKg",
   "solidao"
  ],
  "aparencia": [
   "pelo-curto",
   "orelhas-em-pe",
   "visual-fofo"
  ],
  "foto": {
   "src": "img/racas/chihuahua.jpg",
   "autor": "Robert Simmons",
   "licenca": "CC BY 2.0",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:Chihuahua_portrait.jpg"
  }
 },
 {
  "slug": "schnauzer-miniatura",
  "nome": "Schnauzer Miniatura",
  "nomeCanonico": "Miniature Schnauzer",
  "origem": "Alemanha",
  "porte": "pequeno",
  "pesoKg": [
   5.0,
   9.1
  ],
  "alturaCm": [
   30.5,
   35.6
  ],
  "energia": 3,
  "peloQueda": 1,
  "escovacao": 4,
  "latido": 4,
  "solidao": 3,
  "criancas": 4,
  "caes": 4,
  "gatos": 3,
  "treino": 4,
  "guarda": 4,
  "caca": 3,
  "custo": 3,
  "calor": 3,
  "frio": 3,
  "vidaAnos": [
   12,
   15
  ],
  "saude": "Predisposição a pancreatite, diabetes, cálculos urinários e problemas oculares; dieta gordurosa é risco real.",
  "temperamento": "Esperto, alerta e bem-humorado; late como vigia, aprende fácil e o pelo duro quase não cai (pede tosa).",
  "resumo": "Pequeno vigia de barba, inteligente e quase sem queda de pelo; late bastante.",
  "presenca": {
   "nivel": 2,
   "texto": "Presença provável no Brasil, sem confirmação recente localizada",
   "fonte": "Raça popular no Brasil, sem checagem datada de ranking CBKC nesta versão",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "AKC — ficha da raça Miniature Schnauzer",
    "url": "https://www.akc.org/dog-breeds/miniature-schnauzer/"
   },
   {
    "rotulo": "FCI — padrão oficial nº 183 (Schnauzer Miniatura)"
   }
  ],
  "estimativas": [
   "calor",
   "custo",
   "frio",
   "gatos",
   "solidao"
  ],
  "aparencia": [
   "pelo-longo"
  ],
  "foto": {
   "src": "img/racas/schnauzer-miniatura.jpg",
   "autor": "Canarian",
   "licenca": "CC BY-SA 3.0",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:Miniature_Schnauzer_salt_%26_pepper_(cropped).jpg"
  }
 },
 {
  "slug": "pastor-de-shetland",
  "nome": "Pastor de Shetland",
  "nomeCanonico": "Shetland Sheepdog",
  "origem": "Escócia — ilhas Shetland (Reino Unido)",
  "porte": "pequeno",
  "pesoKg": [
   6.8,
   11.3
  ],
  "alturaCm": [
   33.0,
   40.6
  ],
  "energia": 4,
  "peloQueda": 4,
  "escovacao": 3,
  "latido": 5,
  "solidao": 2,
  "criancas": 4,
  "caes": 4,
  "gatos": 4,
  "treino": 5,
  "guarda": 3,
  "caca": 3,
  "custo": 3,
  "calor": 2,
  "frio": 4,
  "vidaAnos": [
   12,
   14
  ],
  "saude": "Predisposição a anomalia do olho do collie, problemas de pele/tiroide e sensibilidade a medicamentos (MDR1).",
  "temperamento": "Mini pastor brilhante e sensível: aprende tudo, late para tudo e quer participar de cada minuto da casa.",
  "resumo": "Pequeno pastor genial e grudado; late muito e solta bastante pelo.",
  "presenca": {
   "nivel": 2,
   "texto": "Presença provável no Brasil, sem confirmação recente localizada",
   "fonte": "Raça presente no Brasil, sem checagem datada de ranking CBKC nesta versão",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "AKC — ficha da raça Shetland Sheepdog",
    "url": "https://www.akc.org/dog-breeds/shetland-sheepdog/"
   },
   {
    "rotulo": "FCI — padrão oficial nº 88 (Pastor de Shetland)"
   }
  ],
  "estimativas": [
   "calor",
   "custo",
   "frio",
   "gatos",
   "solidao"
  ],
  "aparencia": [
   "lobo",
   "pelo-longo",
   "orelhas-em-pe"
  ],
  "foto": {
   "src": "img/racas/pastor-de-shetland.jpg",
   "autor": "Flickr user nickobec (Nick Cowie)",
   "licenca": "CC BY-SA 2.0",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:Shetland_Sheepdog_sable.jpg"
  }
 },
 {
  "slug": "corgi-pembroke",
  "nome": "Welsh Corgi Pembroke",
  "nomeCanonico": "Welsh Corgi (Pembroke)",
  "origem": "País de Gales (Reino Unido)",
  "porte": "pequeno",
  "pesoKg": [
   12.7,
   13.6
  ],
  "alturaCm": [
   25.4,
   30.5
  ],
  "energia": 4,
  "peloQueda": 5,
  "escovacao": 2,
  "latido": 4,
  "solidao": 2,
  "criancas": 4,
  "caes": 4,
  "gatos": 3,
  "treino": 4,
  "guarda": 3,
  "caca": 3,
  "custo": 3,
  "calor": 2,
  "frio": 4,
  "vidaAnos": [
   12,
   15
  ],
  "saude": "Predisposição a mielopatia degenerativa, displasia e obesidade; corpo longo pede cuidado com saltos e peso.",
  "temperamento": "Pastor em corpo de salsicha: esperto, mandão e engraçado; pastoreia tornozelos e late para organizar a casa.",
  "resumo": "Pequeno pastor carismático e ativo; solta pelo demais e tem opinião sobre tudo.",
  "presenca": {
   "nivel": 2,
   "texto": "Presença provável no Brasil, sem confirmação recente localizada",
   "fonte": "Raça em alta no Brasil, sem checagem datada de ranking CBKC nesta versão",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "AKC — ficha da raça Pembroke Welsh Corgi",
    "url": "https://www.akc.org/dog-breeds/pembroke-welsh-corgi/"
   },
   {
    "rotulo": "FCI — padrão oficial nº 39 (Welsh Corgi Pembroke)"
   }
  ],
  "estimativas": [
   "calor",
   "custo",
   "frio",
   "gatos",
   "solidao"
  ],
  "aparencia": [
   "pelo-longo",
   "orelhas-em-pe",
   "visual-fofo"
  ],
  "foto": {
   "src": "img/racas/corgi-pembroke.jpg",
   "autor": "Svenska Mässan from Sweden",
   "licenca": "CC BY 2.0",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:Grupp_1,_WELSH_CORGI_PEMBROKE,_BE_CH_C.I.B._LU_CN_NL_CH_Siggen%E2%80%99s_Marguerita_(23683385973).jpg"
  }
 },
 {
  "slug": "boiadeiro-bernes",
  "nome": "Boiadeiro Bernês",
  "nomeCanonico": "Bernese Mountain Dog",
  "origem": "Suíça",
  "porte": "grande",
  "pesoKg": [
   31.8,
   52.2
  ],
  "alturaCm": [
   58.4,
   69.8
  ],
  "energia": 3,
  "peloQueda": 5,
  "escovacao": 3,
  "latido": 2,
  "solidao": 2,
  "criancas": 5,
  "caes": 4,
  "gatos": 4,
  "treino": 4,
  "guarda": 3,
  "caca": 2,
  "custo": 5,
  "calor": 1,
  "frio": 5,
  "vidaAnos": [
   7,
   10
  ],
  "saude": "Vida curta para o tamanho: predisposição alta a câncer (histiocitose), displasia e torção gástrica.",
  "temperamento": "Gigante gentil e paciente, sombra da família; pelagem tricolor densa sofre no calor brasileiro.",
  "resumo": "Grande dócil de família, calmo e lindo; vive pouco, solta muito pelo e detesta calor.",
  "presenca": {
   "nivel": 2,
   "texto": "Presença provável no Brasil, sem confirmação recente localizada",
   "fonte": "Raça presente no Brasil, sem checagem datada de ranking CBKC nesta versão",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "AKC — ficha da raça Bernese Mountain Dog",
    "url": "https://www.akc.org/dog-breeds/bernese-mountain-dog/"
   },
   {
    "rotulo": "FCI — padrão oficial nº 45 (Boiadeiro Bernês)"
   }
  ],
  "estimativas": [
   "calor",
   "custo",
   "frio",
   "gatos",
   "solidao"
  ],
  "aparencia": [
   "pelo-longo"
  ],
  "foto": {
   "src": "img/racas/boiadeiro-bernes.jpg",
   "autor": "FriendlyToaster",
   "licenca": "CC BY 4.0",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:3-BerneseMountainDogInGrass.jpg"
  }
 },
 {
  "slug": "cane-corso",
  "nome": "Cane Corso",
  "nomeCanonico": "Italian Cane Corso",
  "origem": "Itália",
  "porte": "grande",
  "pesoKg": [
   40.0,
   50.0
  ],
  "alturaCm": [
   59.7,
   69.8
  ],
  "energia": 3,
  "peloQueda": 3,
  "escovacao": 1,
  "latido": 2,
  "solidao": 3,
  "criancas": 3,
  "caes": 2,
  "gatos": 2,
  "treino": 3,
  "guarda": 5,
  "caca": 3,
  "custo": 5,
  "calor": 3,
  "frio": 3,
  "vidaAnos": [
   9,
   12
  ],
  "saude": "Predisposição a displasia, torção gástrica, entrópio/ectrópio e problemas cardíacos.",
  "temperamento": "Guardião italiano sério e leal; calmo com a família, desconfiado com estranhos e forte demais para tutor inexperiente.",
  "resumo": "Grande guarda imponente e tranquilo em casa; exige experiência, espaço e orçamento.",
  "presenca": {
   "nivel": 2,
   "texto": "Presença provável no Brasil, sem confirmação recente localizada",
   "fonte": "Raça presente no Brasil, sem checagem datada de ranking CBKC nesta versão",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "AKC — ficha da raça Cane Corso",
    "url": "https://www.akc.org/dog-breeds/cane-corso/"
   },
   {
    "rotulo": "FCI — padrão oficial nº 343 (Cane Corso Italiano)"
   }
  ],
  "estimativas": [
   "calor",
   "custo",
   "frio",
   "gatos",
   "solidao"
  ],
  "aparencia": [
   "focinho-curto",
   "pelo-curto"
  ],
  "foto": {
   "src": "img/racas/cane-corso.jpg",
   "autor": "Wojciech Pędzich",
   "licenca": "CC BY-SA 4.0",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:Cane_corso,_2021.jpg"
  }
 },
 {
  "slug": "doberman",
  "nome": "Doberman",
  "nomeCanonico": "Dobermann",
  "origem": "Alemanha",
  "porte": "grande",
  "pesoKg": [
   27.2,
   45.4
  ],
  "alturaCm": [
   61.0,
   71.1
  ],
  "energia": 4,
  "peloQueda": 2,
  "escovacao": 1,
  "latido": 3,
  "solidao": 2,
  "criancas": 3,
  "caes": 3,
  "gatos": 2,
  "treino": 5,
  "guarda": 5,
  "caca": 3,
  "custo": 4,
  "calor": 3,
  "frio": 2,
  "vidaAnos": [
   10,
   13
  ],
  "saude": "Predisposição a cardiomiopatia dilatada (grave e comum), doença de von Willebrand, hipotireoidismo e torção gástrica.",
  "temperamento": "Atlético, inteligente e grudado no dono (cão-velcro); guarda séria com treino fácil para quem sabe conduzir.",
  "resumo": "Grande guarda elegante e treinável; precisa de exercício, companhia e atenção ao coração.",
  "presenca": {
   "nivel": 2,
   "texto": "Presença provável no Brasil, sem confirmação recente localizada",
   "fonte": "Raça tradicional no Brasil, sem checagem datada de ranking CBKC nesta versão",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "AKC — ficha da raça Doberman Pinscher",
    "url": "https://www.akc.org/dog-breeds/doberman-pinscher/"
   },
   {
    "rotulo": "FCI — padrão oficial nº 143 (Dobermann)"
   }
  ],
  "estimativas": [
   "calor",
   "custo",
   "frio",
   "gatos",
   "solidao"
  ],
  "aparencia": [
   "pelo-curto"
  ],
  "foto": {
   "src": "img/racas/doberman.jpg",
   "autor": "Canarian",
   "licenca": "CC BY-SA 4.0",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:Dobermann_Pinscher.jpg"
  }
 },
 {
  "slug": "dogue-alemao",
  "nome": "Dogue Alemão",
  "nomeCanonico": "Great Dane",
  "origem": "Alemanha",
  "porte": "gigante",
  "pesoKg": [
   49.9,
   79.4
  ],
  "alturaCm": [
   71.1,
   81.3
  ],
  "energia": 3,
  "peloQueda": 3,
  "escovacao": 1,
  "latido": 2,
  "solidao": 2,
  "criancas": 4,
  "caes": 4,
  "gatos": 3,
  "treino": 3,
  "guarda": 4,
  "caca": 2,
  "custo": 5,
  "calor": 2,
  "frio": 2,
  "vidaAnos": [
   7,
   10
  ],
  "saude": "Vida curta: predisposição a torção gástrica (emergência), cardiomiopatia, displasia e câncer ósseo.",
  "temperamento": "Gigante gentil e um pouco desajeitado; calmo dentro de casa, mas tudo nele é grande: espaço, ração e conta do veterinário.",
  "resumo": "Gigante dócil de sofá; pede espaço, orçamento alto e aceita vida mais curta.",
  "presenca": {
   "nivel": 2,
   "texto": "Presença provável no Brasil, sem confirmação recente localizada",
   "fonte": "Raça presente no Brasil, sem checagem datada de ranking CBKC nesta versão",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "AKC — ficha da raça Great Dane",
    "url": "https://www.akc.org/dog-breeds/great-dane/"
   },
   {
    "rotulo": "FCI — padrão oficial nº 235 (Dogue Alemão)"
   }
  ],
  "estimativas": [
   "calor",
   "custo",
   "frio",
   "gatos",
   "solidao"
  ],
  "aparencia": [
   "pelo-curto"
  ],
  "foto": {
   "src": "img/racas/dogue-alemao.jpg",
   "autor": "Lilly M",
   "licenca": "CC BY-SA 2.5",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:Dog_niemiecki_%C5%BC%C3%B3%C5%82ty_LM980.jpg"
  }
 },
 {
  "slug": "bulldog-ingles",
  "nome": "Bulldog Inglês",
  "nomeCanonico": "Bulldog",
  "origem": "Inglaterra (Reino Unido)",
  "porte": "medio",
  "pesoKg": [
   18.1,
   22.7
  ],
  "alturaCm": [
   35.6,
   38.1
  ],
  "energia": 1,
  "peloQueda": 3,
  "escovacao": 1,
  "latido": 1,
  "solidao": 3,
  "criancas": 4,
  "caes": 3,
  "gatos": 3,
  "treino": 2,
  "guarda": 3,
  "caca": 1,
  "custo": 5,
  "calor": 1,
  "frio": 2,
  "vidaAnos": [
   8,
   10
  ],
  "saude": "Braquicefálico extremo: respiração difícil, intolerância grave ao calor, pele nas dobras, displasia e partos por cesárea.",
  "temperamento": "Calmo, teimoso e carinhoso; exercício é passeio curto e o resto do dia é sofá e ronco.",
  "resumo": "Médio de sofá, dócil e silencioso; sofre com calor e tem custo de saúde alto.",
  "presenca": {
   "nivel": 2,
   "texto": "Presença provável no Brasil, sem confirmação recente localizada",
   "fonte": "Raça presente no Brasil, sem checagem datada de ranking CBKC nesta versão",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "AKC — ficha da raça Bulldog",
    "url": "https://www.akc.org/dog-breeds/bulldog/"
   },
   {
    "rotulo": "FCI — padrão oficial nº 149 (Bulldog)"
   }
  ],
  "estimativas": [
   "calor",
   "custo",
   "frio",
   "gatos",
   "solidao"
  ],
  "aparencia": [
   "focinho-curto",
   "pelo-curto"
  ],
  "foto": {
   "src": "img/racas/bulldog-ingles.jpg",
   "autor": "SheltieBoy",
   "licenca": "CC BY 2.0",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:AKC_English_Bulldog_Great_Falls_June_2011.jpg"
  }
 },
 {
  "slug": "american-pit-bull-terrier",
  "nome": "American Pit Bull Terrier",
  "nomeCanonico": "American Pit Bull Terrier",
  "origem": "Estados Unidos (raízes nas Ilhas Britânicas)",
  "porte": "medio",
  "pesoKg": [
   13.6,
   38.6
  ],
  "alturaCm": [
   43,
   53
  ],
  "energia": 5,
  "peloQueda": 2,
  "escovacao": 1,
  "latido": 2,
  "solidao": 2,
  "criancas": 4,
  "caes": 2,
  "gatos": 1,
  "treino": 4,
  "guarda": 3,
  "caca": 5,
  "custo": 3,
  "calor": 4,
  "frio": 2,
  "vidaAnos": [
   12,
   14
  ],
  "saude": "Predisposição a alergias de pele, displasia e problemas oculares; força e energia pedem manejo responsável.",
  "temperamento": "Atlético, afetuoso com pessoas e cheio de energia; pode ser intolerante com outros cães e persegue animais pequenos.",
  "resumo": "Médio atleta e carinhoso com gente; exige exercício diário e manejo experiente com outros animais.",
  "presenca": {
   "nivel": 2,
   "texto": "Presença provável no Brasil, sem confirmação recente localizada",
   "fonte": "Raça muito presente no Brasil (criação registrada e não registrada), sem checagem datada de ranking CBKC nesta versão",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "UKC — padrão oficial do American Pit Bull Terrier"
   },
   {
    "rotulo": "CBKC — raça reconhecida no grupo 11 (não reconhecida pela FCI)"
   }
  ],
  "estimativas": [
   "alturaCm",
   "calor",
   "custo",
   "frio",
   "gatos",
   "origem",
   "solidao",
   "vidaAnos"
  ],
  "aparencia": [
   "pelo-curto"
  ],
  "foto": {
   "src": "img/racas/american-pit-bull-terrier.jpg",
   "autor": "geoggirl (Flickr)",
   "licenca": "CC BY 2.0",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:001_American_Pit_Bull_Terrier.jpg"
  }
 },
 {
  "slug": "american-staffordshire-terrier",
  "nome": "American Staffordshire Terrier",
  "nomeCanonico": "American Staffordshire Terrier",
  "origem": "Estados Unidos",
  "porte": "medio",
  "pesoKg": [
   18.1,
   31.8
  ],
  "alturaCm": [
   43.2,
   48.3
  ],
  "energia": 4,
  "peloQueda": 2,
  "escovacao": 1,
  "latido": 2,
  "solidao": 2,
  "criancas": 4,
  "caes": 2,
  "gatos": 2,
  "treino": 4,
  "guarda": 4,
  "caca": 4,
  "custo": 3,
  "calor": 4,
  "frio": 2,
  "vidaAnos": [
   12,
   16
  ],
  "saude": "Predisposição a ataxia cerebelar (teste genético existe), alergias de pele, displasia e problemas oculares.",
  "temperamento": "Musculoso e muito afetuoso com a família; confiante, brincalhão e potencialmente intolerante com outros cães.",
  "resumo": "Médio forte e carinhoso, pelo curto fácil; pede exercício e socialização séria.",
  "presenca": {
   "nivel": 2,
   "texto": "Presença provável no Brasil, sem confirmação recente localizada",
   "fonte": "Raça presente no Brasil, sem checagem datada de ranking CBKC nesta versão",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "AKC — ficha da raça American Staffordshire Terrier",
    "url": "https://www.akc.org/dog-breeds/american-staffordshire-terrier/"
   },
   {
    "rotulo": "FCI — padrão oficial nº 286 (American Staffordshire Terrier)"
   }
  ],
  "estimativas": [
   "calor",
   "custo",
   "frio",
   "gatos",
   "solidao"
  ],
  "aparencia": [
   "pelo-curto"
  ],
  "foto": {
   "src": "img/racas/american-staffordshire-terrier.jpg",
   "autor": "Conny48592",
   "licenca": "CC BY-SA 3.0",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:American_Staffordshire_Terrier(Cleo).JPG"
  }
 },
 {
  "slug": "boiadeiro-australiano",
  "nome": "Boiadeiro Australiano",
  "nomeCanonico": "Australian Cattle Dog",
  "origem": "Austrália",
  "porte": "medio",
  "pesoKg": [
   15.9,
   22.7
  ],
  "alturaCm": [
   43.2,
   50.8
  ],
  "energia": 5,
  "peloQueda": 4,
  "escovacao": 2,
  "latido": 3,
  "solidao": 2,
  "criancas": 3,
  "caes": 3,
  "gatos": 2,
  "treino": 4,
  "guarda": 4,
  "caca": 4,
  "custo": 3,
  "calor": 5,
  "frio": 3,
  "vidaAnos": [
   12,
   16
  ],
  "saude": "Predisposição a surdez congênita, atrofia progressiva de retina e displasia; rústico e longevo para o porte.",
  "temperamento": "Cão de trabalho incansável e leal a uma pessoa; morde calcanhar para pastorear e precisa de tarefa diária.",
  "resumo": "Médio rústico de fazenda e esporte; energia sem fim e tédio vira destruição.",
  "presenca": {
   "nivel": 2,
   "texto": "Presença provável no Brasil, sem confirmação recente localizada",
   "fonte": "Raça presente no Brasil, com conselho de raça próprio (CBRACD), sem checagem datada de ranking CBKC nesta versão",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "AKC — ficha da raça Australian Cattle Dog",
    "url": "https://www.akc.org/dog-breeds/australian-cattle-dog/"
   },
   {
    "rotulo": "FCI — padrão oficial nº 287 (Boiadeiro Australiano)"
   }
  ],
  "estimativas": [
   "calor",
   "custo",
   "frio",
   "gatos",
   "solidao"
  ],
  "aparencia": [
   "lobo",
   "pelo-longo",
   "orelhas-em-pe"
  ],
  "foto": {
   "src": "img/racas/boiadeiro-australiano.jpg",
   "autor": "Zingpix",
   "licenca": "CC BY 3.0",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:ACD-blue-spud.jpg"
  }
 },
 {
  "slug": "terrier-brasileiro",
  "nome": "Terrier Brasileiro (Fox Paulistinha)",
  "nomeCanonico": "Brazilian Terrier",
  "origem": "Brasil (raça brasileira)",
  "porte": "pequeno",
  "pesoKg": [
   7.0,
   10.0
  ],
  "alturaCm": [
   33.0,
   40.0
  ],
  "energia": 4,
  "peloQueda": 2,
  "escovacao": 1,
  "latido": 4,
  "solidao": 2,
  "criancas": 4,
  "caes": 4,
  "gatos": 3,
  "treino": 4,
  "guarda": 3,
  "caca": 4,
  "custo": 2,
  "calor": 5,
  "frio": 2,
  "vidaAnos": [
   12,
   15
  ],
  "saude": "Raça rústica e em geral saudável; predisposições mais citadas são luxação de patela e problemas oculares.",
  "temperamento": "Pequeno brasileiro esperto e alegre, ótimo caçador de ratos; ativo, alerta e muito ligado à família.",
  "resumo": "Pequeno nacional rústico e esperto, feito para o clima daqui; late e tem energia de sobra.",
  "presenca": {
   "nivel": 1,
   "texto": "Criação ativa confirmada no Brasil",
   "fonte": "Raça brasileira reconhecida pela CBKC/FCI, com criação registrada ativa no país",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "FCI — padrão oficial nº 341 (Terrier Brasileiro)"
   },
   {
    "rotulo": "CBKC — padrão oficial da raça Terrier Brasileiro"
   }
  ],
  "estimativas": [
   "calor",
   "custo",
   "frio",
   "gatos",
   "pesoKg",
   "solidao",
   "vidaAnos"
  ],
  "aparencia": [
   "pelo-curto",
   "orelhas-em-pe"
  ],
  "foto": {
   "src": "img/racas/terrier-brasileiro.jpg",
   "autor": "Ludax91",
   "licenca": "CC BY-SA 4.0",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:Terrier_brazylijski_2.jpg"
  }
 },
 {
  "slug": "buldogue-campeiro",
  "nome": "Buldogue Campeiro",
  "nomeCanonico": "Buldogue Campeiro",
  "origem": "Brasil (raça brasileira)",
  "porte": "grande",
  "pesoKg": [
   31,
   42
  ],
  "alturaCm": [
   49,
   58
  ],
  "energia": 3,
  "peloQueda": 2,
  "escovacao": 1,
  "latido": 2,
  "solidao": 3,
  "criancas": 3,
  "caes": 2,
  "gatos": 2,
  "treino": 3,
  "guarda": 5,
  "caca": 3,
  "custo": 4,
  "calor": 4,
  "frio": 3,
  "vidaAnos": [
   10,
   12
  ],
  "saude": "Raça rústica de trabalho; predisposições mais citadas são displasia e problemas de pele, com poucos estudos por ser raça rara.",
  "temperamento": "Boiadeiro gaúcho forte e equilibrado: guardião da propriedade, calmo com a família e desconfiado com estranhos e outros cães.",
  "resumo": "Médio brasileiro forte e guardião, rústico e adaptado ao país; pede espaço e experiência.",
  "presenca": {
   "nivel": 1,
   "texto": "Criação ativa confirmada no Brasil",
   "fonte": "Raça brasileira reconhecida pela CBKC desde 2001 (FCI provisório nº 374 desde 2025), com criação registrada no país",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "CBKC — padrão oficial da raça Buldogue Campeiro"
   },
   {
    "rotulo": "FCI — padrão oficial nº 374 (Buldogue Campeiro (provisório))"
   }
  ],
  "estimativas": [
   "alturaCm",
   "calor",
   "custo",
   "frio",
   "gatos",
   "pesoKg",
   "solidao",
   "vidaAnos"
  ],
  "aparencia": [
   "focinho-curto",
   "pelo-curto"
  ],
  "foto": {
   "src": "img/racas/buldogue-campeiro.jpg",
   "autor": "Tacosunday",
   "licenca": "Public domain",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:Buldogue_Campeiro.jpg"
  }
 },
 {
  "slug": "fila-brasileiro",
  "nome": "Fila Brasileiro",
  "nomeCanonico": "Fila Brasileiro",
  "origem": "Brasil (raça brasileira)",
  "porte": "grande",
  "pesoKg": [
   40,
   60
  ],
  "alturaCm": [
   60.0,
   75.0
  ],
  "energia": 3,
  "peloQueda": 3,
  "escovacao": 1,
  "latido": 2,
  "solidao": 3,
  "criancas": 3,
  "caes": 1,
  "gatos": 1,
  "treino": 2,
  "guarda": 5,
  "caca": 4,
  "custo": 4,
  "calor": 5,
  "frio": 3,
  "vidaAnos": [
   9,
   11
  ],
  "saude": "Predisposição a displasia, torção gástrica e problemas oculares; raça rústica e adaptada ao clima brasileiro.",
  "temperamento": "Guardião lendário: docilidade total com a família e aversão a estranhos (ojeriza) escrita no padrão; não é cão para iniciante nem para vida social intensa.",
  "resumo": "Grande guarda brasileiro, fiel e rústico; exige espaço, experiência e manejo sério com visitas.",
  "presenca": {
   "nivel": 1,
   "texto": "Criação ativa confirmada no Brasil",
   "fonte": "Raça brasileira reconhecida pela CBKC/FCI, com criação registrada ativa no país",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "FCI — padrão oficial nº 225 (Fila Brasileiro)"
   },
   {
    "rotulo": "CBKC — padrão oficial da raça Fila Brasileiro"
   }
  ],
  "estimativas": [
   "calor",
   "custo",
   "frio",
   "gatos",
   "pesoKg",
   "solidao",
   "vidaAnos"
  ],
  "aparencia": [
   "pelo-curto"
  ],
  "foto": {
   "src": "img/racas/fila-brasileiro.jpg",
   "autor": "Canarian",
   "licenca": "CC BY-SA 4.0",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:Brazilianfila1.jpg"
  }
 },
 {
  "slug": "shiba-inu",
  "nome": "Shiba Inu",
  "nomeCanonico": "Shiba",
  "origem": "Japão",
  "porte": "pequeno",
  "pesoKg": [
   7.7,
   10.4
  ],
  "alturaCm": [
   34.3,
   41.9
  ],
  "energia": 3,
  "peloQueda": 5,
  "escovacao": 2,
  "latido": 2,
  "solidao": 5,
  "criancas": 2,
  "caes": 2,
  "gatos": 2,
  "treino": 2,
  "guarda": 3,
  "caca": 4,
  "custo": 3,
  "calor": 2,
  "frio": 4,
  "vidaAnos": [
   13,
   16
  ],
  "saude": "Predisposição a alergias de pele, luxação de patela e problemas oculares; em geral longevo e rústico.",
  "temperamento": "Independente e dramático: limpo como gato, teimoso no treino, foge se tiver chance e grita quando contrariado.",
  "resumo": "Pequeno japonês independente e limpo; solta muito pelo e não é cão de colo nem de obediência cega.",
  "presenca": {
   "nivel": 2,
   "texto": "Presença provável no Brasil, sem confirmação recente localizada",
   "fonte": "Raça em crescimento no Brasil, sem checagem datada de ranking CBKC nesta versão",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "AKC — ficha da raça Shiba Inu",
    "url": "https://www.akc.org/dog-breeds/shiba-inu/"
   },
   {
    "rotulo": "FCI — padrão oficial nº 257 (Shiba)"
   }
  ],
  "estimativas": [
   "calor",
   "custo",
   "frio",
   "gatos",
   "solidao"
  ],
  "aparencia": [
   "lobo",
   "pelo-longo",
   "orelhas-em-pe"
  ],
  "foto": {
   "src": "img/racas/shiba-inu.jpg",
   "autor": "Takashiba",
   "licenca": "Public domain",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:Taka_Shiba.jpg"
  }
 },
 {
  "slug": "samoieda",
  "nome": "Samoieda",
  "nomeCanonico": "Samoyed",
  "origem": "Rússia (Sibéria)",
  "porte": "medio",
  "pesoKg": [
   15.9,
   29.5
  ],
  "alturaCm": [
   48.3,
   59.7
  ],
  "energia": 4,
  "peloQueda": 5,
  "escovacao": 4,
  "latido": 4,
  "solidao": 1,
  "criancas": 5,
  "caes": 5,
  "gatos": 4,
  "treino": 3,
  "guarda": 2,
  "caca": 3,
  "custo": 4,
  "calor": 1,
  "frio": 5,
  "vidaAnos": [
   12,
   14
  ],
  "saude": "Predisposição a displasia, diabetes, problemas oculares e renais; pelagem branca dupla sofre no calor e pede escovação.",
  "temperamento": "Sorriso permanente: sociável com todos, late para conversar e odeia ficar sozinho; nasceu para puxar trenó em equipe.",
  "resumo": "Médio branco e feliz, ótimo com crianças; solta pelo demais, late e detesta calor e solidão.",
  "presenca": {
   "nivel": 2,
   "texto": "Presença provável no Brasil, sem confirmação recente localizada",
   "fonte": "Raça presente no Brasil, sem checagem datada de ranking CBKC nesta versão",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "AKC — ficha da raça Samoyed",
    "url": "https://www.akc.org/dog-breeds/samoyed/"
   },
   {
    "rotulo": "FCI — padrão oficial nº 212 (Samoieda)"
   }
  ],
  "estimativas": [
   "calor",
   "custo",
   "frio",
   "gatos",
   "solidao"
  ],
  "aparencia": [
   "lobo",
   "pelo-longo",
   "orelhas-em-pe",
   "visual-fofo"
  ],
  "foto": {
   "src": "img/racas/samoieda.jpg",
   "autor": "Dllu",
   "licenca": "CC BY-SA 4.0",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:Samoyed_dog_two_year_old_female_dllu.jpg"
  }
 },
 {
  "slug": "malamute-do-alasca",
  "nome": "Malamute do Alasca",
  "nomeCanonico": "Alaskan Malamute",
  "origem": "Estados Unidos (Alasca)",
  "porte": "grande",
  "pesoKg": [
   34.0,
   38.6
  ],
  "alturaCm": [
   58.4,
   63.5
  ],
  "energia": 4,
  "peloQueda": 5,
  "escovacao": 3,
  "latido": 2,
  "solidao": 2,
  "criancas": 4,
  "caes": 2,
  "gatos": 1,
  "treino": 2,
  "guarda": 2,
  "caca": 5,
  "custo": 4,
  "calor": 1,
  "frio": 5,
  "vidaAnos": [
   10,
   14
  ],
  "saude": "Predisposição a displasia, problemas oculares, hipotireoidismo e polineuropatia; pelagem ártica sofre no calor.",
  "temperamento": "Força de trenó com coração de família: afetuoso com pessoas, teimoso, caçador e frequentemente intolerante com cães do mesmo sexo.",
  "resumo": "Grande nórdico forte e carinhoso; solta muito pelo, persegue animais e não combina com calor.",
  "presenca": {
   "nivel": 2,
   "texto": "Presença provável no Brasil, sem confirmação recente localizada",
   "fonte": "Raça presente no Brasil, sem checagem datada de ranking CBKC nesta versão",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "AKC — ficha da raça Alaskan Malamute",
    "url": "https://www.akc.org/dog-breeds/alaskan-malamute/"
   },
   {
    "rotulo": "FCI — padrão oficial nº 243 (Malamute do Alasca)"
   }
  ],
  "estimativas": [
   "calor",
   "custo",
   "frio",
   "gatos",
   "solidao"
  ],
  "aparencia": [
   "lobo",
   "pelo-longo",
   "orelhas-em-pe"
  ],
  "foto": {
   "src": "img/racas/malamute-do-alasca.jpg",
   "autor": "waga11",
   "licenca": "CC BY-SA 3.0",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:Alaskan_Malamute_-_panoramio.jpg"
  }
 },
 {
  "slug": "vira-lata-srd",
  "nome": "Vira-lata (SRD) — adoção",
  "nomeCanonico": "SRD",
  "origem": "Sem país de origem — o cachorro brasileiro por adoção",
  "porte": "variavel",
  "pesoKg": [
   8,
   25
  ],
  "alturaCm": [
   30,
   55
  ],
  "energia": 3,
  "peloQueda": 3,
  "escovacao": 2,
  "latido": 3,
  "solidao": 3,
  "criancas": 4,
  "caes": 4,
  "gatos": 3,
  "treino": 4,
  "guarda": 3,
  "caca": 3,
  "custo": 2,
  "calor": 4,
  "frio": 3,
  "vidaAnos": [
   12,
   16
  ],
  "saude": "Sem predisposição de raça definida; a saúde varia por indivíduo e histórico — adotar adulto permite conhecer porte, temperamento e estado de saúde antes.",
  "temperamento": "Cada vira-lata é um indivíduo: temperamento, porte e energia variam muito, e é justamente conhecendo o cão adulto na ONG/feira que você escolhe com os olhos abertos.",
  "resumo": "O cão mais comum do Brasil: porte e temperamento variam por indivíduo; adotar adulto é escolher conhecendo.",
  "presenca": {
   "nivel": 1,
   "texto": "Criação ativa confirmada no Brasil",
   "fonte": "PetCenso 2025 (Petlove) — top 10 de cães no Brasil (SRD/vira-lata, 1º lugar, 26%) + adoção em ONGs e feiras em todo o país",
   "data": "2026-12-23"
  },
  "fontes": [
   {
    "rotulo": "PetCenso 2025 (Petlove) — SRD é 26% dos cães cadastrados"
   },
   {
    "rotulo": "ONGs e feiras de adoção — adoção responsável com entrevista e termo"
   }
  ],
  "estimativas": [
   "alturaCm",
   "caca",
   "caes",
   "calor",
   "criancas",
   "custo",
   "energia",
   "escovacao",
   "frio",
   "gatos",
   "guarda",
   "latido",
   "origem",
   "peloQueda",
   "pesoKg",
   "solidao",
   "treino",
   "vidaAnos"
  ],
  "aparencia": [],
  "foto": {
   "src": "img/racas/vira-lata-srd.jpg",
   "autor": "Florencio Queiroz",
   "licenca": "CC BY-SA 4.0",
   "fonteUrl": "https://commons.wikimedia.org/wiki/File:Brazilian_Mongrel_Gog.jpg"
  }
 }
];
