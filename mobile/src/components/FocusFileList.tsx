import React, { useId, useRef, useState } from 'react';
import { getFocusCharacters } from '../utils/focusClipboard';

type SavedEntry = { item: { prompt?: string } };
type FocusFile = {
  id: string;
  name: string;
  updatedAt: number;
  focusItems?: SavedEntry[];
  bottleneckItems?: SavedEntry[];
};

export type FocusFileListProps = {
  profiles: FocusFile[];
  loadedProfileId: string | null;
  onRename: (id: string, name: string) => Promise<void>;
  onMove: (id: string, targetId: string, position: 'before' | 'after') => Promise<void>;
  onLoad: (profile: FocusFile) => void;
  onOverwrite: (id: string) => void;
  onDelete: (id: string) => void;
  formatDateTime: (timestamp: number) => string;
};

function FileName({ file, onRename }: { file: FocusFile; onRename: FocusFileListProps['onRename'] }) {
  const [draft, setDraft] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const editButton = useRef<HTMLButtonElement>(null);
  function finish() {
    setDraft(null);
    setError('');
    requestAnimationFrame(() => editButton.current?.focus());
  }
  if (draft === null) return (
    <button type="button" className="focus-file-name" ref={editButton}
      aria-label={`Rename ${file.name}`} title="Rename file" onClick={() => setDraft(file.name)}>
      {file.name}<span aria-hidden="true">✎</span>
    </button>
  );
  return (
    <form className="focus-file-editor" onSubmit={async event => {
      event.preventDefault();
      if (saving || !draft.trim()) return;
      setSaving(true);
      try {
        if (draft.trim() !== file.name) await onRename(file.id, draft.trim());
        finish();
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : 'Could not rename the file.');
      } finally { setSaving(false); }
    }}>
      <input aria-label={`New name for ${file.name}`} autoFocus value={draft} disabled={saving}
        onFocus={event => event.currentTarget.select()} onChange={event => setDraft(event.target.value)}
        onKeyUp={event => {
          if (event.key === 'Escape' && !event.nativeEvent.isComposing) {
            event.stopPropagation();
            finish();
          }
        }} />
      <button type="submit" disabled={saving || !draft.trim()}>Save</button>
      <button type="button" disabled={saving} onClick={finish}>Cancel</button>
      {error && <span className="focus-file-error" role="alert">{error}</span>}
    </form>
  );
}

function FileWords({ file }: { file: FocusFile }) {
  const characters = getFocusCharacters([...(file.focusItems || []), ...(file.bottleneckItems || [])].map(entry => entry?.item));
  return characters.length ? (
    <ul className="focus-file-grid" aria-label={`Words in ${file.name}`} lang="zh-Hans">
      {characters.map(character => <li key={character}>{character}</li>)}
    </ul>
  ) : <p className="focus-file-empty">No words saved in this file.</p>;
}

type RowProps = Pick<FocusFileListProps, 'onRename' | 'onLoad' | 'onOverwrite' | 'onDelete' | 'formatDateTime'> & {
  file: FocusFile;
  loaded: boolean;
  onDragStart: (event: React.DragEvent) => void;
  moveUp?: () => void;
  moveDown?: () => void;
};

function FileRow({ file, loaded, onDragStart, moveUp, moveDown, onRename, onLoad, onOverwrite, onDelete, formatDateTime }: RowProps) {
  const [expanded, setExpanded] = useState(false);
  const previewId = useId();
  return (
    <>
      <div className="focus-file-header">
        <div className="focus-file-order">
          <span className="focus-file-grip" draggable={Boolean(moveUp || moveDown)} onDragStart={onDragStart}
            title={`Drag ${file.name} to reorder`} aria-hidden="true">⠿</span>
          <div className="focus-file-arrows">
            <button type="button" disabled={!moveUp} aria-label={`Move ${file.name} up`} title="Move up" onClick={moveUp}>▴</button>
            <button type="button" disabled={!moveDown} aria-label={`Move ${file.name} down`} title="Move down" onClick={moveDown}>▾</button>
          </div>
        </div>
        <div className="focus-file-info">
          <div className="focus-file-title">
            <FileName file={file} onRename={onRename} />
            {loaded && <span className="focus-file-loaded">Loaded</span>}
          </div>
          <span className="focus-file-date">Updated {formatDateTime(file.updatedAt)}</span>
        </div>
        <div className="focus-file-actions">
          <button type="button" aria-expanded={expanded} aria-controls={previewId}
            aria-label={`${expanded ? 'Hide' : 'Show'} words in ${file.name}`} onClick={() => setExpanded(!expanded)}>
            <span aria-hidden="true">{expanded ? '▾' : '▸'}</span> Words
          </button>
          <button type="button" className={loaded ? undefined : 'focus-file-primary'}
            aria-label={`Load ${file.name}`} onClick={() => onLoad(file)}>Load</button>
          <button type="button" aria-label={`Overwrite ${file.name}`} onClick={() => onOverwrite(file.id)}>Overwrite</button>
          <button type="button" className="focus-file-delete" aria-label={`Delete ${file.name}`}
            onClick={() => onDelete(file.id)}>Delete</button>
        </div>
      </div>
      <div id={previewId} hidden={!expanded}>{expanded && <FileWords file={file} />}</div>
    </>
  );
}

export function FocusFileList({ profiles, loadedProfileId, onMove, ...actions }: FocusFileListProps) {
  const [dragId, setDragId] = useState<string | null>(null);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const dragIndex = profiles.findIndex(profile => profile.id === dragId);
  async function move(id: string, targetId: string, position: 'before' | 'after') {
    setError('');
    try { await onMove(id, targetId, position); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not move the file.'); }
  }
  function endDrag() {
    setDragId(null);
    setHoverId(null);
  }
  return (
    <>
      {error && <span className="focus-file-error" role="alert">{error}</span>}
      <ol className="focus-files" aria-label="Focus files" onDragEnd={endDrag}>
        {profiles.map((file, index) => {
          const loaded = file.id === loadedProfileId;
          const canDrop = dragIndex >= 0 && dragIndex !== index;
          const position = dragIndex < index ? 'after' : 'before';
          return (
            <li key={file.id} className="focus-file" data-loaded={loaded} data-dragging={file.id === dragId}
              data-drop={canDrop && hoverId === file.id ? position : undefined}
              onDragOver={event => {
                if (!canDrop) return;
                event.preventDefault();
                event.dataTransfer.dropEffect = 'move';
                setHoverId(file.id);
              }}
              onDragLeave={event => {
                if (!event.currentTarget.contains(event.relatedTarget as Node)) setHoverId(null);
              }}
              onDrop={event => {
                if (!canDrop || !dragId) return;
                event.preventDefault();
                endDrag();
                void move(dragId, file.id, position);
              }}>
              <FileRow {...actions} file={file} loaded={loaded}
                onDragStart={event => {
                  event.dataTransfer.effectAllowed = 'move';
                  event.dataTransfer.setData('application/x-tensai-focus-file', file.id);
                  const row = event.currentTarget.closest('li')!;
                  const bounds = row.getBoundingClientRect();
                  event.dataTransfer.setDragImage(row, event.clientX - bounds.left, event.clientY - bounds.top);
                  setDragId(file.id);
                }}
                moveUp={index > 0 ? () => void move(file.id, profiles[index - 1].id, 'before') : undefined}
                moveDown={index + 1 < profiles.length ? () => void move(file.id, profiles[index + 1].id, 'after') : undefined} />
            </li>
          );
        })}
      </ol>
    </>
  );
}
