import type { ConflictFinding } from '../types';

const STATUS_LABEL: Record<ConflictFinding['evidenceStatus'], string> = {
  'evidence-supported': 'Evidence-supported conflict',
  'possible-tension': 'Possible tension \u2014 verification required',
  'unverified-hypothesis': 'Unverified hypothesis',
  'evidence-unavailable': 'Evidence unavailable \u2014 verification required',
};

export function ConflictMatrix({
  conflicts,
  showEmpty,
}: {
  conflicts: ConflictFinding[];
  showEmpty: boolean;
}) {
  return (
    <section className="panel">
      <h2 className="panel-title">Conflict Matrix</h2>
      {conflicts.length === 0 ? (
        <p className="empty-state">
          {showEmpty
            ? 'No analysis yet. Describe a feature on the left and press Analyze, or press Load Demo.'
            : 'Run an analysis to populate the conflict matrix.'}
        </p>
      ) : (
        <ul className="space-y-4">
          {conflicts.map((c) => (
            <li key={c.id} className="border border-neutral-300 rounded p-4 bg-white/70">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="text-xs font-bold tracking-wide text-charcoal bg-powder px-2 py-0.5 rounded">
                  {c.id}
                </span>
                <span
                  className={`text-xs font-bold tracking-wide px-2 py-0.5 rounded text-white ${
                    c.severity === 'high'
                      ? 'bg-accent'
                      : c.severity === 'medium'
                        ? 'bg-charcoal'
                        : 'bg-neutral-500'
                  }`}
                >
                  Severity: {c.severity}
                </span>
                <span
                  className={`text-xs font-bold tracking-wide px-2 py-0.5 rounded ${
                    c.evidenceStatus === 'evidence-supported'
                      ? 'bg-powder text-charcoal'
                      : 'bg-accent text-white'
                  }`}
                >
                  {STATUS_LABEL[c.evidenceStatus]}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                <div className="border border-neutral-300 rounded p-3 bg-beige/60">
                  <p className="label mb-1">
                    Requirement A \u2014 {c.jurisdictionA}
                  </p>
                  <p className="text-charcoal">{c.requirementA}</p>
                </div>
                <div className="border border-neutral-300 rounded p-3 bg-beige/60">
                  <p className="label mb-1">
                    Requirement B \u2014 {c.jurisdictionB}
                  </p>
                  <p className="text-charcoal">{c.requirementB}</p>
                </div>
              </div>

              {(c.excerptA || c.excerptB || c.sourceA || c.sourceB) && (
                <div className="mt-3 border border-neutral-300 rounded p-3 bg-white">
                  <p className="label mb-2">Supporting excerpts and source details</p>
                  {c.excerptA && (
                    <p className="text-xs text-charcoal/80 whitespace-pre-wrap border-l-2 border-powder pl-2 mb-2">
                      \u201c{c.excerptA}\u201d{c.sourceA ? ` \u2014 ${c.sourceA}` : ''}
                    </p>
                  )}
                  {c.excerptB && (
                    <p className="text-xs text-charcoal/80 whitespace-pre-wrap border-l-2 border-powder pl-2">
                      \u201c{c.excerptB}\u201d{c.sourceB ? ` \u2014 ${c.sourceB}` : ''}
                    </p>
                  )}
                  {!c.excerptA && !c.excerptB && (
                    <p className="text-xs text-charcoal/70 italic">
                      Evidence unavailable \u2014 verification required.
                    </p>
                  )}
                  {(c.sourceA || c.sourceB) && (
                    <p className="text-[11px] text-charcoal/60 mt-2">
                      Source details: {[c.sourceA, c.sourceB].filter(Boolean).join(' | ')}
                    </p>
                  )}
                </div>
              )}

              <div className="mt-3 space-y-2 text-sm">
                <p>
                  <span className="label">Potential incompatibility: </span>
                  {c.explanation}
                </p>
                <p>
                  <span className="label">Practical product impact: </span>
                  {c.impact}
                </p>
                <p>
                  <span className="label">Suggested resolution: </span>
                  {c.resolution}
                </p>
                <p>
                  <span className="label">Remaining uncertainty: </span>
                  {c.uncertainty}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
