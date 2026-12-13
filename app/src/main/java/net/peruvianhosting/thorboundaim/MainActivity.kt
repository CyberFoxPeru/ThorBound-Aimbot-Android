package net.peruvianhosting.thorboundaim

import android.annotation.SuppressLint
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.view.View
import android.view.WindowInsets
import android.view.WindowInsetsController
import android.webkit.*
import androidx.appcompat.app.AppCompatActivity
import java.io.ByteArrayInputStream
import java.net.HttpURLConnection
import java.net.URL
import java.nio.charset.StandardCharsets

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView

    private val aimbotModules = listOf(
        "ballistics-v2.js", "collect-shots.js", "aduka-bootstrap.js", "boomer-zero-prior.js",
        "boomer-learned-profiles.js", "boomer-live-model.js", "boomer-path-template.js",
        "boomer-ss.js", "boomer-search.js", "boomer-guide-methods.js", "ice-prior.js",
        "ice-wind-model.js", "tornado-method.js", "mirror-predictor.js", "wind-clock.js",
        "turtle-prior.js", "turtle-wave.js", "turtle-wave-fast.js", "turtle-ss-timing.js",
        "turtle-model.js", "turtle-pair-fast.js", "turtle-skybomb.js", "nak-model.js",
        "nak-shot.js", "raon-wave.js", "raon-model.js", "raon-shot.js", "grub-model.js",
        "grub-shot.js", "frog-model.js", "frog-shot.js", "mage-model.js", "mage-shot.js",
        "aduka-autoaim.js", "boomer-auto-learn.js", "boomer-auto-learn-adapter.js",
        "enable-aim-overlay.js", "mobile-touch.js"
    )

    private val earlyHookScript = """
<script>
(() => {
  if (window.__reaEarlyHookInstalled) return;
  window.__reaEarlyHookInstalled = true;

  let rawRenderer = null;
  let adaptedRenderer = null;

  function pickPlayers(t, g) {
    const candidates = [t?.smoke_players, g?.players, t?.pp].filter(
      (a) => Array.isArray(a) && a.length > 0
    );
    if (!candidates.length) return [];
    candidates.sort((a, b) => {
      const ca = a.filter((o) => o && typeof o.x === 'number' && typeof o.y === 'number').length;
      const cb = b.filter((o) => o && typeof o.x === 'number' && typeof o.y === 'number').length;
      return cb - ca;
    });
    return candidates[0];
  }

  function makeAdaptedRenderer(raw) {
    if (!raw || typeof raw !== 'object') return null;
    return new Proxy(raw, {
      get(t, prop) {
        const g = window.__reaDragonGame;
        if (prop === 'smoke_players') return pickPlayers(t, g);
        if (prop === 'ground') return t.ground ?? g?.ground;
        if (prop === 'wind_power') {
          return t.wind_power ?? g?.wind_power
            ?? (Array.isArray(g?.next_wind) ? g.next_wind[0] : undefined)
            ?? t.wind?.power ?? t.wind?.wind_power ?? 0;
        }
        if (prop === 'wind_angle') {
          return t.wind_angle ?? g?.wind_angle
            ?? (Array.isArray(g?.next_wind) ? g.next_wind[1] : undefined)
            ?? t.wind?.angle ?? t.wind?.wind_angle ?? 0;
        }
        if (prop === 'myPlayer') return t.myPlayer ?? g?.players?.[g?.my_player_index];
        if (prop === 'weathers') return t.weathers ?? g?.weathers ?? [];
        const v = Reflect.get(t, prop, t);
        return typeof v === 'function' ? v.bind(t) : v;
      }
    });
  }

  function isRealRenderer(obj) {
    return !!(obj && typeof obj === 'object' && !Array.isArray(obj) &&
      ('camera_container' in obj || 'smoke_players' in obj || 'renderer' in obj));
  }

  function setRawRenderer(obj) {
    if (!isRealRenderer(obj)) return;
    if (obj === rawRenderer) return;
    rawRenderer = obj;
    adaptedRenderer = makeAdaptedRenderer(obj);
    const aim = window.__reaDragonAim;
    if (aim) {
      aim.autoSignature = '';
      aim.lastSearch = -Infinity;
      aim.lastCompute = 0;
    }
  }

  Object.defineProperty(window, '__reaDragonRenderer', {
    configurable: true,
    get() { return adaptedRenderer; },
    set(v) { setRawRenderer(v); }
  });

  function trapProp(prop, onSet) {
    try {
      Object.defineProperty(Object.prototype, prop, {
        configurable: true,
        enumerable: false,
        get() { return undefined; },
        set(val) {
          Object.defineProperty(this, prop, {
            value: val,
            writable: true,
            enumerable: true,
            configurable: true
          });
          try { onSet(this, val); } catch (_) {}
        }
      });
    } catch (_) {}
  }

  // Capture Network instance
  trapProp('room_players', (obj) => {
    if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
      window.__reaDragonNetwork = obj;
    }
  });
  trapProp('SendPlayerShoot', (obj) => {
    if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
      window.__reaDragonNetwork = obj;
    }
  });

  // Capture internal Renderer (Dragon2D) — NEVER overwrite with empty facade
  trapProp('smoke_players', (obj) => {
    if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
      setRawRenderer(obj);
    }
  });
  trapProp('camera_container', (obj, val) => {
    if (obj && typeof obj === 'object' && !Array.isArray(obj) && val) {
      setRawRenderer(obj);
    }
  });

  // Capture internal Game instance
  trapProp('my_player_index', (obj) => {
    if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
      window.__reaDragonGame = obj;
    }
  });
  trapProp('dragon2d', (obj, val) => {
    if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
      window.__reaDragonGame = obj;
    }
    if (isRealRenderer(val)) {
      setRawRenderer(val);
    }
  });

  // Capture selectable mobiles list if exposed
  trapProp('SELECTABLE_MOBILES', (obj, val) => {
    if (Array.isArray(val)) {
      window.__reaDragonMobiles = Object.assign(window.__reaDragonMobiles || {}, { SELECTABLE_MOBILES: val });
    }
  });

  // Always keep runtime link facade synced with current network.game
  Object.defineProperty(window, '__reaDragonRuntimeLink', {
    configurable: true,
    get() {
      return {
        get facade() { return window.__reaDragonNetwork?.game ?? null; },
        boundAt: Date.now()
      };
    }
  });
})();
</script>
""".trimIndent()

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        webView = WebView(this)
        setContentView(webView)
        hideSystemUI()

        val settings = webView.settings
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.databaseEnabled = true
        settings.mediaPlaybackRequiresUserGesture = false
        settings.useWideViewPort = true
        settings.loadWithOverviewMode = true
        settings.mixedContentMode = WebSettings.MIXED_CONTENT_ALWAYS_ALLOW
        settings.userAgentString =
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"

        CookieManager.getInstance().setAcceptCookie(true)
        CookieManager.getInstance().setAcceptThirdPartyCookies(webView, true)

        webView.webChromeClient = WebChromeClient()
        webView.webViewClient = object : WebViewClient() {

            override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean {
                val url = request?.url?.toString() ?: return false
                if (url.contains("peruvianhosting.net")) {
                    startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
                    return true
                }
                return false
            }

            override fun shouldInterceptRequest(
                view: WebView?,
                request: WebResourceRequest?
            ): WebResourceResponse? {
                val urlStr = request?.url?.toString() ?: return null
                val isMainDoc = request.isForMainFrame && urlStr.contains("thorbound.net")
                if (isMainDoc) {
                    try {
                        val conn = URL(urlStr).openConnection() as HttpURLConnection
                        conn.requestMethod = "GET"
                        conn.connectTimeout = 8000
                        conn.readTimeout = 8000
                        conn.instanceFollowRedirects = true
                        conn.setRequestProperty("User-Agent", settings.userAgentString)
                        val cookies = CookieManager.getInstance().getCookie(urlStr)
                        if (!cookies.isNullOrEmpty()) {
                            conn.setRequestProperty("Cookie", cookies)
                        }
                        if (conn.responseCode == 200) {
                            val ct = conn.contentType ?: "text/html"
                            if (ct.contains("text/html")) {
                                var html = conn.inputStream.bufferedReader(StandardCharsets.UTF_8).use { it.readText() }
                                html = when {
                                    html.contains("<head>", ignoreCase = true) ->
                                        html.replaceFirst(Regex("(?i)<head>"), "<head>$earlyHookScript")
                                    else -> earlyHookScript + html
                                }
                                return WebResourceResponse(
                                    "text/html",
                                    "UTF-8",
                                    ByteArrayInputStream(html.toByteArray(StandardCharsets.UTF_8))
                                )
                            }
                        }
                    } catch (_: Exception) {
                    }
                }
                return super.shouldInterceptRequest(view, request)
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                if (url != null && url.contains("thorbound.net")) {
                    injectAimbotModules()
                }
            }
        }

        webView.loadUrl("https://thorbound.net/")
    }

    private fun injectAimbotModules() {
        webView.postDelayed({
            for (module in aimbotModules) {
                try {
                    val code = assets.open("aimbot/$module").bufferedReader(StandardCharsets.UTF_8).use { it.readText() }
                    webView.evaluateJavascript(code, null)
                } catch (_: Exception) {
                }
            }
        }, 2000)
    }

    private fun hideSystemUI() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            window.setDecorFitsSystemWindows(false)
            window.insetsController?.let {
                it.hide(WindowInsets.Type.statusBars() or WindowInsets.Type.navigationBars())
                it.systemBarsBehavior = WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            }
        } else {
            @Suppress("DEPRECATION")
            window.decorView.systemUiVisibility = (
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    or View.SYSTEM_UI_FLAG_FULLSCREEN
                    or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    or View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                    or View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                    or View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
            )
        }
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack()
        } else {
            super.onBackPressed()
        }
    }
}
