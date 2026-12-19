package org.conceptradio.pilot;

import android.content.Context;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Immutable per process. A different APK revision always reloads the bundled queue. */
public final class Queue {
    private static Queue instance;
    public final String version;
    public final int size;
    private final String[] titles, keys, paths, identities;
    private final String legacySix;
    private final int[] durations;
    private final Reading[] readings;

    public static synchronized Queue load(Context context) {
        if (instance == null) {
            try (BufferedReader reader = new BufferedReader(new InputStreamReader(
                    context.getAssets().open("queue.json"), StandardCharsets.UTF_8))) {
                StringBuilder text = new StringBuilder();
                String line;
                while ((line = reader.readLine()) != null) text.append(line);
                instance = new Queue(new JSONObject(text.toString()));
            } catch (Exception e) {
                throw new IllegalStateException("内置节目清单损坏", e);
            }
        }
        return instance;
    }

    private Queue(JSONObject data) throws org.json.JSONException {
        version = data.getString("version");
        JSONArray items = data.getJSONArray("tracks");
        size = items.length();
        if (size == 0) throw new IllegalArgumentException("节目清单为空");
        keys = new String[size];
        titles = new String[size];
        paths = new String[size];
        identities = new String[size];
        durations = new int[size];
        readings = new Reading[size];
        for (int i = 0; i < size; ++i) {
            JSONObject t = items.getJSONObject(i);
            keys[i] = t.getString("key");
            titles[i] = t.getString("title");
            paths[i] = t.getString("path");
            durations[i] = t.getInt("durationMs");
            identities[i] = keys[i] + ":" + t.getString("revision") + ":" + t.getString("sha256");
            if (t.optJSONArray("cues") != null) {
                try {
                    readings[i] = new Reading(t, durations[i]);
                } catch (JSONException invalidReading) {
                    // Never reject playable audio or attach another chapter's text.
                    readings[i] = null;
                }
            }
        }
        legacySix = size >= 6 && version.startsWith("series-") ? sixVersion(items) : "";
    }

    public String title(int i) { return titles[i]; }
    public String key(int i) { return keys[i]; }
    public String path(int i) { return paths[i]; }
    public int durationMs(int i) { return durations[i]; }
    String identity(int i) { return identities[i]; }
    Reading reading(int i) { return readings[i]; }

    // The original six-track app saved only a queue digest and an index.
    // Rebuild that exact digest from this APK's prefix, including duration and
    // hashes. Never use an old index across versions without proving the match.
    private static String sixVersion(JSONArray items) throws JSONException {
        JSONArray first = new JSONArray();
        for (int i = 0; i < 6; ++i) {
            JSONObject entry = new JSONObject();
            for (String k : new String[]{"key", "termId", "title", "revision", "path", "sha256", "durationMs"}) {
                entry.put(k, items.getJSONObject(i).get(k));
            }
            first.put(entry);
        }
        try {
            byte[] hash = MessageDigest.getInstance("SHA-256").digest(first.toString().getBytes(StandardCharsets.UTF_8));
            StringBuilder id = new StringBuilder("six-");
            for (int i = 0; i < 8; ++i) {
                id.append(Character.forDigit((hash[i] >> 4) & 15, 16));
                id.append(Character.forDigit(hash[i] & 15, 16));
            }
            return id.toString();
        } catch (NoSuchAlgorithmException unavailable) {
            return "";
        }
    }

    static final class Cursor {
        final int index, ms;
        final boolean completed, current;
        Cursor(int index, int ms, boolean completed, boolean current) {
            this.index = index;
            this.ms = ms;
            this.completed = completed;
            this.current = current;
        }
    }

    Cursor restore(Map<String, ?> state) {
        int i = state.get("index") instanceof Integer ? (Integer) state.get("index") : -1;
        boolean current = version.equals(state.get("version")) && i >= 0 && i < size;
        if (!current) {
            Object identity = state.get("identity");
            if (identity instanceof String) {
                i = -1;
                for (int j = 0; j < size; ++j) {
                    if (identities[j].equals(identity)) {
                        i = j;
                        break;
                    }
                }
            } else if (legacySix.isEmpty() || !legacySix.equals(state.get("version")) || i >= 6) {
                i = -1;
            }
            if (i < 0) return new Cursor(0, 0, false, false);
        }
        boolean finished = Boolean.TRUE.equals(state.get("completed"));
        if (!current && finished && i + 1 < size) return new Cursor(i + 1, 0, false, false);
        boolean end = finished && i == size - 1;
        int saved = state.get("ms") instanceof Integer ? (Integer) state.get("ms") : 0;
        int ms = end ? durations[i] : Math.max(0, Math.min(saved, durations[i] - 1));
        return new Cursor(i, ms, end, current);
    }

    static final class Cue {
        final String id, text;
        final int paragraph, startMs, endMs;

        Cue(JSONObject item) throws JSONException {
            id = required(item.opt("id"));
            text = required(item.opt("text"));
            double group = number(item.opt("paragraph"));
            if (group != (int) group) throw new JSONException("Invalid paragraph");
            paragraph = (int) group;
            startMs = millis(number(item.opt("start")));
            endMs = millis(number(item.opt("end")));
        }

        private static double number(Object value) throws JSONException {
            if (!(value instanceof Number)) throw new JSONException("Expected cue number");
            return ((Number) value).doubleValue();
        }

        private static int millis(double seconds) throws JSONException {
            if (!Double.isFinite(seconds) || seconds < 0 || seconds * 1000 > Integer.MAX_VALUE) {
                throw new JSONException("Invalid cue time");
            }
            return (int) Math.round(seconds * 1000);
        }
    }

    static final class Source {
        final String title, url;

        Source(String title, String url) {
            this.title = title;
            this.url = url;
        }

        boolean canOpen() {
            try {
                URI uri = URI.create(url);
                return "https".equalsIgnoreCase(uri.getScheme()) && uri.getHost() != null
                        && uri.getUserInfo() == null;
            } catch (IllegalArgumentException invalidUrl) {
                return false;
            }
        }
    }

    private static String required(Object value) throws JSONException {
        if (!(value instanceof String) || ((String) value).trim().isEmpty()) {
            throw new JSONException("Missing reading text");
        }
        return (String) value;
    }

    static final class Reading {
        final List<Cue> cues;
        final List<String> notes;
        final List<Source> sources;

        Reading(JSONObject track, int durationMs) throws JSONException {
            List<Cue> sentences = new ArrayList<>();
            HashSet<String> ids = new HashSet<>();
            JSONArray timings = track.getJSONArray("cues");
            int previousEnd = 0, paragraph = -1;
            for (int i = 0; i < timings.length(); i++) {
                Cue cue = new Cue(timings.getJSONObject(i));
                if (!ids.add(cue.id) || cue.paragraph < 0 || cue.paragraph < paragraph
                        || cue.paragraph > paragraph + 1 || cue.startMs != previousEnd
                        || cue.endMs <= cue.startMs) {
                    throw new JSONException("Invalid cue order");
                }
                sentences.add(cue);
                previousEnd = cue.endMs;
                paragraph = cue.paragraph;
            }
            if (sentences.isEmpty() || previousEnd != durationMs) {
                throw new JSONException("Cue duration does not match audio");
            }
            cues = Collections.unmodifiableList(sentences);

            List<String> explanations = new ArrayList<>();
            JSONArray bullets = track.optJSONArray("deconstruct");
            for (int i = 0; bullets != null && i < bullets.length(); i++) {
                explanations.add(required(bullets.opt(i)));
            }
            notes = Collections.unmodifiableList(explanations);
            List<Source> references = new ArrayList<>();
            JSONArray links = track.optJSONArray("sources");
            for (int i = 0; links != null && i < links.length(); i++) {
                JSONObject link = links.getJSONObject(i);
                references.add(new Source(required(link.opt("title")), required(link.opt("url"))));
            }
            sources = Collections.unmodifiableList(references);
        }

        // Boundaries belong to the incoming sentence. Keep the last sentence at natural end.
        int cueAt(int ms) {
            int low = 0, high = cues.size() - 1;
            while (low < high) {
                int mid = (low + high) >>> 1;
                if (ms < cues.get(mid).endMs) high = mid;
                else low = mid + 1;
            }
            return low;
        }
    }
}
