package net.peruvianhosting.thorboundaim

import android.annotation.SuppressLint
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.net.http.SslError
import android.os.Build
import android.os.Bundle
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.view.WindowInsets
import android.view.WindowInsetsController
import android.webkit.CookieManager
import android.webkit.RenderProcessGoneDetail
import android.webkit.SslErrorHandler
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import androidx.webkit.WebViewCompat
import androidx.webkit.WebViewFeature
import java.io.ByteArrayInputStream
import java.net.HttpURLConnection
import java.net.URL
import java.nio.charset.StandardCharsets
import java.util.concurrent.Executors

class MainActivity : AppCompatActivity() {

    companion object {
        private const val TARGET_URL = "https://thorbound.net/"
        private const val BG_COLOR = "#09121a"
        private const val LOADING_OVERLAY_TIMEOUT_MS = 12_000L
    }

    private lateinit var rootLayout: FrameLayout
    private lateinit var webView: WebView
    private lateinit var loadingOverlay: LinearLayout
    private lateinit var loadingText: TextView
    private lateinit var errorOverlay: LinearLayout
    private lateinit var errorTitle: TextView
    private lateinit var errorDetail: TextView

    private val ioExecutor = Executors.newSingleThreadExecutor()
    @Volatile
    private var cachedAimbotScripts: List<String>? = null
    @Volatile
    private var resolvedUserAgent: String = ""
    private var usesNativeDocumentStartScript = false
    private var hasMainFrameError = false
    private var injectedForCurrentLoad = false

    private val hideOverlayFallback = Runnable {
        if (!hasMainFrameError && ::loadingOverlay.isInitialized) {
            loadingOverlay.visibility = View.GONE
        }
    }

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

    private val earlyHookJs = """
(() => {
  if (window.__reaEarlyHookInstalled) return;
  window.__reaEarlyHookInstalled = true;

  let rawRenderer = null;
  let adaptedRenderer = null;

  function isRealGame(obj) {
    return !!(obj && typeof obj === 'object' && !Array.isArray(obj) && (
      Object.prototype.hasOwnProperty.call(obj, 'my_player_index') ||
      Object.prototype.hasOwnProperty.call(obj, 'my_player_number') ||
      Object.prototype.hasOwnProperty.call(obj, 'turn_number') ||
      typeof obj.Shoot === 'function' ||
      typeof obj.UIDragEnd === 'function'
    ));
  }

  function setGame(obj) {
    if (!isRealGame(obj)) return;
    if (window.__reaDragonGame !== obj) {
      window.__reaDragonGame = obj;
      const aim = window.__reaDragonAim;
      if (aim) {
        aim.autoSignature = '';
        aim.lastSearch = -Infinity;
        aim.lastCompute = 0;
      }
    }
  }

  function validPlayerCount(arr) {
    if (!Array.isArray(arr)) return 0;
    let c = 0;
    for (let i = 0; i < arr.length; i++) {
      const o = arr[i];
      if (o && typeof o.x === 'number' && typeof o.y === 'number') c++;
    }
    return c;
  }

  function pickPlayers(t, g) {
    const worldArr = (t?.world?.players && typeof t.world.players === 'object')
      ? Object.values(t.world.players)
      : null;
    const candidates = [g?.players, t?.smoke_players, worldArr].filter(
      (a) => Array.isArray(a) && a.length > 0
    );
    if (!candidates.length) return [];
    let best = candidates[0];
    let bestScore = validPlayerCount(best);
    for (let i = 1; i < candidates.length; i++) {
      const score = validPlayerCount(candidates[i]);
      if (score > bestScore) {
        best = candidates[i];
        bestScore = score;
      }
    }
    return best;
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
        if (prop === 'myPlayer') {
          return t.myPlayer
            ?? (g && g.my_player_index >= 0 ? g.players?.[g.my_player_index] : null)
            ?? (Array.isArray(g?.players)
              ? g.players.find((pl) => pl && (pl.is_me || pl.n === g.my_player_number))
              : undefined);
        }
        if (prop === 'weathers') return t.weathers ?? g?.weathers ?? [];
        const v = Reflect.get(t, prop, t);
        return typeof v === 'function' ? v.bind(t) : v;
      }
    });
  }

  function isRealRenderer(obj) {
    return !!(obj && typeof obj === 'object' && !Array.isArray(obj) && (
      Object.prototype.hasOwnProperty.call(obj, 'camera_container') ||
      Object.prototype.hasOwnProperty.call(obj, 'smoke_players') ||
      Object.prototype.hasOwnProperty.call(obj, 'renderer')
    ));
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
  trapProp('myPlayer', (obj, val) => {
    if (val && isRealRenderer(obj)) {
      setRawRenderer(obj);
    }
  });

  trapProp('my_player_index', (obj) => {
    if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
      setGame(obj);
    }
  });
  trapProp('my_player_number', (obj) => {
    if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
      setGame(obj);
    }
  });
  trapProp('turn_number', (obj) => {
    if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
      setGame(obj);
    }
  });
  trapProp('dragon2d', (obj, val) => {
    // Only capture real DragonBound game instances — never Player2, Shot, or SmokeLayer!
    if (isRealGame(obj)) {
      setGame(obj);
    }
    if (isRealRenderer(val)) {
      setRawRenderer(val);
    }
  });

  trapProp('SELECTABLE_MOBILES', (obj, val) => {
    if (Array.isArray(val)) {
      window.__reaDragonMobiles = Object.assign(window.__reaDragonMobiles || {}, { SELECTABLE_MOBILES: val });
    }
  });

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
""".trimIndent()

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        rootLayout = FrameLayout(this).apply {
            setBackgroundColor(Color.parseColor(BG_COLOR))
            layoutParams = ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
        }

        buildOverlays()
        attachNewWebView()
        setContentView(rootLayout)
        hideSystemUI()
        preloadAimbotScripts()
        loadTargetUrl()
    }

    private fun buildOverlays() {
        loadingOverlay = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setBackgroundColor(Color.parseColor(BG_COLOR))
            setPadding(dp(24), dp(24), dp(24), dp(24))
            layoutParams = FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
        }

        val spinner = ProgressBar(this).apply {
            isIndeterminate = true
        }
        loadingText = TextView(this).apply {
            text = "Cargando ThorBound..."
            setTextColor(Color.parseColor("#E6F4FF"))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 15f)
            setPadding(0, dp(14), 0, 0)
        }
        loadingOverlay.addView(spinner)
        loadingOverlay.addView(loadingText)

        errorOverlay = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setBackgroundColor(Color.parseColor(BG_COLOR))
            setPadding(dp(28), dp(28), dp(28), dp(28))
            visibility = View.GONE
            layoutParams = FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
        }

        errorTitle = TextView(this).apply {
            text = "No se pudo cargar ThorBound"
            setTextColor(Color.WHITE)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 18f)
            setTypeface(null, Typeface.BOLD)
            gravity = Gravity.CENTER
        }

        errorDetail = TextView(this).apply {
            text = "Verifica tu conexión a internet e intenta nuevamente."
            setTextColor(Color.parseColor("#9BB8CA"))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 13.5f)
            gravity = Gravity.CENTER
            setPadding(0, dp(10), 0, dp(20))
        }

        val retryButton = Button(this).apply {
            text = "Reintentar"
            setTextColor(Color.WHITE)
            setAllCaps(false)
            setPadding(dp(28), dp(10), dp(28), dp(10))
            background = GradientDrawable().apply {
                setColor(Color.parseColor("#1D8F56"))
                cornerRadius = dp(10).toFloat()
            }
            setOnClickListener {
                loadTargetUrl()
            }
        }

        errorOverlay.addView(errorTitle)
        errorOverlay.addView(errorDetail)
        errorOverlay.addView(retryButton)

        rootLayout.addView(loadingOverlay)
        rootLayout.addView(errorOverlay)
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun attachNewWebView() {
        if (::webView.isInitialized) {
            rootLayout.removeView(webView)
            webView.destroy()
        }

        webView = WebView(this).apply {
            setBackgroundColor(Color.parseColor(BG_COLOR))
            layoutParams = FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
        }

        val settings = webView.settings
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.databaseEnabled = true
        settings.allowFileAccess = true
        settings.allowContentAccess = true
        settings.javaScriptCanOpenWindowsAutomatically = true
        settings.setSupportMultipleWindows(false)
        settings.mediaPlaybackRequiresUserGesture = false
        settings.useWideViewPort = true
        settings.loadWithOverviewMode = true
        settings.cacheMode = WebSettings.LOAD_DEFAULT
        settings.mixedContentMode = WebSettings.MIXED_CONTENT_ALWAYS_ALLOW

        // Preserve real Chromium engine version & Android Client Hints while removing the WebView marker
        val defaultUa = WebSettings.getDefaultUserAgent(this)
        val cleanUa = defaultUa
            .replace("; wv", "")
            .replace(Regex("Version/\\d+\\.\\d+\\s+"), "")
        settings.userAgentString = cleanUa
        resolvedUserAgent = cleanUa

        CookieManager.getInstance().setAcceptCookie(true)
        CookieManager.getInstance().setAcceptThirdPartyCookies(webView, true)

        usesNativeDocumentStartScript = try {
            if (WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)) {
                WebViewCompat.addDocumentStartJavaScript(
                    webView,
                    earlyHookJs,
                    setOf("https://thorbound.net", "https://*.thorbound.net")
                )
                true
            } else {
                false
            }
        } catch (_: Throwable) {
            false
        }

        webView.webChromeClient = object : WebChromeClient() {
            override fun onProgressChanged(view: WebView?, newProgress: Int) {
                super.onProgressChanged(view, newProgress)
                if (!hasMainFrameError && loadingOverlay.visibility == View.VISIBLE) {
                    loadingText.text = "Cargando ThorBound... ($newProgress%)"
                    if (newProgress >= 80) {
                        dismissLoadingOverlay()
                    }
                }
            }
        }

        webView.webViewClient = object : WebViewClient() {

            override fun onPageStarted(view: WebView?, url: String?, favicon: android.graphics.Bitmap?) {
                super.onPageStarted(view, url, favicon)
                hasMainFrameError = false
                injectedForCurrentLoad = false
                errorOverlay.visibility = View.GONE
            }

            override fun onPageCommitVisible(view: WebView?, url: String?) {
                super.onPageCommitVisible(view, url)
                if (!hasMainFrameError) {
                    dismissLoadingOverlay()
                }
            }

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
                // When native DOCUMENT_START_SCRIPT is supported, let Chromium handle all requests natively
                if (usesNativeDocumentStartScript) {
                    return super.shouldInterceptRequest(view, request)
                }

                val urlStr = request?.url?.toString() ?: return null
                val isGet = request.method.equals("GET", ignoreCase = true)
                val isMainDoc = request.isForMainFrame && isGet && urlStr.contains("thorbound.net")
                if (!isMainDoc) {
                    return super.shouldInterceptRequest(view, request)
                }

                var conn: HttpURLConnection? = null
                try {
                    conn = (URL(urlStr).openConnection() as HttpURLConnection).apply {
                        requestMethod = "GET"
                        connectTimeout = 10_000
                        readTimeout = 10_000
                        instanceFollowRedirects = true
                        setRequestProperty("User-Agent", resolvedUserAgent)
                        setRequestProperty("Accept", "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8")
                        setRequestProperty("Accept-Encoding", "identity")
                        val cookies = CookieManager.getInstance().getCookie(urlStr)
                        if (!cookies.isNullOrEmpty()) {
                            setRequestProperty("Cookie", cookies)
                        }
                    }

                    val code = conn.responseCode
                    val setCookies = conn.headerFields["Set-Cookie"] ?: conn.headerFields["set-cookie"]
                    setCookies?.forEach { cookie ->
                        CookieManager.getInstance().setCookie(urlStr, cookie)
                    }

                    if (code == HttpURLConnection.HTTP_OK) {
                        val ct = conn.contentType ?: "text/html"
                        if (ct.contains("text/html", ignoreCase = true)) {
                            var html = conn.inputStream.bufferedReader(StandardCharsets.UTF_8).use { it.readText() }
                            val tag = "<script>\n$earlyHookJs\n</script>"
                            val safeReplacement = Regex.escapeReplacement(tag)
                            html = when {
                                html.contains("<meta charset=\"utf-8\">", ignoreCase = true) ->
                                    html.replaceFirst(
                                        Regex("(?i)<meta\\s+charset=[\"']?utf-8[\"']?\\s*/?>"),
                                        "$0$safeReplacement"
                                    )
                                html.contains("<head>", ignoreCase = true) ->
                                    html.replaceFirst(Regex("(?i)<head>"), "<head>$safeReplacement")
                                else -> tag + html
                            }
                            val responseHeaders = mapOf(
                                "Content-Type" to "text/html; charset=utf-8"
                            )
                            return WebResourceResponse(
                                "text/html",
                                "UTF-8",
                                200,
                                "OK",
                                responseHeaders,
                                ByteArrayInputStream(html.toByteArray(StandardCharsets.UTF_8))
                            )
                        }
                    }
                } catch (_: Exception) {
                    // Fall back to Chromium's native network loader
                } finally {
                    conn?.disconnect()
                }
                return super.shouldInterceptRequest(view, request)
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                CookieManager.getInstance().flush()
                if (!hasMainFrameError) {
                    dismissLoadingOverlay()
                }
                if (url != null && url.contains("thorbound.net") && !injectedForCurrentLoad) {
                    injectedForCurrentLoad = true
                    injectAimbotModules()
                }
            }

            override fun onReceivedError(
                view: WebView?,
                request: WebResourceRequest?,
                error: WebResourceError?
            ) {
                super.onReceivedError(view, request, error)
                if (request?.isForMainFrame == true) {
                    val desc = error?.description?.toString()?.takeIf { it.isNotBlank() }
                        ?: "Error de conexión (${error?.errorCode ?: -1})"
                    showErrorOverlay("Error al cargar ThorBound", desc)
                }
            }

            override fun onReceivedHttpError(
                view: WebView?,
                request: WebResourceRequest?,
                errorResponse: WebResourceResponse?
            ) {
                super.onReceivedHttpError(view, request, errorResponse)
                val status = errorResponse?.statusCode ?: 0
                if (request?.isForMainFrame == true) {
                    if (status == 403 || status == 503) {
                        // Let Cloudflare/security challenge pages render interactively in the WebView
                        dismissLoadingOverlay()
                    } else if (status == 404 || status >= 500) {
                        showErrorOverlay(
                            "Error del servidor ($status)",
                            "El sitio respondió con HTTP $status. Toca Reintentar."
                        )
                    }
                }
            }

            override fun onReceivedSslError(
                view: WebView?,
                handler: SslErrorHandler?,
                error: SslError?
            ) {
                handler?.cancel()
                showErrorOverlay(
                    "Error de certificado SSL",
                    "Verifica la fecha y hora de tu dispositivo o tu red e intenta de nuevo."
                )
            }

            override fun onRenderProcessGone(
                view: WebView?,
                detail: RenderProcessGoneDetail?
            ): Boolean {
                runOnUiThread {
                    attachNewWebView()
                    loadTargetUrl()
                }
                return true
            }
        }

        // Insert WebView below the loading and error overlays
        rootLayout.addView(webView, 0)
    }

    private fun loadTargetUrl() {
        hasMainFrameError = false
        injectedForCurrentLoad = false
        errorOverlay.visibility = View.GONE
        loadingText.text = "Cargando ThorBound..."
        loadingOverlay.visibility = View.VISIBLE
        rootLayout.removeCallbacks(hideOverlayFallback)
        rootLayout.postDelayed(hideOverlayFallback, LOADING_OVERLAY_TIMEOUT_MS)
        webView.loadUrl(TARGET_URL)
    }

    private fun dismissLoadingOverlay() {
        rootLayout.removeCallbacks(hideOverlayFallback)
        loadingOverlay.visibility = View.GONE
    }

    private fun showErrorOverlay(title: String, detail: String) {
        hasMainFrameError = true
        dismissLoadingOverlay()
        errorTitle.text = title
        errorDetail.text = detail
        errorOverlay.visibility = View.VISIBLE
    }

    private fun preloadAimbotScripts() {
        ioExecutor.execute {
            val loaded = aimbotModules.mapNotNull { module ->
                try {
                    assets.open("aimbot/$module").bufferedReader(StandardCharsets.UTF_8).use { it.readText() }
                } catch (_: Exception) {
                    null
                }
            }
            cachedAimbotScripts = loaded
        }
    }

    private fun injectAimbotModules() {
        webView.postDelayed({
            if (isFinishing || isDestroyed) return@postDelayed
            val ready = cachedAimbotScripts
            if (ready != null) {
                evaluateScriptsOnUi(ready)
            } else {
                ioExecutor.execute {
                    val loaded = aimbotModules.mapNotNull { module ->
                        try {
                            assets.open("aimbot/$module").bufferedReader(StandardCharsets.UTF_8).use { it.readText() }
                        } catch (_: Exception) {
                            null
                        }
                    }
                    cachedAimbotScripts = loaded
                    runOnUiThread {
                        if (!isFinishing && !isDestroyed) {
                            evaluateScriptsOnUi(loaded)
                        }
                    }
                }
            }
        }, 1800)
    }

    private fun evaluateScriptsOnUi(scripts: List<String>) {
        for (code in scripts) {
            try {
                webView.evaluateJavascript(code, null)
            } catch (_: Exception) {
            }
        }
    }

    private fun dp(value: Int): Int {
        return TypedValue.applyDimension(
            TypedValue.COMPLEX_UNIT_DIP,
            value.toFloat(),
            resources.displayMetrics
        ).toInt()
    }

    override fun onResume() {
        super.onResume()
        if (::webView.isInitialized) {
            webView.onResume()
        }
        hideSystemUI()
    }

    override fun onPause() {
        if (::webView.isInitialized) {
            webView.onPause()
        }
        CookieManager.getInstance().flush()
        super.onPause()
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) {
            hideSystemUI()
        }
    }

    override fun onDestroy() {
        rootLayout.removeCallbacks(hideOverlayFallback)
        ioExecutor.shutdownNow()
        if (::webView.isInitialized) {
            rootLayout.removeView(webView)
            webView.stopLoading()
            webView.destroy()
        }
        super.onDestroy()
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
        if (::webView.isInitialized && webView.canGoBack()) {
            webView.goBack()
        } else {
            super.onBackPressed()
        }
    }
}

