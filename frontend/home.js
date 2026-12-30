(function () {
  var T = window.NuvyraTheme;
  document.getElementById("logo").src = T.xmas ? "img/logo-xmas.png" : "img/logo-normal.png";
  T.wordmark(document.getElementById("word"), "NUVYRA");
  T.lights(document.getElementById("lights"), 24);
  T.snow(document.getElementById("snow"), 30);

  var API = location.protocol === "chrome-extension:" ? "https://nuvyra-fzj3.onrender.com" : location.origin;
  var form = document.getElementById("f"), query = document.getElementById("query"), searchType = document.getElementById("search-type");
  var searchPanel = document.getElementById("local-search"), searchTitle = document.getElementById("local-search-title"), searchMessage = document.getElementById("local-search-message");
  var typeNames = { all:"Tutto", ai:"Modalità AI", translate:"Traduttore", images:"Immagini", news:"Notizie", wiki:"Wikipedia", map:"Mappe", weather:"Meteo", books:"Libri", dictionary:"Dizionario", currency:"Cambio valuta" };
  function esc(v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];}); }
  function safeUrl(v) { return /^https?:\/\//i.test(String(v || "")) ? String(v) : "#"; }
  function link(url, label) { return '<a href="'+esc(safeUrl(url))+'" target="_blank" rel="noopener noreferrer">'+esc(label || "Apri fonte")+'</a>'; }
  function card(title, desc, url, extra) { return '<article class="api-result"><h3>'+ (url ? link(url,title) : esc(title)) +'</h3>'+(desc?'<p>'+esc(desc)+'</p>':'')+(extra||'')+'</article>'; }
  function setResults(html, message) { searchMessage.textContent = message || "Risultati caricati da NUVYRA."; var old=document.getElementById("nuvyra-results"); if(old) old.remove(); var box=document.createElement("div"); box.id="nuvyra-results"; box.innerHTML=html; searchPanel.appendChild(box); }
  async function getJson(path) { var r=await fetch(API+path,{headers:{"Accept":"application/json"}}); if(!r.ok) throw new Error("Il server NUVYRA ha risposto con errore "+r.status); return r.json(); }
  async function postJson(path, data) { var r=await fetch(API+path,{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(data)}); var d=await r.json(); if(!r.ok) throw new Error(d.error || ("Errore "+r.status)); return d; }

  async function loadResults(q,type) {
    setResults('<p>Sto cercando in NUVYRA…</p>', "Ricerca in corso…");
    try {
      var html="", message="Risultati caricati da NUVYRA.";
      if(type==="all") {
        var d=await getJson("/api/search?q="+encodeURIComponent(q));
        if(d.results && d.results.length) html=d.results.map(function(x){return card(x.title,x.snippet,x.url);}).join("");
        else html='<p>Nessun risultato nell’indice NUVYRA per questa ricerca. Puoi aggiungere siti dal pannello Amministrazione.</p>';
        message=(d.total||0)+" risultati nell’indice NUVYRA"+(d.partial?" · corrispondenza parziale":"");
      } else if(type==="ai") {
        var a=await getJson("/api/overview?q="+encodeURIComponent(q));
        html=a.answer?'<article class="api-result"><h3>Risposta AI NUVYRA</h3><p>'+esc(a.answer).replace(/\n/g,"<br>")+'</p></article>':'';
        if(a.sources) html+=a.sources.map(function(x){return card(x.title,"Fonte della risposta",x.url);}).join("");
        if(!html) html='<p>La modalità AI non è attiva oppure non ha trovato fonti sufficienti. Controlla la chiave AI nelle variabili Render.</p>';
      } else if(type==="images" || type==="news" || type==="wiki" || type==="map" || type==="weather" || type==="books" || type==="dictionary") {
        var d=await getJson("/api/tab?type="+encodeURIComponent(type)+"&q="+encodeURIComponent(q));
        if(type==="images") html=(d.items||[]).map(function(x){return '<article class="api-result api-image"><a href="'+esc(safeUrl(x.page))+'" target="_blank" rel="noopener"><img loading="lazy" src="'+esc(safeUrl(x.thumb))+'" alt="'+esc(x.title)+'"></a><p>'+esc(x.title)+'</p></article>';}).join("");
        if(type==="news") html=(d.items||[]).map(function(x){return card(x.title,(x.source||"")+(x.when?" · "+x.when:""),x.url);}).join("");
        if(type==="wiki") { if(d.card && d.card.title) html+=card(d.card.title,d.card.text,d.card.url,d.card.image&&d.card.image!=="#"?'<img class="api-thumb" src="'+esc(safeUrl(d.card.image))+'" alt="">':''); html+=(d.items||[]).map(function(x){return card(x.title,x.snippet,x.url);}).join(""); }
        if(type==="map") html=(d.items||[]).map(function(x){var u="https://www.openstreetmap.org/?mlat="+encodeURIComponent(x.lat)+"&mlon="+encodeURIComponent(x.lon)+"#map=14/"+encodeURIComponent(x.lat)+"/"+encodeURIComponent(x.lon);var b=[x.west,x.south,x.east,x.north].map(encodeURIComponent).join("%2C");return card(x.name,x.kind+" · "+Number(x.lat).toFixed(5)+", "+Number(x.lon).toFixed(5),u,'<div class="map-preview"><iframe loading="lazy" title="Mappa: '+esc(x.name)+'" src="https://www.openstreetmap.org/export/embed.html?bbox='+b+'&layer=mapnik&marker='+encodeURIComponent(x.lat)+','+encodeURIComponent(x.lon)+'"></iframe></div>');}).join("");
        if(type==="weather" && d.weather && d.weather.place) {var w=d.weather;html='<article class="api-result"><h3>'+esc(w.place)+'</h3><p><b>'+esc(w.temp)+' °C</b> · '+esc(w.desc)+' · percepiti '+esc(w.feels)+' °C</p><p>Umidità '+esc(w.hum)+'% · vento '+esc(w.wind)+' km/h</p></article>'+(w.days||[]).map(function(x){return card(x.day,x.desc+" · min "+x.min+"° / max "+x.max+"° · pioggia "+x.rain+"%");}).join("");}
        if(type==="books") html=(d.items||[]).map(function(x){return card(x.title,(x.authors||"")+(x.year?" · "+x.year:""),x.url,x.cover?'<img class="api-thumb" src="'+esc(safeUrl(x.cover))+'" alt="Copertina">':'');}).join("");
        if(type==="dictionary" && d.definition && d.definition.word) html=card(d.definition.word,d.definition.text,d.definition.url);
        if(!html) html='<p>Nessun risultato trovato per questa ricerca.</p>';
      } else if(type==="translate") {
        html='<div class="translate-box"><label for="tr-text">Testo da tradurre</label><textarea id="tr-text" rows="5">'+esc(q)+'</textarea><div class="translate-controls"><label>Da <select id="tr-src"><option value="auto">Rileva automaticamente</option><option value="it">Italiano</option><option value="en">Inglese</option><option value="fr">Francese</option><option value="de">Tedesco</option><option value="es">Spagnolo</option></select></label><label>A <select id="tr-dst"><option value="en">Inglese</option><option value="it">Italiano</option><option value="fr">Francese</option><option value="de">Tedesco</option><option value="es">Spagnolo</option><option value="pt">Portoghese</option><option value="zh">Cinese</option><option value="ja">Giapponese</option><option value="ar">Arabo</option></select></label><button id="tr-run" type="button" class="search-button">Traduci</button></div><p id="tr-output" class="result" aria-live="polite">Inserisci il testo e premi Traduci.</p></div>';
        message="Traduttore NUVYRA · seleziona le lingue e avvia la traduzione.";
      } else if(type==="currency") {
        var c=await getJson("/api/instant?q="+encodeURIComponent(q));
        html=c.html || '<p>Scrivi una conversione, ad esempio: 50 USD in EUR.</p>';
      }
      if(!html) html='<p>Nessun risultato disponibile.</p>';
      setResults(html,message);
      if(type==="translate"){
        document.getElementById("tr-run").addEventListener("click",async function(){
          var output=document.getElementById("tr-output"), textValue=document.getElementById("tr-text").value;
          if(!textValue.trim()){output.textContent="Inserisci un testo da tradurre.";return;}
          output.textContent="Traduzione in corso…";
          try{var tr=await postJson("/api/translate",{text:textValue,src:document.getElementById("tr-src").value,dst:document.getElementById("tr-dst").value});output.textContent=tr.text||"Nessuna traduzione disponibile.";}
          catch(err){output.textContent=err.message;}
        });
      }
    } catch(e) { setResults('<p>'+esc(e.message)+'. Verifica che il backend NUVYRA sia online.</p>',"Connessione al server NUVYRA non riuscita."); }
  }
  function showLocalSearch() {
    var q=query.value.trim(); if(!q){query.focus();return;}
    var type=searchType.value||"all";
    searchPanel.hidden=false; searchTitle.textContent="NUVYRA · "+(typeNames[type]||"Ricerca");
    loadResults(q,type); searchPanel.scrollIntoView({behavior:"smooth",block:"nearest"});
    var url=new URL(window.location.href);url.searchParams.set("q",q);url.searchParams.set("type",type);history.replaceState({},"",url.pathname+url.search);
  }
  form.addEventListener("submit",function(e){e.preventDefault();showLocalSearch();});
  document.getElementById("clear-search").addEventListener("click",function(){searchPanel.hidden=true;var url=new URL(window.location.href);url.searchParams.delete("q");url.searchParams.delete("type");history.replaceState({},"",url.pathname+url.search);});
  document.querySelectorAll(".quick-nav a[data-type]").forEach(function(linkEl){linkEl.addEventListener("click",function(e){e.preventDefault();searchType.value=linkEl.getAttribute("data-type");document.querySelectorAll(".quick-nav a").forEach(function(a){a.classList.toggle("active",a===linkEl);});if(query.value.trim())showLocalSearch();else{query.focus();query.placeholder="Cerca in NUVYRA "+(typeNames[searchType.value]||"")+"…";}});});
  document.querySelectorAll(".tool-card[data-type]").forEach(function(el){el.addEventListener("click",function(e){e.preventDefault();searchType.value=el.getAttribute("data-type");document.querySelectorAll(".quick-nav a").forEach(function(a){a.classList.toggle("active",a.getAttribute("data-type")===searchType.value);});if(query.value.trim())showLocalSearch();else{query.focus();query.placeholder="Cerca in NUVYRA "+(typeNames[searchType.value]||"")+"…";}window.scrollTo({top:0,behavior:"smooth"});});});
  document.getElementById("lucky").addEventListener("click",function(){if(!query.value.trim()){query.focus();return;}searchType.value="all";showLocalSearch();});
  var initial=new URLSearchParams(window.location.search);if(initial.get("q")){query.value=initial.get("q");searchType.value=initial.get("type")||"all";var active=document.querySelector('.quick-nav a[data-type="'+searchType.value+'"]');if(active){document.querySelectorAll(".quick-nav a").forEach(function(a){a.classList.toggle("active",a===active);});}showLocalSearch();}

  var places=[["Roma","Roma"],["Parigi","Parigi"],["New York","New York"],["Tokyo","Tokyo"],["Sydney","Sydney"],[(T.xmas?"🎅 ":"")+"Rovaniemi","Rovaniemi, Finlandia"]];
  var ch=document.getElementById("chips");places.forEach(function(p){var a=document.createElement("a");a.href="earth.html?q="+encodeURIComponent(p[1]);a.textContent=p[0];ch.appendChild(a);});
  document.querySelectorAll("[data-panel]").forEach(function(button){button.addEventListener("click",function(){var panel=document.getElementById(button.getAttribute("data-panel"));document.querySelectorAll(".utility-panel").forEach(function(p){if(p!==panel)p.hidden=true;});panel.hidden=!panel.hidden;if(!panel.hidden)panel.scrollIntoView({behavior:"smooth",block:"nearest"});});});
  document.querySelectorAll(".close-panel").forEach(function(button){button.addEventListener("click",function(){button.closest(".utility-panel").hidden=true;});});
  document.getElementById("calc-run").addEventListener("click",calculate);document.getElementById("calc-input").addEventListener("keydown",function(e){if(e.key==="Enter")calculate();});
  function calculate(){var expr=document.getElementById("calc-input").value.trim(),out=document.getElementById("calc-result");if(!expr||!/^[0-9+\-*/().,%\s]+$/.test(expr)){out.textContent="Inserisci un'espressione valida.";return;}try{var value=parseMath(expr);if(!Number.isFinite(value))throw new Error();out.textContent="Risultato: "+Number(value.toFixed(10));}catch(_){out.textContent="Calcolo non valido. Controlla l'espressione.";}}
  function parseMath(source){var tokens=source.match(/\d+(?:\.\d+)?%?|[()+*/-]/g)||[];if(tokens.join("")!==source.replace(/\s+/g,""))throw new Error();var i=0;function factor(){var t=tokens[i++],v;if(t==="+")return factor();if(t==="-")return-factor();if(t==="("){v=expression();if(tokens[i++]!==")")throw new Error();}else{if(!t||!/^[0-9]/.test(t))throw new Error();v=parseFloat(t);}if(tokens[i]==="%"){i++;v/=100;}return v;}function term(){var v=factor();while(tokens[i]==="*"||tokens[i]==="/"){var op=tokens[i++],r=factor();v=op==="*"?v*r:v/r;}return v;}function expression(){var v=term();while(tokens[i]==="+"||tokens[i]==="-"){var op=tokens[i++],r=term();v=op==="+"?v+r:v-r;}return v;}var a=expression();if(i!==tokens.length)throw new Error();return a;}
  var ci=document.getElementById("convert-input"),ct=document.getElementById("convert-type");function convert(){var n=Number(ci.value),type=ct.value;if(!Number.isFinite(n))return;var c={"km-mi":[n*.621371,"miglia"],"mi-km":[n/.621371,"km"],"c-f":[n*9/5+32,"°F"],"f-c":[(n-32)*5/9,"°C"],"kg-lb":[n*2.20462262,"libbre"],"lb-kg":[n/2.20462262,"kg"]}[type];document.getElementById("convert-result").textContent="Risultato: "+Number(c[0].toFixed(4))+" "+c[1];}ci.addEventListener("input",convert);ct.addEventListener("change",convert);convert();
})();
