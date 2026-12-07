function loadTawk() {
  window.Tawk_API = window.Tawk_API || {};
  window.Tawk_LoadStart = new Date();

  window.Tawk_API.onLoad = function () {
    const existingStyle = document.getElementById("tawk-small-bubble-style");
    if (existingStyle) {
      return;
    }

    const style = document.createElement("style");
    style.id = "tawk-small-bubble-style";
    style.textContent = `
      #tawk-bubble-container,
      #tawkchat-minified-wrapper,
      .tawk-min-container {
        transform: scale(0.64) !important;
        transform-origin: right bottom !important;
      }

      @media (max-width: 700px) {
        #tawk-bubble-container,
        #tawkchat-minified-wrapper,
        .tawk-min-container {
          transform: scale(0.58) !important;
          transform-origin: right bottom !important;
        }
      }
    `;
    document.head.appendChild(style);
  };

  const tawkScript = document.createElement("script");
  tawkScript.async = true;
  tawkScript.src = "https://embed.tawk.to/6b155860ee23d53cb2a5d1f7/1k95m2emb";
  tawkScript.charset = "UTF-8";
  tawkScript.setAttribute("crossorigin", "*");
  document.body.appendChild(tawkScript);
}

if ("requestIdleCallback" in window) {
  window.requestIdleCallback(loadTawk, { timeout: 5000 });
} else {
  window.setTimeout(loadTawk, 2500);
}
