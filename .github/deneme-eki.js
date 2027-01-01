// YALNIZ bulut denemesi: index.html sonuna eklenir, mağaza paketine girmez. Oyunu adım adım kendisi götürür.
(function () {
  var bekle = function (ms) { return new Promise(function (o) { setTimeout(o, ms); }); };
  var kadar = async function (f) { for (var i = 0; i < 600; i++) { if (f()) return; await bekle(200); } };
  var girdi = function () { var i = document.querySelector('.scr:not([hidden]) input'); return i && i.offsetParent && !document.querySelector('.q-intro') ? i : null; };
  window.addEventListener('load', async function () {
    await bekle(12000);
    PUSULLA.actions.startDaily();
    await kadar(function () { return document.body.dataset.phase === 'question' && girdi(); });
    PUSULLA.game.stopTimer(); girdi().focus();
    await bekle(document.documentElement.classList.contains('p-ios') ? 150000 : 45000);                       // soru + klavye görüntüsü; Android'de bu arada geri tuşu denenir
    document.activeElement.blur(); await bekle(1500);
    PUSULLA.ui.parts.story.open({ score: 1210, max: 2400, dayNumber: 32, streak: 1, legs: [], shareText: 'PUSULLA #32' });
    var d; await kadar(function () { d = [].slice.call(document.querySelectorAll('.story-acts button')).find(function (b) { return /PAYLAŞ/.test(b.textContent); }); return d; });
    await bekle(6000); d.click();
  });
})();
