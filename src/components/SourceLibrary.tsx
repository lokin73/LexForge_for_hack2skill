import { useState } from 'react';
import type { SourceRecord } from '../types';

interface Props {
  sources: SourceRecord[];
  onAdd: (s: Omit<SourceRecord, 'id' | 'isDemo'>) => void;
  onRemove: (id: string) => void;
}

export function SourceLibrary({ sources, onAdd, onRemove }: Props) {
  const [title, setTitle] = useState('');
  const [jurisdiction, setJurisdiction] = useState('');
  const [sectionId, setSectionId] = useState('');
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  const handleFile = async (file: File) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.txt')) {
      setError('Only .txt files are supported.');
      return;
    }
    const content = await file.text();
    setText(content);
  };

  const submit = () => {
    if (!title.trim() || !jurisdiction.trim() || !text.trim()) {
      setError('Title, jurisdiction, and source text are required.');
      return;
    }
    setError('');
    onAdd({
      title: title.trim(),
      jurisdiction: jurisdiction.trim(),
      sectionId: sectionId.trim() || undefined,
      text,
    });
    setTitle('');
    setJurisdiction('');
    setSectionId('');
    setText('');
  };

  return (
    <section className="panel">
      <h2 className="panel-title">Legal Source Library</h2>
      <p className="text-xs text-charcoal/70 leading-relaxed mb-4">
        Add records of sources you supply. Evidence text is stored exactly as pasted
        and is never altered. Your records are clearly user-supplied; anything marked{' '}
        <span className="font-semibold">demo</span> is illustrative only.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input
          className="input sm:col-span-1"
          placeholder="Source title (required)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          className="input"
          placeholder="Jurisdiction (required)"
          value={jurisdiction}
          onChange={(e) => setJurisdiction(e.target.value)}
        />
        <input
          className="input"
          placeholder="Section identifier (optional)"
          value={sectionId}
          onChange={(e) => setSectionId(e.target.value)}
        />
      </div>
      <textarea
        className="input mt-3 h-28 resize-y"
        placeholder="Paste exact source text here (required) \u2014 kept unchanged"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <div className="flex flex-wrap items-center gap-3 mt-3">
        <label className="btn-secondary cursor-pointer">
          Upload TXT
          <input
            type="file"
            accept=".txt,text/plain"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
              e.target.value = '';
            }}
          />
        </label>
        <button type="button" className="btn-primary" onClick={submit}>
          Add Source
        </button>
        {error && <span className="text-sm text-accent font-medium">{error}</span>}
      </div>

      <ul className="mt-5 space-y-3">
        {sources.length === 0 && (
          <li className="empty-state">No source records yet. Add one above or load the demo scenario.</li>
        )}
        {sources.map((s) => (
          <li key={s.id} className="border border-neutral-300 bg-white/60 p-3 rounded">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-charcoal">
                  {s.title}{' '}
                  <span
                    className={`ml-2 align-middle text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded ${
                      s.isDemo ? 'bg-powder text-charcoal' : 'bg-charcoal text-beige'
                    }`}
                  >
                    {s.isDemo ? 'demo data' : 'user-supplied evidence'}
                  </span>
                </p>
                <p className="text-xs text-charcoal/70 mt-0.5">
                  {s.jurisdiction}
                  {s.sectionId ? ` \u00b7 ${s.sectionId}` : ''}
                </p>
                <p className="text-xs text-charcoal/80 mt-2 whitespace-pre-wrap border-l-2 border-neutral-300 pl-2">
                  {s.text}
                </p>
              </div>
              <button
                type="button"
                className="btn-danger-ghost shrink-0"
                onClick={() => onRemove(s.id)}
                aria-label={`Remove source ${s.title}`}
              >
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
