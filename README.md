# RaçaCerta — Qual é a raça desse cachorro?

Identificação de **330 raças de cães** por foto, vídeo ou câmera,
com confiança calibrada em testes e recomendador de raças para a
casa e a rotina de quem quer ter um cachorro.

> **Site publicado:** https://racacerta.com.br/
> *(domínio próprio apontado para o GitHub Pages — ver arquivo
> `CNAME` e o passo a passo no repositório de desenvolvimento)*

## O que a aplicação faz

- **Dois modos, com declaração antes da análise:** *não sei a raça*
  (descoberta: as 5 raças mais prováveis) e *sei a raça*
  (confirmação: posição da raça declarada entre as 330, dominância
  sobre a melhor concorrente e medidor de conformidade).
- **Foto, vídeo e câmera:** upload, arrastar no desktop/notebook,
  vídeo com análise multi-quadros (até 28 quadros combinados) e
  câmera ao vivo.
- **Método do Índice de Dominância Relativa:** com 330 raças, o sinal
  de certeza é a concentração do resultado (confiança da 1ª raça +
  dominância dela sobre a 2ª). O selo mostra o **acerto medido** em
  teste separado de 2.985 fotos nunca vistas, por faixa de resultado:
  97,2% / 94,7% / 86,3% / 76,1%.
- Responsivo de mobile a ultrawide, em português brasileiro.

Números do modelo: base limpa de 34.801 imagens, top-1 de 64,4% e
top-5 de 88,8% no teste separado. Percentuais são semelhança visual
entre as 330 raças conhecidas — não são composição genética e não
substituem pedigree nem avaliação de especialista.

## Estrutura deste repositório

Este é o **repositório de publicação** (GitHub Pages): só o site
pronto, sem build. O desenvolvimento (pipeline de treino, dados,
documentação completa) vive no repositório `akita-americano`.

```
racacerta/
├── index.html            Página, identidade visual e textos
├── og-image.png          Imagem de prévia ao colar o link (Discord etc.)
├── CNAME                 Domínio próprio do Pages (racacerta.com.br)
├── .nojekyll             Diz ao GitHub Pages para servir os arquivos como estão
└── js/
    ├── classificador.js    Lógica completa (dois modos, dominância, vídeo)
    ├── modelo-parte1.js    Pesos do modelo, parte 1 de 2 (~13 MB)
    ├── modelo-parte2.js    Pesos do modelo, parte 2 de 2 (~13 MB)
    └── tf.min.js           Biblioteca TensorFlow.js (terceiro)
```

**Por que os pesos e `tf.min.js` estão no Git aqui?** No repositório
de desenvolvimento eles ficam fora (são gerados/terceiros e pesados).
Aqui é o contrário: o GitHub Pages serve exatamente o que está no
repositório, então sem esses arquivos o site publicado abre mas não
classifica nada. Todos os caminhos são relativos, então a página
funciona no domínio próprio, na subpasta `/racacerta/` do Pages e
também aberta como arquivo local (`file://`).

**Por que os pesos estão fatiados em duas partes?** O modelo gerado
(`modelo.js`) tem ~26 MB, acima do limite de 25 MiB por arquivo do
upload pelo navegador do GitHub. `modelo-parte1.js` e
`modelo-parte2.js` (~13 MB cada) carregam em ordem e remontam o JSON
original caractere a caractere. Para regenerar depois de retreinar:
`python3 modelo/fatiar_modelo.py --entrada <modelo.js> --saida-dir
<pasta js deste repo>`, no repositório de desenvolvimento.

## Publicar e atualizar

Publicação inicial e atualizações: ver o passo a passo entregue junto
deste projeto (`racacerta-github-pages-passo-a-passo.md`). Resumo:
repositório público `racacerta`, arquivos na raiz da branch `main`
(upload pelo navegador funciona: nenhum arquivo passa de 20 MB),
Pages ativado em *Settings → Pages* (branch `main`, pasta raiz) com
domínio próprio `racacerta.com.br` (arquivo `CNAME` + DNS no
Registro.br). Para atualizar, commit + push ou novo upload — o Pages
republica sozinho em poucos minutos.

## Origem

Projeto prático da pós-graduação em Engenharia de IA Aplicada
(disciplina Fundamentos de IA e LLMs para Programadores), nascido da
aula de Teachable Machine e crescido além dela: de 5 para 330 raças,
com metodologia própria de leitura de confiança.
