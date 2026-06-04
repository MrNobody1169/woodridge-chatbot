/**
 * Woodridge Assistant — embed loader
 * Add to woodridge.co.za before </body>:
 * <script src="https://woodridge-chat.vercel.app/woodridge-embed.js" async></script>
 */
(function (win, doc) {
  var CHAT_URL = 'https://woodridge-chat.vercel.app/';
  try {
    var script = doc.currentScript;
    if (!script || !script.src) {
      var scripts = doc.getElementsByTagName('script');
      for (var i = scripts.length - 1; i >= 0; i--) {
        if (scripts[i].src && /woodridge-embed\.js(?:\?|$)/.test(scripts[i].src)) {
          script = scripts[i];
          break;
        }
      }
    }
    if (script && script.src) {
      var origin = new URL(script.src).origin;
      if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
        CHAT_URL = origin + '/';
      }
    }
  } catch (_) {}

  var chatOrigin = '';
  try {
    chatOrigin = new URL(CHAT_URL).origin;
  } catch (_) {}

  var IFRAME_ID = 'woodridge-chat-embed';

  if (doc.getElementById(IFRAME_ID)) return;

  var iframe = doc.createElement('iframe');
  iframe.id = IFRAME_ID;
  iframe.title = 'Woodridge Assistant';
  iframe.src = CHAT_URL;
  iframe.setAttribute('allow', 'clipboard-write');
  iframe.setAttribute('frameborder', '0');

  function sendViewportToChat() {
    if (!iframe.contentWindow) return;
    iframe.contentWindow.postMessage(
      {
        type: 'woodridge-viewport',
        isMobile: win.matchMedia('(max-width: 639px)').matches,
      },
      chatOrigin || '*'
    );
  }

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
  win.addEventListener('resize', function () {
    applyLayout();
    sendViewportToChat();
  });

  iframe.addEventListener('load', sendViewportToChat);

  doc.body.appendChild(iframe);
})(window, document);
