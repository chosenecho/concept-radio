package org.conceptradio.pilot;

import android.animation.ValueAnimator;
import android.annotation.SuppressLint;
import android.content.Context;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;

/** An optional, local canvas with no media, network, file access or Java bridge. */
final class ListeningArt extends FrameLayout {
    private WebView canvas;
    private final View fallback;
    private boolean ready, active, reduced;
    private int index = -1, position = -1;

    static ListeningArt create(Context context, View fallback) {
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(
                context.getAssets().open("listening.html"), StandardCharsets.UTF_8))) {
            StringBuilder html = new StringBuilder();
            String line;
            while ((line = reader.readLine()) != null) html.append(line).append('\n');
            return new ListeningArt(context, fallback, html.toString());
        } catch (IOException | RuntimeException unavailable) {
            return null;
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private ListeningArt(Context context, View placeholder, String html) {
        super(context);
        fallback = placeholder;
        canvas = new WebView(context);
        canvas.setBackgroundColor(0);
        canvas.getSettings().setAllowFileAccess(false);
        canvas.getSettings().setAllowContentAccess(false);
        canvas.getSettings().setBlockNetworkLoads(true);
        canvas.getSettings().setJavaScriptEnabled(true);
        canvas.setFocusable(false);
        canvas.setVerticalScrollBarEnabled(false);
        canvas.setHorizontalScrollBarEnabled(false);
        canvas.setWebViewClient(new WebViewClient() {
            @Override public void onPageFinished(WebView view, String url) {
                if (canvas != view) return;
                ready = true;
                drawPosition();
            }
            @Override public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                dispose();
                return true;
            }
        });
        canvas.loadDataWithBaseURL(null, html, "text/html", "utf-8", null);
        addView(canvas, LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT);
        addView(fallback, LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT);
    }

    void sync(int track, int ms, boolean running) {
        boolean still = !ValueAnimator.areAnimatorsEnabled();
        if (track == index && position == ms && active == running && still == reduced) return;
        index = track;
        position = ms;
        active = running;
        reduced = still;
        drawPosition();
    }

    private void drawPosition() {
        if (!ready || index < 0 || canvas == null) return;
        final int track = index;
        canvas.evaluateJavascript("window.syncArt(" + index + "," + position + "," + active + "," + reduced + ")",
            result -> {
                if (track == index && canvas != null) {
                    boolean ok = "true".equals(result);
                    fallback.setVisibility(ok ? GONE : VISIBLE);
                    canvas.setVisibility(ok ? VISIBLE : INVISIBLE);
                }
            });
    }

    void dispose() {
        ready = false;
        fallback.setVisibility(VISIBLE);
        if (canvas != null) {
            WebView old = canvas;
            canvas = null;
            removeView(old);
            old.destroy();
        }
    }
}
