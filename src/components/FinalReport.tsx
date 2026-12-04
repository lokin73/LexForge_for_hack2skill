import { useState } from 'react';
import type { AnalysisResult, SourceRecord, AmendmentImpact } from '../types';

interface Props {
  result: AnalysisResult | null;
  sources: SourceRecord[];
  impact: (AmendmentImpact & { simulatedAmendment: string }) | null;
}

const DISCLAIMER =
  'LexForge provides compliance-engineering drafts for informational purposes only, not formal legal counsel. Findings require verification against applicable legal sources and professional review.';

function buildReport(
  result: AnalysisResult,
  sources: SourceRecord[],
  impact: (AmendmentImpact & { simulatedAmendment: string }) | null
): string {
  const lines: string[] = [];
  const push = (s = '') => lines.push(s);

  push('=== LexForge Final Report ===');
  push(`Generated: ${new Date(result.createdAt).toLocaleString()}`);
  push(
    result.isDemo
      ? 'MODE: DEMO SCENARIO \u2014 ILLUSTRATIVE DEMO DATA, NOT VERIFIED LAW'
      : 'MODE: Deterministic demo analysis \u2014 not AI research, not legal verification'
  );
  push();
  push('1. SUMMARY');
  push(result.summary);
  push();
  push('2. CONFLICT MATRIX');
  result.conflicts.forEach((c) => {
    push(`[${c.id}] Severity: ${c.severity} | Status: ${c.evidenceStatus}`);
    push(`Requirement A (${c.jurisdictionA}): ${c.requirementA}`);
    push(`Requirement B (${c.jurisdictionB}): ${c.requirementB}`);
    if (c.excerptA) push(`Excerpt A: "${c.excerptA}"${c.sourceA ? ` \u2014 ${c.sourceA}` : ''}`);
    if (c.excerptB) push(`Excerpt B: "${c.excerptB}"${c.sourceB ? ` \u2014 ${c.sourceB}` : ''}`);
    push(`Potential incompatibility: ${c.explanation}`);
    push(`Practical product impact: ${c.impact}`);
    push(`Suggested resolution: ${c.resolution}`);
    push(`Remaining uncertainty: ${c.uncertainty}`);
    push('');
  });
  push('3. ARCHITECTURE RECOMMENDATIONS');
  result.recommendations.forEach((r) => {
    push(`[${r.id}] ${r.title}`);
    push(`Purpose: ${r.purpose}`);
    push(`Requirements preserved: ${r.requirementsPreserved}`);
    push(`Trade-offs: ${r.tradeOffs}`);
    push(`Implementation considerations: ${r.implementation}`);
    push(`Unresolved legal questions: ${r.unresolvedQuestions}`);
    push('');
  });
  push('4. EVIDENCE AND SOURCE EXCERPTS');
  const userSources = sources.filter((s) => !s.isDemo);
  const demoSources = sources.filter((s) => s.isDemo);
  if (userSources.length === 0 && demoSources.length === 0) {
    push('Evidence unavailable \u2014 verification required.');
  } else {
    userSources.forEach((s) => {
      push(`USER-SUPPLIED: ${s.title} (${s.jurisdiction}${s.sectionId ? `, ${s.sectionId}` : ''})`);
      push(`Text (unchanged): ${s.text}`);
      push('');
    });
    demoSources.forEach((s) => {
      push(`DEMO \u2014 ILLUSTRATIVE DEMO DATA, NOT VERIFIED LAW: ${s.title} (${s.jurisdiction}${s.sectionId ? `, ${s.sectionId}` : ''})`);
      push(`Text (unchanged): ${s.text}`);
      push('');
    });
  }
  push('5. AMENDMENT IMPACT');
  if (impact) {
    push(`SIMULATED \u2014 NOT ACTUAL LAW. Simulated amendment: ${impact.simulatedAmendment}`);
    impact.conflictReassessments.forEach((r) => {
      push(`[${r.conflictId}] Before: ${r.before}`);
      push(`[${r.conflictId}] After (simulated): ${r.after}`);
    });
    impact.recommendationReassessments.forEach((r) => {
      push(`[${r.recommendationId}] Before: ${r.before}`);
      push(`[${r.recommendationId}] After (simulated): ${r.after}`);
    });
  } else {
    push('No amendment simulation was run.');
  }
  push();
  push('6. UNRESOLVED QUESTIONS AND DISCLAIMER');
  result.conflicts.forEach((c) => push(`- [${c.id}] ${c.uncertainty}`));
  result.recommendations.forEach((r) => push(`- [${r.id}] ${r.unresolvedQuestions}`));
  push();
  push(DISCLAIMER);
  return lines.join('\n');
}

export function FinalReport({ result, sources, impact }: Props) {
  const [copied, setCopied] = useState<'idle' | 'ok' | 'fail'>('idle');

  const copy = async () => {
    if (!result) return;
    const text = buildReport(result, sources, impact);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (!ok) throw new Error('execCommand copy failed');
      }
      setCopied('ok');
    } catch {
      setCopied('fail');
    }
    window.setTimeout(() => setCopied('idle'), 4000);
  };

  return (
    <section className="panel">
      <h2 className="panel-title">Final Report</h2>
      {!result ? (
        <p className="empty-state">
          The report is generated from an analysis. Run an analysis or load the demo
          scenario first.
        </p>
      ) : (
        <>
          <button type="button" className="btn-primary" onClick={copy}>
            Copy Report
          </button>
          {copied === 'ok' && (
            <p role="status" className="text-sm text-charcoal mt-2 font-medium">
              Report copied to clipboard.
            </p>
          )}
          {copied === 'fail' && (
            <p role="alert" className="text-sm text-accent mt-2 font-medium">
              Clipboard access failed. The full report is shown below \u2014 select and copy it
              manually.
            </p>
          )}
          <details className="mt-3">
            <summary className="text-sm font-semibold text-charcoal cursor-pointer">
              Preview report text
            </summary>
            <pre className="mt-2 text-xs text-charcoal whitespace-pre-wrap bg-white/70 border border-neutral-300 rounded p-3 max-h-96 overflow-auto">
              {buildReport(result, sources, impact)}
            </pre>
          </details>
        </>
      )}
    </section>
  );
}
