/**
 * Woodridge College and Preparatory School assistant — embed loader
 * Add to woodridge.co.za before </body>:
 * <script src="https://woodridge-chat.vercel.app/woodridge-embed.js" async></script>
 */
(function (win, doc) {
  var CHAT_URL = 'https://woodridge-chat.vercel.app/';
  var IFRAME_ID = 'woodridge-chat-embed';

  if (doc.getElementById(IFRAME_ID)) return;

  var iframe = doc.createElement('iframe');
  iframe.id = IFRAME_ID;
  iframe.title = 'Woodridge College and Preparatory School assistant';
  iframe.src = CHAT_URL;
  iframe.setAttribute('allow', 'clipboard-write');
  iframe.setAttribute('loading', 'lazy');

  function applyLayout() {
    var mobile = win.matchMedia('(max-width: 640px)').matches;
    if (mobile) {
      iframe.style.cssText =
        'position:fixed;inset:0;width:100%;height:100%;max-width:100vw;max-height:100dvh;border:none;z-index:2147483647;background:transparent;';
    } else {
      iframe.style.cssText =
        'position:fixed;bottom:0;right:0;width:min(400px,calc(100vw - 16px));height:min(680px,calc(100dvh - 16px));border:none;z-index:2147483647;background:transparent;';
    }
  }

  applyLayout();
  win.addEventListener('resize', applyLayout);

  doc.body.appendChild(iframe);
})(window, document);
