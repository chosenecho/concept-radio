package org.conceptradio.reader;

import android.app.Activity;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowInsets;
import android.webkit.*;
import java.io.IOException;
import java.util.Collections;

// Isolated, offline reader. No Internet permission, file URLs or JavaScript bridge.
public final class ReaderActivity extends Activity {
    private WebView view;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        view = new WebView(this);
        WebSettings settings = view.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        view.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView web, WebResourceRequest request) {
                return true;
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView web, WebResourceRequest request) {
                String path = request.getUrl().getPath();
                if ("https".equals(request.getUrl().getScheme()) &&
                        "appassets.androidplatform.net".equals(request.getUrl().getAuthority()) &&
                        path != null && path.matches("/(assets/|audio/)?[a-zA-Z0-9_.-]+\\.(js|css|json|html|svg)")) {
                    String mime = path.endsWith(".js") ? "text/javascript" : path.endsWith(".css") ? "text/css"
                            : path.endsWith(".svg") ? "image/svg+xml" : path.endsWith(".json") ? "application/json" : "text/html";
                    try {
                        return new WebResourceResponse(mime, "UTF-8", getAssets().open(path.substring(1)));
                    } catch (IOException missing) { /* Return a local 404. */ }
                }
                return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", Collections.emptyMap(), null);
            }
        });
        android.widget.FrameLayout frame = new android.widget.FrameLayout(this);
        frame.setBackgroundColor(0xfffaf7ee);
        frame.addView(view);
        getWindow().getDecorView().setSystemUiVisibility(android.view.View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR |
                android.view.View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            frame.setOnApplyWindowInsetsListener((v, insets) -> {
                android.graphics.Insets bars = insets.getInsets(WindowInsets.Type.systemBars()
                        | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                return insets;
            });
        }
        setContentView(frame);
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0, this::closeSheetOrExit);
        }
        view.loadUrl("https://appassets.androidplatform.net/index.html");
    }

    private void closeSheetOrExit() {
        view.evaluateJavascript("(()=>{const d=document.querySelector('dialog[open] button[aria-label=关闭概念详情],.disc-drill-back-btn,.search-clear');if(d)d.click();return !!d})()",
                handled -> { if (!"true".equals(handled)) finish(); });
    }

    @Override public void onBackPressed() { closeSheetOrExit(); }

    @Override protected void onDestroy() {
        view.destroy();
        super.onDestroy();
    }
}
