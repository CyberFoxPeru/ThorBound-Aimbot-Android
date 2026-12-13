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
                if (urlStr.contains("thorbound.net") && urlStr.contains(".js") && !urlStr.contains("jquery")) {
                    try {
                        val conn = URL(urlStr).openConnection() as HttpURLConnection
                        conn.requestMethod = "GET"
                        conn.connectTimeout = 8000
                        conn.readTimeout = 8000
                        conn.setRequestProperty("User-Agent", settings.userAgentString)
                        if (conn.responseCode == 200) {
                            var js = conn.inputStream.bufferedReader(StandardCharsets.UTF_8).use { it.readText() }
                            var modified = false

                            if (js.contains("this.SendPlayerShoot=")) {
                                js = js.replace(
                                    "this.SendPlayerShoot=",
                                    "window.__reaDragonNetwork=this;this.SendPlayerShoot="
                                )
                                modified = true
                            }
                            if (js.contains("this.smoke_players=")) {
                                js = js.replace(
                                    "this.smoke_players=",
                                    "window.__reaDragonRenderer=this;this.smoke_players="
                                )
                                modified = true
                            }
                            if (js.contains("this.ground=") && js.contains("this.players=")) {
                                js = js.replace(
                                    "this.players=",
                                    "window.__reaDragonGame=this;this.players="
                                )
                                modified = true
                            }
                            if (js.contains("SELECTABLE_MOBILES=")) {
                                js = js.replace(
                                    "SELECTABLE_MOBILES=",
                                    "SELECTABLE_MOBILES=window.__reaDragonMobilesSel="
                                )
                                modified = true
                            }

                            if (modified) {
                                val bytes = js.toByteArray(StandardCharsets.UTF_8)
                                return WebResourceResponse(
                                    "application/javascript",
                                    "UTF-8",
                                    ByteArrayInputStream(bytes)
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
            val initScript = """
                (() => {
                  if (!window.__reaDragonRuntimeLink) {
                    window.__reaDragonRuntimeLink = { facade: null, boundAt: Date.now() };
                  }
                  if (!window.__reaDragonMobiles && window.__reaDragonMobilesSel) {
                    window.__reaDragonMobiles = { SELECTABLE_MOBILES: window.__reaDragonMobilesSel };
                  }
                })();
            """.trimIndent()
            webView.evaluateJavascript(initScript, null)

            for (module in aimbotModules) {
                try {
                    val code = assets.open("aimbot/$module").bufferedReader(StandardCharsets.UTF_8).use { it.readText() }
                    webView.evaluateJavascript(code, null)
                } catch (_: Exception) {
                }
            }
        }, 2500)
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
