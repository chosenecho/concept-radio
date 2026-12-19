package org.conceptradio.webprobe;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.WebView;

/** Disposable emulator harness. No audio service, wake lock, JS bridge or intent URLs. */
public final class WebProbe extends Activity {
    @Override protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        WebView.setWebContentsDebuggingEnabled(true);
        WebView page = new WebView(this);
        page.getSettings().setJavaScriptEnabled(true);
        page.getSettings().setDomStorageEnabled(true);
        page.getSettings().setAllowFileAccess(false);
        page.getSettings().setAllowContentAccess(false);
        setContentView(page);
        page.loadUrl("http://127.0.0.1:42736/?transport=blob");
    }
}
