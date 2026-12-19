import { episodesForTerm, resolveListeningTerm } from '../episodes';
import { historyKey } from '../library/coverage';
import { useLayoutEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Download,
  Headphones,
  Heart,
  ListMusic,
  ListPlus,
  Moon,
  Radio,
  Pencil,
  Play,
  Plus,
  ShieldCheck,
  Star,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { BRAND } from '../app/brand';
import { disciplineByIdMap, getDisciplineMeta, getTermById, getTermsByDiscipline } from '../data';
import type {
  AppearanceSettings,
  ColorSchemePreference,
  HistoryRecord,
  NavLayoutMode,
  PlaybackPreferences,
} from '../library/types';
import {
  countCustomPlaylistTerms,
  summarizePlaylistScope,
  type CustomPlaylist,
} from '../library/playlists';
import type { QueueSourceId } from '../queue/types';
import { HORIZON_THEMES } from '../app/themes';

export interface ProfileScreenProps {
  currentTermId: string;
  currentRevision?: string;
  upNextSet?: ReadonlySet<string>;
  currentSourceLabel: string;
  resumePositionLabel: string;
  seriesComplete?: boolean;
  isPlaying: boolean;
  history: readonly HistoryRecord[];
  starredIds: readonly string[];
  masteredIds: readonly string[];
  customPlaylists: readonly CustomPlaylist[];
  prefs: PlaybackPreferences;
  appearance: AppearanceSettings;
  storageUnavailable: boolean;
  invalidLegacyIds: readonly string[];
  recordedTermIds: ReadonlySet<string>;
  onResumeListening: () => void;
  onPlayTerm: (termId: string, history?: HistoryRecord) => void;
  onEnqueueNext: (termId: string) => void;
  onSelectSource: (sourceId: QueueSourceId) => void;
  onToggleStar: (termId: string) => void;
  onToggleMastered: (termId: string) => void;
  onCreatePlaylist: () => void;
  onEditPlaylist: (playlist: CustomPlaylist) => void;
  onDeletePlaylist: (playlist: CustomPlaylist) => void;
  onMovePlaylist: (index: number, delta: -1 | 1) => void;
  onExportPlaylists: () => void;
  onImportPlaylists: () => void;
  onExportPersonalBackup: () => void;
  onUpdatePrefs: (patch: Partial<PlaybackPreferences>) => void;
  onUpdateAppearance: (patch: Partial<AppearanceSettings>) => void;
  onClearHistory: () => void;
  onResetMastered: () => void;
}

type DestructiveActionKey = 'history' | 'mastered';

const HISTORY_PREVIEW_LIMIT = 2;
const STARRED_PREVIEW_LIMIT = 2;

const COLOR_SCHEME_OPTIONS: ReadonlyArray<{
  value: ColorSchemePreference;
  label: string;
}> = [
  { value: 'system', label: '跟随系统' },
  { value: 'light', label: '浅色' },
  { value: 'dark', label: '深色' },
];

const NAV_MODE_OPTIONS: ReadonlyArray<{
  value: NavLayoutMode;
  label: string;
  desc: string;
}> = [
  { value: 'persistent', label: '常驻导航', desc: '底部始终保留收听、探索、我的' },
  { value: 'compact', label: '收听精简', desc: '收听时收起导航，保留探索与返回' },
];

const PLAYBACK_RATE_OPTIONS: ReadonlyArray<{
  value: number;
  label: string;
}> = [
  { value: 1, label: '1.0x' },
  { value: 1.2, label: '1.2x' },
  { value: 1.5, label: '1.5x' },
  { value: 2, label: '2.0x' },
];

function formatCompletionBadge(record: HistoryRecord): string {
  if (record.revision) {
    const percent = Math.floor(record.maxCoverageRatio * 100);
    const coverage = record.playedRanges?.length ? (percent ? `听过 ${percent}%` : '刚开始听') : '覆盖未知';
    const completed = record.naturalCompletions ? ' · 完听 ' + record.naturalCompletions + ' 次' : '';
    const skipped = record.manualSkips ? ' · 跳过 ' + record.manualSkips + ' 次' : '';
    return coverage + completed + skipped;
  }
  if (record.naturalCompletions > 0) {
    return `旧版计次 ${record.naturalCompletions} 次`;
  }
  return `上次停在第 ${Math.max(1, record.lastStageIndex + 1)} 段`;
}

export function ProfileScreen({
  currentTermId,
  currentRevision,
  upNextSet,
  currentSourceLabel,
  resumePositionLabel,
  seriesComplete,
  isPlaying,
  history,
  starredIds,
  masteredIds,
  customPlaylists,
  prefs,
  appearance,
  storageUnavailable,
  invalidLegacyIds,
  recordedTermIds,
  onResumeListening,
  onPlayTerm,
  onEnqueueNext,
  onSelectSource,
  onToggleStar,
  onToggleMastered,
  onCreatePlaylist,
  onEditPlaylist,
  onDeletePlaylist,
  onMovePlaylist,
  onExportPlaylists,
  onImportPlaylists,
  onExportPersonalBackup,
  onUpdatePrefs,
  onUpdateAppearance,
  onClearHistory,
  onResetMastered,
}: ProfileScreenProps) {
  const [topicFavorites] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('concept-radio-topic-favorites-v1') || '[]'); } catch { return []; }
  });
  const [historyExpanded, setHistoryExpanded] = useState(false);
  const [starredExpanded, setStarredExpanded] = useState(false);
  const [pendingConfirm, setPendingConfirm] = useState<DestructiveActionKey | null>(null);

  useLayoutEffect(() => { window.scrollTo(0, 0); }, []);

  const currentTerm = resolveListeningTerm(currentTermId, currentRevision) ?? resolveListeningTerm(currentTermId);
  const currentDiscipline = currentTerm ? getDisciplineMeta(currentTerm.discipline) : undefined;
  const currentHasAudio = currentTerm?.episode || recordedTermIds.has(currentTermId);

  const visibleHistory = useMemo(
    () => (historyExpanded ? history : history.slice(0, HISTORY_PREVIEW_LIMIT)),
    [history, historyExpanded]
  );

  const destructiveControls: ReadonlyArray<{
    key: DestructiveActionKey;
    label: string;
    impact: string;
    confirmPrompt: string;
    disabled: boolean;
    onConfirm: () => void;
  }> = [
    {
      key: 'history',
      label: '清除收听历史',
      impact: '仅清空历史与续听位置，保留收藏、歌单和已掌握标记',
      confirmPrompt: '确认清空所有收听历史与续听进度？收藏、歌单与已掌握标记不会受影响。',
      disabled: history.length === 0,
      onConfirm: onClearHistory,
    },
    {
      key: 'mastered',
      label: '重置已掌握标记',
      impact: '仅清空已掌握标记，保留收藏、歌单和收听历史',
      confirmPrompt: '确认清空全部已掌握标记？收藏、自建歌单与收听历史将保留。',
      disabled: masteredIds.length === 0,
      onConfirm: onResetMastered,
    },
  ];

  return (
    <div className="profile-screen">
      <header className="profile-header">
        <h1 className="profile-title">我的</h1>
      </header>

      <section className="profile-section topic-favorites-section" aria-labelledby="topic-favorites-title">
        <div className="profile-section-head"><h2 id="topic-favorites-title" className="profile-section-title"><Heart size={16}/><span>收藏的主题</span><span className="profile-count-badge">{topicFavorites.length}</span></h2></div>
        {topicFavorites.length ? <div className="my-topic-grid">{topicFavorites.map(id=>{const d=disciplineByIdMap.get(id as never);if(!d)return null;return <button type="button" className="my-topic-card" key={id} onClick={()=>onSelectSource(`disc:${d.id}`)}><span style={{background:`linear-gradient(140deg,${d.accent},#172c26)`}}>{d.category}</span><b>{d.name}</b><small>{getTermsByDiscipline(d.id).length} 个概念</small><Heart size={17} fill="currentColor"/></button>})}</div> : <div className="profile-empty-card"><p className="profile-empty-text">在首页收藏主题，它们会出现在这里。</p></div>}
      </section>

      {storageUnavailable && (
        <div className="profile-storage-banner" role="alert">
          <AlertTriangle size={18} className="profile-storage-banner-icon" aria-hidden="true" />
          <div className="profile-storage-banner-body">
            <strong className="profile-storage-banner-title">本地存储当前不可用</strong>
            <p className="profile-storage-banner-desc">
              进度和修改仅在此页面有效，关闭后可能丢失。
            </p>
          </div>
        </div>
      )}

      {/* 1. 继续收听 */}
      <section className="profile-section profile-resume" aria-labelledby="profile-resume-heading">
        <div className="profile-section-head">
          <h2 id="profile-resume-heading" className="profile-section-title">
            <Headphones size={16} aria-hidden="true" />
            <span>{seriesComplete ? '上次收听' : isPlaying ? '正在收听' : '当前收听'}</span>
          </h2>
          <span className="profile-source-pill">{currentSourceLabel}</span>
        </div>

        <div className="profile-resume-card">
          <div className="profile-resume-meta">
            <div className="profile-resume-badges">
              {currentDiscipline && (
                <span className="profile-disc-badge">{currentDiscipline.name}</span>
              )}
              <span className={`profile-audio-badge ${currentHasAudio ? 'is-recorded' : 'is-fallback'}`}>
                {currentHasAudio ? '预制录音' : '朗读 / 阅读'}
              </span>
            </div>
            <div className="profile-resume-term">
              {currentTerm ? currentTerm.term : currentTermId}
            </div>
            <div className="profile-resume-pos">{resumePositionLabel}</div>
          </div>

          <button
            type="button"
            className="profile-btn profile-btn-primary profile-resume-cta"
            onClick={onResumeListening}
          >
            {isPlaying ? (
              <Radio size={18} aria-hidden="true" />
            ) : (
              <Play size={18} aria-hidden="true" />
            )}
            <span>{seriesComplete ? '重新收听本组' : isPlaying ? '返回收听' : '继续收听'}</span>
          </button>
        </div>
      </section>

      {/* 2. 收听历史 */}
      <section className="profile-section" aria-labelledby="profile-history-heading">
        <div className="profile-section-head">
          <h2 id="profile-history-heading" className="profile-section-title">
            <span>最近收听</span>
            <span className="profile-count-badge" aria-hidden="true">{history.length}</span>
          </h2>
          {history.length > HISTORY_PREVIEW_LIMIT && (
            <button
              type="button"
              className="profile-btn profile-btn-ghost"
              aria-expanded={historyExpanded}
              onClick={() => setHistoryExpanded((prev) => !prev)}
            >
              <span>{historyExpanded ? '收起' : '全部记录'}</span>
              {historyExpanded ? (
                <ChevronUp size={16} aria-hidden="true" />
              ) : (
                <ChevronDown size={16} aria-hidden="true" />
              )}
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="profile-empty-card">
            <p className="profile-empty-text">听过的概念会出现在这里。</p>
          </div>
        ) : (
          <ul className="profile-list">
            {visibleHistory.map((record) => {
              const itemKey = record.episodeId ?? record.termId;
              const queued = upNextSet?.has(itemKey) ?? false;
              const original = resolveListeningTerm(itemKey, record.revision);
              const term = original ?? resolveListeningTerm(itemKey);
              const disc = term ? getDisciplineMeta(term.discipline) : undefined;
              const hasAudio = term?.episode || recordedTermIds.has(record.termId);
              const termLabel = term ? term.term : (getTermById(record.termId)?.term ?? record.termId) + "（已下架）";
              const updated = record.episodeId && (!original || !record.revision);
              const seconds = Math.floor(record.lastTimeSec ?? 0);

              return (
                <li key={historyKey(record)} className="profile-list-row">
                  <div className="profile-row-main">
                    <div className="profile-row-title">{termLabel}</div>
                    <div className="profile-row-meta">
                      {disc && <span className="profile-disc-badge">{disc.name}</span>}
                      <span className={`profile-audio-badge ${hasAudio ? 'is-recorded' : 'is-fallback'}`}>
                        {hasAudio ? '预制录音' : '朗读 / 阅读'}
                      </span>
                      <span className="profile-completion-badge">
                        {updated ? '版本已变更 · ' : seconds > 0 && `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')} · `}
                        {formatCompletionBadge(record)}
                      </span>
                    </div>
                  </div>

                  <div className="profile-row-actions">
                    <button
                      type="button"
                      className="profile-btn profile-btn-secondary"
                      disabled={!term}
                      onClick={() => onPlayTerm(itemKey, record)}
                      aria-label={`续听「${termLabel}」`}
                    >
                      <Play size={14} aria-hidden="true" />
                      <span>续听</span>
                    </button>
                    <button
                      type="button"
                      className="profile-btn profile-btn-ghost"
                      disabled={!term || currentTermId === itemKey}
                      aria-pressed={queued}
                      onClick={() => onEnqueueNext(itemKey)}
                      aria-label={queued ? `「${termLabel}」已在队列` : `将「${termLabel}」加入接着听`}
                    >
                      <ListPlus size={14} aria-hidden="true" />
                      <span>{queued ? '已在队列' : '接着听'}</span>
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* 3. 我的收藏 */}
      <section className="profile-section" aria-labelledby="profile-starred-heading">
        <div className="profile-section-head">
          <h2 id="profile-starred-heading" className="profile-section-title">
            <Star size={16} aria-hidden="true" />
            <span>收藏</span>
            <span className="profile-count-badge" aria-hidden="true">{starredIds.length}</span>
          </h2>

          {starredIds.length > 0 && (
            <div className="profile-head-actions">
              <button
                type="button"
                className="profile-btn profile-btn-secondary"
                onClick={() => onSelectSource('preset:stars')}
              >
                <Play size={14} aria-hidden="true" />
                <span>收听收藏</span>
              </button>
              {starredIds.length > STARRED_PREVIEW_LIMIT && (
                <button
                  type="button"
                  className="profile-btn profile-btn-ghost"
                  aria-expanded={starredExpanded}
                  onClick={() => setStarredExpanded((prev) => !prev)}
                >
                  <span>{starredExpanded ? '收起' : '全部收藏'}</span>
                  {starredExpanded ? (
                    <ChevronUp size={16} aria-hidden="true" />
                  ) : (
                    <ChevronDown size={16} aria-hidden="true" />
                  )}
                </button>
              )}
            </div>
          )}
        </div>

        {starredIds.length === 0 ? (
          <div className="profile-empty-card">
            <p className="profile-empty-text">点一下星标，就能把概念留在这里。</p>
          </div>
        ) : (
          <ul className="profile-list">
            {(starredExpanded ? starredIds : starredIds.slice(0, STARRED_PREVIEW_LIMIT)).map((termId) => {
              const term = getTermById(termId);
              const disc = term ? getDisciplineMeta(term.discipline) : undefined;
              const termLabel = term ? term.term : termId;

              return (
                <li key={termId} className="profile-list-row">
                  <div className="profile-row-main">
                    <div className="profile-row-title">{termLabel}</div>
                    {episodesForTerm(termId).map(episode => (
                      <button type="button" className="profile-btn profile-btn-ghost" key={episode.episodeId}
                        onClick={() => onPlayTerm(episode.episodeId)}><Radio size={15} aria-hidden="true" />节目 · {episode.title}</button>
                    ))}
                    {disc && (
                      <div className="profile-row-meta">
                        <span className="profile-disc-badge">{disc.name}</span>
                      </div>
                    )}
                  </div>

                  <div className="profile-row-actions">
                    <button
                      type="button"
                      className="profile-btn profile-btn-secondary"
                      onClick={() => onPlayTerm(termId)}
                      aria-label={`播放收藏「${termLabel}」`}
                    >
                      <Play size={14} aria-hidden="true" />
                      <span>播放</span>
                    </button>
                    <button
                      type="button"
                      className="profile-btn profile-btn-ghost"
                      onClick={() => onToggleStar(termId)}
                      aria-label={`取消收藏「${termLabel}」`}
                    >
                      <Star size={18} fill="currentColor" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* 4. 自建歌单管理 */}
      <section className="profile-section" aria-labelledby="profile-playlists-heading">
        <div className="profile-section-head">
          <h2 id="profile-playlists-heading" className="profile-section-title">
            <ListMusic size={16} aria-hidden="true" />
            <span>我的歌单</span>
            <span className="profile-count-badge">{customPlaylists.length}</span>
          </h2>
          <div className="profile-head-actions">
            <button
              type="button"
              className="profile-btn profile-btn-primary"
              onClick={onCreatePlaylist}
            >
              <Plus size={14} aria-hidden="true" />
              <span>新建歌单</span>
            </button>
            <button
              type="button"
              className="profile-btn profile-btn-ghost"
              onClick={onImportPlaylists}
            >
              <Upload size={14} aria-hidden="true" />
              <span>导入</span>
            </button>
            <button
              type="button"
              className="profile-btn profile-btn-ghost"
              disabled={customPlaylists.length === 0}
              onClick={onExportPlaylists}
            >
              <Download size={14} aria-hidden="true" />
              <span>导出</span>
            </button>
          </div>
        </div>

        {customPlaylists.length === 0 ? (
          <div className="profile-empty-card">
            <p className="profile-empty-text">按学科和难度组合自己的歌单。</p>
          </div>
        ) : (
          <ul className="profile-list">
            {customPlaylists.map((playlist, idx) => {
              const termCount = countCustomPlaylistTerms(playlist);
              const scopeSummary = summarizePlaylistScope(playlist);

              return (
                <li key={playlist.id} className="profile-playlist-card">
                  <div className="profile-playlist-info">
                    <div className="profile-playlist-title-row">
                      <span className="profile-row-title">{playlist.name}</span>
                      <span className="profile-count-badge">{termCount} 词</span>
                    </div>
                    <div className="profile-playlist-scope">{scopeSummary}</div>
                  </div>

                  <div className="profile-playlist-actions">
                    <button
                      type="button"
                      className="profile-btn profile-btn-secondary"
                      onClick={() => onSelectSource(`custom:${playlist.id}`)}
                      aria-label={`播放歌单「${playlist.name}」`}
                    >
                      <Play size={14} aria-hidden="true" />
                      <span>播放</span>
                    </button>
                    <button
                      type="button"
                      className="profile-icon-btn"
                      disabled={idx === 0}
                      onClick={() => onMovePlaylist(idx, -1)}
                      aria-label={`上移歌单「${playlist.name}」`}
                      title="上移"
                    >
                      <ArrowUp size={15} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="profile-icon-btn"
                      disabled={idx === customPlaylists.length - 1}
                      onClick={() => onMovePlaylist(idx, 1)}
                      aria-label={`下移歌单「${playlist.name}」`}
                      title="下移"
                    >
                      <ArrowDown size={15} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="profile-icon-btn"
                      onClick={() => onEditPlaylist(playlist)}
                      aria-label={`编辑歌单「${playlist.name}」`}
                      title="编辑"
                    >
                      <Pencil size={15} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="profile-icon-btn profile-icon-btn-danger"
                      onClick={() => onDeletePlaylist(playlist)}
                      aria-label={`删除歌单「${playlist.name}」`}
                      title="删除"
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* 5. 收听偏好（默认折叠，渐进披露） */}
      <section className="profile-section" aria-labelledby="profile-learning-heading">
        <details className="profile-disclosure">
          <summary id="profile-learning-heading" className="profile-disclosure-summary">
            <div className="profile-disclosure-title-wrap">
              <span className="profile-section-title">收听偏好</span>
              <span className="profile-disclosure-hint">
                已掌握 {masteredIds.length}
              </span>
            </div>
            <ChevronDown size={18} className="profile-disclosure-chevron" aria-hidden="true" />
          </summary>

          <div className="profile-disclosure-body">
            <label className="profile-toggle-row">
              <span className="profile-toggle-label">
                <span>默认队列跳过已掌握词条</span>
                <span className="profile-toggle-note">收藏队列与主动重听仍会播放</span>
              </span>
              <input
                type="checkbox"
                className="profile-toggle-checkbox"
                checked={prefs.skipMastered}
                onChange={(e) => onUpdatePrefs({ skipMastered: e.target.checked })}
              />
            </label>

            <div className="profile-subsection">
              <div className="profile-subsection-head">
                <h3 className="profile-subsection-title">已掌握词条（{masteredIds.length}）</h3>
              </div>

              {masteredIds.length === 0 ? (
                <p className="profile-empty-text">暂无已掌握标记。</p>
              ) : (
                <ul className="profile-list">
                  {masteredIds.map((termId) => {
                    const term = getTermById(termId);
                    const disc = term ? getDisciplineMeta(term.discipline) : undefined;
                    const termLabel = term ? term.term : termId;

                    return (
                      <li key={termId} className="profile-list-row">
                        <div className="profile-row-main">
                          <div className="profile-row-title">{termLabel}</div>
                          {disc && (
                            <div className="profile-row-meta">
                              <span className="profile-disc-badge">{disc.name}</span>
                            </div>
                          )}
                        </div>
                        <button
                          type="button"
                          className="profile-btn profile-btn-ghost"
                          onClick={() => onToggleMastered(termId)}
                          aria-label={`移除已掌握标记「${termLabel}」`}
                        >
                          <span>移除标记</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </details>
      </section>

      {/* 6. 外观与播放设置 */}
      <section className="profile-section" aria-labelledby="profile-settings-heading">
        <details className="profile-disclosure">
          <summary id="profile-settings-heading" className="profile-disclosure-summary">
            <span className="profile-section-title">外观与播放设置</span>
            <ChevronDown size={18} className="profile-disclosure-chevron" aria-hidden="true" />
          </summary>

          <div className="profile-settings-group">
            <div className="profile-setting-block">
              <div className="profile-setting-label">色彩模式</div>
              <div className="profile-segmented" role="group" aria-label="选择色彩模式">
                {COLOR_SCHEME_OPTIONS.map((opt) => {
                  const pressed = appearance.colorScheme === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      className={`profile-seg-btn ${pressed ? 'is-active' : ''}`}
                      aria-pressed={pressed}
                      onClick={() => onUpdateAppearance({ colorScheme: opt.value })}
                    >
                      {opt.value === 'light' && <Sun size={15} aria-hidden="true" />}
                      {opt.value === 'dark' && <Moon size={15} aria-hidden="true" />}
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="profile-setting-block">
              <div className="profile-setting-label">深色氛围色板（Horizon）</div>
              <div className="profile-horizon-grid" role="group" aria-label="选择深色氛围色板">
                <button
                  type="button"
                  className={`profile-horizon-btn ${appearance.horizonTheme === 'auto' ? 'is-active' : ''}`}
                  aria-pressed={appearance.horizonTheme === 'auto'}
                  onClick={() => onUpdateAppearance({ horizonTheme: 'auto' })}
                >
                  <span className="profile-horizon-dot is-auto" aria-hidden="true" />
                  <span className="profile-horizon-name">随学科自动</span>
                </button>
                {HORIZON_THEMES.map((theme) => {
                  const pressed = appearance.horizonTheme === theme.id;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      className={`profile-horizon-btn ${pressed ? 'is-active' : ''}`}
                      aria-pressed={pressed}
                      onClick={() => onUpdateAppearance({ horizonTheme: theme.id })}
                      title={`${theme.enName} (${theme.code}) — ${theme.tagline}`}
                    >
                      <span
                        className="profile-horizon-dot"
                        style={{
                          background: `linear-gradient(135deg, ${theme.light} 0%, ${theme.mid} 55%, ${theme.deep} 100%)`,
                        }}
                        aria-hidden="true"
                      />
                      <span className="profile-horizon-name">{theme.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="profile-setting-block">
              <div className="profile-setting-label">底部导航布局</div>
              <div className="profile-segmented" role="group" aria-label="选择底部导航布局">
                {NAV_MODE_OPTIONS.map((opt) => {
                  const pressed = appearance.navMode === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      className={`profile-seg-btn ${pressed ? 'is-active' : ''}`}
                      aria-pressed={pressed}
                      onClick={() => onUpdateAppearance({ navMode: opt.value })}
                      title={opt.desc}
                    >
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="profile-setting-block">
              <div className="profile-setting-label">播放语速</div>
              <div className="profile-segmented" role="group" aria-label="选择播放语速">
                {PLAYBACK_RATE_OPTIONS.map((opt) => {
                  const pressed = prefs.rate === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      className={`profile-seg-btn ${pressed ? 'is-active' : ''}`}
                      aria-pressed={pressed}
                      onClick={() => onUpdatePrefs({ rate: opt.value })}
                    >
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="profile-toggle-list">
              <label className="profile-toggle-row">
                <span className="profile-toggle-label">
                  <span>段落与切条提示音</span>
                  <span className="profile-toggle-note">切换概念时播放轻柔提示音</span>
                </span>
                <input
                  type="checkbox"
                  className="profile-toggle-checkbox"
                  checked={prefs.chimeEnabled}
                  onChange={(e) => onUpdatePrefs({ chimeEnabled: e.target.checked })}
                />
              </label>

              <label className="profile-toggle-row">
                <span className="profile-toggle-label">
                  <span>播放前朗读词条名称</span>
                  <span className="profile-toggle-note">进入新词条时先播报标题与英文名</span>
                </span>
                <input
                  type="checkbox"
                  className="profile-toggle-checkbox"
                  checked={prefs.announceTitle}
                  onChange={(e) => onUpdatePrefs({ announceTitle: e.target.checked })}
                />
              </label>

              <label className="profile-toggle-row">
                <span className="profile-toggle-label">
                  <span>播放时保持屏幕常亮</span>
                  <span className="profile-toggle-note">默认关闭，允许放进口袋自动熄屏</span>
                </span>
                <input
                  type="checkbox"
                  className="profile-toggle-checkbox"
                  checked={appearance.keepScreenAwake}
                  onChange={(e) => onUpdateAppearance({ keepScreenAwake: e.target.checked })}
                />
              </label>
            </div>
          </div>
        </details>
      </section>

      {/* 7. 数据与隐私 */}
      <section className="profile-section" aria-labelledby="profile-data-heading">
        <details className="profile-disclosure">
          <summary id="profile-data-heading" className="profile-disclosure-summary">
            <span className="profile-section-title">
              <ShieldCheck size={16} aria-hidden="true" />
              <span>数据与隐私</span>
            </span>
            <ChevronDown size={18} className="profile-disclosure-chevron" aria-hidden="true" />
          </summary>

          <div className="profile-data-card">
            <div className="profile-backup-block">
              <button
                type="button"
                className="profile-btn profile-btn-secondary profile-backup-btn"
                onClick={onExportPersonalBackup}
              >
                <Download size={16} aria-hidden="true" />
                <span>导出全部本地记录 (JSON)</span>
              </button>
              <p className="profile-backup-note">
                包含进度、历史、收藏、已掌握标记、歌单与偏好。导出不会改动原记录。
              </p>
            </div>

            <div className="profile-destructive-list">
              {destructiveControls.map((ctrl) => {
                const isConfirming = pendingConfirm === ctrl.key;
                return (
                  <div key={ctrl.key} className="profile-destructive-item">
                    <div className="profile-destructive-row">
                      <div className="profile-destructive-copy">
                        <div className="profile-destructive-title">{ctrl.label}</div>
                        <p className="profile-destructive-impact">{ctrl.impact}</p>
                      </div>
                      <button
                        type="button"
                        className="profile-btn profile-btn-danger"
                        disabled={ctrl.disabled}
                        aria-expanded={isConfirming}
                        onClick={() =>
                          setPendingConfirm((prev) => (prev === ctrl.key ? null : ctrl.key))
                        }
                      >
                        <span>{ctrl.label}</span>
                      </button>
                    </div>

                    {isConfirming && (
                      <div className="profile-confirm-box" role="region" aria-label={`确认${ctrl.label}`}>
                        <p className="profile-confirm-text">{ctrl.confirmPrompt}</p>
                        <div className="profile-confirm-actions">
                          <button
                            type="button"
                            className="profile-btn profile-btn-danger-solid"
                            onClick={() => {
                              ctrl.onConfirm();
                              setPendingConfirm(null);
                            }}
                          >
                            <span>确认清除</span>
                          </button>
                          <button
                            type="button"
                            className="profile-btn profile-btn-ghost"
                            onClick={() => setPendingConfirm(null)}
                          >
                            <span>取消</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="profile-privacy-notice">
              <p>
                历史、收藏、歌单与设置保存在本机浏览器中，不上传个人收听记录。
              </p>
              <p>
                无录音的概念可用系统朗读，部分设备需要联网。
              </p>
            </div>
          </div>
        </details>
      </section>

      <footer className="profile-footer">
        <p className="profile-footer-brand">
          {BRAND.name} · {BRAND.tagline}
        </p>
        {invalidLegacyIds.length > 0 && (
          <p className="profile-footer-legacy">
            迁移提示：发现 {invalidLegacyIds.length} 条无法匹配的旧版词条 ID（已跳过，原始旧记录仍保留）。
          </p>
        )}
      </footer>
    </div>
  );
}
