package org.conceptradio.pilot;

import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.graphics.Typeface;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.text.Layout;
import android.text.Spannable;
import android.text.SpannableStringBuilder;
import android.text.Spanned;
import android.text.TextPaint;
import android.text.method.LinkMovementMethod;
import android.text.style.BackgroundColorSpan;
import android.text.style.ClickableSpan;
import android.text.style.ForegroundColorSpan;
import android.view.View;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

/** The reader owns only its scroll position. Audio time always comes from the service. */
final class ReadingPanel extends ScrollView {
    interface OnSeek {
        void seek(int track, int ms);
    }

    private final LinearLayout body;
    private final Queue queue;
    private final OnSeek seek;
    private final int ink, muted, rust, tint;
    private final BackgroundColorSpan wash;
    private final ForegroundColorSpan accent;
    private int track = -1, current = -1;
    private Sentence[] sentences;
    private boolean following = true, placing;
    private int restoreBlock = -1, restoreOffset;

    ReadingPanel(Context context, Queue queue, OnSeek seek, int ink, int muted, int rust, int tint) {
        super(context);
        this.queue = queue;
        this.seek = seek;
        this.ink = ink;
        this.muted = muted;
        this.rust = rust;
        this.tint = tint;
        wash = new BackgroundColorSpan(tint);
        accent = new ForegroundColorSpan(rust);
        body = new LinearLayout(context);
        body.setOrientation(LinearLayout.VERTICAL);
        body.setPadding(dp(22), dp(16), dp(22), dp(28));
        addView(body, LayoutParams.MATCH_PARENT, LayoutParams.WRAP_CONTENT);
        setOverScrollMode(OVER_SCROLL_IF_CONTENT_SCROLLS);
        setVisibility(GONE);
    }

    private int dp(int size) { return Math.round(size * getResources().getDisplayMetrics().density); }

    private TextView block(CharSequence text, int size, int color, boolean heading) {
        TextView view = new TextView(getContext());
        view.setTextSize(size);
        view.setTextColor(color);
        view.setLineSpacing(0, heading ? 1.15f : 1.45f);
        view.setText(text);
        if (heading) {
            view.setTypeface(Typeface.SERIF, Typeface.BOLD);
            if (Build.VERSION.SDK_INT >= 28) view.setAccessibilityHeading(true);
        }
        body.addView(view, LayoutParams.MATCH_PARENT, LayoutParams.WRAP_CONTENT);
        return view;
    }

    private final class Sentence extends ClickableSpan {
        final int index, startMs;
        final TextView paragraph;
        final int from, to;

        Sentence(int index, Queue.Cue cue, TextView paragraph, int offset) {
            this.index = index;
            startMs = cue.startMs;
            this.paragraph = paragraph;
            from = offset;
            to = offset + cue.text.length();
        }

        @Override public void updateDrawState(TextPaint paint) {
            // Use normal prose typography; only the current sentence gets an accent.
        }

        @Override public void onClick(View v) {
            if (track != index || getVisibility() != VISIBLE) return;
            following = true;
            if (sentences[current] == this) locate();
            seek.seek(index, startMs);
        }

        void highlight(boolean active) {
            Spannable text = (Spannable) paragraph.getText();
            if (active) {
                text.setSpan(wash, from, to, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
                text.setSpan(accent, from, to, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
            } else {
                text.removeSpan(wash);
                text.removeSpan(accent);
            }
        }
    }

    private void render(int index, Queue.Reading reading) {
        body.removeAllViews();
        track = index;
        current = restoreBlock = -1;
        following = true;
        block("第 " + (index + 1) + " 篇  ·  点句子定位", 14, rust, false);
        block(queue.title(index), 25, ink, true).setPadding(0, dp(3), 0, dp(16));
        sentences = new Sentence[reading.cues.size()];
        int i = 0;
        while (i < sentences.length) {
            int paragraph = reading.cues.get(i).paragraph;
            TextView view = block("", 19, ink, false);
            view.setTypeface(Typeface.SERIF);
            view.setPadding(0, 0, 0, dp(14));
            view.setHighlightColor(tint);
            view.setMovementMethod(LinkMovementMethod.getInstance());
            SpannableStringBuilder text = new SpannableStringBuilder();
            while (i < sentences.length && reading.cues.get(i).paragraph == paragraph) {
                Queue.Cue cue = reading.cues.get(i);
                Sentence sentence = new Sentence(index, cue, view, text.length());
                sentences[i++] = sentence;
                text.append(cue.text);
                text.setSpan(sentence, sentence.from, sentence.to, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
            }
            view.setText(text, TextView.BufferType.SPANNABLE);
        }
        if (!reading.notes.isEmpty()) {
            block("解读", 19, ink, true).setPadding(0, dp(8), 0, dp(10));
            for (String note : reading.notes) {
                TextView view = block(note, 16, ink, false);
                view.setBackgroundColor(tint);
                view.setPadding(dp(14), dp(8), dp(14), dp(8));
            }
        }
        if (!reading.sources.isEmpty()) {
            block("参考来源", 19, ink, true).setPadding(0, dp(24), 0, dp(5));
            for (final Queue.Source source : reading.sources) {
                boolean link = source.canOpen();
                TextView view = block(source.title + (link ? "  ↗" : ""), 16, link ? rust : muted, false);
                view.setPadding(0, dp(10), 0, dp(10));
                if (!link) continue;
                view.setMinHeight(dp(48));
                view.setFocusable(true);
                view.setContentDescription(source.title + "，在浏览器打开");
                view.setOnClickListener(new OnClickListener() {
                    @Override public void onClick(View v) {
                        try {
                            getContext().startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(source.url))
                                    .addCategory(Intent.CATEGORY_BROWSABLE));
                        } catch (ActivityNotFoundException | SecurityException unavailable) {
                            Toast.makeText(getContext(), "无法打开链接，请检查浏览器。", Toast.LENGTH_SHORT).show();
                        }
                    }
                });
            }
        }
    }

    void sync(int index, int ms) {
        Queue.Reading reading = queue.reading(index);
        if (reading == null) return;
        if (track != index) render(index, reading);
        int next = reading.cueAt(ms);
        if (next == current) return;
        if (current >= 0) sentences[current].highlight(false);
        current = next;
        sentences[current].highlight(true);
        if (following && !body.isLayoutRequested()) locate();
    }

    void follow() {
        following = true;
        restoreBlock = -1;
        locate();
    }

    private void locate() {
        if (current < 0 || getHeight() == 0) return;
        Sentence sentence = sentences[current];
        TextView view = sentence.paragraph;
        Layout layout = view.getLayout();
        if (layout == null) return;
        int line = layout.getLineForOffset(sentence.from);
        int top = view.getTop() + view.getTotalPaddingTop() + layout.getLineTop(line);
        // Keep context above the active sentence. The first sentence opens with its title.
        int target = current == 0 && top < getHeight() / 2 ? 0 : top - getHeight() / 4;
        placing = true;
        scrollTo(0, Math.max(0, target));
        placing = false;
    }

    @Override protected void onScrollChanged(int x, int y, int oldX, int oldY) {
        super.onScrollChanged(x, y, oldX, oldY);
        if (!placing && y != oldY) following = false;
    }

    // Anchor a detached reader to text rather than pixels across width/font changes.
    void savePosition(Bundle out) {
        if (following || track < 0) return;
        for (int i = 0; i < body.getChildCount(); i++) {
            TextView view = (TextView) body.getChildAt(i);
            if (view.getBottom() <= getScrollY()) continue;
            Layout layout = view.getLayout();
            if (layout == null) return;
            int line = layout.getLineForVertical(getScrollY() - view.getTop() - view.getTotalPaddingTop());
            out.putInt("reading.block", i);
            out.putInt("reading.offset", layout.getLineStart(line));
            return;
        }
    }

    void restorePosition(Bundle saved) {
        int block = saved.getInt("reading.block", -1);
        if (block >= 0 && block < body.getChildCount()) {
            following = false;
            restoreBlock = block;
            restoreOffset = saved.getInt("reading.offset", 0);
        }
    }

    @Override protected void onLayout(boolean changed, int l, int t, int r, int b) {
        placing = true;
        super.onLayout(changed, l, t, r, b);
        if (restoreBlock >= 0) {
            TextView view = (TextView) body.getChildAt(restoreBlock);
            Layout layout = view.getLayout();
            int line = layout.getLineForOffset(Math.min(restoreOffset, view.length()));
            scrollTo(0, view.getTop() + view.getTotalPaddingTop() + layout.getLineTop(line));
            restoreBlock = -1;
        } else if (following) {
            locate();
        }
        placing = false;
    }
}
