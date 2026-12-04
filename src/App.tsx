import { useState } from 'react';
import { FeatureInput } from './components/FeatureInput';
import { SourceLibrary } from './components/SourceLibrary';
import { ConflictMatrix } from './components/ConflictMatrix';
import { FixLab } from './components/FixLab';
import { ShockTest } from './components/ShockTest';
import { FinalReport } from './components/FinalReport';
import { runAnalysis, assessAmendment, loadDemoSources, runDemoAnalysis } from './lib/engine';
import type {
  AnalysisInput,
  AnalysisResult,
  SourceRecord,
  AmendmentImpact,
} from './types';

const DISCLAIMER =
  'LexForge provides compliance-engineering drafts for informational purposes only, not formal legal counsel. Findings require verification against applicable legal sources and professional review.';

export default function App() {
  const [sources, setSources] = useState<SourceRecord[]>([]);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [analysisError, setAnalysisError] = useState('');
  const [impact, setImpact] = useState<(AmendmentImpact & { simulatedAmendment: string }) | null>(
    null
  );

  const handleAnalyze = (input: AnalysisInput) => {
    setAnalysisError('');
    if (!input.feature.trim() || !input.industry.trim()) {
      setAnalysisError('Feature description and industry are required.');
      return;
    }
    const a = input.jurisdictionA.trim();
    const b = input.jurisdictionB.trim();
    if (!a || !b) {
      setAnalysisError('At least two jurisdictions are required.');
      return;
    }
    if (a.toLowerCase() === b.toLowerCase()) {
      setAnalysisError('The two jurisdictions must be different.');
      return;
    }
    setLoading(true);
    // Deterministic demo analysis; timeout exists purely to surface the loading state.
    window.setTimeout(() => {
      try {
        setResult(runAnalysis(input, sources));
        setImpact(null);
      } catch {
        setAnalysisError('Analysis failed unexpectedly. Check your inputs and try again.');
      } finally {
        setLoading(false);
      }
    }, 600);
  };

  const handleDemo = () => {
    setAnalysisError('');
    setLoading(true);
    window.setTimeout(() => {
      setSources(loadDemoSources());
      setResult(runDemoAnalysis());
      setImpact(null);
      setLoading(false);
    }, 600);
  };

  const handleReset = () => {
    setResult(null);
    setImpact(null);
    setAnalysisError('');
  };

  const handleSimulate = (amendment: string) => {
    if (!result) return;
    setImpact({ simulatedAmendment: amendment, ...assessAmendment(result, amendment) });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-powder border-b border-neutral-300">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-8">
          <h1 className="text-3xl md:text-4xl font-light tracking-[0.35em] uppercase text-charcoal">
            LexForge
          </h1>
          <p className="text-sm text-charcoal/80 mt-2 max-w-2xl">
            Cross-Jurisdictional Regulatory Conflict Resolver. Deterministic
            compliance-engineering drafts for product teams.
          </p>
          <p className="mt-4 text-xs md:text-sm font-semibold text-charcoal bg-beige border border-accent/60 rounded px-3 py-2 max-w-3xl">
            {DISCLAIMER}
          </p>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-6 py-6 md:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-6 items-start">
          <div className="space-y-6">
            <FeatureInput
              onAnalyze={handleAnalyze}
              onReset={handleReset}
              onDemo={handleDemo}
              loading={loading}
              error={analysisError}
            />
            <SourceLibrary
              sources={sources}
              onAdd={(s) =>
                setSources((prev) => [
                  ...prev,
                  { ...s, id: `src-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, isDemo: false },
                ])
              }
              onRemove={(id) => setSources((prev) => prev.filter((s) => s.id !== id))}
            />
          </div>

          <div className="space-y-6">
            {loading && (
              <div
                role="status"
                className="panel border-charcoal/40 text-sm font-medium text-charcoal"
              >
                Running deterministic demo analysis&#8230; This tool does not perform
                legal research.
              </div>
            )}
            <ConflictMatrix conflicts={result?.conflicts ?? []} showEmpty />
            <FixLab recommendations={result?.recommendations ?? []} />
            <ShockTest result={result} onSimulate={handleSimulate} impact={impact} />
            <FinalReport result={result} sources={sources} impact={impact} />
          </div>
        </div>
      </main>

      <footer className="bg-powder border-t border-neutral-300">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4">
          <p className="text-xs text-charcoal/80">
            All analyses are deterministic demo drafts produced locally in your browser
            session. {DISCLAIMER}
          </p>
        </div>
      </footer>
    </div>
  );
}
