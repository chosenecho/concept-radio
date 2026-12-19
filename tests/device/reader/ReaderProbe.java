package org.conceptradio.readprobe;

import android.app.Instrumentation;
import android.graphics.Rect;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.accessibility.AccessibilityNodeInfo;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Test-only window snapshot. Do not wait for playback progress events to cease. */
public final class ReaderProbe extends Instrumentation {
    private static final String PILOT = "org.conceptradio.pilot";

    @Override public void onCreate(Bundle arguments) {
        super.onCreate(arguments);
        start();
    }

    @Override public void onStart() {
        Bundle result = new Bundle();
        try {
            JSONArray nodes = new JSONArray();
            for (int i = 0; i < 16 && nodes.length() == 0; i++) {
                AccessibilityNodeInfo root = getUiAutomation().getRootInActiveWindow();
                if (root != null) collect(root, nodes);
                if (nodes.length() == 0) SystemClock.sleep(80);
            }
            result.putString("radioNodes", nodes.toString());
            finish(nodes.length() > 0 ? 0 : 1, result);
        } catch (JSONException invalid) {
            finish(2, result);
        }
    }

    private static void collect(AccessibilityNodeInfo node, JSONArray nodes) throws JSONException {
        if (!PILOT.equals(String.valueOf(node.getPackageName()))) return;
        Rect rect = new Rect();
        node.getBoundsInScreen(rect);
        if (node.isVisibleToUser() && !rect.isEmpty()) {
            JSONObject fields = new JSONObject();
            fields.put("package", PILOT);
            fields.put("bounds", rect.toShortString());
            fields.put("text", node.getText() == null ? "" : node.getText().toString());
            fields.put("content-desc", node.getContentDescription() == null ? "" : node.getContentDescription().toString());
            fields.put("clickable", Boolean.toString(node.isClickable()));
            fields.put("enabled", Boolean.toString(node.isEnabled()));
            fields.put("scrollable", Boolean.toString(node.isScrollable()));
            nodes.put(fields);
        }
        for (int i = 0; i < node.getChildCount(); i++) {
            AccessibilityNodeInfo child = node.getChild(i);
            if (child != null) collect(child, nodes);
        }
    }
}
