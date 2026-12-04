import type { ArchitectureRecommendation } from '../types';

export function FixLab({
  recommendations,
}: {
  recommendations: ArchitectureRecommendation[];
}) {
  return (
    <section className="panel">
      <h2 className="panel-title">Architecture Fix Lab</h2>
      <p className="text-xs text-charcoal/70 leading-relaxed mb-4">
        Technical mitigations drafted for the analysed feature. Recommendations never
        suggest bypassing mandatory rights, erasure duties, or breach-notification
        obligations.
      </p>
      {recommendations.length === 0 ? (
        <p className="empty-state">
          Run an analysis to generate architecture recommendations.
        </p>
      ) : (
        <ul className="space-y-4">
          {recommendations.map((r) => (
            <li key={r.id} className="border border-neutral-300 rounded p-4 bg-white/70">
              <p className="text-sm font-semibold text-charcoal mb-3">
                <span className="text-xs font-bold tracking-wide bg-powder px-2 py-0.5 rounded mr-2">
                  {r.id}
                </span>
                {r.title}
              </p>
              <dl className="space-y-2 text-sm">
                <div>
                  <dt className="label">Purpose</dt>
                  <dd className="text-charcoal">{r.purpose}</dd>
                </div>
                <div>
                  <dt className="label">Requirements preserved</dt>
                  <dd className="text-charcoal">{r.requirementsPreserved}</dd>
                </div>
                <div>
                  <dt className="label">Trade-offs</dt>
                  <dd className="text-charcoal">{r.tradeOffs}</dd>
                </div>
                <div>
                  <dt className="label">Implementation considerations</dt>
                  <dd className="text-charcoal">{r.implementation}</dd>
                </div>
                <div>
                  <dt className="label">Unresolved legal questions</dt>
                  <dd className="text-charcoal">{r.unresolvedQuestions}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
