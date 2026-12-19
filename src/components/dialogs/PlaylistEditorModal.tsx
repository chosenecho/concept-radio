import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Check, Upload, X } from 'lucide-react';
import { DISCIPLINE_CATEGORIES, disciplineByIdMap, disciplines } from '../../data';
import {
  ALL_TERM_LEVELS,
  countCustomPlaylistTerms,
  getDisciplineIdsByCategory,
  moveArrayItem,
  parseImportedPlaylists,
  PLAYLIST_ORDER_OPTIONS,
  TERM_LEVEL_OPTIONS,
  type CustomPlaylist,
  type CustomPlaylistDraft,
  type PlaylistSortOrder,
  type TermLevel,
} from '../../library/playlists';
import type { DisciplineId, DisciplineMeta } from '../../types';
import { ModalDialog } from './ModalDialog';

const DISCIPLINES_BY_CATEGORY = new Map<DisciplineMeta['category'], DisciplineMeta[]>(
  DISCIPLINE_CATEGORIES.map((cat) => [cat, disciplines.filter((d) => d.category === cat)])
);

function PlaylistEditorForm({
  editingPlaylist,
  onClose,
  onSave,
  onDirtyChange,
}: {
  editingPlaylist: CustomPlaylist | null;
  onClose: () => void;
  onSave: (draft: CustomPlaylistDraft, editingId: string | null) => void;
  onDirtyChange: (dirty: boolean) => void;
}) {
  const [name, setName] = useState(() => editingPlaylist?.name ?? '');
  const [selectedDisciplines, setSelectedDisciplines] = useState<DisciplineId[]>(
    () => (editingPlaylist ? [...editingPlaylist.disciplines] : [])
  );
  const [selectedLevels, setSelectedLevels] = useState<TermLevel[]>(
    () => (editingPlaylist ? [...editingPlaylist.levels] : [...ALL_TERM_LEVELS])
  );
  const [order, setOrder] = useState<PlaylistSortOrder>(() => editingPlaylist?.order ?? 'discipline');

  const isDirty =
    name.trim() !== (editingPlaylist?.name ?? '') ||
    selectedDisciplines.join(',') !== (editingPlaylist?.disciplines.join(',') ?? '') ||
    selectedLevels.join(',') !== (editingPlaylist ? editingPlaylist.levels.join(',') : ALL_TERM_LEVELS.join(',')) ||
    order !== (editingPlaylist?.order ?? 'discipline');

  useEffect(() => {
    onDirtyChange(isDirty);
  }, [isDirty, onDirtyChange]);

  const selectedDiscSet = useMemo(() => new Set(selectedDisciplines), [selectedDisciplines]);
  const selectedLevelSet = useMemo(() => new Set(selectedLevels), [selectedLevels]);

  const matchedCount = useMemo(
    () => countCustomPlaylistTerms({ disciplines: selectedDisciplines, levels: selectedLevels }),
    [selectedDisciplines, selectedLevels]
  );

  const toggleDiscipline = (id: DisciplineId) => {
    setSelectedDisciplines((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleCategory = (cat: DisciplineMeta['category']) => {
    const catIds = getDisciplineIdsByCategory(cat);
    const allSelected = catIds.every((id) => selectedDiscSet.has(id));
    if (allSelected) {
      const catSet = new Set(catIds);
      setSelectedDisciplines((prev) => prev.filter((id) => !catSet.has(id)));
    } else {
      setSelectedDisciplines((prev) => {
        const next = [...prev];
        for (const id of catIds) {
          if (!next.includes(id)) next.push(id);
        }
        return next;
      });
    }
  };

  const toggleLevel = (lvl: TermLevel) => {
    setSelectedLevels((prev) => {
      if (prev.includes(lvl)) {
        return prev.filter((item) => item !== lvl);
      }
      return [...prev, lvl].sort((a, b) => a - b);
    });
  };

  const selectAllDisciplines = () => {
    setSelectedDisciplines(disciplines.map((d) => d.id));
  };

  const clearDisciplines = () => {
    setSelectedDisciplines([]);
  };

  const activeOrderOption = PLAYLIST_ORDER_OPTIONS.find((o) => o.value === order) ?? PLAYLIST_ORDER_OPTIONS[0];
  const validationHint = !name.trim()
    ? '请先填写歌单名称'
    : selectedLevels.length === 0
      ? '请至少选择 1 个难度'
      : selectedDisciplines.length === 0
        ? '请至少选择 1 个学科'
        : '当前条件下没有匹配的词条';
  const canSave = name.trim().length > 0 && selectedDisciplines.length > 0 && selectedLevels.length > 0 && matchedCount > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSave) return;
    onSave(
      {
        name: name.trim(),
        disciplines: selectedDisciplines,
        levels: selectedLevels,
        order,
      },
      editingPlaylist?.id ?? null
    );
  };

  return (
      <form className="editor-form" onSubmit={handleSubmit}>
        <div className="editor-scroll">
          <div className="editor-field">
            <label htmlFor="playlist-name-input" className="meta-label">歌单名称</label>
            <input
              id="playlist-name-input"
              type="text"
              className="editor-text-input"
              maxLength={32}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="例如：通勤复习、前端与计算机基础"
              autoFocus
            />
          </div>

          <div className="editor-field">
            <div className="editor-field-head">
              <span className="meta-label">包含难度</span>
              <span className="editor-hint">至少选择 1 项</span>
            </div>
            <div className="level-check-row" role="group" aria-label="选择包含的难度">
              {TERM_LEVEL_OPTIONS.map((opt) => {
                const active = selectedLevelSet.has(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    className={`level-check-btn ${active ? 'active' : ''}`}
                    aria-pressed={active}
                    onClick={() => toggleLevel(opt.value)}
                  >
                    {active && <Check size={13} aria-hidden="true" />}
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="editor-field">
            <div className="editor-field-head">
              <span className="meta-label">播放顺序</span>
              <span className="editor-hint">{activeOrderOption.desc}</span>
            </div>
            <div className="order-radio-grid" role="radiogroup" aria-label="选择播放顺序">
              {PLAYLIST_ORDER_OPTIONS.map((opt) => {
                const selected = order === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`order-radio-btn ${selected ? 'selected' : ''}`}
                    onClick={() => setOrder(opt.value)}
                  >
                    <span className="order-radio-title">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="editor-field">
            <div className="editor-field-head">
              <span className="meta-label">选择学科或分类（已选 {selectedDisciplines.length} 科）</span>
              <div className="editor-inline-actions">
                <button type="button" className="text-action-btn" onClick={selectAllDisciplines}>
                  全选
                </button>
                <button type="button" className="text-action-btn" onClick={clearDisciplines}>
                  清空
                </button>
              </div>
            </div>
            <div className="editor-cat-list">
              {DISCIPLINE_CATEGORIES.map((cat) => {
                const catDiscs = DISCIPLINES_BY_CATEGORY.get(cat) ?? [];
                const allChecked = catDiscs.length > 0 && catDiscs.every((d) => selectedDiscSet.has(d.id));
                return (
                  <div key={cat} className="editor-cat-block">
                    <div className="editor-cat-head">
                      <span className="editor-cat-name">{cat}</span>
                      <button
                        type="button"
                        className={`cat-toggle-btn ${allChecked ? 'active' : ''}`}
                        onClick={() => toggleCategory(cat)}
                      >
                        {allChecked ? '取消全选本类' : '全选本类'}
                      </button>
                    </div>
                    <div className="editor-disc-chips">
                      {catDiscs.map((d) => {
                        const checked = selectedDiscSet.has(d.id);
                        return (
                          <button
                            key={d.id}
                            type="button"
                            className={`disc-chip ${checked ? 'active' : ''}`}
                            aria-pressed={checked}
                            style={{ '--chip-accent': d.accent } as React.CSSProperties}
                            onClick={() => toggleDiscipline(d.id)}
                          >
                            <span className="tab-dot" style={{ backgroundColor: d.accent }} aria-hidden="true" />
                            <span>{d.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {selectedDisciplines.length > 1 && order === 'discipline' && (
            <div className="editor-field">
              <div className="editor-field-head">
                <span className="meta-label">已选学科播放顺序</span>
                <span className="editor-hint">可上下调整先后顺序</span>
              </div>
              <div className="ordered-disc-list">
                {selectedDisciplines.map((id, idx) => {
                  const meta = disciplineByIdMap.get(id);
                  if (!meta) return null;
                  return (
                    <div key={id} className="ordered-disc-row">
                      <span className="ordered-disc-index">{idx + 1}</span>
                      <span className="tab-dot" style={{ backgroundColor: meta.accent }} aria-hidden="true" />
                      <span className="ordered-disc-name">{meta.name}</span>
                      <div className="ordered-disc-btns">
                        <button
                          type="button"
                          className="mini-icon-btn"
                          disabled={idx === 0}
                          onClick={() => setSelectedDisciplines((prev) => moveArrayItem(prev, idx, idx - 1))}
                          aria-label={`将「${meta.name}」上移`}
                          title="上移"
                        >
                          <ArrowUp size={13} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="mini-icon-btn"
                          disabled={idx === selectedDisciplines.length - 1}
                          onClick={() => setSelectedDisciplines((prev) => moveArrayItem(prev, idx, idx + 1))}
                          aria-label={`将「${meta.name}」下移`}
                          title="下移"
                        >
                          <ArrowDown size={13} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="mini-icon-btn"
                          onClick={() => toggleDiscipline(id)}
                          aria-label={`移除「${meta.name}」`}
                          title="移除"
                        >
                          <X size={13} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="editor-footer">
          <div className="editor-summary">
            {canSave ? (
              <span>已选 {selectedDisciplines.length} 科，共 <strong>{matchedCount}</strong> 个词条</span>
            ) : (
              <span className="editor-summary-warn">{validationHint}</span>
            )}
          </div>
          <div className="editor-footer-btns">
            <button type="button" className="cleared-btn" onClick={onClose}>取消</button>
            <button type="submit" className="cleared-btn primary" disabled={!canSave}>
              {editingPlaylist ? '保存修改' : '创建并收听'}
            </button>
          </div>
        </div>
      </form>
  );
}

export function PlaylistEditorModal({
  open,
  editingPlaylist,
  onClose,
  onSave,
}: {
  open: boolean;
  editingPlaylist: CustomPlaylist | null;
  onClose: () => void;
  onSave: (draft: CustomPlaylistDraft, editingId: string | null) => void;
}) {
  const [isDirty, setIsDirty] = useState(false);

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      closeOnBackdrop={!isDirty}
      labelledBy="playlist-editor-title"
      className="modal-sheet editor-sheet"
    >
      <div className="modal-sheet-head">
        <div>
          <h2 id="playlist-editor-title" className="modal-sheet-title">
            {editingPlaylist ? '编辑自定义歌单' : '新建自定义歌单'}
          </h2>
          <div className="modal-sheet-sub">按学科、分类与难度自由组合播放列表</div>
        </div>
        <button type="button" className="drawer-close" onClick={onClose} aria-label="关闭" title="关闭 (Esc)">
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <PlaylistEditorForm
        key={editingPlaylist ? editingPlaylist.id : 'new'}
        editingPlaylist={editingPlaylist}
        onClose={onClose}
        onSave={onSave}
        onDirtyChange={setIsDirty}
      />
    </ModalDialog>
  );
}

function PlaylistImportForm({
  onClose,
  onImport,
}: {
  onClose: () => void;
  onImport: (playlists: CustomPlaylist[]) => void;
}) {
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = parseImportedPlaylists(text);
    if (res.error) {
      setError(res.error);
      return;
    }
    onImport(res.playlists);
    onClose();
  };

  return (
    <form className="import-form" onSubmit={handleSubmit}>
      <label htmlFor="playlist-import-textarea" className="meta-label">歌单配置内容</label>
      <textarea
        id="playlist-import-textarea"
        className="import-textarea"
        rows={7}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          if (error) setError(null);
        }}
        placeholder='粘贴导出的 JSON 配置，例如：{"app":"concept-radio","version":1,"playlists":[...]}'
        autoFocus
      />
      {error && <div className="import-error" role="alert">{error}</div>}
      <div className="editor-footer-btns">
        <button type="button" className="cleared-btn" onClick={onClose}>取消</button>
        <button type="submit" className="cleared-btn primary">
          <Upload size={14} aria-hidden="true" />
          <span>确认导入</span>
        </button>
      </div>
    </form>
  );
}

export function PlaylistImportModal({
  open,
  onClose,
  onImport,
}: {
  open: boolean;
  onClose: () => void;
  onImport: (playlists: CustomPlaylist[]) => void;
}) {
  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      labelledBy="playlist-import-title"
      className="detail-sheet"
    >
      <div className="modal-sheet-head">
        <div>
          <h2 id="playlist-import-title" className="modal-sheet-title">导入自定义歌单</h2>
          <div className="modal-sheet-sub">粘贴分享文本或备份的 JSON，支持一次导入多个歌单</div>
        </div>
        <button type="button" className="drawer-close" onClick={onClose} aria-label="关闭" title="关闭 (Esc)">
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <PlaylistImportForm onClose={onClose} onImport={onImport} />
    </ModalDialog>
  );
}
