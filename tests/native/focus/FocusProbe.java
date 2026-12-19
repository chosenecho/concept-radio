package org.conceptradio.focusprobe;

import android.app.Activity;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.util.Log;

// A separate foreground app exercises system focus arbitration without playing audio.
public final class FocusProbe extends Activity {
    private AudioFocusRequest request;

    @Override protected void onResume() {
        super.onResume();
        int gain = getIntent().getIntExtra("gain", AudioManager.AUDIOFOCUS_GAIN_TRANSIENT);
        request = new AudioFocusRequest.Builder(gain)
                .setAudioAttributes(new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_MEDIA).build())
                .setOnAudioFocusChangeListener(change -> Log.i("FocusProbe", "change=" + change))
                .build();
        int result = getSystemService(AudioManager.class).requestAudioFocus(request);
        Log.i("FocusProbe", "gain=" + gain + " result=" + result);
    }

    @Override protected void onPause() {
        if (request != null) {
            int result = getSystemService(AudioManager.class).abandonAudioFocusRequest(request);
            Log.i("FocusProbe", "release=" + result);
            request = null;
        }
        super.onPause();
    }
}
