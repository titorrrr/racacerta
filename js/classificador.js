/*
 * classificador.js — RaçaCerta: identificação de raças de cães no navegador.
 *
 * O que faz:
 *   Classifica a raça de um cão entre as 330 que o modelo conhece, rodando
 *   100% no navegador do visitante (TensorFlow.js + pesos embutidos em
 *   js/modelo-parte1.js e js/modelo-parte2.js, carregados sob demanda).
 *   Foto, vídeo e câmera nunca saem
 *   do aparelho e a página funciona aberta como arquivo local (file://).
 *
 * Entradas aceitas (passo 2 do fluxo):
 *   - Foto enviada ou arrastada (desktop);
 *   - Vídeo enviado ou arrastado: análise multi-quadros (ver analyzeVideo);
 *   - Câmera ao vivo (getUserMedia; alguns navegadores bloqueiam em file://).
 *
 * Fluxo e compromisso prévio:
 *   1) A pessoa declara se sabe a raça ("Não sei" = descoberta, top-5;
 *      "Sei a raça" = confirmação, com busca entre as 330);
 *   2) Escolhe foto, vídeo ou câmera (prévia, sem analisar ainda);
 *   3) Toca em "Iniciar análise". Só então o modelo roda — a declaração
 *      fica registrada antes do resultado, sem viés de espiar o ranking.
 *
 * Método do Índice de Dominância Relativa:
 *   Com 330 raças, o sinal de certeza é a concentração do resultado:
 *   confiança da 1ª raça + dominância dela sobre a 2ª (p1/(p1+p2)).
 *   O selo mostra o acerto medido em 2.985 fotos de teste nunca vistas,
 *   por faixa de confiança (sempre com a 1ª raça >= 2,5x a 2ª):
 *   >=90% -> 97,2% | 80-90% -> 94,7% | 70-80% -> 86,3% | 60-70% -> 76,1%.
 *   No vídeo, o selo continua sendo esse, calibrado em fotos: ainda não há
 *   conjunto de vídeos rotulados para calibrar um número próprio de vídeo.
 *
 * Dependências: js/tf.min.js e os pesos fatiados em
 * js/modelo-parte1.js + js/modelo-parte2.js, locais e carregados sob
 * demanda por ensureModel(). O modelo original (modelo.js, ~26 MB)
 * foi fatiado em duas partes de ~13 MB porque o upload pelo navegador
 * do GitHub limita cada arquivo a 25 MiB; carregadas em ordem, as
 * partes remontam o JSON original (ver modelo/fatiar_modelo.py no
 * repositório de desenvolvimento).
 */
(function(){
  var LABELS=["Affenpinscher", "Galgo Afegão", "Airedale Terrier", "Akita Inu", "Malamute do Alasca", "Alpine Dachsbracke", "Akita Americano", "American Eskimo Dog", "American Foxhound", "American Hairless Terrier", "American Pit Bull Terrier", "American Staffordshire Terrier", "American Water Spaniel", "Boiadeiro de Appenzell", "Ariege Pointing Dog", "Ariegeois", "Artois Hound", "Atlas Mountain Dog (Aidi)", "Boiadeiro Australiano (Blue Heeler)", "Kelpie Australiano", "Pastor Australiano", "Australian Silky Terrier", "Australian Stumpy Tail Cattle Dog", "Australian Terrier", "Austrian  Pinscher", "Austrian Black And Tan Hound", "Auvergne Pointer", "Azawakh", "Basenji", "Basset Hound", "Beagle", "Bearded Collie", "Bedlington Terrier", "Pastor Belga", "Bergamasco Shepherd Dog", "Berger de Beauce", "Boiadeiro Bernês", "Bichon Frise", "Black and Tan Coonhound", "Bloodhound", "Blue Gascony Griffon", "Blue Picardy Spaniel", "Bluetick Coonhound", "Bohemian Shepherd Dog", "Bohemian Wire-Haired Pointing Griffon", "Bolognese", "Border Collie", "Border Terrier", "Borzoi", "Bosnian and Herzegovinian - Croatian Shepherd Dog", "Boston Terrier", "Bourbonnais Pointing Dog", "Bouvier Des Ardennes", "Bouvier Des Flandres", "Boxer", "Terrier Brasileiro (Fox Paulistinha)", "Brazilian Tracker", "Briard", "Briquet Griffon Vendeen", "Brittany Spaniel", "Broholmer", "Bull Terrier", "Bulldog Inglês", "Bullmastiff", "Burgos Pointing Dog", "Cairn Terrier", "Canaan Dog", "Cão Esquimó Canadense", "Canarian Warren Hound", "Cão de Castro Laboreiro", "Catalan Sheepdog", "Pastor Caucasiano", "Cavalier King Charles", "Pastor da Ásia Central", "Cesky Terrier", "Chesapeake Bay Retriever", "Chihuahua", "Cão de Crista Chinês", "Chow Chow", "Cimarrón Uruguayo", "Cirneco Dell'Etna", "Clumber Spaniel", "Coarse-Haired Styrian Hound", "Collie (pelo longo)", "Collie (pelo curto)", "Continental Bulldog", "Papillon/Phalène", "Coton De Tulear", "Croatian Shepherd Dog", "Curly Coated Retriever", "Czechoslovakian Wolfdog", "Dachshund (Salsicha)", "Dálmata", "Dandie Dinmont Terrier", "Danish-Swedish Farmdog", "Deerhound", "Doberman", "Dogo Argentino", "Dogue De Bordeaux", "Drentsche Partridge Dog", "Drever", "Dutch Schapendoes", "Pastor Holandês", "Dutch Smoushond", "Laika da Sibéria Oriental", "Cocker Spaniel Inglês", "English Foxhound", "Pointer Inglês", "Setter Inglês", "Springer Spaniel Inglês", "Boiadeiro de Entlebuch", "Estonian Hound", "Cão da Serra da Estrela", "Eurasian", "Fawn Brittany Griffon", "Field Spaniel", "Fila Brasileiro", "Finnish Hound", "Finnish Lapponian Dog", "Finnish Spitz", "Flat Coated Retriever", "Fox Terrier pelo liso", "Fox Terrier pelo duro", "Bulldog Francês", "French Pointing Dog - Pyrenean Type", "French Spaniel", "French Water Dog", "Frisian Water Dog", "Gascon Saintongeois", "German Hound", "German Hunting Terrier", "German Long-Haired Pointing Dog", "Pinscher Alemão", "Pastor Alemão", "Braco Alemão de pelo curto", "German Spaniel", "Spitz Alemão", "German Wire- Haired Pointing Dog", "Schnauzer Gigante", "Golden Retriever", "Setter Gordon", "Great Anglo-French Tricolour Hound", "Dogue Alemão", "Boiadeiro Suíço", "Galgo Inglês (Greyhound)", "Griffon Belga", "Griffon Bruxellois", "Griffon Nivernais", "Halden Hound", "Hamiltonstövare", "Hanoverian Scent Hound", "Harrier", "Havanese", "Hellenic Hound", "Hokkaido", "Hovawart", "Hungarian Greyhound", "Hungarian Hound - Transylvanian Scent Hound", "Vizsla", "Hungarian Wire-Haired Pointer", "Hygen Hound", "Ibizan Podenco", "Pastor Islandês", "Irish Glen Of Imaal Terrier", "Irish Red And White Setter", "Setter Irlandês", "Irish Soft Coated Wheaten Terrier", "Terrier Irlandês", "Spaniel de Água Irlandês", "Galgo Irlandês", "Cane Corso", "Italian Pointing Dog", "Galgo Italiano", "Italian Spinone", "Italian Volpino", "Jack Russell Terrier", "Chin Japonês", "Spitz Japonês", "Japanese Terrier", "Jämthund", "Kai", "Kangal", "Karelian Bear Dog", "Karst Shepherd Dog", "Kerry Blue Terrier", "King Charles Spaniel", "Kintamani-Bali Dog", "Kishu", "Kleiner Münsterländer", "Komondor", "Korea Jindo Dog", "Kromfohrländer", "Kuvasz", "Labrador", "Lakeland Terrier", "Lancashire Heeler", "Landseer (European Continental Type)", "Lapponian Herder", "Large Munsterlander", "Leonberger", "Lhasa Apso", "Little Lion Dog", "Long-Haired Pyrenean Sheepdog", "Majorca Mastiff", "Majorca Shepherd Dog", "Maltês", "Manchester Terrier", "Maremma And The Abruzzes Sheepdog", "Mastiff Inglês", "Miniature American Shepherd", "Bull Terrier Miniatura", "Pinscher Miniatura", "Schnauzer Miniatura", "Montenegrin Mountain Hound", "Mudi", "Mastim Napolitano", "Nederlandse Kooikerhondje", "Terra Nova", "Norfolk Terrier", "Norman Artesien Basset", "Norrbottenspitz", "Norwegian Buhund", "Elkhound Norueguês", "Norwegian Lundehund", "Norwich Terrier", "Toller", "Old Danish Pointing Dog", "Old English Sheepdog (Bobtail)", "Otterhound", "Parson Russell Terrier", "Pequinês", "Peruvian Hairless Dog", "Petit Basset Griffon Vendeen", "Pharaoh Hound", "Picardy Sheepdog", "Picardy Spaniel", "Poitevin", "Polish Greyhound", "Polish Hound", "Polish Hunting Dog", "Polish Lowland Sheepdog", "Pont-Audemer Spaniel", "Poodle", "Porcelaine", "Portuguese Pointing Dog", "Portuguese Sheepdog", "Portuguese Warren Hound-Portuguese Podengo", "Cão de Água Português", "Posavatz Hound", "Prague Ratter", "Presa Canário", "Pudelpointer", "Pug", "Puli", "Pumi", "Mastim dos Pireneus", "Cão de Montanha dos Pireneus", "Pyrenean Sheepdog - Smooth Faced", "Rafeiro Of Alentejo", "Redbone Coonhound", "Rhodesian Ridgeback", "Romagna Water Dog", "Romanian Bucovina Shepherd", "Romanian Carpathian Shepherd Dog", "Romanian Mioritic Shepherd Dog", "Rottweiler", "Terrier Preto Russo", "Russian Toy", "Laika Russo-Europeu", "Saarloos Wolfhond", "Saint Germain Pointer", "Saint Miguel Cattle Dog", "Saluki", "Samoieda", "Schillerstövare", "Schipperke", "Schnauzer Standard", "Scottish Terrier", "Sealyham Terrier", "Segugio Maremmano", "Serbian Hound", "Shar Pei", "Pastor de Shetland", "Shiba Inu", "Shih Tzu", "Shikoku", "Husky Siberiano", "Skye Terrier", "Sloughi", "Slovakian Chuvach", "Slovakian Hound", "South Russian Shepherd Dog", "Spanish Greyhound", "Spanish Hound", "Mastim Espanhol", "Cão de Água Espanhol", "São Bernardo", "Stabijhoun", "Staffordshire Bull Terrier", "Sussex Spaniel", "Swedish Lapphund", "Swedish Vallhund", "Taiwan Dog", "Pastor de Tatra", "Thai Bangkaew Dog", "Thai Ridgeback Dog", "Mastim Tibetano", "Tibetan Spaniel", "Terrier Tibetano", "Tosa Inu", "Transmontano Mastiff", "Treeing Walker Coonhound", "Tyrolean Hound", "Valencian Terrier", "Weimaraner", "Corgi Cardigan", "Corgi Pembroke", "Welsh Springer Spaniel", "Welsh Terrier", "West Highland White Terrier", "Laika da Sibéria Ocidental", "Westphalian Dachsbracke", "Whippet", "Pastor Branco Suíço", "Wire-Haired Pointing Griffon Korthals", "Wirehaired Slovakian Pointer", "Xoloitzcuintli (Pelado Mexicano)", "Laika de Yakutia", "Yorkshire Terrier", "Yugoslavian Shepherd Dog - Sharplanina"];
  var model=null, loading=null, stream=null, raf=null;
  var mode='unknown';           // 'unknown' (descoberta) | 'known' (confirmacao)
  var declaredIdx=-1;           // raca declarada no modo 'known'
  var pendingImg=null;          // foto escolhida aguardando "Iniciar analise"
  var pendingVideo=null;        // {url,duration} do video aguardando analise
  var videoRun=0;               // token p/ cancelar analise de video em curso
  var analyzing=false;          // analise liberada (compromisso feito)
  var $=function(id){return document.getElementById(id)};
  function loadScript(src){return new Promise(function(res,rej){var s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s);});}
  function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;');}
  function pct(p){return Math.round(p*100);}
  function ratioTxt(r){return r>=10?'mais de 10×':(Math.round(r*10)/10).toString().replace('.',',')+'×';}
  // Faixas calibradas (teste de 2.985 fotos nunca vistas; 1a raca >=2,5x a 2a):
  function tierFor(top){
    if(top>=0.9) return {pct:'97,2%',faixa:'confiança de 90% ou mais',forca:'praticamente comprova a raça do ponto de vista visual'};
    if(top>=0.8) return {pct:'94,7%',faixa:'confiança entre 80% e 90%',forca:'praticamente comprova a raça do ponto de vista visual'};
    if(top>=0.7) return {pct:'86,3%',faixa:'confiança entre 70% e 80%',forca:'é um indício muito forte da raça do ponto de vista visual'};
    return {pct:'76,1%',faixa:'confiança entre 60% e 70%',forca:'é um indício forte da raça do ponto de vista visual'};
  }
  function showProof(tier,extra){
    var proof=$('clf-proof'); if(!proof) return;
    $('clf-proof-pct').textContent=tier.pct;
    $('clf-proof-txt').textContent='de acerto em testes com fotos de padrão semelhante ('+tier.faixa+') — padrão típico de cão de raça pura'+(extra||'');
    proof.classList.add('show');
  }
  function hideProof(){var p=$('clf-proof'); if(p) p.classList.remove('show');}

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
    $('clf-status').textContent='Carregando o modelo de IA (primeira vez pode demorar alguns segundos)…';
    // Pesos fatiados em duas partes (limite de 25 MiB por arquivo no
    // upload pelo navegador do GitHub): carregar EM ORDEM, remontar o
    // JSON e liberar a string grande depois do parse.
    loading=loadScript('js/tf.min.js').then(function(){registerNormalization();return loadScript('js/modelo-parte1.js');})
    .then(function(){return loadScript('js/modelo-parte2.js');}).then(function(){
      var p=JSON.parse(window.AKITA_MODEL_JSON);
      window.AKITA_MODEL_JSON=null;
      var bin=atob(p.weights_b64); var buf=new ArrayBuffer(bin.length); var view=new Uint8Array(buf);
      for(var i=0;i<bin.length;i++) view[i]=bin.charCodeAt(i);
      var handler={load:function(){return Promise.resolve({modelTopology:p.modelTopology,weightSpecs:p.weightSpecs,weightData:buf});}};
      return tf.loadLayersModel(handler);
    }).then(function(m){model=m;$('clf-status').textContent='Modelo pronto.';return m;})
    .catch(function(e){loading=null;$('clf-status').textContent='Não foi possível carregar o modelo: '+e.message;throw e;});
    return loading;
  }
  // Recorta o quadrado central da fonte (foto, quadro de video ou camera)
  // num canvas 160x160 — o tamanho de entrada que o modelo espera.
  function centerCropCanvas(source,w,h){
    var size=Math.min(w,h), sx=(w-size)/2, sy=(h-size)/2;
    var c=document.createElement('canvas');c.width=160;c.height=160;
    c.getContext('2d').drawImage(source,sx,sy,size,size,0,0,160,160);
    return c;
  }
  // Roda o modelo sobre um canvas ja recortado e devolve as 330
  // probabilidades (sem renderizar — quem chama decide o que fazer).
  function predictCanvas(c){
    return ensureModel().then(function(m){
      var t=tf.tidy(function(){return tf.browser.fromPixels(c).expandDims(0).toFloat();});
      var out=m.predict(t);
      return out.data().then(function(d){t.dispose();out.dispose();return Array.from(d);});
    });
  }
  // Foto/camera: classifica um quadro e renderiza direto.
  function predictFrom(source,w,h){
    return predictCanvas(centerCropCanvas(source,w,h)).then(function(probs){render(probs);});
  }

  // ---------- fluxo / compromisso previo ----------
  function setStatus(t){$('clf-status').textContent=t;}
  function clearResult(msg){
    hideProof(); hideProgress();
    $('clf-badge').textContent=''; $('clf-badge').className='';
    $('clf-meter').style.display='none';
    $('clf-results').innerHTML='<p class="muted">'+(msg||'O resultado aparece aqui depois que você iniciar a análise.')+'</p>';
  }
  function refreshStart(){
    var btn=$('clf-start');
    var ready=(pendingImg||pendingVideo||stream)&&(mode==='unknown'||declaredIdx>=0);
    btn.disabled=!ready;
    btn.textContent=stream?'Iniciar análise ao vivo':'Iniciar análise';
    if(mode==='known'&&declaredIdx<0) setStatus('Passo 1: escolha a raça que você sabe que é o seu cão. Depois envie a foto e inicie a análise.');
    else if(!pendingImg&&!pendingVideo&&!stream) setStatus(mode==='known'
      ?'Raça declarada: '+LABELS[declaredIdx]+'. Passo 2: envie uma foto, um vídeo ou ligue a câmera. Passo 3: inicie a análise.'
      :'Passo 2: envie uma foto, um vídeo ou ligue a câmera. Passo 3: inicie a análise.');
    else if(!analyzing) setStatus('Tudo pronto. Toque em “Iniciar análise” — a declaração fica registrada antes do resultado.');
  }
  function setMode(m){
    mode=m; analyzing=false;
    $('clf-mode-unknown').classList.toggle('sel',m==='unknown');
    $('clf-mode-known').classList.toggle('sel',m==='known');
    $('clf-mode-unknown').setAttribute('aria-pressed',m==='unknown');
    $('clf-mode-known').setAttribute('aria-pressed',m==='known');
    $('clf-breed-wrap').style.display=m==='known'?'block':'none';
    clearResult(m==='known'?'A análise vai girar em torno da raça que você declarar — posição dela entre as 330, percentual, dominância e conformidade.':'As cinco raças mais prováveis, entre as 330 que o modelo conhece, aparecem aqui com os percentuais.');
    refreshStart();
  }
  $('clf-mode-unknown').addEventListener('click',function(){setMode('unknown');});
  $('clf-mode-known').addEventListener('click',function(){setMode('known');});

  // busca de raca (lista das 330, sem acento/caixa)
  function norm(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');}
  var breedInput=$('clf-breed'), breedList=$('clf-breed-list');
  function fillBreeds(q){
    var nq=norm(q||''), html='', shown=0;
    for(var i=0;i<LABELS.length&&shown<40;i++){
      if(!nq||norm(LABELS[i]).indexOf(nq)>=0){html+='<button type="button" class="clf-breed-opt" data-idx="'+i+'">'+esc(LABELS[i])+'</button>';shown++;}
    }
    breedList.innerHTML=html||'<p class="small muted" style="margin:6px 2px">Nenhuma raça encontrada com esse nome entre as 330 do modelo.</p>';
    Array.prototype.forEach.call(breedList.querySelectorAll('.clf-breed-opt'),function(b){
      b.addEventListener('click',function(){
        declaredIdx=parseInt(b.getAttribute('data-idx'),10);
        breedInput.value=LABELS[declaredIdx];
        breedList.style.display='none'; analyzing=false;
        clearResult('Raça declarada: '+LABELS[declaredIdx]+'. O resultado aparece aqui depois que você iniciar a análise.');
        refreshStart();
      });
    });
  }
  breedInput.addEventListener('focus',function(){fillBreeds(breedInput.value=== (declaredIdx>=0?LABELS[declaredIdx]:'')?'':breedInput.value);breedList.style.display='block';});
  breedInput.addEventListener('input',function(){
    if(declaredIdx>=0&&breedInput.value!==LABELS[declaredIdx]){declaredIdx=-1;analyzing=false;clearResult();}
    fillBreeds(breedInput.value);breedList.style.display='block';refreshStart();
  });
  document.addEventListener('click',function(e){
    if(e.target!==breedInput&&!breedList.contains(e.target)) breedList.style.display='none';
  });

  $('clf-start').addEventListener('click',function(){
    if(mode==='known'&&declaredIdx<0){setStatus('Escolha primeiro a raça declarada na lista.');return;}
    analyzing=true;
    if(stream){setStatus('Análise ao vivo'+(mode==='known'?' da raça declarada ('+LABELS[declaredIdx]+')':'')+' — aponte a câmera para o cachorro.');return;}
    if(pendingVideo){analyzeVideo().catch(function(e){setStatus('Não consegui analisar o vídeo: '+e.message);});return;}
    if(pendingImg){setStatus('Analisando…');predictFrom(pendingImg,pendingImg.naturalWidth,pendingImg.naturalHeight).catch(function(){});}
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
      ?'Análise de vídeo feita no seu navegador — o vídeo não sai do seu aparelho.'
      :'Análise feita no seu navegador — a foto não sai do seu aparelho.');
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
    var name=LABELS[declaredIdx], p=probs[declaredIdx];
    var rank=1; for(var i=0;i<order.length;i++){if(order[i][1]===declaredIdx){rank=i+1;break;}}
    var bestOther=order[0][1]===declaredIdx?order[1]:order[0];
    var dom=(p+bestOther[0])>0?p/(p+bestOther[0]):1;
    var ratio=bestOther[0]>0.0005?p/bestOther[0]:99;
    // Medidor de conformidade (0-100): 55% percentual da raca declarada +
    // 25% dominancia dela sobre a melhor concorrente + 20% posicao (1/raiz da posicao).
    var conformity=Math.round(100*(0.55*p+0.25*dom+0.20*(1/Math.sqrt(rank))));
    var html=rowsHtml(order,declaredIdx);
    if(rank>5) html+='<div class="clf-row clf-row-declared clf-row-out"><span>'+esc(name)+' <em>(declarada, '+rank+'ª de '+LABELS.length+')</em></span><div class="clf-bar"><i style="width:'+pct(p)+'%"></i></div><b>'+pct(p)+'%</b></div>';
    $('clf-results').innerHTML=html;
    var meter=$('clf-meter'); meter.style.display='block';
    $('clf-meter-fill').style.width=conformity+'%';
    $('clf-meter-val').textContent=conformity+'%';
    $('clf-meter-label').textContent='Conformidade visual com o padrão típico de '+name;
    var badge=$('clf-badge'); hideProof();
    var head='Você declarou '+name+': ela ficou em '+rank+'º lugar entre as '+LABELS.length+' raças, com '+pct(p)+'% de confiança e '+pct(dom)+'% de dominância sobre a melhor concorrente ('+LABELS[bestOther[1]]+', '+pct(bestOther[0])+'%).';
    if(rank===1&&p>=0.6&&ratio>=2.5){
      var tier=tierFor(p);
      badge.textContent=head+' A foto se comporta como as fotos de cães puros de '+name+' nos testes: essa concentração '+tier.forca+', e fotos com padrão de resultado semelhante ('+tier.faixa+', primeira raça pelo menos 2,5× a segunda) tiveram a raça confirmada em '+tier.pct+' dos casos.'+videoNote(meta);
      showProof(tier,' — confirmação da raça declarada'); badge.className='clf-badge ok';
    }else if(rank===1){
      badge.textContent=head+' A raça declarada venceu, mas sem concentração esmagadora — o resultado é compatível com '+name+', sem o padrão forte típico das fotos de cães puros nos testes. Foto em ângulo ou luz atípicos, idade, tosa e variação dentro da raça podem espalhar o resultado.'+videoNote(meta);
      badge.className='clf-badge warn';
    }else if(rank<=5){
      badge.textContent=head+' Quem lidera é '+LABELS[order[0][1]]+' ('+pct(order[0][0])+'%), mas '+name+' está entre as cinco mais prováveis. Isso não significa que a declaração esteja errada: pode indicar mistura de raças, variação dentro da raça, semelhança forte com a raça líder ou uma foto atípica (ângulo, luz, idade, tosa). Vale testar outra foto, de perfil e com boa luz.'+videoNote(meta);
      badge.className='clf-badge warn';
    }else{
      badge.textContent=head+' Nesta foto, os traços combinam bem mais com '+LABELS[order[0][1]]+' ('+pct(order[0][0])+'%) do que com a raça declarada. Isso não prova que a declaração esteja errada — mistura de raças, variação dentro da raça ou foto atípica podem afastar o resultado do padrão típico. Se outras fotos, em boas condições, repetirem esse padrão, vale investigar mistura ou outra raça predominante.'+videoNote(meta);
      badge.className='clf-badge warn';
    }
  }

  // ---------- foto / camera ----------
  function handleFile(f){
    if(!f) return;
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
    if(stream){stopCamera();analyzing=false;clearResult();refreshStart();setStatus('Câmera desligada.');return;}
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){
      setStatus('Este navegador não liberou a câmera nesta página (ao abrir o arquivo localmente, alguns navegadores bloqueiam). Envie uma foto ou sirva a pasta por um servidor local.');return;
    }
    navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'},audio:false}).then(function(s){
      stream=s; pendingImg=null; clearPendingVideo(); analyzing=false;
      var v=$('clf-video'); v.srcObject=s; v.style.display='block'; $('clf-img').style.display='none';
      $('clf-cam-btn').textContent='Desligar a câmera';
      clearResult('Câmera ligada. Confira o modo'+(mode==='known'?' e a raça declarada':'')+' e toque em “Iniciar análise ao vivo”.');
      refreshStart();
      var last=0;
      var loop=function(ts){
        if(!stream) return;
        if(analyzing&&ts-last>700&&v.videoWidth){last=ts;predictFrom(v,v.videoWidth,v.videoHeight).catch(function(){});}
        raf=requestAnimationFrame(loop);
      };
      raf=requestAnimationFrame(loop);
    }).catch(function(e){setStatus('Câmera não liberada: '+e.message);});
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
  function showProgress(done,total){
    var box=$('clf-progress'); if(!box) return;
    box.style.display='block';
    $('clf-progress-fill').style.width=Math.round(done/total*100)+'%';
    $('clf-progress-txt').textContent='Analisando o vídeo… quadro '+done+' de '+total+' (vários ângulos, sem sair do aparelho).';
  }
  function hideProgress(){var box=$('clf-progress'); if(box) box.style.display='none';}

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
    setStatus('Analisando o vídeo quadro a quadro…');
    showProgress(0,times.length);
    return ensureModel().then(function(){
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
      hideProgress();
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
      hideProgress();
      if(run===videoRun&&e.message!=='análise cancelada') throw e;
    });
  }
  // Recebe o arquivo de video: valida tipo/tamanho, le a duracao nos
  // metadados e deixa em previa aguardando o "Iniciar analise".
  function handleVideoFile(f){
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
