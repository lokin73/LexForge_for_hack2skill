import { useState } from 'react';
import type { AnalysisResult, AmendmentImpact } from '../types';

interface Props {
  result: AnalysisResult | null;
  onSimulate: (amendment: string) => void;
  impact: (AmendmentImpact & { simulatedAmendment: string }) | null;
}

export function ShockTest({ result, onSimulate, impact }: Props) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  const run = () => {
    if (!text.trim()) {
      setError('Enter a simulated amendment text to run the test.');
      return;
    }
    if (!result) {
      setError('Run a baseline analysis first.');
      return;
    }
    setError('');
    onSimulate(text.trim());
  };

  return (
    <section className="panel">
      <h2 className="panel-title">Amendment Shock Test</h2>
      <p className="text-xs text-charcoal/70 leading-relaxed mb-3">
        Paste a hypothetical regulatory amendment. The engine re-runs its deterministic
        checks against the stored baseline. The baseline analysis is preserved.
      </p>
      <p className="text-xs font-bold tracking-wide bg-accent text-white px-2 py-1 rounded inline-block mb-3">
        SIMULATED \u2014 NOT ACTUAL LAW
      </p>

      <textarea
        className="input h-24 resize-y"
        placeholder="e.g. Hypothetical amendment: erasure requests must now be completed within 7 days, including backups"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      {error && (
        <p role="alert" className="mt-2 text-sm font-medium text-accent">
          {error}
        </p>
      )}
      <button type="button" className="btn-primary mt-3" onClick={run}>
        Run Simulation
      </button>

      {!result && (
        <p className="empty-state mt-4">
          No baseline analysis yet. Run an analysis first so the simulation has a
          baseline to compare against.
        </p>
      )}

      {impact && result && (
        <div className="mt-5 border-t border-neutral-300 pt-4">
          <p className="text-sm text-charcoal">
            <span className="label">Simulated amendment: </span>
            {impact.simulatedAmendment}
          </p>

          <h3 className="subheading mt-4">Before and after \u2014 conflicts</h3>
          {impact.conflictReassessments.map((r) => (
            <div key={r.conflictId} className="border border-neutral-300 rounded p-3 bg-white/70 mt-2 text-sm">
              <p className="text-xs font-bold tracking-wide bg-powder px-2 py-0.5 rounded inline-block mb-2">
                {r.conflictId}
              </p>
              <p className="text-charcoal">
                <span className="label">Before (baseline): </span>
                {r.before}
              </p>
              <p className="text-charcoal mt-2">
                <span className="label">After (simulated): </span>
                {r.after}
              </p>
            </div>
          ))}

          <h3 className="subheading mt-4">Before and after \u2014 architecture recommendations</h3>
          {impact.recommendationReassessments.map((r) => (
            <div key={r.recommendationId} className="border border-neutral-300 rounded p-3 bg-white/70 mt-2 text-sm">
              <p className="text-xs font-bold tracking-wide bg-powder px-2 py-0.5 rounded inline-block mb-2">
                {r.recommendationId}
              </p>
              <p className="text-charcoal">
                <span className="label">Before (baseline): </span>
                {r.before}
              </p>
              <p className="text-charcoal mt-2">
                <span className="label">After (simulated): </span>
                {r.after}
              </p>
            </div>
          ))}

          <p className="text-xs text-charcoal/70 mt-4">
            All changes above were produced by deterministic keyword checks against a
            simulated amendment (SIMULATED \u2014 NOT ACTUAL LAW). The baseline analysis is
            unchanged.
          </p>
        </div>
      )}
    </section>
  );
}
