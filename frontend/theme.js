// Tema natalizio automatico (1 dicembre - 6 gennaio): scritta colorata, luci e neve.
(function () {
  var d = new Date();
  var xmas = d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  window.NuvyraTheme = {
    xmas: xmas,
    wordmark: function (target, text) {
      target.textContent = "";
      if (!xmas) { target.textContent = text; return; }
      for (var i = 0; i < text.length; i++) target.appendChild(el("span", "l" + (i % 3), text[i]));
    },
    lights: function (target, n) {
      if (!xmas) return;
      for (var i = 0; i < n; i++) target.appendChild(el("i"));
      target.hidden = false;
    },
    snow: function (target, n) {
      if (!xmas) return;
      for (var i = 0; i < n; i++) {
        var f = el("i", "", "\u2744");
        f.style.left = ((i * 37) % 100) + "%";
        f.style.fontSize = (10 + (i * 7) % 12) + "px";
        f.style.animationDuration = (8 + (i * 5) % 9) + "s";
        f.style.animationDelay = "-" + ((i * 3) % 10) + "s";
        target.appendChild(f);
      }
      target.hidden = false;
    }
  };
})();
