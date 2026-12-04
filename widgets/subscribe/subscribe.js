/* ArtFolk: форма подписки в подвале + окно при уходе с сайта (v1, черновик, НЕ опубликовано).
   Вставка: Хорошоп → Налаштування → Загальні → Скрипти → «Скрипти перед тегом </body>» (стоит с 04.12):
   <script src="..../subscribe.js" defer></script>  (или содержимое файла внутри <script>)
   Куда идут адреса: CFG.formAction (Google Form «ArtFolk — підписка» → Google Таблица «ArtFolk — підписники», аккаунт artfolkcomua@gmail.com). */
(function () {
  if (window.__afSub) return; window.__afSub = 1;
  var CFG = {
    formAction: 'https://docs.google.com/forms/d/e/1FAIpQLSfvm5CmVyQEJreq5iAAyW1ZA2L9lhTxH80gdX3Qlvj2ewdBsQ/formResponse', // Google Form «ArtFolk — підписка» → таблица «ArtFolk — підписники»
    fEmail: 'entry.1952253682', fLang: 'entry.1722614272', fSource: 'entry.1804480731', fPage: 'entry.2106330726',
    img: { footerA: 'https://cdn.jsdelivr.net/gh/Yanushkov/artfolk-media@da4af433f66be21ca6cb77312f2d6559e156b971/widgets/subscribe/card-malvy-360.jpg',
           footerB: 'https://cdn.jsdelivr.net/gh/Yanushkov/artfolk-media@da4af433f66be21ca6cb77312f2d6559e156b971/widgets/subscribe/card-makitry-360.jpg' },
    code: 'ARTFOLK5', popupDelayMs: 15000, catalogUrl: '/catalog/'
  };
  var path = location.pathname;
  var lang = /^\/ru(\/|$)/.test(path) ? 'ru' : /^\/en(\/|$)/.test(path) ? 'en' : 'uk';
  var pre = lang === 'uk' ? '' : '/' + lang;
  var T = {
    uk: { kicker: 'Розсилка ArtFolk', title: 'Нові картини та знижки першими',
      sub: 'Підпишіться і отримайте <b>−5%</b> на перше замовлення. Пишемо не частіше разу на тиждень.',
      subPopup: 'Підпишіться і отримайте <b>−5%</b> на перше замовлення.',
      ph: 'Ваш e-mail', btn: 'Підписатися', btnPopup: 'Отримати −5%',
      legal: 'Натискаючи «{b}», ви погоджуєтеся отримувати листи ArtFolk. Відписатися можна в будь-якому листі.',
      err: 'Перевірте, будь ласка, адресу e-mail.',
      okKicker: 'Дякуємо за підписку', okTitle: 'Ваша знижка −5% на перше замовлення',
      okSub: 'Введіть промокод у кошику при оформленні:', okBtn: 'Обрати картину', close: 'Закрити' },
    ru: { kicker: 'Рассылка ArtFolk', title: 'Новые картины и скидки первыми',
      sub: 'Подпишитесь и получите <b>−5%</b> на первый заказ. Пишем не чаще раза в неделю.',
      subPopup: 'Подпишитесь и получите <b>−5%</b> на первый заказ.',
      ph: 'Ваш e-mail', btn: 'Подписаться', btnPopup: 'Получить −5%',
      legal: 'Нажимая «{b}», вы соглашаетесь получать письма ArtFolk. Отписаться можно в любом письме.',
      err: 'Проверьте, пожалуйста, адрес e-mail.',
      okKicker: 'Спасибо за подписку', okTitle: 'Ваша скидка −5% на первый заказ',
      okSub: 'Введите промокод в корзине при оформлении:', okBtn: 'Выбрать картину', close: 'Закрыть' },
    en: { kicker: 'ArtFolk newsletter', title: 'New paintings and offers first',
      sub: 'Subscribe and get <b>5% off</b> your first order. We write no more than once a week.',
      subPopup: 'Subscribe and get <b>5% off</b> your first order.',
      ph: 'Your e-mail', btn: 'Subscribe', btnPopup: 'Get 5% off',
      legal: 'By clicking “{b}” you agree to receive emails from ArtFolk. You can unsubscribe in any email.',
      err: 'Please check your e-mail address.',
      okKicker: 'Thank you for subscribing', okTitle: 'Your 5% off the first order',
      okSub: 'Enter the promo code in the cart at checkout:', okBtn: 'Choose a painting', close: 'Close' }
  }[lang];

  var LS = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
             set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

  var css = "@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500&family=Montserrat:wght@400;500;700&display=swap');" +
  ".afs{--bg:#f1ebe0;--ink:#2f2219;--acc:#b5402f;--btn:#f0b84f;font-family:Montserrat,Arial,sans-serif;color:var(--ink);box-sizing:border-box}" +
  ".afs *{box-sizing:border-box}" +
  ".afs-orn{height:22px;background:url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='86' height='22'><path d='M0 9 Q21 1 43 9 T86 9' fill='none' stroke='%23b8963e' stroke-width='1.6'/><circle cx='43' cy='9' r='4' fill='none' stroke='%23b5402f' stroke-width='2.2'/><circle cx='64' cy='17' r='3.2' fill='%234a6fa5'/><ellipse cx='22' cy='15' rx='4' ry='2' fill='%236b8f3a' transform='rotate(-20 22 15)'/></svg>\") repeat-x}" +
  ".afs-foot{background:linear-gradient(180deg,#f3eee5,#e9dfcf);margin:0;padding:0 0 36px}" +
  ".afs-foot .afs-in{max-width:1200px;margin:0 auto;padding:28px 24px 0;display:flex;gap:56px;align-items:center}" +
  ".afs-pics{position:relative;width:340px;height:230px;flex:none}" +
  ".afs-pics img{position:absolute;object-fit:cover;box-shadow:0 14px 30px rgba(60,40,20,.28)}" +
  ".afs-pics .a{left:10px;top:0;width:170px;height:230px;transform:rotate(-3deg)}" +
  ".afs-pics .b{left:120px;top:40px;width:220px;height:170px;transform:rotate(2deg)}" +
  ".afs-k{font-size:13px;letter-spacing:.32em;text-transform:uppercase;color:var(--acc);font-weight:700;margin:0 0 10px}" +
  ".afs-t{font-family:'Playfair Display',Georgia,serif;font-weight:500;font-size:38px;line-height:1.15;margin:0 0 8px;color:var(--ink)}" +
  ".afs-s{font-size:16px;line-height:1.55;margin:0 0 22px}.afs-s b{color:var(--acc)}" +
  ".afs-f{display:flex;gap:16px;flex-wrap:wrap}" +
  ".afs-f input{flex:1 1 260px;height:54px;border-radius:28px;border:1px solid #d9cfbf;background:#fff;padding:0 26px;font:inherit;font-size:16px;color:var(--ink);outline:none}" +
  ".afs-f input:focus{border-color:var(--btn)}.afs-f input.bad{border-color:var(--acc)}" +
  ".afs-b{height:54px;border:0;border-radius:28px;background:var(--btn);color:#2a1d10;font:inherit;font-weight:700;font-size:17px;padding:0 34px;cursor:pointer;box-shadow:0 4px 0 #d79c33,0 10px 24px rgba(240,184,79,.45)}" +
  ".afs-b:hover{filter:brightness(1.04)}" +
  ".afs-l{font-size:12.5px;color:#8a7b68;margin:14px 0 0;line-height:1.5}.afs-e{color:var(--acc);font-size:14px;margin:8px 0 0;display:none}" +
  ".afs-code{border:2px dashed var(--acc);border-radius:10px;background:#fff;text-align:center;font-weight:700;font-size:30px;letter-spacing:.12em;color:var(--acc);padding:14px;margin:6px 0 18px;user-select:all}" +
  ".afs-ok .afs-code{max-width:420px}" +
  ".afs-ov{position:fixed;inset:0;background:rgba(40,30,20,.45);backdrop-filter:blur(4px);z-index:2147483000;display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .25s}" +
  ".afs-ov.on{opacity:1}" +
  ".afs-pop{position:relative;width:840px;max-width:calc(100vw - 32px);min-height:560px;display:flex;border-radius:14px;overflow:hidden;background:#f5eee4;box-shadow:0 30px 80px rgba(0,0,0,.35)}" +
  ".afs-pl{width:340px;flex:none;background:linear-gradient(180deg,#f1ebe0,#e6dccb);position:relative}" +
  ".afs-pl .afs-orn{position:absolute;left:0;right:0;top:24px}" +
  ".afs-pl i{position:absolute;top:0;width:2px;height:128px;background:#8c6a45}" +
  ".afs-pl img{position:absolute;left:60px;top:128px;width:220px;height:300px;object-fit:cover;box-shadow:0 16px 30px rgba(60,40,20,.3)}" +
  ".afs-pr{flex:1;padding:96px 50px 40px}" +
  ".afs-pr .afs-t{font-size:38px}.afs-pr .afs-f{flex-direction:column}.afs-pr .afs-f input{flex:none;width:100%}.afs-pr .afs-b{width:100%}.afs-pr .afs-l{text-align:center}" +
  ".afs-x{position:absolute;right:16px;top:12px;width:36px;height:36px;border:0;background:none;font-size:26px;color:#6b5a48;cursor:pointer}" +
  "@media (max-width:860px){.afs-foot .afs-in{flex-direction:column;gap:20px;align-items:stretch}.afs-pics{display:none}.afs-t{font-size:28px}}";

  function el(h) { var d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstChild; }
  function valid(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e); }
  function send(email, source) {
    LS.set('af_sub_done', '1');
    if (!CFG.formAction) { console.log('[ArtFolk subscribe] preview, not sent:', email, lang, source); return; }
    var fd = new URLSearchParams();
    fd.append(CFG.fEmail, email.toLowerCase());
    if (CFG.fLang) fd.append(CFG.fLang, lang);
    if (CFG.fSource) fd.append(CFG.fSource, source);
    if (CFG.fPage) fd.append(CFG.fPage, location.href.split('?')[0]);
    fetch(CFG.formAction, { method: 'POST', mode: 'no-cors', body: fd }).catch(function () {});
    try { window.dataLayer = window.dataLayer || []; dataLayer.push({ event: 'newsletter_subscribe', subscribe_source: source }); } catch (e) {}
  }
  function successHtml() {
    return '<div class="afs-ok"><p class="afs-k">' + T.okKicker + '</p><h3 class="afs-t">' + T.okTitle + '</h3>' +
      '<p class="afs-s">' + T.okSub + '</p><div class="afs-code">' + CFG.code + '</div>' +
      '<a class="afs-b" style="display:inline-flex;align-items:center;text-decoration:none" href="' + pre + CFG.catalogUrl + '">' + T.okBtn + ' &nbsp;→</a></div>';
  }
  function formHtml(btn, sub) {
    return '<p class="afs-k">' + T.kicker + '</p><h3 class="afs-t">' + T.title + '</h3><p class="afs-s">' + sub + '</p>' +
      '<form class="afs-f" novalidate><input type="email" name="email" autocomplete="email" placeholder="' + T.ph + '" aria-label="' + T.ph + '">' +
      '<button class="afs-b" type="submit">' + btn + ' &nbsp;→</button></form><p class="afs-e">' + T.err + '</p>' +
      '<p class="afs-l">' + T.legal.replace('{b}', btn) + '</p>';
  }
  function wire(box, source, after) {
    var f = box.querySelector('form'), inp = f.querySelector('input'), er = box.querySelector('.afs-e');
    f.addEventListener('submit', function (ev) {
      ev.preventDefault(); var v = inp.value.trim();
      if (!valid(v)) { inp.classList.add('bad'); er.style.display = 'block'; inp.focus(); return; }
      send(v, source); after();
    });
    inp.addEventListener('input', function () { inp.classList.remove('bad'); er.style.display = 'none'; });
  }

  function mountFooter() {
    var footer = document.querySelector('footer.footer') || document.querySelector('footer');
    if (!footer || document.querySelector('.afs-foot')) return;
    var sec = el('<section class="afs afs-foot"><div class="afs-orn"></div><div class="afs-in">' +
      '<div class="afs-pics"><img class="a" alt="" src="' + CFG.img.footerA + '"><img class="b" alt="" src="' + CFG.img.footerB + '"></div>' +
      '<div class="afs-txt" style="flex:1">' + formHtml(T.btn, T.sub) + '</div></div></section>');
    footer.parentNode.insertBefore(sec, footer);
    var txt = sec.querySelector('.afs-txt');
    wire(txt, 'footer', function () { txt.innerHTML = successHtml(); });
  }

  function openPopup() {
    if (document.querySelector('.afs-ov')) return;
    LS.set('af_sub_popup', String(Date.now()));
    var ov = el('<div class="afs afs-ov" role="dialog" aria-modal="true"><div class="afs-pop">' +
      '<div class="afs-pl"><div class="afs-orn"></div><i style="left:110px"></i><i style="left:230px"></i><img alt="" src="' + CFG.img.footerA + '"></div>' +
      '<div class="afs-pr">' + formHtml(T.btnPopup, T.subPopup) + '</div>' +
      '<button class="afs-x" type="button" aria-label="' + T.close + '">×</button></div></div>');
    document.body.appendChild(ov); requestAnimationFrame(function () { ov.classList.add('on'); });
    function close() { ov.remove(); document.removeEventListener('keydown', esc); }
    function esc(e) { if (e.key === 'Escape') close(); }
    ov.querySelector('.afs-x').onclick = close;
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    document.addEventListener('keydown', esc);
    var pr = ov.querySelector('.afs-pr');
    wire(pr, 'exit_popup', function () { pr.innerHTML = successHtml(); });
  }
  window.__afSubOpen = openPopup;

  function armPopup() {
    var desktop = window.matchMedia('(pointer:fine) and (min-width:1024px)').matches;
    if (!desktop || LS.get('af_sub_popup') || LS.get('af_sub_done')) return;
    if (/\/(checkout|cart|kosyk|basket)\b/.test(path)) return;
    var ready = false; setTimeout(function () { ready = true; }, CFG.popupDelayMs);
    document.addEventListener('mouseout', function h(e) {
      if (!ready || e.relatedTarget || e.clientY > 10) return;
      document.removeEventListener('mouseout', h); openPopup();
    });
  }

  function init() {
    var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
    mountFooter(); armPopup();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
