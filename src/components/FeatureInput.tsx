import { useState } from 'react';
import type { AnalysisInput } from '../types';

interface Props {
  onAnalyze: (input: AnalysisInput) => void;
  onReset: () => void;
  onDemo: () => void;
  loading: boolean;
  error: string;
}

const EMPTY: AnalysisInput = {
  feature: '',
  industry: '',
  jurisdictionA: '',
  jurisdictionB: '',
  excerpts: '',
};

export function FeatureInput({ onAnalyze, onReset, onDemo, loading, error }: Props) {
  const [form, setForm] = useState<AnalysisInput>(EMPTY);

  const set = (k: keyof AnalysisInput) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const analyze = () => onAnalyze(form);

  const reset = () => {
    setForm(EMPTY);
    onReset();
  };

  return (
    <section className="panel">
      <h2 className="panel-title">Feature Analysis</h2>
      <p className="text-xs text-charcoal/70 leading-relaxed mb-4">
        Describe the feature and at least two jurisdictions. Supporting regulatory
        excerpts are optional but improve evidence status.
      </p>

      <label className="block">
        <span className="label">Proposed product feature or technical specification *</span>
        <textarea
          className="input mt-1 h-24 resize-y"
          placeholder="e.g. A fraud-detection service that processes biometric signals and shares audit logs globally"
          value={form.feature}
          onChange={set('feature')}
        />
      </label>

      <label className="block mt-3">
        <span className="label">Industry or product type *</span>
        <input
          className="input mt-1"
          placeholder="e.g. Financial technology"
          value={form.industry}
          onChange={set('industry')}
        />
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
        <label className="block">
          <span className="label">Jurisdiction A *</span>
          <input
            className="input mt-1"
            placeholder="e.g. European Union"
            value={form.jurisdictionA}
            onChange={set('jurisdictionA')}
          />
        </label>
        <label className="block">
          <span className="label">Jurisdiction B *</span>
          <input
            className="input mt-1"
            placeholder="e.g. United States (California)"
            value={form.jurisdictionB}
            onChange={set('jurisdictionB')}
          />
        </label>
      </div>

      <label className="block mt-3">
        <span className="label">Supporting regulatory excerpts (optional)</span>
        <textarea
          className="input mt-1 h-24 resize-y"
          placeholder="Paste exact statutory text you have collected. LexForge never invents citations."
          value={form.excerpts}
          onChange={set('excerpts')}
        />
      </label>

      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-accent">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-3 mt-5">
        <button type="button" className="btn-primary" onClick={analyze} disabled={loading}>
          {loading ? 'Analyzing\u2026' : 'Analyze'}
        </button>
        <button type="button" className="btn-secondary" onClick={reset} disabled={loading}>
          Reset
        </button>
        <button type="button" className="btn-secondary" onClick={onDemo} disabled={loading}>
          Load Demo
        </button>
      </div>
      <p className="text-xs text-charcoal/60 mt-3">
        Load Demo opens a clearly labelled sample scenario using fictional
        jurisdictions and fictional requirements.
      </p>
    </section>
  );
}
