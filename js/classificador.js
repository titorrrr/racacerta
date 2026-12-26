/*
 * classificador.js — RaçaCerta: identificação de raças de cães no navegador.
 *
 * O que faz:
 *   Classifica a raça de um cão entre as 370 que o modelo conhece. Na
 *   versão atual, a análise roda no navegador do visitante
 *   (TensorFlow.js + pesos embutidos em js/modelo-parte1.js ... parte5.js,
 *   carregados sob demanda) e a imagem analisada não é
 *   enviada ao RaçaCerta; a página funciona aberta como arquivo local
 *   (file://). Coleta futura consentida, se entrar, muda esta cópia e
 *   segue docs/lgpd-e-coleta-futura.md — não prometer o contrário.
 *
 * Entradas aceitas (passo 2 do fluxo):
 *   - Foto enviada ou arrastada (desktop);
 *   - Vídeo enviado ou arrastado: análise multi-quadros (ver analyzeVideo);
 *   - Câmera ao vivo (getUserMedia; alguns navegadores bloqueiam em file://).
 *
 * Fluxo e compromisso prévio:
 *   1) A pessoa declara se sabe a raça ("Não sei" = descoberta, top-5;
 *      "Sei a raça" = confirmação, com busca entre as 370);
 *   2) Escolhe foto, vídeo ou câmera (prévia, sem analisar ainda);
 *   3) Toca em "Iniciar análise". Só então o modelo roda — a declaração
 *      fica registrada antes do resultado, sem viés de espiar o ranking.
 *
 * Estado ocupado (aguarde + bloqueio):
 *   Do clique em "Iniciar análise" até o resultado (ou erro), a
 *   interface mostra barra de progresso e bloqueia todos os controles
 *   — a primeira análise baixa o modelo inteiro e pode demorar, e sem
 *   esse sinal a pessoa acha que deu erro e clica várias vezes.
 *   Progresso determinado por etapas (partes do modelo, quadros do
 *   vídeo) e indeterminado animado quando não há medida; o download
 *   via <script> não expõe bytes, e fetch quebraria o uso em file://.
 *
 * Método do Índice de Dominância Relativa:
 *   Com 370 raças, o sinal de certeza é a concentração do resultado:
 *   confiança da 1ª raça + dominância dela sobre a 2ª (p1/(p1+p2)).
 *   O selo mostra o acerto medido em 2.985 fotos de teste nunca vistas,
 *   por faixa de confiança (sempre com a 1ª raça >= 2,5x a 2ª):
 *   >=90% -> 99,4% | 80-90% -> 96,3% | 70-80% -> 92,7% | 60-70% -> 83,8%.
 *   (Fase 6: entrada 224x224, ensemble de 5 cabeças sobre EfficientNetV2B2
   congelada, TTA por espelhamento — média da foto e do seu espelho.
   Medido no mesmo teste separado de 2.985 fotos da fase 4:
   top-1 75,6%, top-5 94,4%.)
 *   No vídeo, o selo continua sendo esse, calibrado em fotos: ainda não há
 *   conjunto de vídeos rotulados para calibrar um número próprio de vídeo.
 *
 * Dependências: js/tf.min.js e os pesos fatiados em
 * js/modelo-parte1.js ... js/modelo-parte5.js, locais e carregados sob
 * demanda por ensureModel(). O modelo original (modelo.js, ~71 MB)
 * foi fatiado em cinco partes porque o upload pelo navegador
 * do GitHub limita cada arquivo a 25 MiB; carregadas em ordem, as
 * partes remontam o JSON original (ver modelo/fatiar_modelo.py no
 * repositório de desenvolvimento).
 */
(function(){
  var LABELS=["Affenpinscher", "Galgo Afegão", "Airedale Terrier", "Akita Inu", "Malamute do Alasca", "Alpine Dachsbracke", "Akita Americano", "American Eskimo Dog", "American Foxhound", "American Hairless Terrier", "American Pit Bull Terrier", "American Staffordshire Terrier", "American Water Spaniel", "Boiadeiro de Appenzell", "Ariege Pointing Dog", "Ariegeois", "Artois Hound", "Atlas Mountain Dog (Aidi)", "Boiadeiro Australiano (Blue Heeler)", "Kelpie Australiano", "Pastor Australiano", "Australian Silky Terrier", "Australian Stumpy Tail Cattle Dog", "Australian Terrier", "Austrian  Pinscher", "Austrian Black And Tan Hound", "Auvergne Pointer", "Azawakh", "Basenji", "Basset Hound", "Beagle", "Bearded Collie", "Bedlington Terrier", "Pastor Belga", "Bergamasco Shepherd Dog", "Berger de Beauce", "Boiadeiro Bernês", "Bichon Frise", "Black and Tan Coonhound", "Bloodhound", "Blue Gascony Griffon", "Blue Picardy Spaniel", "Bluetick Coonhound", "Bohemian Shepherd Dog", "Bohemian Wire-Haired Pointing Griffon", "Bolognese", "Border Collie", "Border Terrier", "Borzoi", "Bosnian and Herzegovinian - Croatian Shepherd Dog", "Boston Terrier", "Bourbonnais Pointing Dog", "Bouvier Des Ardennes", "Bouvier Des Flandres", "Boxer", "Terrier Brasileiro (Fox Paulistinha)", "Brazilian Tracker", "Briard", "Briquet Griffon Vendeen", "Brittany Spaniel", "Broholmer", "Bull Terrier", "Bulldog Inglês", "Bullmastiff", "Burgos Pointing Dog", "Cairn Terrier", "Canaan Dog", "Cão Esquimó Canadense", "Canarian Warren Hound", "Cão de Castro Laboreiro", "Catalan Sheepdog", "Pastor Caucasiano", "Cavalier King Charles", "Pastor da Ásia Central", "Cesky Terrier", "Chesapeake Bay Retriever", "Chihuahua", "Cão de Crista Chinês", "Chow Chow", "Cimarrón Uruguayo", "Cirneco Dell'Etna", "Clumber Spaniel", "Coarse-Haired Styrian Hound", "Collie (pelo longo)", "Collie (pelo curto)", "Continental Bulldog", "Papillon/Phalène", "Coton De Tulear", "Croatian Shepherd Dog", "Curly Coated Retriever", "Czechoslovakian Wolfdog", "Dachshund (Salsicha)", "Dálmata", "Dandie Dinmont Terrier", "Danish-Swedish Farmdog", "Deerhound", "Doberman", "Dogo Argentino", "Dogue De Bordeaux", "Drentsche Partridge Dog", "Drever", "Dutch Schapendoes", "Pastor Holandês", "Dutch Smoushond", "Laika da Sibéria Oriental", "Cocker Spaniel Inglês", "English Foxhound", "Pointer Inglês", "Setter Inglês", "Springer Spaniel Inglês", "Boiadeiro de Entlebuch", "Estonian Hound", "Cão da Serra da Estrela", "Eurasian", "Fawn Brittany Griffon", "Field Spaniel", "Fila Brasileiro", "Finnish Hound", "Finnish Lapponian Dog", "Finnish Spitz", "Flat Coated Retriever", "Fox Terrier pelo liso", "Fox Terrier pelo duro", "Bulldog Francês", "French Pointing Dog - Pyrenean Type", "French Spaniel", "French Water Dog", "Frisian Water Dog", "Gascon Saintongeois", "German Hound", "German Hunting Terrier", "German Long-Haired Pointing Dog", "Pinscher Alemão", "Pastor Alemão", "Braco Alemão de pelo curto", "German Spaniel", "Spitz Alemão", "German Wire- Haired Pointing Dog", "Schnauzer Gigante", "Golden Retriever", "Setter Gordon", "Great Anglo-French Tricolour Hound", "Dogue Alemão", "Boiadeiro Suíço", "Galgo Inglês (Greyhound)", "Griffon Belga", "Griffon Bruxellois", "Griffon Nivernais", "Halden Hound", "Hamiltonstövare", "Hanoverian Scent Hound", "Harrier", "Havanese", "Hellenic Hound", "Hokkaido", "Hovawart", "Hungarian Greyhound", "Hungarian Hound - Transylvanian Scent Hound", "Vizsla", "Hungarian Wire-Haired Pointer", "Hygen Hound", "Ibizan Podenco", "Pastor Islandês", "Irish Glen Of Imaal Terrier", "Irish Red And White Setter", "Setter Irlandês", "Irish Soft Coated Wheaten Terrier", "Terrier Irlandês", "Spaniel de Água Irlandês", "Galgo Irlandês", "Cane Corso", "Italian Pointing Dog", "Galgo Italiano", "Italian Spinone", "Italian Volpino", "Jack Russell Terrier", "Chin Japonês", "Spitz Japonês", "Japanese Terrier", "Jämthund", "Kai", "Kangal", "Karelian Bear Dog", "Karst Shepherd Dog", "Kerry Blue Terrier", "King Charles Spaniel", "Kintamani-Bali Dog", "Kishu", "Kleiner Münsterländer", "Komondor", "Korea Jindo Dog", "Kromfohrländer", "Kuvasz", "Labrador", "Lakeland Terrier", "Lancashire Heeler", "Landseer (European Continental Type)", "Lapponian Herder", "Large Munsterlander", "Leonberger", "Lhasa Apso", "Little Lion Dog", "Long-Haired Pyrenean Sheepdog", "Majorca Mastiff", "Majorca Shepherd Dog", "Maltês", "Manchester Terrier", "Maremma And The Abruzzes Sheepdog", "Mastiff Inglês", "Miniature American Shepherd", "Bull Terrier Miniatura", "Pinscher Miniatura", "Schnauzer Miniatura", "Montenegrin Mountain Hound", "Mudi", "Mastim Napolitano", "Nederlandse Kooikerhondje", "Terra Nova", "Norfolk Terrier", "Norman Artesien Basset", "Norrbottenspitz", "Norwegian Buhund", "Elkhound Norueguês", "Norwegian Lundehund", "Norwich Terrier", "Toller", "Old Danish Pointing Dog", "Old English Sheepdog (Bobtail)", "Otterhound", "Parson Russell Terrier", "Pequinês", "Peruvian Hairless Dog", "Petit Basset Griffon Vendeen", "Pharaoh Hound", "Picardy Sheepdog", "Picardy Spaniel", "Poitevin", "Polish Greyhound", "Polish Hound", "Polish Hunting Dog", "Polish Lowland Sheepdog", "Pont-Audemer Spaniel", "Poodle", "Porcelaine", "Portuguese Pointing Dog", "Portuguese Sheepdog", "Portuguese Warren Hound-Portuguese Podengo", "Cão de Água Português", "Posavatz Hound", "Prague Ratter", "Presa Canário", "Pudelpointer", "Pug", "Puli", "Pumi", "Mastim dos Pireneus", "Cão de Montanha dos Pireneus", "Pyrenean Sheepdog - Smooth Faced", "Rafeiro Of Alentejo", "Redbone Coonhound", "Rhodesian Ridgeback", "Romagna Water Dog", "Romanian Bucovina Shepherd", "Romanian Carpathian Shepherd Dog", "Romanian Mioritic Shepherd Dog", "Rottweiler", "Terrier Preto Russo", "Russian Toy", "Laika Russo-Europeu", "Saarloos Wolfhond", "Saint Germain Pointer", "Saint Miguel Cattle Dog", "Saluki", "Samoieda", "Schillerstövare", "Schipperke", "Schnauzer Standard", "Scottish Terrier", "Sealyham Terrier", "Segugio Maremmano", "Serbian Hound", "Shar Pei", "Pastor de Shetland", "Shiba Inu", "Shih Tzu", "Shikoku", "Husky Siberiano", "Skye Terrier", "Sloughi", "Slovakian Chuvach", "Slovakian Hound", "South Russian Shepherd Dog", "Spanish Greyhound", "Spanish Hound", "Mastim Espanhol", "Cão de Água Espanhol", "São Bernardo", "Stabijhoun", "Staffordshire Bull Terrier", "Sussex Spaniel", "Swedish Lapphund", "Swedish Vallhund", "Taiwan Dog", "Pastor de Tatra", "Thai Bangkaew Dog", "Thai Ridgeback Dog", "Mastim Tibetano", "Tibetan Spaniel", "Terrier Tibetano", "Tosa Inu", "Transmontano Mastiff", "Treeing Walker Coonhound", "Tyrolean Hound", "Valencian Terrier", "Weimaraner", "Corgi Cardigan", "Corgi Pembroke", "Welsh Springer Spaniel", "Welsh Terrier", "West Highland White Terrier", "Laika da Sibéria Ocidental", "Westphalian Dachsbracke", "Whippet", "Pastor Branco Suíço", "Wire-Haired Pointing Griffon Korthals", "Wirehaired Slovakian Pointer", "Xoloitzcuintli (Pelado Mexicano)", "Laika de Yakutia", "Yorkshire Terrier", "Yugoslavian Shepherd Dog - Sharplanina", "Cocker Spaniel Americano", "Andalusian Terrier Sherry Terrier", "Appennine Hound Italian Hare Hunting Dog", "Basset Fauve De Bretagne", "Bavarian Mountain Scent Hound", "Beagle Harrier", "Billy", "Blue Gascony Basset", "Bosnian Broken Haired Hound Called Barak", "Brazilian Campeiro Bulldog", "Colombian Fino Hound", "Deutsch Stichelhaar", "English Toy Terrier Black Tan", "French Pointing Dog Gascogne Type", "French Tricolour Hound", "French White And Orange Hound", "French White Black Hound", "Grand Basset Griffon Vendeen", "Grand Griffon Vendeen", "Great Anglo French White And Black Hound", "Great Anglo French White Orange Hound", "Great Gascony Blue", "Cão da Groenlândia", "Istrian Short Haired Hound", "Istrian Wire Haired Hound", "Italian Rough Haired Segugio", "Italian Short Haired Segugio", "Kazakh Tazy", "Macedonian Shepherd Dog Karaman", "Medium Sized Anglo French Hound", "Norwegian Elkhound Black", "Norwegian Hound", "Petit Brabancon", "Romanian Raven Shepherd Dog", "Serbian Tricolour Hound", "Smalandsstovare", "Small Blue Gascony", "Small Swiss Hound", "Swiss Hound", "Tatra Hound"];
  // Grupo de porte de cada raça, na MESMA ordem de LABELS (mini, pequeno,
  // medio, grande, gigante). Gerado de modelo/portes.json (script
  // modelo/gerar_portes.py; altura/peso típicos de adulto — AKC, Wikidata
  // e padrões FCI). Usado só no modo "Sei a raça": a verificação compara
  // a raça declarada apenas com raças do mesmo porte — o modelo não sabe
  // o tamanho do cão na foto, então um Shiba (pequeno) não deve competir
  // com um Akita Inu (grande) numa confirmação.
  var PORTES=["mini", "grande", "grande", "grande", "grande", "pequeno", "grande", "pequeno", "grande", "pequeno", "medio", "medio", "pequeno", "medio", "grande", "medio", "medio", "grande", "medio", "medio", "medio", "mini", "medio", "mini", "medio", "medio", "grande", "grande", "pequeno", "medio", "pequeno", "medio", "pequeno", "grande", "grande", "grande", "grande", "mini", "grande", "grande", "medio", "grande", "grande", "medio", "grande", "mini", "medio", "pequeno", "grande", "grande", "pequeno", "medio", "grande", "grande", "grande", "pequeno", "grande", "grande", "medio", "medio", "gigante", "medio", "medio", "gigante", "grande", "mini", "medio", "grande", "grande", "grande", "medio", "gigante", "pequeno", "grande", "mini", "grande", "mini", "pequeno", "medio", "grande", "medio", "medio", "medio", "grande", "grande", "medio", "mini", "mini", "medio", "grande", "grande", "mini", "medio", "mini", "pequeno", "gigante", "grande", "grande", "grande", "grande", "pequeno", "medio", "grande", "pequeno", "grande", "pequeno", "grande", "grande", "grande", "medio", "medio", "medio", "grande", "medio", "pequeno", "pequeno", "grande", "medio", "medio", "medio", "grande", "pequeno", "pequeno", "pequeno", "medio", "grande", "medio", "medio", "grande", "medio", "pequeno", "grande", "medio", "grande", "grande", "medio", "pequeno", "grande", "grande", "grande", "grande", "grande", "gigante", "gigante", "gigante", "mini", "mini", "grande", "medio", "medio", "grande", "medio", "mini", "medio", "medio", "grande", "grande", "grande", "grande", "grande", "medio", "grande", "pequeno", "pequeno", "grande", "grande", "medio", "medio", "grande", "gigante", "grande", "grande", "pequeno", "grande", "mini", "mini", "mini", "pequeno", "pequeno", "grande", "pequeno", "gigante", "medio", "grande", "medio", "mini", "medio", "medio", "medio", "grande", "medio", "pequeno", "grande", "grande", "pequeno", "mini", "gigante", "medio", "grande", "gigante", "mini", "pequeno", "pequeno", "grande", "grande", "mini", "pequeno", "grande", "gigante", "pequeno", "pequeno", "mini", "pequeno", "medio", "pequeno", "gigante", "pequeno", "gigante", "mini", "pequeno", "pequeno", "pequeno", "medio", "pequeno", "mini", "medio", "medio", "grande", "grande", "pequeno", "mini", "medio", "pequeno", "grande", "grande", "grande", "grande", "gigante", "grande", "medio", "medio", "medio", "medio", "grande", "medio", "medio", "medio", "medio", "medio", "mini", "grande", "grande", "mini", "pequeno", "pequeno", "gigante", "gigante", "pequeno", "grande", "grande", "grande", "pequeno", "grande", "grande", "gigante", "grande", "grande", "mini", "medio", "grande", "grande", "medio", "grande", "medio", "medio", "mini", "medio", "mini", "pequeno", "medio", "medio", "medio", "pequeno", "pequeno", "mini", "medio", "medio", "pequeno", "grande", "grande", "medio", "grande", "grande", "medio", "gigante", "medio", "gigante", "medio", "pequeno", "pequeno", "medio", "pequeno", "medio", "grande", "medio", "medio", "gigante", "mini", "pequeno", "grande", "gigante", "grande", "medio", "pequeno", "grande", "pequeno", "pequeno", "medio", "pequeno", "mini", "medio", "pequeno", "medio", "grande", "medio", "grande", "medio", "medio", "mini", "grande", "pequeno", "pequeno", "medio", "pequeno", "medio", "medio", "grande", "pequeno", "medio", "grande", "medio", "grande", "mini", "grande", "grande", "grande", "grande", "pequeno", "grande", "grande", "grande", "grande", "grande", "medio", "medio", "medio", "medio", "grande", "grande", "medio", "medio", "medio", "mini", "gigante", "medio", "medio", "medio", "pequeno", "medio", "pequeno"];
  var PORTE_NOME={mini:'mini',pequeno:'pequeno',medio:'médio',grande:'grande',gigante:'gigante'};
  var model=null, loading=null, stream=null, raf=null;
  var mode='unknown';           // 'unknown' (descoberta) | 'known' (confirmacao)
  var declaredIdx=-1;           // raca declarada no modo 'known'
  var pendingImg=null;          // foto escolhida aguardando "Iniciar analise"
  var pendingVideo=null;        // {url,duration} do video aguardando analise
  var videoRun=0;               // token p/ cancelar analise de video em curso
  var analyzing=false;          // analise liberada (compromisso feito)
  var busy=false;               // ocupado: baixando modelo / analisando (bloqueia a interface)
  var predictingLive=false;     // inferencia da camera em curso (evita sobreposicao)
  var $=function(id){return document.getElementById(id)};
  function loadScript(src){return new Promise(function(res,rej){var s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s);});}
  function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;');}
  function pct(p){return Math.round(p*100);}
  function ratioTxt(r){return r>=10?'mais de 10×':(Math.round(r*10)/10).toString().replace('.',',')+'×';}
  // Faixas calibradas (teste de 2.985 fotos nunca vistas; 1a raca >=2,5x a 2a):
  function tierFor(top){
    if(top>=0.9) return {pct:'99,4%',faixa:'confiança de 90% ou mais',forca:'praticamente comprova a raça do ponto de vista visual'};
    if(top>=0.8) return {pct:'96,3%',faixa:'confiança entre 80% e 90%',forca:'praticamente comprova a raça do ponto de vista visual'};
    if(top>=0.7) return {pct:'92,7%',faixa:'confiança entre 70% e 80%',forca:'é um indício muito forte da raça do ponto de vista visual'};
    return {pct:'83,8%',faixa:'confiança entre 60% e 70%',forca:'é um indício forte da raça do ponto de vista visual'};
  }
  function showProof(tier,extra){
    var proof=$('clf-proof'); if(!proof) return;
    $('clf-proof-pct').textContent=tier.pct;
    $('clf-proof-txt').textContent='de acerto em testes com fotos de padrão semelhante ('+tier.faixa+') — padrão típico de cão de raça pura'+(extra||'');
    proof.classList.add('show');
  }
  function hideProof(){var p=$('clf-proof'); if(p) p.classList.remove('show');}

  // ---------- estado "ocupado": barra de aguarde + bloqueio ----------
  // A primeira analise baixa o modelo inteiro e pode demorar; sem um
  // sinal claro, a pessoa acha que deu erro e clica varias vezes.
  // Enquanto busy=true: barra de progresso visivel (determinada quando
  // ha medida — partes do modelo, quadros do video — e indeterminada
  // animada quando nao ha), todos os controles desabilitados, cursor
  // de espera e guardas no codigo impedindo analises concorrentes.
  // Quem liga o estado e responsavel por desligar no fim, inclusive
  // em erro (padrao catch + then(endBusy) nos fluxos abaixo).
  // Acessibilidade: aria-busy no bloco do classificador, barra com
  // role=progressbar e o texto da etapa anunciado via #clf-status
  // (role=status); o texto visual da barra e aria-hidden para nao
  // anunciar em dobro, e quadros do video nao sao anunciados um a um.
  function setControlsDisabled(disabled){
    ['clf-mode-unknown','clf-mode-known','clf-breed','clf-file',
     'clf-video-input','clf-cam-btn','clf-start'].forEach(function(id){
      var el=$(id); if(el) el.disabled=disabled;
    });
    // Os botoes de envio sao <label> de inputs ocultos: sem disabled
    // proprio, ganham classe visual + pointer-events:none (CSS) e
    // aria-disabled; o input desabilitado ja barra o clique no rotulo.
    Array.prototype.forEach.call(
      document.querySelectorAll('label[for="clf-file"],label[for="clf-video-input"]'),
      function(l){
        l.classList.toggle('clf-disabled',disabled);
        if(disabled) l.setAttribute('aria-disabled','true');
        else l.removeAttribute('aria-disabled');
      });
    if(disabled&&breedList) breedList.style.display='none';
  }
  // Mostra/atualiza a barra. percent=null => indeterminada animada.
  // announce=true tambem escreve a etapa no #clf-status (leitor de tela).
  function showBusy(text,percent,announce){
    var box=$('clf-progress'); if(!box) return;
    box.style.display='block';
    var bar=$('clf-progress-bar'), fill=$('clf-progress-fill');
    if(percent===null||percent===undefined){
      box.classList.add('clf-progress-indeterminate');
      fill.style.width='';
      if(bar){bar.removeAttribute('aria-valuenow');
        bar.setAttribute('aria-valuetext',text);}
    }else{
      box.classList.remove('clf-progress-indeterminate');
      var p=Math.max(0,Math.min(100,Math.round(percent)));
      fill.style.width=p+'%';
      if(bar){bar.setAttribute('aria-valuenow',p);
        bar.setAttribute('aria-valuetext',text+' ('+p+'%)');}
    }
    $('clf-progress-txt').textContent=text;
    if(announce) setStatus(text);
  }
  function beginBusy(text,percent){
    if(busy) return false; // ja ocupado: clique repetido nao faz nada
    busy=true;
    var root=document.querySelector('.clf');
    if(root){root.classList.add('clf-busy');root.setAttribute('aria-busy','true');}
    setControlsDisabled(true);
    $('clf-start').textContent='Aguarde…';
    showBusy(text,percent,true);
    return true;
  }
  function updateBusy(text,percent){ if(busy) showBusy(text,percent,true); }
  function endBusy(){
    if(!busy) return;
    busy=false;
    var root=document.querySelector('.clf');
    if(root){root.classList.remove('clf-busy');root.removeAttribute('aria-busy');}
    setControlsDisabled(false);
    hideProgress();
    updateStartButton(); // restaura texto/disabled sem mexer no status
  }

  function registerNormalization(){
    if(window.__akitaNormRegistered) return; window.__akitaNormRegistered=true;
    class Normalization extends tf.layers.Layer{
      constructor(config){super(config);this.axis=config.axis;}
      build(){this.mean=this.addWeight('mean',[3],'float32',tf.initializers.zeros());this.variance=this.addWeight('variance',[3],'float32',tf.initializers.ones());}
      call(inputs){return tf.tidy(()=>{const x=Array.isArray(inputs)?inputs[0]:inputs;return x.sub(this.mean.read()).div(tf.sqrt(this.variance.read()));});}
      computeOutputShape(s){return s;}
      static get className(){return 'Normalization';}
    }
    tf.serialization.registerClass(Normalization);
  }
  function ensureModel(){
    if(model) return Promise.resolve(model);
    if(loading) return loading;
    // Progresso por etapas (parte 1..5), nao por bytes: o carregador
    // via <script> nao expoe bytes baixados, e trocar para fetch
    // quebraria o uso via file://. Os percentuais acompanham o tamanho
    // de cada parte (~16+16+16+16+8 MB) para a barra andar de forma honesta.
    updateBusy('Baixando o modelo de IA (primeira vez, ~71 MB)…',2);
    // Pesos fatiados em cinco partes (limite de 25 MiB por arquivo no
    // upload pelo navegador do GitHub): carregar EM ORDEM, remontar o
    // JSON e liberar a string grande depois do parse.
    loading=loadScript('js/tf.min.js').then(function(){registerNormalization();
      updateBusy('Baixando o modelo de IA (primeira vez, ~71 MB) — parte 1 de 5…',4);
      return loadScript('js/modelo-parte1.js');})
    .then(function(){updateBusy('Baixando o modelo de IA (primeira vez, ~71 MB) — parte 2 de 5…',25);
      return loadScript('js/modelo-parte2.js');})
    .then(function(){updateBusy('Baixando o modelo de IA (primeira vez, ~71 MB) — parte 3 de 5…',47);
      return loadScript('js/modelo-parte3.js');})
    .then(function(){updateBusy('Baixando o modelo de IA (primeira vez, ~71 MB) — parte 4 de 5…',69);
      return loadScript('js/modelo-parte4.js');})
    .then(function(){updateBusy('Baixando o modelo de IA (primeira vez, ~71 MB) — parte 5 de 5…',90);
      return loadScript('js/modelo-parte5.js');}).then(function(){
      updateBusy('Montando o modelo de IA…',96);
      var p=JSON.parse(window.AKITA_MODEL_JSON);
      window.AKITA_MODEL_JSON=null;
      var bin=atob(p.weights_b64); var buf=new ArrayBuffer(bin.length); var view=new Uint8Array(buf);
      for(var i=0;i<bin.length;i++) view[i]=bin.charCodeAt(i);
      var handler={load:function(){return Promise.resolve({modelTopology:p.modelTopology,weightSpecs:p.weightSpecs,weightData:buf});}};
      return tf.loadLayersModel(handler);
    }).then(function(m){model=m;updateBusy('Modelo pronto — analisando…',null);return m;})
    .catch(function(e){loading=null;throw e;}); // quem chamou mostra o erro e libera a interface
    return loading;
  }
  // Recorta o quadrado central da fonte (foto, quadro de video ou camera)
  // num canvas 224x224 — o tamanho de entrada do modelo desde a fase 5.1
  // (a fase 4 usava 160x160; a subida para 224 foi o maior ganho isolado
  // medido: +6,9 pontos de top-1 no teste. A fase 5.5 mantém 224 com a
  // EfficientNetV2B2, cuja resolução nativa seria 260 — 224 preserva a
  // comparabilidade com todas as fases anteriores).
  function centerCropCanvas(source,w,h){
    var size=Math.min(w,h), sx=(w-size)/2, sy=(h-size)/2;
    var c=document.createElement('canvas');c.width=224;c.height=224;
    c.getContext('2d').drawImage(source,sx,sy,size,size,0,0,224,224);
    return c;
  }
  // Roda o modelo sobre um canvas ja recortado e devolve as 370
  // probabilidades (sem renderizar — quem chama decide o que fazer).
  // TTA por espelhamento: roda tambem a imagem espelhada na horizontal
  // e tira a media das duas — o treino usou original+espelho, e a media
  // reduz o ruido de pose/lado da foto. Custa o dobro de inferencia,
  // ainda assim fracao de segundo no aparelho.
  function predictCanvas(c){
    return ensureModel().then(function(m){
      var t=tf.tidy(function(){
        var img=tf.browser.fromPixels(c).toFloat();
        var flip=tf.reverse(img,[1]);
        return tf.stack([img,flip]);
      });
      var out=m.predict(t);
      return out.data().then(function(d){
        t.dispose();out.dispose();
        var n=d.length/2, probs=new Array(n);
        for(var i=0;i<n;i++) probs[i]=(d[i]+d[i+n])/2;
        return probs;
      });
    });
  }
  // Foto/camera: classifica um quadro e renderiza direto.
  function predictFrom(source,w,h){
    return predictCanvas(centerCropCanvas(source,w,h)).then(function(probs){render(probs);});
  }

  // ---------- fluxo / compromisso previo ----------
  function setStatus(t){$('clf-status').textContent=t;}
  function clearResult(msg){
    hideProof(); if(!busy) hideProgress();
    $('clf-badge').textContent=''; $('clf-badge').className='';
    $('clf-meter').style.display='none';
    $('clf-results').innerHTML='<p class="muted">'+(msg||'O resultado aparece aqui depois que você iniciar a análise.')+'</p>';
  }
  function updateStartButton(){
    var btn=$('clf-start');
    var ready=(pendingImg||pendingVideo||stream)&&(mode==='unknown'||declaredIdx>=0);
    btn.disabled=busy||!ready;
    btn.textContent=busy?'Aguarde…':(stream?'Iniciar análise ao vivo':'Iniciar análise');
  }
  function refreshStart(){
    updateStartButton();
    if(busy) return; // durante a analise, o status e a etapa atual
    if(mode==='known'&&declaredIdx<0) setStatus('Passo 1: escolha a raça que você sabe que é o seu cão. Depois envie a foto e inicie a análise.');
    else if(!pendingImg&&!pendingVideo&&!stream) setStatus(mode==='known'
      ?'Raça declarada: '+LABELS[declaredIdx]+'. Passo 2: envie uma foto, um vídeo ou ligue a câmera. Passo 3: inicie a análise.'
      :'Passo 2: envie uma foto, um vídeo ou ligue a câmera. Passo 3: inicie a análise.');
    else if(!analyzing) setStatus('Tudo pronto. Toque em “Iniciar análise” — a declaração fica registrada antes do resultado.');
  }
  function setMode(m){
    if(busy) return;
    mode=m; analyzing=false;
    $('clf-mode-unknown').classList.toggle('sel',m==='unknown');
    $('clf-mode-known').classList.toggle('sel',m==='known');
    $('clf-mode-unknown').setAttribute('aria-pressed',m==='unknown');
    $('clf-mode-known').setAttribute('aria-pressed',m==='known');
    $('clf-breed-wrap').style.display=m==='known'?'block':'none';
    clearResult(m==='known'?'A análise vai girar em torno da raça que você declarar — posição dela entre as raças do mesmo porte, percentual, dominância e conformidade.':'As cinco raças mais prováveis, entre as 370 que o modelo conhece, aparecem aqui com os percentuais.');
    refreshStart();
  }
  $('clf-mode-unknown').addEventListener('click',function(){setMode('unknown');});
  $('clf-mode-known').addEventListener('click',function(){setMode('known');});

  // busca de raca (lista das 370, sem acento/caixa)
  function norm(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');}
  var breedInput=$('clf-breed'), breedList=$('clf-breed-list');
  function fillBreeds(q){
    var nq=norm(q||''), html='', shown=0;
    for(var i=0;i<LABELS.length&&shown<40;i++){
      if(!nq||norm(LABELS[i]).indexOf(nq)>=0){html+='<button type="button" class="clf-breed-opt" data-idx="'+i+'">'+esc(LABELS[i])+'</button>';shown++;}
    }
    breedList.innerHTML=html||'<p class="small muted" style="margin:6px 2px">Nenhuma raça encontrada com esse nome entre as 370 do modelo.</p>';
    Array.prototype.forEach.call(breedList.querySelectorAll('.clf-breed-opt'),function(b){
      b.addEventListener('click',function(){
        if(busy) return;
        declaredIdx=parseInt(b.getAttribute('data-idx'),10);
        breedInput.value=LABELS[declaredIdx];
        breedList.style.display='none'; analyzing=false;
        clearResult('Raça declarada: '+LABELS[declaredIdx]+'. O resultado aparece aqui depois que você iniciar a análise.');
        refreshStart();
      });
    });
  }
  breedInput.addEventListener('focus',function(){if(busy) return;fillBreeds(breedInput.value=== (declaredIdx>=0?LABELS[declaredIdx]:'')?'':breedInput.value);breedList.style.display='block';});
  breedInput.addEventListener('input',function(){
    if(busy) return;
    if(declaredIdx>=0&&breedInput.value!==LABELS[declaredIdx]){declaredIdx=-1;analyzing=false;clearResult();}
    fillBreeds(breedInput.value);breedList.style.display='block';refreshStart();
  });
  document.addEventListener('click',function(e){
    if(e.target!==breedInput&&!breedList.contains(e.target)) breedList.style.display='none';
  });

  $('clf-start').addEventListener('click',function(){
    if(busy) return; // clique repetido durante a analise: ignorar
    if(mode==='known'&&declaredIdx<0){setStatus('Escolha primeiro a raça declarada na lista.');return;}
    var downloadTxt='Baixando o modelo de IA (primeira vez, ~71 MB)…';
    if(stream){
      // Ao vivo: o bloqueio cobre so a preparacao (download do modelo).
      // Depois a interface libera — inclusive "Desligar a camera" — e o
      // loop de inferencia roda com guarda propria (predictingLive).
      if(!beginBusy(model?'Iniciando a análise ao vivo…':downloadTxt,model?null:2)) return;
      analyzing=true;
      ensureModel().then(function(){
        endBusy();
        setStatus('Análise ao vivo'+(mode==='known'?' da raça declarada ('+LABELS[declaredIdx]+')':'')+' — aponte a câmera para o cachorro.');
      }).catch(function(){
        analyzing=false; endBusy();
        setStatus('Não consegui carregar o modelo de IA. Confira sua conexão e toque em “Iniciar análise ao vivo” de novo.');
      });
      return;
    }
    if(pendingVideo){
      if(!beginBusy(model?'Analisando o vídeo…':downloadTxt,model?null:2)) return;
      analyzing=true;
      analyzeVideo().catch(function(e){
        setStatus('Não consegui analisar o vídeo: '+e.message);
      }).then(endBusy); // libera a interface no sucesso e no erro
      return;
    }
    if(pendingImg){
      if(!beginBusy(model?'Analisando a foto…':downloadTxt,model?null:2)) return;
      analyzing=true;
      predictFrom(pendingImg,pendingImg.naturalWidth,pendingImg.naturalHeight)
        .catch(function(){
          setStatus('Não consegui analisar essa foto. Confira sua conexão (na primeira vez o modelo é baixado) e toque em “Iniciar análise” de novo.');
        }).then(endBusy); // libera a interface no sucesso e no erro
    }
  });

  // ---------- render ----------
  function rowsHtml(order,highlightIdx){
    var html='';
    order.slice(0,5).forEach(function(pair){
      var p=pct(pair[0]);
      html+='<div class="clf-row'+(pair[1]===highlightIdx?' clf-row-declared':'')+'"><span>'+esc(LABELS[pair[1]])+(pair[1]===highlightIdx?' <em>(declarada)</em>':'')+'</span><div class="clf-bar"><i style="width:'+p+'%"></i></div><b>'+p+'%</b></div>';
    });
    return html;
  }
  // meta (opcional): {video:{used,total,agreePct,topName}} quando o
  // resultado veio da analise multi-quadros de um video enviado.
  function videoNote(meta){
    if(!meta||!meta.video) return '';
    var v=meta.video;
    return ' Análise de vídeo: '+v.used+' quadros aproveitados de '+v.total+' lidos ao longo da gravação, combinados num resultado só — a raça líder venceu em '+v.agreePct+'% dos quadros. Vários ângulos reduzem o erro de uma foto única (pose, luz e enquadramento pesam menos); o selo de acerto continua sendo o calibrado em fotos, pois ainda não temos vídeos rotulados para um número próprio de vídeo.';
  }
  function render(probs,meta){
    if(!analyzing) return;
    var order=probs.map(function(p,i){return[p,i]}).sort(function(a,b){return b[0]-a[0]});
    if(mode==='known'&&declaredIdx>=0) renderKnown(probs,order,meta);
    else renderUnknown(order,meta);
    setStatus(meta&&meta.video
      ?'Análise de vídeo concluída.'
      :'Análise concluída.');
  }
  function renderUnknown(order,meta){
    $('clf-results').innerHTML=rowsHtml(order,-1);
    $('clf-meter').style.display='none';
    var top=order[0][0], second=order[1][0];
    var dom=(top+second)>0?top/(top+second):1;
    var ratio=second>0.0005?top/second:99;
    var base='Traços visuais mais parecidos com '+LABELS[order[0][1]]+' — '+pct(top)+'% de confiança e '+pct(dom)+'% de dominância sobre a segunda opção ('+ratioTxt(ratio)+' mais provável que ela).';
    var badge=$('clf-badge'); hideProof();
    if(top>=0.6&&ratio>=2.5){
      var tier=tierFor(top);
      badge.textContent=base+' Com '+LABELS.length+' raças na disputa, essa concentração '+tier.forca+': em testes com fotos nunca vistas pelo modelo, fotos com padrão de resultado semelhante ao desta ('+tier.faixa+', com a primeira raça pelo menos 2,5× mais provável que a segunda) tiveram a raça confirmada em '+tier.pct+' dos casos — o padrão típico de um cão de raça pura.'+videoNote(meta);
      showProof(tier); badge.className='clf-badge ok';
    }else if(top>=0.6&&(top-second)>=0.15){
      badge.textContent=base+' A confiança é alta, mas a segunda opção está perto demais para uma dominância esmagadora: pode ser uma raça muito parecida com a primeira, mistura ou uma raça fora das '+LABELS.length+' que o modelo conhece.'+videoNote(meta);
      badge.className='clf-badge warn';
    }else if(dom>=0.7){
      badge.textContent=base+' A dominância sobre a segunda opção é alta, mas a confiança absoluta ainda é baixa: pode ser mistura de raças ou uma raça fora das '+LABELS.length+' que o modelo conhece. Em testes, resultados com esse padrão acertaram a raça em cerca de 54% dos casos.'+videoNote(meta);
      badge.className='clf-badge warn';
    }else{
      badge.textContent=base+' A disputa está aberta e a confiança, espalhada: pode ser mistura de raças ou uma raça fora das '+LABELS.length+' que o modelo conhece. Em testes, resultados com esse padrão acertaram a raça em cerca de 36% dos casos.'+videoNote(meta);
      badge.className='clf-badge warn';
    }
  }
  function renderKnown(probs,order,meta){
    // Inteligência de porte: a verificação compara a raça declarada
    // apenas com as raças do MESMO grupo de porte (PORTES). O modelo
    // não sabe o tamanho do cão na foto, então sem esse recorte um
    // Shiba (pequeno) compete com um Akita Inu (grande) só pelo visual.
    // Posição, dominância, conformidade e as barras são calculados
    // dentro do grupo, com probabilidades renormalizadas no recorte —
    // e o texto diz isso explicitamente, com o tamanho do grupo.
    // O selo calibrado (% de acerto medido), porém, NÃO é inflado pelo
    // recorte: ele só aparece quando a raça declarada também lidera a
    // comparação global nas 370 com o padrão forte calibrado em testes.
    var name=LABELS[declaredIdx];
    var porte=PORTES[declaredIdx];
    var grupo=[]; // índices das raças do mesmo porte
    for(var i=0;i<LABELS.length;i++) if(PORTES[i]===porte) grupo.push(i);
    var somaGrupo=0;
    for(var i=0;i<grupo.length;i++) somaGrupo+=probs[grupo[i]];
    // Probabilidades renormalizadas dentro do grupo de porte.
    var probsGrupo=grupo.map(function(idx){
      return [somaGrupo>0?probs[idx]/somaGrupo:0, idx];
    }).sort(function(a,b){return b[0]-a[0]});
    var p=0, rank=1;
    for(var i=0;i<probsGrupo.length;i++){
      if(probsGrupo[i][1]===declaredIdx){p=probsGrupo[i][0];rank=i+1;break;}
    }
    var bestOther=probsGrupo[0][1]===declaredIdx?probsGrupo[1]:probsGrupo[0];
    var dom=(p+bestOther[0])>0?p/(p+bestOther[0]):1;
    var ratio=bestOther[0]>0.0005?p/bestOther[0]:99;
    // Medidor de conformidade (0-100): 55% percentual da raça declarada
    // no grupo + 25% dominância sobre a melhor concorrente do mesmo
    // porte + 20% posição no grupo (1/raiz da posição). Medido no teste
    // separado: declaração correta média 76, declaração errada (outra
    // raça do mesmo porte) média 5 — o recorte não destrói a separação.
    var conformity=Math.round(100*(0.55*p+0.25*dom+0.20*(1/Math.sqrt(rank))));
    var html=rowsHtml(probsGrupo,declaredIdx);
    if(rank>5) html+='<div class="clf-row clf-row-declared clf-row-out"><span>'+esc(name)+' <em>(declarada, '+rank+'ª de '+grupo.length+' no porte)</em></span><div class="clf-bar"><i style="width:'+pct(p)+'%"></i></div><b>'+pct(p)+'%</b></div>';
    $('clf-results').innerHTML=html;
    var meter=$('clf-meter'); meter.style.display='block';
    $('clf-meter-fill').style.width=conformity+'%';
    $('clf-meter-val').textContent=conformity+'%';
    $('clf-meter-label').textContent='Conformidade visual com o padrão típico de '+name;
    var badge=$('clf-badge'); hideProof();
    var head='Você declarou '+name+' (porte '+PORTE_NOME[porte]+'): a verificação comparou só as '+grupo.length+' raças de porte '+PORTE_NOME[porte]+', tirando da disputa cães de outros tamanhos. Nesse grupo, '+name+' ficou em '+rank+'º lugar, com '+pct(p)+'% da probabilidade do grupo e '+pct(dom)+'% de dominância sobre a melhor concorrente do mesmo porte ('+LABELS[bestOther[1]]+', '+pct(bestOther[0])+'%).';
    // Líder global fora do grupo: avisar com honestidade que ela foi
    // excluída pelo porte, sem esconder o resultado sem recorte.
    var liderGlobal=order[0];
    var notaGlobal='';
    if(liderGlobal[1]!==declaredIdx&&PORTES[liderGlobal[1]]!==porte){
      notaGlobal=' Sem o recorte de porte, quem lideraria entre as '+LABELS.length+' raças seria '+LABELS[liderGlobal[1]]+' (porte '+PORTE_NOME[PORTES[liderGlobal[1]]]+', '+pct(liderGlobal[0])+'%) — ela saiu da comparação por ser de outro tamanho; se o seu cão não tem o porte típico de '+name+', vale conferir também no modo "Não sei a raça".';
    }
    // Selo calibrado: só com liderança GLOBAL no padrão forte medido.
    var pGlobal=probs[declaredIdx];
    var segundaGlobal=order[0][1]===declaredIdx?order[1][0]:order[0][0];
    var razaoGlobal=segundaGlobal>0.0005?pGlobal/segundaGlobal:99;
    if(order[0][1]===declaredIdx&&pGlobal>=0.6&&razaoGlobal>=2.5){
      var tier=tierFor(pGlobal);
      badge.textContent=head+' E não é só dentro do porte: entre todas as '+LABELS.length+' raças, a foto se comporta como as fotos de cães puros de '+name+' nos testes — essa concentração '+tier.forca+', e fotos com padrão de resultado semelhante ('+tier.faixa+', primeira raça pelo menos 2,5× a segunda) tiveram a raça confirmada em '+tier.pct+' dos casos.'+videoNote(meta);
      showProof(tier,' — confirmação da raça declarada'); badge.className='clf-badge ok';
    }else if(rank===1){
      badge.textContent=head+' A raça declarada venceu dentro do porte dela, mas sem o padrão forte que, nos testes, praticamente comprova a raça — o resultado é compatível com '+name+', sem concentração esmagadora. Foto em ângulo ou luz atípicos, idade, tosa e variação dentro da raça podem espalhar o resultado.'+notaGlobal+videoNote(meta);
      badge.className='clf-badge warn';
    }else if(rank<=5){
      badge.textContent=head+' Quem lidera no porte é '+LABELS[probsGrupo[0][1]]+' ('+pct(probsGrupo[0][0])+'% do grupo), mas '+name+' está entre as cinco mais prováveis do tamanho dela. Isso não significa que a declaração esteja errada: pode indicar mistura de raças, variação dentro da raça, semelhança forte com a raça líder ou uma foto atípica (ângulo, luz, idade, tosa). Vale testar outra foto, de perfil e com boa luz.'+notaGlobal+videoNote(meta);
      badge.className='clf-badge warn';
    }else{
      badge.textContent=head+' Nesta foto, mesmo comparando só com cães do mesmo porte, os traços combinam bem mais com '+LABELS[probsGrupo[0][1]]+' ('+pct(probsGrupo[0][0])+'% do grupo) do que com a raça declarada. Isso não prova que a declaração esteja errada — mistura de raças, variação dentro da raça ou foto atípica podem afastar o resultado do padrão típico. Se outras fotos, em boas condições, repetirem esse padrão, vale investigar mistura ou outra raça predominante.'+notaGlobal+videoNote(meta);
      badge.className='clf-badge warn';
    }
  }

  // ---------- foto / camera ----------
  function handleFile(f){
    if(!f||busy) return;
    if(f.type&&f.type.indexOf('video/')===0){handleVideoFile(f);return;}
    if(!f.type||f.type.indexOf('image/')!==0){
      setStatus('Esse arquivo não é uma foto nem um vídeo. Envie uma foto (JPG, PNG, WebP…) ou um vídeo (MP4, WebM, MOV).');
      return;
    }
    stopCamera(); clearPendingVideo(); analyzing=false; pendingImg=null;
    var img=$('clf-img'); img.src=URL.createObjectURL(f); img.style.display='block'; $('clf-video').style.display='none';
    clearResult('Foto escolhida. Confira o modo'+(mode==='known'?' e a raça declarada':'')+' e toque em “Iniciar análise”.');
    img.onload=function(){pendingImg=img;refreshStart();};
    img.onerror=function(){setStatus('Não consegui abrir essa imagem. Tente outra foto.');};
  }
  $('clf-file').addEventListener('change',function(e){
    handleFile(e.target.files[0]);
    e.target.value='';
  });
  var drop=$('clf-drop');
  if(drop){
    ['dragenter','dragover'].forEach(function(ev){
      drop.addEventListener(ev,function(e){
        e.preventDefault(); e.stopPropagation();
        if(busy){if(e.dataTransfer) e.dataTransfer.dropEffect='none';return;}
        if(e.dataTransfer) e.dataTransfer.dropEffect='copy';
        drop.classList.add('dragover');
      });
    });
    ['dragleave','dragend'].forEach(function(ev){
      drop.addEventListener(ev,function(e){
        e.preventDefault(); e.stopPropagation();
        drop.classList.remove('dragover');
      });
    });
    drop.addEventListener('drop',function(e){
      e.preventDefault(); e.stopPropagation();
      drop.classList.remove('dragover');
      if(busy) return; // analise em curso: nao trocar a foto no meio
      var files=e.dataTransfer&&e.dataTransfer.files;
      handleFile(files&&files[0]);
    });
  }
  function stopCamera(){
    if(raf) cancelAnimationFrame(raf); raf=null;
    if(stream){stream.getTracks().forEach(function(t){t.stop()});stream=null;}
    $('clf-cam-btn').textContent='Ligar a câmera';
  }
  $('clf-cam-btn').addEventListener('click',function(){
    if(busy) return;
    if(stream){stopCamera();analyzing=false;clearResult();refreshStart();setStatus('Câmera desligada.');return;}
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){
      setStatus('Este navegador não liberou a câmera nesta página (ao abrir o arquivo localmente, alguns navegadores bloqueiam). Envie uma foto ou sirva a pasta por um servidor local.');return;
    }
    if(!beginBusy('Ligando a câmera…',null)) return;
    navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'},audio:false}).then(function(s){
      stream=s; pendingImg=null; clearPendingVideo(); analyzing=false;
      var v=$('clf-video'); v.srcObject=s; v.style.display='block'; $('clf-img').style.display='none';
      $('clf-cam-btn').textContent='Desligar a câmera';
      clearResult('Câmera ligada. Confira o modo'+(mode==='known'?' e a raça declarada':'')+' e toque em “Iniciar análise ao vivo”.');
      endBusy();
      refreshStart();
      var last=0;
      var loop=function(ts){
        if(!stream) return;
        // Uma inferencia por vez: em aparelho lento, a analise de um
        // quadro pode passar dos 700 ms e nao deve empilhar com a proxima.
        if(analyzing&&!predictingLive&&ts-last>700&&v.videoWidth){
          last=ts; predictingLive=true;
          predictFrom(v,v.videoWidth,v.videoHeight).catch(function(){
            analyzing=false;
            setStatus('A análise ao vivo parou porque o modelo não carregou. Confira sua conexão e toque em “Iniciar análise ao vivo” de novo.');
            updateStartButton();
          }).then(function(){predictingLive=false;});
        }
        raf=requestAnimationFrame(loop);
      };
      raf=requestAnimationFrame(loop);
    }).catch(function(e){endBusy();setStatus('Câmera não liberada: '+e.message);});
  });

  // ---------- video enviado: analise multi-quadros ----------
  // Limites adotados (mensagem amigavel quando estourados):
  //   tamanho <= 200 MB; duracao entre 2s e 120s (ideal: 5-60s).
  // Quadros: ate 28 instantes distribuidos entre 5% e 95% da duracao
  // (evita abertura/fechamento, onde costuma nao haver cao enquadrado).
  // Qualidade de cada quadro: brilho medio e nitidez (variancia do
  // laplaciano em cinza 80x80). Quadros escuros/estourados ou muito
  // borrados em relacao aos demais sao descartados (minimo de 6 quadros,
  // ou todos se o video render menos).
  // Agregacao: media ponderada das probabilidades dos quadros aproveitados.
  // Peso de cada quadro = qualidade normalizada (0,5 a 1,5) x
  // (0,6 + 0,4 x confianca do quadro) — quadro nitido e decidido pesa
  // mais, sem que um quadro so domine o resultado. E a forma robusta de
  // combinar varios angulos: pose/luz ruins num quadro sao diluidas.
  var VIDEO_MAX_BYTES=200*1024*1024, VIDEO_MIN_S=2, VIDEO_MAX_S=120, VIDEO_MAX_FRAMES=28;

  function clearPendingVideo(){
    videoRun++; // cancela analise de video em curso, se houver
    if(pendingVideo){URL.revokeObjectURL(pendingVideo.url);pendingVideo=null;}
    var vf=$('clf-video-file'); if(vf){vf.pause();vf.removeAttribute('src');vf.load();vf.style.display='none';}
    hideProgress();
  }
  // Progresso dos quadros do video, na mesma barra do estado ocupado.
  // Sem anuncio a cada quadro (announce=false): o status ja diz a etapa.
  function showProgress(done,total){
    showBusy('Analisando o vídeo… quadro '+done+' de '+total+' (vários ângulos).',
      total?done/total*100:null,false);
  }
  function hideProgress(){
    var box=$('clf-progress'); if(!box) return;
    box.style.display='none';
    box.classList.remove('clf-progress-indeterminate');
    var bar=$('clf-progress-bar');
    if(bar){bar.removeAttribute('aria-valuenow');bar.removeAttribute('aria-valuetext');}
  }

  // Instantes (segundos) dos quadros a ler, conforme a duracao.
  function planFrameTimes(duration){
    var n=Math.max(8,Math.min(VIDEO_MAX_FRAMES,Math.round(duration*2)));
    var times=[], start=duration*0.05, end=duration*0.95;
    for(var i=0;i<n;i++) times.push(n===1?duration/2:start+(end-start)*i/(n-1));
    return times;
  }
  // Brilho medio (0-255) e nitidez de um canvas: variancia do laplaciano
  // sobre a imagem em cinza reduzida — borrado tem variancia baixa.
  function frameQuality(canvas){
    var s=80, c=document.createElement('canvas');c.width=s;c.height=s;
    var ctx=c.getContext('2d');ctx.drawImage(canvas,0,0,s,s);
    var d=ctx.getImageData(0,0,s,s).data, gray=new Float32Array(s*s), sum=0;
    for(var i=0;i<s*s;i++){gray[i]=0.299*d[i*4]+0.587*d[i*4+1]+0.114*d[i*4+2];sum+=gray[i];}
    var lap=[], ls=0;
    for(var y=1;y<s-1;y++)for(var x=1;x<s-1;x++){
      var v=gray[(y-1)*s+x]+gray[(y+1)*s+x]+gray[y*s+x-1]+gray[y*s+x+1]-4*gray[y*s+x];
      lap.push(v);ls+=v;
    }
    var mean=ls/lap.length, varr=0;
    for(var j=0;j<lap.length;j++) varr+=(lap[j]-mean)*(lap[j]-mean);
    return {brightness:sum/(s*s),sharpness:varr/lap.length};
  }
  function median(arr){
    var a=arr.slice().sort(function(x,y){return x-y});
    return a.length?a[Math.floor(a.length/2)]:0;
  }
  // Escolhe os quadros aproveitaveis e o peso de cada um na agregacao.
  // frames: [{probs,brightness,sharpness}] -> subconjunto com .weight.
  function selectUsableFrames(frames){
    var medSharp=median(frames.map(function(f){return f.sharpness;}))||1;
    var usable=frames.filter(function(f){
      return f.brightness>=20&&f.brightness<=245&&f.sharpness>=0.35*medSharp;
    });
    if(usable.length<Math.min(6,frames.length)){
      // Video todo borrado/escuro: fica com os melhores quadros que houver.
      usable=frames.slice().sort(function(a,b){return b.sharpness-a.sharpness})
        .slice(0,Math.min(6,frames.length));
    }
    usable.forEach(function(f){
      var top=Math.max.apply(null,f.probs);
      var q=Math.max(0.5,Math.min(1.5,Math.sqrt(f.sharpness/medSharp)));
      f.weight=q*(0.6+0.4*top);
    });
    return usable;
  }
  // Media ponderada das probabilidades (soma volta a ser 1).
  function aggregateProbs(frames){
    var out=new Array(frames[0].probs.length).fill(0), wsum=0;
    frames.forEach(function(f){
      wsum+=f.weight;
      for(var i=0;i<out.length;i++) out[i]+=f.probs[i]*f.weight;
    });
    for(var i=0;i<out.length;i++) out[i]/=wsum;
    return out;
  }
  // Busca (seek) um instante do video e resolve quando o quadro esta pronto.
  function seekTo(video,t){
    return new Promise(function(res,rej){
      var timer=setTimeout(function(){cleanup();rej(new Error('tempo esgotado ao ler um quadro'));},4000);
      function cleanup(){clearTimeout(timer);video.removeEventListener('seeked',ok);video.removeEventListener('error',bad);}
      function ok(){cleanup();res();}
      function bad(){cleanup();rej(new Error('o navegador não conseguiu ler esse vídeo'));}
      video.addEventListener('seeked',ok);video.addEventListener('error',bad);
      video.currentTime=t;
    });
  }
  // Analise completa do video pendente: le os quadros um a um (com
  // progresso, sem travar a interface), classifica cada um e renderiza
  // o resultado agregado no modo declarado (sei / nao sei a raca).
  function analyzeVideo(){
    var run=++videoRun, url=pendingVideo.url, duration=pendingVideo.duration;
    var video=document.createElement('video');
    video.muted=true;video.playsInline=true;video.preload='auto';video.src=url;
    var times=planFrameTimes(duration), frames=[];
    return ensureModel().then(function(){
      updateBusy('Analisando o vídeo quadro a quadro…',null);
      showProgress(0,times.length);
      return new Promise(function(res,rej){
        video.addEventListener('loadeddata',res,{once:true});
        video.addEventListener('error',function(){rej(new Error('formato de vídeo não suportado neste navegador. Tente MP4 ou WebM.'));},{once:true});
      });
    }).then(function(){
      var chain=Promise.resolve();
      times.forEach(function(t,idx){
        chain=chain.then(function(){
          if(run!==videoRun) throw new Error('análise cancelada');
          return seekTo(video,t).then(function(){
            var canvas=centerCropCanvas(video,video.videoWidth,video.videoHeight);
            var q=frameQuality(canvas);
            return predictCanvas(canvas).then(function(probs){
              frames.push({probs:probs,brightness:q.brightness,sharpness:q.sharpness});
              showProgress(idx+1,times.length);
              // Respira entre quadros para a interface nao travar.
              return new Promise(function(r){setTimeout(r,0);});
            });
          }).catch(function(e){
            if(run!==videoRun) throw e;
            // Quadro ilegivel nao derruba a analise: segue para o proximo.
            showProgress(idx+1,times.length);
          });
        });
      });
      return chain;
    }).then(function(){
      if(run!==videoRun) return;
      if(!frames.length) throw new Error('nenhum quadro aproveitável — grave com boa luz, com o cão inteiro no enquadramento, e tente de novo.');
      var usable=selectUsableFrames(frames);
      var probs=aggregateProbs(usable);
      var topIdx=probs.indexOf(Math.max.apply(null,probs));
      var agree=usable.filter(function(f){
        return f.probs.indexOf(Math.max.apply(null,f.probs))===topIdx;
      }).length;
      render(probs,{video:{used:usable.length,total:frames.length,
        agreePct:Math.round(agree/usable.length*100)}});
    }).catch(function(e){
      if(run===videoRun&&e.message!=='análise cancelada') throw e;
    });
  }
  // Recebe o arquivo de video: valida tipo/tamanho, le a duracao nos
  // metadados e deixa em previa aguardando o "Iniciar analise".
  function handleVideoFile(f){
    if(busy) return;
    if(f.size>VIDEO_MAX_BYTES){
      setStatus('Esse vídeo é grande demais (máximo de 200 MB). Grave um trecho mais curto, de 5 a 60 segundos.');
      return;
    }
    stopCamera(); clearPendingVideo(); analyzing=false; pendingImg=null;
    var url=URL.createObjectURL(f);
    var vf=$('clf-video-file');
    $('clf-img').style.display='none'; $('clf-video').style.display='none';
    vf.src=url; vf.style.display='block';
    clearResult('Vídeo escolhido. Confira o modo'+(mode==='known'?' e a raça declarada':'')+' e toque em “Iniciar análise”.');
    vf.onloadedmetadata=function(){
      var d=vf.duration;
      if(!isFinite(d)||d<VIDEO_MIN_S){
        clearPendingVideo();refreshStart();
        setStatus('Esse vídeo é curto demais para analisar vários ângulos. Grave pelo menos alguns segundos, com o cão inteiro no enquadramento.');
        return;
      }
      if(d>VIDEO_MAX_S){
        clearPendingVideo();refreshStart();
        setStatus('Esse vídeo passa de 2 minutos. Envie um trecho de 5 a 60 segundos, com o cão inteiro e de vários ângulos.');
        return;
      }
      pendingVideo={url:url,duration:d};
      refreshStart();
    };
    vf.onerror=function(){
      clearPendingVideo();refreshStart();
      setStatus('Este navegador não conseguiu abrir esse vídeo (formato não suportado?). Tente MP4 ou WebM.');
    };
  }
  $('clf-video-input').addEventListener('change',function(e){
    var f=e.target.files[0]; e.target.value='';
    if(f) handleVideoFile(f);
  });

  setMode('unknown');
  // Gancho de depuracao/teste (nao usado pela interface)
  window.AKITA_CLF={render:function(probs,meta){analyzing=true;render(probs,meta);},
    setMode:setMode,
    declare:function(name){var i=LABELS.indexOf(name);declaredIdx=i;breedInput.value=name;return i;},
    labels:LABELS,
    video:{planFrameTimes:planFrameTimes,selectUsableFrames:selectUsableFrames,
      aggregateProbs:aggregateProbs,handleVideoFile:handleVideoFile}};
})();
