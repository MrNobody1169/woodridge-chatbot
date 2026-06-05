/**
 * Woodridge Assistant — embed loader
 * Add to woodridge.co.za before </body>:
 * <script src="https://woodridge-chat.vercel.app/woodridge-embed.js" async></script>
 *
 * Optional: data-position="left" | "right" (default: right)
 */
(function (win, doc) {
  var CHAT_URL = 'https://woodridge-chat.vercel.app/';
  var POSITION = 'right';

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
      if (script.getAttribute('data-position') === 'left') {
        POSITION = 'left';
      }
    }
  } catch (_) {}

  var chatOrigin = '';
  try {
    chatOrigin = new URL(CHAT_URL).origin;
  } catch (_) {}

  var IFRAME_ID = 'woodridge-chat-embed';
  var VIEWPORT_MESSAGE_TYPE = 'woodridge-viewport';
  var WIDGET_MESSAGE_TYPE = 'woodridge-widget-state';

  /** Launcher footprint when chat is closed — must stay small so the iframe does not block site menus. */
  var CLOSED_SIZE = 80;
  var OPEN_WIDTH = 400;
  var OPEN_HEIGHT = 680;

  if (doc.getElementById(IFRAME_ID)) return;

  var iframe = doc.createElement('iframe');
  iframe.id = IFRAME_ID;
  iframe.title = 'Woodridge Assistant';
  iframe.src = CHAT_URL;
  iframe.setAttribute('allow', 'clipboard-write');
  iframe.setAttribute('frameborder', '0');

  var isOpen = false;

  function sendViewportToChat() {
    if (!iframe.contentWindow) return;
    iframe.contentWindow.postMessage(
      {
        type: VIEWPORT_MESSAGE_TYPE,
        isMobile: win.matchMedia('(max-width: 639px)').matches,
      },
      chatOrigin || '*'
    );
  }

  function applyLayout() {
    var mobile = win.matchMedia('(max-width: 640px)').matches;
    var horizontal = POSITION === 'right' ? 'right:0;' : 'left:0;';

    if (mobile && isOpen) {
      iframe.style.cssText =
        'position:fixed;inset:0;width:100%;height:100%;max-width:100vw;max-height:100dvh;border:none;z-index:2147483647;background:transparent;';
      return;
    }

    if (mobile) {
      iframe.style.cssText =
        'position:fixed;bottom:0;' +
        horizontal +
        'width:' +
        CLOSED_SIZE +
        'px;height:' +
        CLOSED_SIZE +
        'px;border:none;z-index:2147483647;background:transparent;';
      return;
    }

    var width = isOpen
      ? 'min(' + OPEN_WIDTH + 'px,calc(100vw - 16px))'
      : CLOSED_SIZE + 'px';
    var height = isOpen
      ? 'min(' + OPEN_HEIGHT + 'px,calc(100dvh - 16px))'
      : CLOSED_SIZE + 'px';

    iframe.style.cssText =
      'position:fixed;bottom:0;' +
      horizontal +
      'width:' +
      width +
      ';height:' +
      height +
      ';border:none;z-index:2147483647;background:transparent;';
  }

  applyLayout();
  win.addEventListener('resize', function () {
    applyLayout();
    sendViewportToChat();
  });

  win.addEventListener('message', function (e) {
    if (chatOrigin && e.origin !== chatOrigin) return;
    if (e.data && e.data.type === WIDGET_MESSAGE_TYPE) {
      isOpen = !!e.data.isOpen;
      applyLayout();
    }
  });

  iframe.addEventListener('load', sendViewportToChat);

  doc.body.appendChild(iframe);
})(window, document);
