package org.conceptradio.pilot;

import android.Manifest;
import android.app.Activity;
import android.app.NotificationManager;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.res.ColorStateList;
import android.content.res.Configuration;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.ColorFilter;
import android.graphics.Insets;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.PixelFormat;
import android.graphics.Typeface;
import android.graphics.drawable.Drawable;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.RippleDrawable;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.text.TextUtils;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.widget.ImageButton;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.SeekBar;
import android.widget.TextView;
import android.widget.Toast;

import java.util.Locale;
import java.util.Map;

/** All media and persistence belong to PlaybackService. Opening this screen is passive. */
public final class MainActivity extends Activity {
    private static final int MATCH = ViewGroup.LayoutParams.MATCH_PARENT;
    private static final int WRAP = ViewGroup.LayoutParams.WRAP_CONTENT;
    private static final int REQUEST_NOTIFICATIONS = 41;
    private static final String BRAND = "概念电台";
    private final Handler ui = new Handler(Looper.getMainLooper());
    private Queue queue;
    private SharedPreferences player;
    private int paper, ink, muted, rust, teal, rule, tint;
    private boolean dark, compact;
    private TextView masthead, title, status, error, elapsed, duration, nextButton;
    private TextView readingToggle, returnToCue;
    private ImageView mark;
    private ReadingPanel reader;
    private ListeningArt art;
    private android.window.OnBackInvokedCallback readerBack;
    private ImageButton play, notifications;
    private ScrollView scroll;
    private SeekBar seek;
    private LinearLayout[] rows;
    private TextView[] numbers, names;
    private int index = -1, shownMs = -1, dragIndex = -1;
    private boolean playing, completed, dragging;
    private String lastError;

    private final Runnable poll = new Runnable() {
        @Override public void run() {
            refresh();
            ui.postDelayed(this, 350);
        }
    };

    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        Configuration config = getResources().getConfiguration();
        dark = (config.uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
        compact = config.screenHeightDp < 540;
        paper = dark ? 0xff172521 : 0xfffbf7ec;
        ink = dark ? 0xfff8efda : 0xff212f2c;
        muted = dark ? 0xffb3bbad : 0xff696559;
        rust = dark ? 0xffff9673 : 0xffad361c;
        teal = dark ? 0xff83d1c4 : 0xff206965;
        rule = dark ? 0xff46544d : 0xffd6d0c0;
        tint = dark ? 0xff372f28 : 0xfff5e7da;
        LinearLayout root = column();
        root.setBackgroundColor(paper);
        // Install the decor before asking Android for its insets controller.
        setContentView(root);
        configureWindow(root);
        player = getSharedPreferences("player", MODE_PRIVATE);
        try {
            queue = Queue.load(this);
            if (queue.size < 1) throw new IllegalStateException();
        } catch (RuntimeException invalidCatalog) {
            queue = null;
            root.setGravity(Gravity.CENTER);
            root.addView(label("节目目录无法读取，请检查安装包。", 17, ink, false));
            return;
        }
        root.addView(header(), MATCH, WRAP);
        root.addView(line(), MATCH, dp(1));
        error = label("", 14, rust, false);
        error.setGravity(Gravity.CENTER);
        error.setPadding(dp(12), dp(4), dp(12), dp(4));
        error.setMaxLines(2);
        error.setEllipsize(TextUtils.TruncateAt.END);
        error.setAccessibilityLiveRegion(View.ACCESSIBILITY_LIVE_REGION_POLITE);
        error.setVisibility(View.GONE);
        root.addView(error, MATCH, WRAP);

        scroll = new ScrollView(this);
        scroll.setVerticalScrollBarEnabled(false);
        scroll.setOverScrollMode(View.OVER_SCROLL_IF_CONTENT_SCROLLS);
        scroll.addView(playlist(), MATCH, WRAP);
        scroll.setOnScrollChangeListener(new View.OnScrollChangeListener() {
            @Override public void onScrollChange(View v, int x, int y, int oldX, int oldY) {
                updateMasthead();
            }
        });
        root.addView(scroll, new LinearLayout.LayoutParams(MATCH, 0, 1));
        reader = new ReadingPanel(this, queue, new ReadingPanel.OnSeek() {
            @Override public void seek(int track, int ms) { seekTo(track, ms); }
        }, ink, muted, rust, tint);
        root.addView(reader, new LinearLayout.LayoutParams(MATCH, 0, 1));
        root.addView(line(), MATCH, dp(1));
        root.addView(transport(), MATCH, WRAP);
        refresh();
        if (saved != null && queue.version.equals(saved.getString("reading.version"))
                && queue.reading(index) != null) {
            showReading(true);
            if (queue.key(index).equals(saved.getString("reading.key"))) reader.restorePosition(saved);
        }
    }

    @Override protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        if (readingOpen()) {
            out.putString("reading.version", queue.version);
            out.putString("reading.key", queue.key(index));
            reader.savePosition(out);
        }
    }

    private boolean readingOpen() {
        return reader != null && reader.getVisibility() == View.VISIBLE;
    }

    private void showReading(boolean open) {
        if (open == readingOpen() || (open && queue.reading(index) == null)) return;
        int home = open ? View.GONE : View.VISIBLE;
        mark.setVisibility(home);
        masthead.setVisibility(home);
        notifications.setVisibility(home);
        scroll.setVisibility(home);
        if (art != null) art.sync(index, Math.max(0, shownMs), playing && !open);
        returnToCue.setVisibility(open ? View.VISIBLE : View.GONE);
        reader.setVisibility(open ? View.VISIBLE : View.GONE);
        String action = open ? "收起全文" : "展开全文";
        readingToggle.setText(action);
        readingToggle.setContentDescription(action);
        if (open) {
            reader.sync(index, Math.max(0, shownMs));
            reader.follow();
        }
        if (Build.VERSION.SDK_INT >= 33) {
            if (open) {
                readerBack = new android.window.OnBackInvokedCallback() {
                    @Override public void onBackInvoked() { showReading(false); }
                };
                getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                        android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, readerBack);
            } else {
                getOnBackInvokedDispatcher().unregisterOnBackInvokedCallback(readerBack);
                readerBack = null;
            }
        }
    }

    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() {
        if (readingOpen()) showReading(false);
        else super.onBackPressed();
    }

    @SuppressWarnings("deprecation")
    private void configureWindow(View root) {
        Window window = getWindow();
        window.setStatusBarColor(Color.TRANSPARENT);
        window.setNavigationBarColor(Color.TRANSPARENT);
        if (Build.VERSION.SDK_INT >= 30) {
            window.setDecorFitsSystemWindows(false);
            WindowInsetsController controller = window.getInsetsController();
            int light = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                    | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
            if (controller != null) controller.setSystemBarsAppearance(dark ? 0 : light, light);
        } else {
            int flags = View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION;
            if (!dark) flags |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
            window.getDecorView().setSystemUiVisibility(flags);
        }
        root.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
            @Override public WindowInsets onApplyWindowInsets(View v, WindowInsets insets) {
                if (Build.VERSION.SDK_INT >= 30) {
                    Insets bars = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                    v.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                } else {
                    v.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
                            insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
                }
                return insets;
            }
        });
    }

    private View header() {
        LinearLayout bar = row();
        bar.setPadding(dp(19), 0, dp(9), 0);
        bar.setMinimumHeight(dp(compact ? 48 : 56));
        mark = new ImageView(this);
        mark.setImageDrawable(new Symbol("book", rust, 30));
        bar.addView(mark, dp(32), dp(36));
        masthead = label(BRAND, 19, ink, true);
        masthead.setPadding(dp(8), 0, dp(6), 0);
        masthead.setSingleLine();
        masthead.setEllipsize(TextUtils.TruncateAt.END);
        masthead.setMinimumHeight(dp(48));
        masthead.setGravity(Gravity.CENTER_VERTICAL);
        masthead.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) { scroll.smoothScrollTo(0, 0); }
        });
        bar.addView(masthead, new LinearLayout.LayoutParams(0, WRAP, 1));
        returnToCue = label("回到当前句", 14, teal, false);
        returnToCue.setContentDescription("回到当前句");
        returnToCue.setGravity(Gravity.CENTER_VERTICAL);
        returnToCue.setMinimumHeight(dp(48));
        returnToCue.setFocusable(true);
        returnToCue.setBackground(ripple(0, 16));
        returnToCue.setVisibility(View.GONE);
        returnToCue.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) { reader.follow(); }
        });
        bar.addView(returnToCue, new LinearLayout.LayoutParams(0, WRAP, 1));
        readingToggle = label("展开全文", 14, rust, false);
        readingToggle.setContentDescription("展开全文");
        readingToggle.setGravity(Gravity.CENTER);
        readingToggle.setMinimumHeight(dp(48));
        readingToggle.setPadding(dp(10), 0, dp(10), 0);
        readingToggle.setBackground(ripple(0, 16));
        readingToggle.setFocusable(true);
        readingToggle.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) {
                boolean open = !readingOpen();
                refresh();
                showReading(open);
            }
        });
        bar.addView(readingToggle);
        notifications = new ImageButton(this);
        notifications.setBackground(ripple(0, 24));
        notifications.setPadding(0, 0, 0, 0);
        notifications.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) { notificationOptions(); }
        });
        bar.addView(notifications, dp(48), dp(48));
        return bar;
    }

    private View playlist() {
        LinearLayout body = column();
        body.setPadding(dp(16), dp(12), dp(16), dp(20));
        int h = getResources().getConfiguration().screenHeightDp;
        Landscape landscape = new Landscape();
        art = ListeningArt.create(this, landscape);
        if (art != null) {
            int w = Math.min(360, getResources().getConfiguration().screenWidthDp - 32);
            int width = dp(Math.min(w, (int)(h * .512f)));
            LinearLayout.LayoutParams size = new LinearLayout.LayoutParams(width, width * 5 / 8);
            size.gravity = Gravity.CENTER_HORIZONTAL;
            body.addView(art, size);
        } else {
            body.addView(landscape, MATCH, dp(compact ? 60 : Math.min(158, Math.max(84, h / 6))));
        }
        status = label("", 14, rust, false);
        status.setGravity(Gravity.CENTER);
        status.setPadding(0, dp(12), 0, dp(3));
        body.addView(status, MATCH, WRAP);
        title = label("", compact ? 23 : 29, ink, true);
        title.setGravity(Gravity.CENTER);
        title.setPadding(dp(4), 0, dp(4), dp(20));
        if (Build.VERSION.SDK_INT >= 28) title.setAccessibilityHeading(true);
        body.addView(title, MATCH, WRAP);

        long total = 0;
        for (int i = 0; i < queue.size; i++) total += queue.durationMs(i);
        LinearLayout heading = row();
        heading.setPadding(dp(8), dp(7), dp(8), dp(10));
        TextView section = label("选集", 18, ink, true);
        if (Build.VERSION.SDK_INT >= 28) section.setAccessibilityHeading(true);
        heading.addView(section, new LinearLayout.LayoutParams(0, WRAP, 1));
        if (queue.size > 6) {
            TextView locate = label("定位当前", 14, teal, false);
            locate.setContentDescription("定位当前篇");
            locate.setMinimumHeight(dp(48));
            locate.setGravity(Gravity.CENTER);
            locate.setFocusable(true);
            locate.setPadding(dp(10), 0, dp(10), 0);
            locate.setBackground(ripple(0, 16));
            locate.setOnClickListener(new View.OnClickListener() {
                @Override public void onClick(View v) {
                    if (index < 0) return;
                    View item = rows[index];
                    int center = item.getTop() - (scroll.getHeight() - item.getHeight()) / 2;
                    if (item.getTop() < scroll.getScrollY() ||
                            item.getBottom() > scroll.getScrollY() + scroll.getHeight()) {
                        scroll.smoothScrollTo(0, Math.max(0, center));
                    }
                    item.requestFocus();
                }
            });
            heading.addView(locate);
        }
        heading.addView(label(queue.size + " 篇  ·  " + time(total), 14, muted, false));
        body.addView(heading, MATCH, WRAP);
        rows = new LinearLayout[queue.size];
        numbers = new TextView[queue.size];
        names = new TextView[queue.size];
        for (int i = 0; i < queue.size; i++) {
            final int choice = i;
            LinearLayout item = rows[i] = row();
            item.setMinimumHeight(dp(56));
            item.setPadding(dp(10), dp(9), dp(10), dp(9));
            numbers[i] = label(String.format(Locale.ROOT, "%02d", i + 1), 14, muted, false);
            item.addView(numbers[i]);
            names[i] = label(queue.title(i), 16, ink, false);
            names[i].setPadding(dp(14), 0, dp(8), 0);
            item.addView(names[i], new LinearLayout.LayoutParams(0, WRAP, 1));
            item.addView(label(time(queue.durationMs(i)), 13, muted, false));
            item.setContentDescription("第" + (i + 1) + "篇，" + queue.title(i) + "，" + time(queue.durationMs(i)));
            item.setBackground(ripple(0, 12));
            item.setFocusable(true);
            item.setOnClickListener(new View.OnClickListener() {
                @Override public void onClick(View v) {
                    if (send("SELECT", choice)) scroll.scrollTo(0, 0);
                }
            });
            body.addView(item, MATCH, WRAP);
        }
        return body;
    }

    private View transport() {
        LinearLayout dock = column();
        dock.setPadding(dp(18), 0, dp(18), dp(compact ? 4 : 14));
        LinearLayout track = row();
        elapsed = label("00:00", 13, ink, false);
        duration = label("00:00", 13, muted, false);
        elapsed.setTypeface(Typeface.MONOSPACE);
        duration.setTypeface(Typeface.MONOSPACE);
        track.addView(elapsed);
        seek = new SeekBar(this);
        seek.setContentDescription("播放进度");
        seek.setProgressTintList(ColorStateList.valueOf(rust));
        seek.setProgressBackgroundTintList(ColorStateList.valueOf(rule));
        seek.setThumbTintList(ColorStateList.valueOf(rust));
        seek.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
            @Override public void onStartTrackingTouch(SeekBar bar) {
                dragging = true;
                dragIndex = index;
            }
            @Override public void onProgressChanged(SeekBar bar, int ms, boolean fromUser) {
                if (!fromUser) return;
                elapsed.setText(time(ms));
                if (art != null && !readingOpen()) art.sync(index, ms, false);
                // Keyboard and accessibility actions have no touch start/stop.
                if (!dragging) seekTo(index, ms);
            }
            @Override public void onStopTrackingTouch(SeekBar bar) {
                dragging = false;
                seekTo(dragIndex, bar.getProgress());
            }
        });
        track.addView(seek, new LinearLayout.LayoutParams(0, dp(48), 1));
        track.addView(duration);
        dock.addView(track, MATCH, WRAP);
        LinearLayout controls = row();
        controls.addView(skip("上一篇", "PREV"), new LinearLayout.LayoutParams(0, WRAP, 1));
        play = new ImageButton(this);
        int size = compact ? 54 : 72;
        play.setPadding(0, 0, 0, 0);
        play.setBackground(ripple(rust, size / 2));
        play.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) {
                refresh();
                send(playing ? "PAUSE" : "PLAY", 0);
            }
        });
        controls.addView(play, dp(size), dp(size));
        nextButton = skip("下一篇", "NEXT");
        controls.addView(nextButton, new LinearLayout.LayoutParams(0, WRAP, 1));
        dock.addView(controls, MATCH, WRAP);
        return dock;
    }

    private TextView skip(String text, String action) {
        TextView button = label(text, 14, ink, false);
        button.setContentDescription(text);
        button.setGravity(Gravity.CENTER);
        button.setMinimumHeight(dp(48));
        button.setPadding(0, dp(4), 0, dp(4));
        button.setBackground(ripple(0, 16));
        button.setFocusable(true);
        if (!compact) {
            button.setCompoundDrawablesWithIntrinsicBounds(null, new Symbol(action, ink, 26), null, null);
            button.setCompoundDrawablePadding(dp(3));
        }
        button.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) { send(action, 0); }
        });
        return button;
    }

    private void seekTo(int track, int ms) {
        shownMs = -1;
        if (track == queue.restore(player.getAll()).index) send("SEEK", ms);
        else refresh();
    }

    private boolean send(String action, int value) {
        Intent command = new Intent(this, PlaybackService.class).setAction(action);
        if ("SELECT".equals(action)) command.putExtra("index", value);
        if ("SEEK".equals(action)) command.putExtra("ms", value);
        try {
            if ("PLAY".equals(action) || "SELECT".equals(action)) startForegroundService(command);
            else startService(command);
            return true;
        } catch (IllegalStateException | SecurityException rejected) {
            Toast.makeText(this, "暂时无法控制播放，请回到应用后重试。", Toast.LENGTH_SHORT).show();
            return false;
        }
    }

    private void refresh() {
        Map<String, ?> state = player.getAll();
        Queue.Cursor cursor = queue.restore(state);
        int next = cursor.index;
        boolean active = cursor.current && PlaybackService.alive && Boolean.TRUE.equals(state.get("playing"));
        boolean ended = !active && cursor.completed;
        String message = cursor.current && state.get("error") instanceof String ? (String) state.get("error") : "";
        int length = Math.max(1, queue.durationMs(next));
        int ms = cursor.ms;
        boolean changed = index != next;
        if (changed) {
            if (index >= 0) markRow(index, false);
            index = next;
            markRow(index, true);
            title.setText(queue.title(index));
            boolean available = queue.reading(index) != null;
            if (!available) showReading(false);
            readingToggle.setVisibility(available ? View.VISIBLE : View.GONE);
            nextButton.setEnabled(index + 1 < queue.size);
            nextButton.setAlpha(nextButton.isEnabled() ? 1f : .42f);
            updateMasthead();
            if (dragging) dragIndex = -1;
        }
        if (changed || active != playing || ended != completed || !message.equals(lastError)
                || (shownMs > 0) != (ms > 0)) {
            playing = active;
            completed = ended;
            lastError = message;
            String cue = !message.isEmpty() ? "播放异常" : active ? "正在播放" : ended ? "本组已结束 · 从头重听"
                    : ms > 0 ? "继续收听" : "准备收听";
            status.setText("第 " + (index + 1) + " 篇   ·   " + cue);
            error.setText(message);
            error.setVisibility(message.isEmpty() ? View.GONE : View.VISIBLE);
            play.setContentDescription(active ? "暂停" : "播放");
            play.setImageDrawable(new Symbol(active ? "pause" : "play", paper, compact ? 26 : 34));
        }
        if (!dragging && (changed || ms != shownMs || seek.getMax() != length)) {
            shownMs = ms;
            seek.setMax(length);
            seek.setKeyProgressIncrement(Math.min(5000, Math.max(1000, length / 20)));
            seek.setProgress(ms);
            elapsed.setText(time(ms));
            duration.setText(time(length));
            if (Build.VERSION.SDK_INT >= 30) seek.setStateDescription(time(ms) + " / " + time(length));
        }
        if (readingOpen()) reader.sync(index, ms);
        if (art != null && !dragging) art.sync(index, ms, active && !readingOpen());
    }

    private void markRow(int i, boolean current) {
        rows[i].setSelected(current);
        rows[i].setBackground(ripple(current ? tint : 0, 12));
        numbers[i].setTextColor(current ? rust : muted);
        names[i].setTextColor(current ? rust : ink);
        names[i].setTypeface(Typeface.DEFAULT, current ? Typeface.BOLD : Typeface.NORMAL);
    }

    private void updateMasthead() {
        if (index < 0) return;
        boolean scrolled = scroll.getScrollY() > title.getBottom() - title.getHeight() / 2;
        String text = scrolled ? queue.title(index) : BRAND;
        if (!TextUtils.equals(masthead.getText(), text)) masthead.setText(text);
    }

    @Override protected void onResume() {
        super.onResume();
        if (queue == null) return;
        boolean enabled = getSystemService(NotificationManager.class).areNotificationsEnabled();
        notifications.setImageDrawable(new Symbol(enabled ? "bell" : "silent", muted, 24));
        notifications.setContentDescription(enabled ? "播放通知设置" : "开启播放通知");
        poll.run();
    }

    @Override protected void onPause() {
        ui.removeCallbacks(poll);
        if (art != null) art.sync(index, Math.max(0, shownMs), false);
        super.onPause();
    }

    @Override protected void onDestroy() {
        if (art != null) art.dispose();
        super.onDestroy();
    }

    private void notificationOptions() {
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)
                != PackageManager.PERMISSION_GRANTED
                && (!getPreferences(MODE_PRIVATE).getBoolean("asked", false)
                    || shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS))) {
            getPreferences(MODE_PRIVATE).edit().putBoolean("asked", true).apply();
            requestPermissions(new String[] {Manifest.permission.POST_NOTIFICATIONS}, REQUEST_NOTIFICATIONS);
            return;
        }
        Intent settings = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS)
                .putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName());
        if (settings.resolveActivity(getPackageManager()) != null) startActivity(settings);
        else Toast.makeText(this, "请在系统设置中管理播放通知。", Toast.LENGTH_SHORT).show();
    }

    private static String time(long ms) {
        long seconds = Math.max(0, ms) / 1000;
        return String.format(Locale.ROOT, "%02d:%02d", seconds / 60, seconds % 60);
    }

    private int dp(int size) { return Math.round(size * getResources().getDisplayMetrics().density); }

    private View line() {
        View divider = new View(this);
        divider.setBackgroundColor(rule);
        return divider;
    }

    private LinearLayout column() {
        LinearLayout layout = new LinearLayout(this);
        layout.setOrientation(LinearLayout.VERTICAL);
        return layout;
    }

    private LinearLayout row() {
        LinearLayout layout = new LinearLayout(this);
        layout.setGravity(Gravity.CENTER_VERTICAL);
        return layout;
    }

    private TextView label(String text, int sp, int color, boolean headline) {
        TextView view = new TextView(this);
        view.setText(text);
        view.setTextSize(sp);
        view.setTextColor(color);
        view.setIncludeFontPadding(false);
        if (headline) view.setTypeface(Typeface.SERIF, Typeface.BOLD);
        return view;
    }

    private Drawable ripple(int color, int radius) {
        GradientDrawable fill = new GradientDrawable();
        fill.setColor(color);
        fill.setCornerRadius(dp(radius));
        GradientDrawable mask = new GradientDrawable();
        mask.setColor(Color.WHITE);
        mask.setCornerRadius(dp(radius));
        return new RippleDrawable(ColorStateList.valueOf(dark ? 0x32ffffff : 0x24000000), fill, mask);
    }

    /** A fixed viewBox keeps the transport and the book mark crisp at every density. */
    private final class Symbol extends Drawable {
        private final String kind;
        private final int size;
        private final Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final Path path = new Path();

        Symbol(String kind, int color, int dpSize) {
            this.kind = kind;
            size = dp(dpSize);
            p.setColor(color);
            p.setStrokeCap(Paint.Cap.ROUND);
            p.setStrokeJoin(Paint.Join.ROUND);
        }

        @Override public int getIntrinsicWidth() { return size; }
        @Override public int getIntrinsicHeight() { return size; }
        @SuppressWarnings("deprecation")
        @Override public int getOpacity() { return PixelFormat.TRANSLUCENT; }
        @Override public void setAlpha(int alpha) { p.setAlpha(alpha); invalidateSelf(); }
        @Override public void setColorFilter(ColorFilter filter) { p.setColorFilter(filter); invalidateSelf(); }

        @Override public void draw(Canvas c) {
            int checkpoint = c.save();
            c.translate(getBounds().left, getBounds().top);
            c.scale(getBounds().width() / 40f, getBounds().height() / 40f);
            path.reset();
            p.setStyle(Paint.Style.FILL);
            switch (kind) {
                case "book":
                    for (int side = 0; side < 2; side++) {
                        path.reset();
                        path.moveTo(2, 12); path.quadTo(7, 12, 10, 15);
                        path.lineTo(10, 28); path.lineTo(18, 34);
                        path.quadTo(10, 29, 2, 29); path.close();
                        path.moveTo(12, 5); path.quadTo(16, 6, 19, 10);
                        path.lineTo(19, 32); path.lineTo(12, 26); path.close();
                        c.drawPath(path, p);
                        c.scale(-1, 1, 20, 20);
                    }
                    break;
                case "silent":
                case "bell":
                    p.setStyle(Paint.Style.STROKE);
                    p.setStrokeWidth(2.7f);
                    path.moveTo(6, 29); path.quadTo(10, 24, 10, 18);
                    path.cubicTo(10, 2, 30, 2, 30, 18);
                    path.quadTo(30, 24, 34, 29); path.close();
                    path.moveTo(17, 34); path.quadTo(20, 37, 23, 34);
                    path.moveTo(20, 6); path.lineTo(20, 4);
                    c.drawPath(path, p);
                    if ("silent".equals(kind)) c.drawLine(5, 5, 35, 35, p);
                    break;
                case "pause":
                    c.drawRoundRect(9, 6, 16, 34, 2, 2, p);
                    c.drawRoundRect(24, 6, 31, 34, 2, 2, p);
                    break;
                default:
                    if ("PREV".equals(kind)) c.scale(-1, 1, 20, 20);
                    if (!"play".equals(kind)) {
                        c.drawRoundRect(29, 6, 33, 34, 2, 2, p);
                        c.translate(-1, 3);
                        c.scale(.82f, .85f);
                    }
                    p.setStyle(Paint.Style.FILL_AND_STROKE);
                    p.setStrokeWidth(3.5f);
                    path.moveTo(10, 6); path.lineTo(34, 20); path.lineTo(10, 34); path.close();
                    c.drawPath(path, p);
            }
            c.restoreToCount(checkpoint);
        }
    }

    /** Paper-cut ridges and a broadcast tower. Decorative, independent of playback progress. */
    private final class Landscape extends View {
        private final Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final Path path = new Path();

        Landscape() {
            super(MainActivity.this);
            setImportantForAccessibility(IMPORTANT_FOR_ACCESSIBILITY_NO);
        }

        @Override protected void onDraw(Canvas c) {
            int checkpoint = c.save();
            float scale = Math.min(getWidth() / 320f, getHeight() / 108f);
            c.translate((getWidth() - 320 * scale) / 2, (getHeight() - 108 * scale) / 2);
            c.scale(scale, scale);
            p.setStyle(Paint.Style.FILL);
            p.setColor(rust);
            p.setAlpha(32);
            c.drawCircle(196, 54, 45, p);
            p.setAlpha(225);
            c.drawCircle(196, 54, 33, p);
            p.setColor(paper);
            p.setAlpha(180);
            c.drawRoundRect(211, 41, 252, 44, 2, 2, p);
            c.drawRoundRect(149, 56, 187, 58, 1, 1, p);

            path.reset();
            path.moveTo(4, 94);
            path.cubicTo(42, 92, 59, 50, 95, 59);
            path.cubicTo(131, 69, 135, 39, 167, 54);
            path.cubicTo(217, 76, 230, 59, 250, 70);
            path.quadTo(281, 88, 316, 94);
            path.close();
            p.setColor(paper);
            c.drawPath(path, p);
            p.setColor(teal);
            p.setAlpha(64);
            c.drawPath(path, p);
            path.reset();
            path.moveTo(5, 94);
            path.cubicTo(80, 92, 65, 44, 135, 75);
            path.cubicTo(183, 95, 211, 62, 247, 59);
            path.cubicTo(277, 58, 281, 89, 316, 94);
            path.close();
            p.setAlpha(120);
            c.drawPath(path, p);
            path.reset();
            path.moveTo(6, 94);
            path.cubicTo(72, 89, 101, 69, 153, 85);
            path.cubicTo(219, 105, 247, 63, 315, 94);
            path.close();
            p.setAlpha(210);
            c.drawPath(path, p);
            p.setColor(teal);
            p.setStyle(Paint.Style.STROKE);
            p.setStrokeCap(Paint.Cap.ROUND);
            p.setStrokeWidth(2);
            path.reset();
            path.moveTo(90, 65); path.lineTo(100, 28); path.lineTo(110, 65);
            path.moveTo(93, 55); path.lineTo(107, 55);
            path.moveTo(96, 45); path.lineTo(104, 45);
            path.moveTo(93, 55); path.lineTo(104, 45);
            path.moveTo(96, 45); path.lineTo(107, 55);
            c.drawPath(path, p);
            p.setColor(rust);
            for (int radius = 10; radius <= 24; radius += 7) {
                for (int side = -41; side <= 139; side += 180) {
                    c.drawArc(100 - radius, 26 - radius, 100 + radius, 26 + radius, side, 82, false, p);
                }
            }
            p.setStyle(Paint.Style.FILL);
            c.drawCircle(100, 26, 4, p);
            c.restoreToCount(checkpoint);
        }
    }
}
