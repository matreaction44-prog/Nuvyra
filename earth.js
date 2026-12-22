(function () {
  var NUV = "https://nuvyra-fzj3.onrender.com/";
  var T = window.NuvyraTheme;
  var info = document.getElementById("info"), qi = document.getElementById("q"), tm = null;
  var map = null, sat = null, street = null, cur = "sat", dot = null, globe = null;
  var hasGlobe = typeof Globe !== "undefined", hasMap = typeof L !== "undefined";

  document.getElementById("logo").src = T.xmas ? "img/logo-xmas.png" : "img/logo-normal.png";
  T.wordmark(document.getElementById("word"), "NUVYRA");

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }
  function show(h) { info.innerHTML = h; info.style.display = "block"; }
  function fmt(la, lo) { return la.toFixed(4) + ", " + lo.toFixed(4); }
  function nuvLink(label) {
    var n = String(label).split(",")[0];
    return ' · <a href="' + NUV + "?q=" + encodeURIComponent(n) + '" target="_blank" rel="noopener">Cerca "' + esc(n) + '" su NUVYRA</a>';
  }

  if (hasGlobe) {
    globe = Globe()(document.getElementById("globe"))
      .globeImageUrl("img/earth-blue-marble.jpg")
      .bumpImageUrl("img/earth-topology.png")
      .backgroundImageUrl("img/night-sky.png")
      .atmosphereColor("#7fb2ff").atmosphereAltitude(0.2)
      .width(window.innerWidth).height(window.innerHeight)
      .ringColor(function () { return function (t) { return "rgba(255,216,77," + (1 - t) + ")"; }; })
      .ringMaxRadius(4).ringPropagationSpeed(2.5).ringRepeatPeriod(900)
      .onGlobeClick(function (c) { go(c.lat, c.lng, "Punto scelto sul globo (" + fmt(c.lat, c.lng) + ")", 13); });
    globe.pointOfView({ lat: 38, lng: 16, altitude: 2.3 });
    var ct = globe.controls();
    ct.autoRotate = true; ct.autoRotateSpeed = 0.45;
    document.getElementById("globe").addEventListener("pointerdown", function () { ct.autoRotate = false; });
    window.addEventListener("resize", function () { globe.width(window.innerWidth).height(window.innerHeight); });
  }

  function ensureMap() {
    if (map || !hasMap) return;
    map = L.map("map", { worldCopyJump: true, minZoom: 2 });
    sat = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      { maxZoom: 19, attribution: "Immagini © Esri, Maxar, Earthstar Geographics" });
    street = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
      { maxZoom: 19, attribution: "Mappa © Esri, HERE, Garmin, OpenStreetMap contributors" });
    (cur === "sat" ? sat : street).addTo(map);
    map.on("click", function (e) {
      var la = e.latlng.lat, lo = e.latlng.lng;
      mark(la, lo);
      show("📍 " + fmt(la, lo) + " · cerco il nome…");
      fetch("https://nominatim.openstreetmap.org/reverse?format=jsonv2&accept-language=it&lat=" + la + "&lon=" + lo)
        .then(function (r) { return r.json(); })
        .then(function (d) {
          var n = d.display_name || "Luogo senza nome";
          show("📍 <b>" + esc(n) + "</b><br>" + fmt(la, lo) + nuvLink(n));
        })
        .catch(function () { show("📍 " + fmt(la, lo)); });
    });
  }
  function mark(la, lo) {
    if (!map) return;
    if (dot) map.removeLayer(dot);
    dot = L.circleMarker([la, lo], { radius: 8, color: "#fff", weight: 2, fillColor: "#ffd84d", fillOpacity: 1 }).addTo(map);
  }
  function openMap(la, lo, z) {
    if (!hasMap) { show("Impossibile caricare la mappa."); return; }
    ensureMap();
    document.getElementById("map").style.display = "block";
    map.invalidateSize();
    map.setView([la, lo], z || 13);
    mark(la, lo);
  }
  function setBase(w) {
    cur = w;
    document.getElementById("bSat").className = "g" + (w === "sat" ? " on" : "");
    document.getElementById("bMap").className = "g" + (w === "street" ? " on" : "");
    if (!map) return;
    if (w === "sat") { map.removeLayer(street); sat.addTo(map); } else { map.removeLayer(sat); street.addTo(map); }
  }
  function showGlobe() {
    document.getElementById("map").style.display = "none";
    if (globe) { globe.controls().autoRotate = false; globe.pointOfView({ altitude: 2.3 }, 1500); }
  }
  function go(la, lo, label, z) {
    clearTimeout(tm);
    document.getElementById("map").style.display = "none";
    show("✈️ Volo verso <b>" + esc(label) + "</b>…");
    if (globe) {
      globe.controls().autoRotate = false;
      globe.ringsData([{ lat: la, lng: lo }]);
      globe.pointOfView({ lat: la, lng: lo, altitude: 0.45 }, 2000);
    }
    tm = setTimeout(function () {
      openMap(la, lo, z);
      show("📍 <b>" + esc(label) + "</b><br>" + fmt(la, lo) + nuvLink(label));
    }, globe ? 2200 : 0);
  }
  function zoomFor(bb) {
    if (!bb) return 13;
    var s = Math.max(Math.abs(bb[1] - bb[0]), Math.abs(bb[3] - bb[2]));
    return s > 20 ? 4 : s > 5 ? 6 : s > 1 ? 9 : s > 0.2 ? 11 : s > 0.05 ? 13 : 15;
  }
  function search(name) {
    show('🔎 Cerco "' + esc(name) + '"…');
    fetch("https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&accept-language=it&q=" + encodeURIComponent(name))
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res.length) { show("Luogo non trovato: prova con un altro nome."); return; }
        var r = res[0], bb = r.boundingbox ? r.boundingbox.map(Number) : null;
        go(Number(r.lat), Number(r.lon), r.display_name, zoomFor(bb));
      })
      .catch(function () { show("Non riesco a cercare il luogo: controlla la connessione internet."); });
  }

  document.getElementById("f").addEventListener("submit", function (e) {
    e.preventDefault();
    if (qi.value.trim()) search(qi.value.trim());
  });
  document.getElementById("bGlobe").addEventListener("click", showGlobe);
  document.getElementById("bSat").addEventListener("click", function () { setBase("sat"); });
  document.getElementById("bMap").addEventListener("click", function () { setBase("street"); });

  var places = [["Reggio Calabria", "Reggio Calabria"], ["Roma", "Roma"], ["Parigi", "Parigi"], ["New York", "New York"],
    ["Tokyo", "Tokyo"], ["Sydney", "Sydney"], [(T.xmas ? "🎅 " : "") + "Rovaniemi", "Rovaniemi, Finlandia"]];
  var ch = document.getElementById("chips");
  places.forEach(function (p) {
    var b = document.createElement("button");
    b.className = "g"; b.type = "button"; b.textContent = p[0];
    b.addEventListener("click", function () { qi.value = p[1]; search(p[1]); });
    ch.appendChild(b);
  });

  if (!hasGlobe) {
    show("Il globo 3D non si è caricato: uso la mappa.");
    if (hasMap) openMap(41.9, 12.5, 5);
  }
  var start = new URLSearchParams(location.search).get("q");
  if (start) { qi.value = start; search(start); }
})();
