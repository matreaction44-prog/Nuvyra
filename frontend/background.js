// Cambia l'icona della barra: natalizia dal 1 dicembre al 6 gennaio, normale negli altri giorni.
function isXmas() {
  var d = new Date();
  return d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);
}
function applyIcon() {
  var dir = isXmas() ? "icons/xmas/" : "icons/normal/";
  chrome.action.setIcon({
    path: { 16: dir + "icon16.png", 32: dir + "icon32.png", 48: dir + "icon48.png", 128: dir + "icon128.png" }
  });
}
chrome.runtime.onInstalled.addListener(applyIcon);
chrome.runtime.onStartup.addListener(applyIcon);
applyIcon();

// Clic sull'icona dell'estensione: apre la Home NUVYRA in una nuova scheda.
chrome.action.onClicked.addListener(function () {
  chrome.tabs.create({ url: chrome.runtime.getURL("home.html") });
});
