package org.conceptradio.pilot;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.content.res.AssetFileDescriptor;
import android.graphics.drawable.Icon;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaMetadata;
import android.media.MediaPlayer;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.util.Log;

import java.io.IOException;

/** One main-looper owner for the player, media controls and UI snapshot. */
public final class PlaybackService extends Service {
    public static volatile boolean alive;
    private static final String TAG = "RadioPilot";
    private static final String CHANNEL = "radio_playback";
    private static final int NOTICE = 31;
    private final Handler main = new Handler(Looper.getMainLooper());
    private final AudioAttributes speech = new AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_MEDIA)
            .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build();
    private Queue queue;
    private SharedPreferences prefs;
    private MediaSession session;
    private NotificationManager notifications;
    private AudioManager audio;
    private AudioFocusRequest focus;
    private AudioManager.OnAudioFocusChangeListener focusListener;
    private PowerManager.WakeLock loading;
    private MediaPlayer player, following;
    private boolean chained;
    private int index, ms;
    private boolean started, seeking, completed, foreground, hasNotice, interrupted, stopped;
    private PendingIntent openApp;
    private String error = "";

    private final BroadcastReceiver noisy = new BroadcastReceiver() {
        @Override public void onReceive(Context context, Intent intent) {
            if (AudioManager.ACTION_AUDIO_BECOMING_NOISY.equals(intent.getAction())
                    && (player != null || interrupted)) command("PAUSE", 0);
        }
    };
    private final MediaSession.Callback controls = new MediaSession.Callback() {
        @Override public void onPlay() { command("PLAY", 0); }
        @Override public void onPause() { command("PAUSE", 0); }
        @Override public void onStop() { command("STOP", 0); }
        @Override public void onSkipToNext() { command("NEXT", 0); }
        @Override public void onSkipToPrevious() { command("PREV", 0); }
        @Override public void onSeekTo(long pos) {
            command("SEEK", (int) Math.max(0, Math.min(Integer.MAX_VALUE, pos)));
        }
    };

    @Override public void onCreate() {
        super.onCreate();
        prefs = getSharedPreferences("player", MODE_PRIVATE);
        notifications = getSystemService(NotificationManager.class);
        notifications.createNotificationChannel(new NotificationChannel(
                CHANNEL, "概念电台播放", NotificationManager.IMPORTANCE_LOW));
        audio = getSystemService(AudioManager.class);
        loading = getSystemService(PowerManager.class).newWakeLock(
                PowerManager.PARTIAL_WAKE_LOCK, "RadioPilot:prepare");
        loading.setReferenceCounted(false);
        session = new MediaSession(this, TAG);
        session.setCallback(controls, main);
        Intent launch = getPackageManager().getLaunchIntentForPackage(getPackageName());
        if (launch != null) {
            openApp = PendingIntent.getActivity(this, 0, launch,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            session.setSessionActivity(openApp);
        }
        IntentFilter filter = new IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY);
        if (Build.VERSION.SDK_INT >= 33) registerReceiver(noisy, filter, RECEIVER_NOT_EXPORTED);
        else registerReceiver(noisy, filter);
        try {
            queue = Queue.load(this);
            if (queue == null || queue.size < 1) throw new IllegalStateException("Empty queue");
            Queue.Cursor saved = queue.restore(prefs.getAll());
            index = saved.index;
            completed = saved.completed;
            ms = saved.ms;
        } catch (RuntimeException e) {
            Log.e(TAG, "Queue unavailable", e);
            queue = null;
            error = "无法读取播放列表";
        }
        publish();
        alive = true;
    }

    @Override public IBinder onBind(Intent intent) { return null; }

    @Override public int onStartCommand(Intent intent, int flags, int startId) {
        String action = intent == null ? null : intent.getAction();
        stopped = false;
        command(action, "SELECT".equals(action) ? intent.getIntExtra("index", -1)
                : "SEEK".equals(action) ? intent.getIntExtra("ms", ms) : 0);
        return START_NOT_STICKY;
    }

    private int duration() { return Math.max(1, queue.durationMs(index)); }
    private int clamp(int value) { return Math.max(0, Math.min(value, duration() - 1)); }

    private void command(String action, int value) {
        if (stopped) return;
        try {
            // PLAY and SELECT may arrive via startForegroundService. Promote
            // even on an invalid selection, before requesting audio focus.
            if ("PLAY".equals(action) || "SELECT".equals(action)) promote();
            if (queue == null || "STOP".equals(action)) {
                stopped = true;
                pause(false);
                session.setActive(false);
                removeNotice();
                stopSelf();
                return;
            }
            switch (action == null ? "" : action) {
                case "PLAY":
                    if (player == null) move(completed ? 0 : index, completed ? 0 : ms, true);
                    break;
                case "SELECT":
                    if (value >= 0 && value < queue.size) move(value, 0, true);
                    break;
                case "PAUSE": pause(false); return;
                case "NEXT":
                    if (index + 1 < queue.size) move(index + 1, 0, player != null);
                    break;
                case "PREV": move(Math.max(0, index - 1), 0, player != null); break;
                case "SEEK":
                    if (started) {
                        ms = clamp(value);
                        seeking = true;
                        player.seekTo(ms, MediaPlayer.SEEK_CLOSEST);
                    } else move(index, value, player != null);
                    break;
                default: break;
            }
            sample();
            publish();
        } catch (RuntimeException | IOException e) {
            fail("无法播放，请重试", e);
        }
    }

    // Replacing the player also invalidates any pending prepare, seek,
    // completion or error callbacks belonging to the previous selection.
    private void move(int target, int position, boolean play) throws IOException {
        releasePlayer();
        if (!play || interrupted) abandonFocus();
        index = target;
        ms = clamp(position);
        completed = false;
        error = "";
        if (!play) return;
        if (!foreground) promote();
        if (!takeFocus()) {
            fail("无法获取音频焦点，请稍后重试", null);
            return;
        }
        // Bound the gap between the old player's wake lock and the new one.
        loading.acquire(15000);
        main.postDelayed(timeout, 12000);
        MediaPlayer p = new MediaPlayer();
        player = p;
        prepare(p, index);
    }

    // Prepare exactly one local file ahead. Manual changes release both players.
    private void prepare(MediaPlayer p, int target) throws IOException {
        p.setAudioAttributes(speech);
        p.setWakeMode(this, PowerManager.PARTIAL_WAKE_LOCK);
        p.setOnErrorListener(new MediaPlayer.OnErrorListener() {
            @Override public boolean onError(MediaPlayer source, int what, int extra) {
                if (source == following) discardNext();
                else if (source == player) fail("音频播放失败 (" + what + "/" + extra + ")", null);
                return true;
            }
        });
        p.setOnPreparedListener(new MediaPlayer.OnPreparedListener() {
            @Override public void onPrepared(MediaPlayer source) {
                if (source == following) {
                    try {
                        player.setNextMediaPlayer(source);
                        chained = true;
                    } catch (RuntimeException e) {
                        Log.w(TAG, "Could not chain next track", e);
                        discardNext();
                    }
                    return;
                }
                if (source != player) return;
                try {
                    ms = Math.min(ms, Math.max(0, source.getDuration() - 1));
                    if (ms > 0) source.seekTo(ms, MediaPlayer.SEEK_CLOSEST);
                    else startReady(source);
                } catch (RuntimeException e) {
                    fail("无法定位录音", e);
                }
            }
        });
        p.setOnSeekCompleteListener(new MediaPlayer.OnSeekCompleteListener() {
            @Override public void onSeekComplete(MediaPlayer source) {
                if (source != player) return;
                seeking = false;
                if (!started) startReady(source);
            }
        });
        p.setOnCompletionListener(new MediaPlayer.OnCompletionListener() {
            @Override public void onCompletion(MediaPlayer source) { finishTrack(source); }
        });
        try (AssetFileDescriptor fd = getAssets().openFd(queue.path(target))) {
            p.setDataSource(fd.getFileDescriptor(), fd.getStartOffset(), fd.getLength());
        }
        p.prepareAsync();
    }

    private final Runnable timeout = new Runnable() {
        @Override public void run() { fail("音频准备超时", null); }
    };
    private void startReady(MediaPlayer source) {
        if (source != player || started) return;
        try {
            source.start();
            checkStart(source);
        } catch (RuntimeException e) {
            fail("无法启动播放", e);
        }
    }

    private void checkStart(MediaPlayer source) {
        if (source != player || started) return;
        try {
            if (!player.isPlaying()) {
                main.postDelayed(new Runnable() {
                    @Override public void run() { checkStart(source); }
                }, 50);
                return;
            }
            started = true;
            Log.i("RadioPilot", "START index=" + index);
            endLoading();
            sample();
            publish();
            main.postDelayed(tick, 1000);
            if (index + 1 < queue.size) {
                try {
                    following = new MediaPlayer();
                    prepare(following, index + 1);
                } catch (IOException | RuntimeException e) {
                    Log.w(TAG, "Next file unavailable, retry at boundary", e);
                    discardNext();
                }
            }
        } catch (RuntimeException e) {
            fail("无法确认播放状态", e);
        }
    }

    private void finishTrack(MediaPlayer source) {
        if (source != player) return;
        if (!started) {
            fail("录音未能正常起播", null);
            return;
        }
        Log.i("RadioPilot", "END index=" + index);
        try {
            if (chained && following != null) {
                // The platform starts the linked player. Never call start() twice.
                main.removeCallbacks(tick);
                player = following;
                following = null;
                started = seeking = chained = false;
                index++;
                ms = 0;
                source.release();
                loading.acquire(15000);
                main.postDelayed(timeout, 12000);
                checkStart(player);
            } else if (index + 1 < queue.size) {
                move(index + 1, 0, true);
            } else {
                releasePlayer();
                abandonFocus();
                completed = true;
                ms = duration();
            }
            publish();
        } catch (RuntimeException | IOException e) {
            fail("无法打开下一篇", e);
        }
    }

    private void sample() {
        if (started && !seeking) ms = clamp(player.getCurrentPosition());
    }
    private final Runnable tick = new Runnable() {
        @Override public void run() {
            if (!started) return;
            try {
                sample();
                save();
                updateSessionState();
                main.postDelayed(this, 1000);
            } catch (RuntimeException e) {
                fail("播放中断", e);
            }
        }
    };

    private boolean takeFocus() {
        if (focus != null) return true;
        AudioManager.OnAudioFocusChangeListener listener = new AudioManager.OnAudioFocusChangeListener() {
            @Override public void onAudioFocusChange(int change) {
                if (focusListener != this) return;
                if (change == AudioManager.AUDIOFOCUS_GAIN) {
                    if (interrupted) {
                        interrupted = false;
                        command("PLAY", 0);
                    }
                } else if (change == AudioManager.AUDIOFOCUS_LOSS) {
                    command("PAUSE", 0);
                } else if (change == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT
                        || change == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK) {
                    if (player != null) pause(true);
                }
            }
        };
        AudioFocusRequest request = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
                .setAudioAttributes(speech).setWillPauseWhenDucked(true)
                .setOnAudioFocusChangeListener(listener, main).build();
        if (audio.requestAudioFocus(request) != AudioManager.AUDIOFOCUS_REQUEST_GRANTED) return false;
        focus = request;
        focusListener = listener;
        return true;
    }

    private void abandonFocus() {
        interrupted = false;
        if (focus != null) {
            AudioFocusRequest old = focus;
            focus = null;
            focusListener = null;
            audio.abandonAudioFocusRequest(old);
        }
    }
    private void pause(boolean transientLoss) {
        try { sample(); } catch (IllegalStateException e) { Log.w(TAG, "Last position unavailable", e); }
        releasePlayer();
        if (transientLoss) interrupted = true;
        else abandonFocus();
        publish();
    }
    private void endLoading() {
        main.removeCallbacks(timeout);
        if (loading.isHeld()) loading.release();
    }
    private void discardNext() {
        MediaPlayer next = following;
        following = null;
        if (chained && player != null) {
            try { player.setNextMediaPlayer(null); }
            catch (RuntimeException e) { Log.w(TAG, "Unable to unlink next track", e); }
        }
        chained = false;
        if (next != null) next.release();
    }
    private void releasePlayer() {
        discardNext();
        main.removeCallbacks(tick);
        endLoading();
        MediaPlayer old = player;
        player = null;
        started = seeking = false;
        if (old != null) old.release();
    }
    private void fail(String message, Throwable cause) {
        Log.e(TAG, message + " index=" + index, cause);
        releasePlayer();
        abandonFocus();
        error = message;
        publish();
    }

    private void save() {
        prefs.edit().putString("version", queue == null ? "" : queue.version)
                .putString("identity", queue == null ? "" : queue.identity(index))
                .putInt("index", index).putInt("ms", ms).putBoolean("playing", started)
                .putBoolean("completed", completed).putString("error", error).apply();
    }
    private void updateSessionState() {
        long actions = PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PAUSE
                | PlaybackState.ACTION_PLAY_PAUSE | PlaybackState.ACTION_SEEK_TO
                | PlaybackState.ACTION_STOP | PlaybackState.ACTION_SKIP_TO_PREVIOUS;
        if (index + 1 < queue.size) actions |= PlaybackState.ACTION_SKIP_TO_NEXT;
        int state = !error.isEmpty() ? PlaybackState.STATE_ERROR
                : started ? PlaybackState.STATE_PLAYING : player != null ? PlaybackState.STATE_BUFFERING
                : completed || stopped ? PlaybackState.STATE_STOPPED : PlaybackState.STATE_PAUSED;
        PlaybackState.Builder builder = new PlaybackState.Builder().setActions(actions)
                .setState(state, ms, started ? 1f : 0f);
        if (!error.isEmpty()) builder.setErrorMessage(error);
        session.setPlaybackState(builder.build());
    }
    private void publish() {
        save();
        if (queue != null) {
            session.setMetadata(new MediaMetadata.Builder()
                    .putString(MediaMetadata.METADATA_KEY_MEDIA_ID, queue.key(index))
                    .putString(MediaMetadata.METADATA_KEY_TITLE, queue.title(index))
                    .putString(MediaMetadata.METADATA_KEY_ARTIST, "概念电台")
                    .putLong(MediaMetadata.METADATA_KEY_DURATION, duration()).build());
            updateSessionState();
            if (!stopped && hasNotice) session.setActive(true);
        }
        if (hasNotice && !stopped) notifications.notify(NOTICE, notice());
        if (foreground && player == null && !interrupted) {
            stopForeground(STOP_FOREGROUND_DETACH);
            foreground = false;
        }
    }

    private Notification.Action button(int icon, String title, String action) {
        Intent intent = new Intent(this, PlaybackService.class).setAction(action);
        int flags = PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT;
        PendingIntent pending = "PLAY".equals(action)
                ? PendingIntent.getForegroundService(this, 0, intent, flags)
                : PendingIntent.getService(this, 0, intent, flags);
        return new Notification.Action.Builder(Icon.createWithResource(this, icon), title, pending).build();
    }
    private Notification notice() {
        boolean active = player != null;
        Notification.Builder builder = new Notification.Builder(this, CHANNEL)
                .setSmallIcon(android.R.drawable.ic_media_play)
                .setContentTitle(queue == null ? "概念电台" : queue.title(index))
                .setContentText(!error.isEmpty() ? error : completed ? "本组已结束"
                        : started ? "正在播放" : active ? "正在准备" : "已暂停")
                .setCategory(Notification.CATEGORY_TRANSPORT).setOnlyAlertOnce(true)
                .setVisibility(Notification.VISIBILITY_PUBLIC).setOngoing(active).setShowWhen(false)
                .setStyle(new Notification.MediaStyle().setMediaSession(session.getSessionToken())
                        .setShowActionsInCompactView(0, 1, 2))
                .addAction(button(android.R.drawable.ic_media_previous, "上一篇", "PREV"))
                .addAction(active ? button(android.R.drawable.ic_media_pause, "暂停", "PAUSE")
                        : button(android.R.drawable.ic_media_play, "播放", "PLAY"))
                .addAction(button(android.R.drawable.ic_media_next, "下一篇", "NEXT"))
                .addAction(button(android.R.drawable.ic_menu_close_clear_cancel, "停止", "STOP"));
        if (openApp != null) builder.setContentIntent(openApp);
        return builder.build();
    }
    private void promote() {
        Notification n = notice();
        if (Build.VERSION.SDK_INT >= 29) {
            startForeground(NOTICE, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        } else startForeground(NOTICE, n);
        foreground = hasNotice = true;
    }
    private void removeNotice() {
        if (foreground) stopForeground(STOP_FOREGROUND_REMOVE);
        if (hasNotice) notifications.cancel(NOTICE);
        foreground = hasNotice = false;
    }
    @Override public void onDestroy() {
        stopped = true;
        alive = false;
        main.removeCallbacksAndMessages(null);
        try { sample(); } catch (IllegalStateException e) { Log.w(TAG, "Last position unavailable", e); }
        releasePlayer();
        abandonFocus();
        save();
        unregisterReceiver(noisy);
        session.release();
        removeNotice();
        super.onDestroy();
    }
}
