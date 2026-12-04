export type EvidenceStatus =
  | 'evidence-supported'
  | 'possible-tension'
  | 'unverified-hypothesis'
  | 'evidence-unavailable';

export type Severity = 'high' | 'medium' | 'low';

export interface SourceRecord {
  id: string;
  title: string;
  jurisdiction: string;
  sectionId?: string;
  text: string;
  isDemo: boolean;
}

export interface AnalysisInput {
  feature: string;
  industry: string;
  jurisdictionA: string;
  jurisdictionB: string;
  excerpts: string;
}

export interface ConflictFinding {
  id: string;
  requirementA: string;
  jurisdictionA: string;
  requirementB: string;
  jurisdictionB: string;
  excerptA?: string;
  excerptB?: string;
  sourceA?: string;
  sourceB?: string;
  explanation: string;
  impact: string;
  severity: Severity;
  evidenceStatus: EvidenceStatus;
  resolution: string;
  uncertainty: string;
}

export interface ArchitectureRecommendation {
  id: string;
  title: string;
  purpose: string;
  requirementsPreserved: string;
  tradeOffs: string;
  implementation: string;
  unresolvedQuestions: string;
  relatedConflictId?: string;
}

export interface AmendmentImpact {
  simulatedAmendment: string;
  affectedConflictIds: string[];
  conflictReassessments: { conflictId: string; before: string; after: string }[];
  recommendationReassessments: { recommendationId: string; before: string; after: string }[];
}

export interface AnalysisResult {
  id: string;
  input: AnalysisInput;
  summary: string;
  conflicts: ConflictFinding[];
  recommendations: ArchitectureRecommendation[];
  isDemo: boolean;
  createdAt: string;
}
