import type {
  AnalysisResult,
  ConflictFinding,
  ArchitectureRecommendation,
  SourceRecord,
} from '../types';

// Deterministic keyword-driven engine. This is a rule-based demo drafter,
// not AI research or legal verification. Every output is a draft.

interface TopicRule {
  keywords: string[];
  label: string;
  requirementA: string;
  requirementB: string;
  explanation: string;
  impact: string;
  severity: ConflictFinding['severity'];
  resolution: string;
  uncertainty: string;
  mitigation: {
    title: string;
    purpose: string;
    requirementsPreserved: string;
    tradeOffs: string;
    implementation: string;
    unresolvedQuestions: string;
  };
}

const TOPIC_RULES: TopicRule[] = [
  {
    keywords: ['biometric', 'face', 'fingerprint', 'voiceprint'],
    label: 'biometric data processing',
    requirementA:
      'Biometric data processing requires explicit, informed consent and may require regulatory registration before deployment.',
    requirementB:
      'Biometric data used for fraud prevention and security may be processed under legitimate-interest or security exemptions without granular consent.',
    explanation:
      'One jurisdiction treats biometric processing as consent-gated while the other provides a security/fraud exemption path. A single global consent flow either under-collects consent in the first jurisdiction or unnecessarily blocks users in the second.',
    impact:
      'A global consent gate may make the feature unlawful or impractical in one market; shipping without consent may expose the product to enforcement in the other.',
    severity: 'high',
    resolution:
      'Deploy jurisdiction-scoped consent gates: full explicit consent where required, exemption-based processing documented case-by-case where permitted. Store consent artifacts per region.',
    uncertainty:
      'The exact scope of the security exemption and whether marketing use of biometrics qualifies remain open and must be verified against current law.',
    mitigation: {
      title: 'Regional consent and processing separation',
      purpose:
        'Ensure biometric data is collected, consented, and processed under region-specific rules rather than a single global policy.',
      requirementsPreserved:
        'Preserves explicit-consent obligations where they apply and preserves security-exemption processing where lawful, without cross-contaminating data.',
      tradeOffs:
        'Higher infrastructure cost, more complex release testing, and fragmented analytics across regions.',
      implementation:
        'Region tag at data-capture time; separate storage partitions or regional processors; consent-state service evaluated at feature runtime; documented exemption review per region.',
      unresolvedQuestions:
        'Whether exemption-processed biometric data may ever be re-used for other purposes, and whether cross-region backup is itself a restricted transfer.',
    },
  },
  {
    keywords: ['audit', 'log', 'logging', 'monitor', 'record of processing'],
    label: 'audit logging and cross-border access',
    requirementA:
      'Operational audit logs must be retained for a defined minimum period and made available to regulators on request.',
    requirementB:
      'Personal data contained in logs may not be transferred to, or accessed from, another jurisdiction without an approved transfer mechanism, and erasure timelines may conflict with long retention.',
    explanation:
      'Audit access requirements pull in the opposite direction from transfer and erasure restrictions: satisfying an overseas regulator access demand may itself constitute a restricted transfer, while deleting logs early may breach retention duties.',
    impact:
      'Engineering teams cannot expose a single global admin console or a single log-retention policy without surfacing restricted data across borders.',
    severity: 'high',
    resolution:
      'Introduce a controlled audit gateway: regulators access redacted or in-region review environments; retention windows are configured per jurisdiction with legal-hold overrides.',
    uncertainty:
      'Which transfer mechanisms are accepted for regulator access, and whether remote read-only access counts as a transfer, must be verified.',
    mitigation: {
      title: 'Controlled audit gateway with regional review environments',
      purpose:
        'Allow legitimate audit and regulator access without bulk cross-border export of personal data.',
      requirementsPreserved:
        'Preserves regulator access and audit-trail duties while keeping raw logs in-region under regional retention clocks.',
      tradeOffs:
        'Slower audit responses, additional proxy infrastructure, and duplicated access-control logic.',
      implementation:
        'Read-only, redacted review endpoint per region; query broker that strips fields not permitted by the destination jurisdiction; immutable audit of every gateway query; retention scheduler with legal-hold flags.',
      unresolvedQuestions:
        'Whether aggregated or pseudonymised log views still count as personal data, and who certifies the redaction rules.',
    },
  },
  {
    keywords: ['erasure', 'deletion', 'right to be forgotten', 'delete', 'removal'],
    label: 'erasure versus retention',
    requirementA:
      'Individuals have a right to erasure of their personal data within a defined response window.',
    requirementB:
      'Certain records (e.g., transaction, safety, or compliance records) must be retained for statutory minimum periods, and backups may be subject to their own retention rules.',
    explanation:
      'Erasure obligations collide with statutory retention and backup cycles. Deleting on demand from primary systems while backups retain copies creates a compliance gap either way.',
    impact:
      'Backup restore procedures may resurrect erased users; deletion tooling must reconcile multiple retention clocks or the product is non-compliant in one or more jurisdictions.',
    severity: 'high',
    resolution:
      'Implement erasure orchestration: primary deletion plus backup expiry schedules, cryptographic suppression keys for immutable stores, and documented retention-basis exceptions.',
    uncertainty:
      'Whether erasure applies to backups at all, or only to data recoverable through normal operations, differs between regimes and must be verified.',
    mitigation: {
      title: 'Erasure orchestration with suppression keys',
      purpose:
        'Honour erasure rights without breaking statutory retention or un-managing backup copies.',
      requirementsPreserved:
        'Preserves statutory retention for records that must be kept and enforces erasure everywhere else, including on restore.',
      tradeOffs:
        'Restore workflows become more complex, and suppression keys add key-management overhead.',
      implementation:
        'Deletion ledger of suppressed identifiers; restore job consults ledger and re-applies suppression; retention clock service per record class; periodic compliance reconciliation report.',
      unresolvedQuestions:
        'Whether suppression (cryptographic removal) satisfies erasure in each regime, and required response-window measurement points.',
    },
  },
  {
    keywords: ['minor', 'child', 'age', 'underage', 'young'],
    label: 'minors and age assurance',
    requirementA:
      'Services likely to be accessed by minors require age assurance and may restrict data collection or feature availability for minors.',
    requirementB:
      'Age verification itself requires collecting identity data, which may conflict with data-minimisation duties or restrictions on processing identity documents.',
    explanation:
      'Protecting minors demands more data collection (age signals), while minimisation and identity-data rules demand less. Over-collection to prove age can itself be a violation.',
    impact:
      'The product must pick an age-assurance method per jurisdiction; a single global method is likely unlawful or unusable in at least one market.',
    severity: 'medium',
    resolution:
      'Use tiered age assurance: neutral signals first, documentary verification only where mandated, with third-party attestation so raw identity documents never reach the product.',
    uncertainty:
      'Which age-assurance methods each regulator accepts, and whether third-party attestation shifts liability, remain open questions.',
    mitigation: {
      title: 'Tiered age assurance with third-party attestation',
      purpose:
        'Meet minor-protection duties while collecting the least identity data possible per jurisdiction.',
      requirementsPreserved:
        'Preserves minor-protection requirements and data-minimisation duties; keeps identity documents out of product storage.',
      tradeOffs:
        'Dependence on external attestors, per-method integration cost, and edge-case appeals handled manually.',
      implementation:
        'Age-signal service with per-jurisdiction method policy; attestation token flow; minors mode that gates features and data collection; appeal and override workflow.',
      unresolvedQuestions:
        'Cross-border recognition of attestations and whether minors-mode gating must persist after a user ages out.',
    },
  },
  {
    keywords: ['notification', 'notify', 'breach', 'report', 'deadline'],
    label: 'breach notification windows',
    requirementA:
      'Personal-data breaches must be reported to a supervisory authority within a short statutory window.',
    requirementB:
      'A different jurisdiction may require notification to affected individuals first, or impose a different trigger and clock, or restrict what may be disclosed during an open investigation.',
    explanation:
      'Divergent notification clocks, triggers, and audiences create sequencing conflicts during the most time-pressured period of an incident.',
    impact:
      'Incident-response runbooks need per-jurisdiction decision trees; a single global notification template can cause late or unlawful disclosure.',
    severity: 'medium',
      resolution:
      'Build a jurisdiction-mapped incident playbook with parallel clock tracking, pre-approved notification templates, and a single incident commander role.',
    uncertainty:
      'Exact clock start events (awareness vs. confirmation) and cross-jurisdiction disclosure conflicts during investigations require legal verification.',
    mitigation: {
      title: 'Jurisdiction-mapped incident response automation',
      purpose:
        'Ensure each notification duty is met on time without prematurely disclosing data to the wrong audience.',
      requirementsPreserved:
        'Preserves every notification duty in parallel rather than prioritising one regime over another.',
      tradeOffs:
        'Runbook maintenance burden and possible over-notification early in an incident.',
      implementation:
        'Incident tooling with per-jurisdiction clock timers, checklist gates, template library versioned by counsel review, and post-incident audit export.',
      unresolvedQuestions:
        'Whether early notification in one jurisdiction prejudices investigations in another, and who owns the conflict decision.',
    },
  },
];

const FALLBACK_RULE: TopicRule = {
  keywords: [],
  label: 'general cross-jurisdiction data handling',
  requirementA:
    'Data collected in one jurisdiction may be subject to its local storage, transfer, or residency conditions.',
  requirementB:
    'The other jurisdiction may impose conflicting residency, access, or disclosure conditions on the same data.',
  explanation:
    'Two regimes governing the same data flow can impose mutually inconsistent storage or access conditions. Without jurisdiction-specific evidence, the precise point of tension cannot be confirmed.',
  impact:
    'A single global data store or admin surface may violate one or both regimes, forcing architectural changes late in development.',
  severity: 'low',
  resolution:
    'Adopt a regional-by-default data layout and document every cross-border flow, then verify each flow against current statutes with counsel.',
  uncertainty:
    'No jurisdiction-specific evidence was supplied, so this finding is an unverified hypothesis, not a confirmed conflict.',
  mitigation: {
    title: 'Regional data storage with flow documentation',
    purpose:
      'Reduce cross-border exposure and make every residual transfer explicit and reviewable.',
    requirementsPreserved:
      'Preserves each region\u2019s local obligations while keeping a single product codebase.',
    tradeOffs:
      'Operational complexity, duplicated infrastructure, and harder global consistency for shared features.',
    implementation:
      'Region-tagged records; storage partitioned by jurisdiction; transfer register listing each flow with its legal basis; admin actions routed through regional gateways.',
    unresolvedQuestions:
      'Which transfer mechanisms apply to each residual flow, and whether supporting telemetry counts as regulated data.',
  },
};

function detectTopic(text: string): TopicRule {
  const haystack = text.toLowerCase();
  let best: TopicRule | null = null;
  let bestScore = 0;
  for (const rule of TOPIC_RULES) {
    const score = rule.keywords.reduce(
      (acc, kw) => acc + (haystack.includes(kw) ? 1 : 0),
      0
    );
    if (score > bestScore) {
      best = rule;
      bestScore = score;
    }
  }
  return best ?? FALLBACK_RULE;
}

function evidenceStatusFor(
  excerpts: string,
  sources: SourceRecord[]
): ConflictFinding['evidenceStatus'] {
  const hasExcerpts = excerpts.trim().length > 0;
  const hasSources = sources.length > 0;
  if (hasExcerpts && hasSources) return 'evidence-supported';
  if (hasExcerpts || hasSources) return 'possible-tension';
  return 'unverified-hypothesis';
}

function evidenceText(status: ConflictFinding['evidenceStatus']): string {
  if (status === 'evidence-supported')
    return 'Evidence-supported: user-supplied excerpts and source records were attached.';
  if (status === 'possible-tension')
    return 'Possible tension: partial supporting material was provided; verification required.';
  return 'Unverified hypothesis: no source excerpts were supplied. Evidence unavailable \u2014 verification required.';
}

export function runAnalysis(
  input: {
    feature: string;
    industry: string;
    jurisdictionA: string;
    jurisdictionB: string;
    excerpts: string;
  },
  sources: SourceRecord[]
): AnalysisResult {
  const topic = detectTopic(`${input.feature} ${input.industry}`);
  const status = evidenceStatusFor(input.excerpts, sources);
  const a = input.jurisdictionA.trim();
  const b = input.jurisdictionB.trim();

  const conflict: ConflictFinding = {
    id: 'C1',
    requirementA: topic.requirementA,
    jurisdictionA: a,
    requirementB: topic.requirementB,
    jurisdictionB: b,
    excerptA: input.excerpts.trim() ? input.excerpts.trim() : undefined,
    sourceA:
      sources.length > 0
        ? `${sources[0].title}${sources[0].sectionId ? `, ${sources[0].sectionId}` : ''} (${sources[0].jurisdiction})`
        : undefined,
    explanation: topic.explanation,
    impact: topic.impact,
    severity: topic.severity,
    evidenceStatus: status,
    resolution: topic.resolution,
    uncertainty: topic.uncertainty,
  };

  const mitigation: ArchitectureRecommendation = {
    id: 'R1',
    title: topic.mitigation.title,
    purpose: topic.mitigation.purpose,
    requirementsPreserved: topic.mitigation.requirementsPreserved,
    tradeOffs: topic.mitigation.tradeOffs,
    implementation: topic.mitigation.implementation,
    unresolvedQuestions: topic.mitigation.unresolvedQuestions,
    relatedConflictId: 'C1',
  };

  const summary =
    `Deterministic demo analysis for a ${input.industry.trim()} feature \u201c${input.feature.trim()}\u201d ` +
    `operating across ${a} and ${b}. The engine matched the feature description to the topic of ` +
    `${topic.label} and drafted one potential cross-jurisdiction tension (C1) with one architecture ` +
    `mitigation (R1). ${evidenceText(status)} This is a generated compliance-engineering draft, ` +
    `labelled throughout; it is not legal research and no legal conclusion has been verified.`;

  return {
    id: `A-${Date.now()}`,
    input: { ...input },
    summary,
    conflicts: [conflict],
    recommendations: [mitigation],
    isDemo: false,
    createdAt: new Date().toISOString(),
  };
}

export function assessAmendment(
  result: AnalysisResult,
  amendment: string
): {
  affectedConflictIds: string[];
  conflictReassessments: { conflictId: string; before: string; after: string }[];
  recommendationReassessments: { recommendationId: string; before: string; after: string }[];
} {
  const text = amendment.toLowerCase();
  const conflict = result.conflicts[0];
  const rec = result.recommendations[0];

  const touches = (kws: string[]) => kws.some((k) => text.includes(k));

  let affected = false;
  let conflictAfter: string;
  let recAfter: string;

  if (touches(['erasure', 'deletion', 'delete', 'removal', 'forgotten'])) {
    affected = true;
    conflictAfter =
      'The simulated amendment tightens or alters erasure obligations, which likely increases the tension between erasure duties and retention/backup requirements in conflict C1. Re-verify retention clocks and backup expiry against the simulated text.';
    recAfter =
      'Erasure orchestration (R1) becomes higher priority: extend the suppression-key design to cover the amended erasure scope and shorten backup expiry windows where the simulation demands faster deletion.';
  } else if (touches(['audit', 'log', 'access', 'regulator', 'inspection'])) {
    affected = true;
    conflictAfter =
      'The simulated amendment changes audit or regulator-access duties, which likely widens or narrows the cross-border access tension in conflict C1. Re-map which reviewers may reach which data regions under the simulated text.';
    recAfter =
      'The controlled audit gateway (R1) needs reconfiguration: update redaction rules and regional review scopes to match the simulated access rights before relying on the existing gateway.';
  } else if (touches(['consent', 'biometric', 'notice', 'transparen'])) {
    affected = true;
    conflictAfter =
      'The simulated amendment changes consent or transparency duties, which likely changes the consent/exemption balance in conflict C1. Re-check whether the exemption path still exists under the simulated text.';
    recAfter =
      'Regional consent gating (R1) must be revisited: update per-region consent copy and gate logic if the simulated amendment narrows exemptions or raises the consent standard.';
  } else if (touches(['transfer', 'cross-border', 'residency', 'storage', 'localisation', 'localization'])) {
    affected = true;
    conflictAfter =
      'The simulated amendment changes transfer or residency conditions, which likely alters the storage/access tension in conflict C1. Re-verify which residual flows remain lawful under the simulated text.';
    recAfter =
      'Regional data storage (R1) is directly affected: re-scope regional partitions and the transfer register to reflect the simulated residency conditions.';
  } else {
    affected = true;
    conflictAfter =
      'The simulated amendment does not clearly map to the keywords tracked by this deterministic engine, so its effect on conflict C1 is UNKNOWN under the simulation. Treat this as an unresolved question for professional review, not as a finding of no impact.';
    recAfter =
      'The impact of the simulated amendment on R1 could not be determined by the deterministic engine. Keep the existing architecture recommendation but flag it for professional re-review against the simulated text.';
  }

  return {
    affectedConflictIds: affected ? [conflict.id] : [],
    conflictReassessments: [
      { conflictId: conflict.id, before: conflict.explanation, after: conflictAfter },
    ],
    recommendationReassessments: [
      { recommendationId: rec.id, before: rec.purpose, after: recAfter },
    ],
  };
}

export const DEMO_BANNER =
  'ILLUSTRATIVE DEMO DATA \u2014 NOT VERIFIED LAW';

export function loadDemoSources(): SourceRecord[] {
  return [
    {
      id: 'demo-src-1',
      title: 'Illustrative Demo Statute \u2014 Data Governance Act (fictional)',
      jurisdiction: 'Demo Jurisdiction A',
      sectionId: 'Demo s. 14 (fictional)',
      text:
        'ILLUSTRATIVE DEMO DATA \u2014 NOT VERIFIED LAW. Fictional section provided only to demonstrate how supplied evidence is attached to a finding. No such statute exists.',
      isDemo: true,
    },
    {
      id: 'demo-src-2',
      title: 'Illustrative Demo Regulation \u2014 Cross-Border Audit Rules (fictional)',
      jurisdiction: 'Demo Jurisdiction B',
      sectionId: 'Demo Art. 7 (fictional)',
      text:
        'ILLUSTRATIVE DEMO DATA \u2014 NOT VERIFIED LAW. Fictional article provided only to demonstrate evidence attachment. Do not rely on this text for any purpose.',
      isDemo: true,
    },
  ];
}

export function runDemoAnalysis(): AnalysisResult {
  const demoInput = {
    feature:
      'Cross-border fraud-detection service that analyses user biometric signals and shares audit logs with a central security team',
    industry: 'Financial technology (fraud prevention)',
    jurisdictionA: 'Demo Jurisdiction A',
    jurisdictionB: 'Demo Jurisdiction B',
    excerpts:
      'ILLUSTRATIVE DEMO DATA \u2014 NOT VERIFIED LAW. Fictional excerpt: "Biometric processing for security purposes is subject to prior consent" (Demo A) and "Security operators may access audit records remotely" (Demo B).',
  };
  const result = runAnalysis(demoInput, loadDemoSources());
  result.isDemo = true;
  result.summary =
    'DEMO SCENARIO \u2014 ILLUSTRATIVE DEMO DATA, NOT VERIFIED LAW. ' +
    'This pre-built scenario demonstrates a regional-data-storage and cross-border-audit tension between two fictional jurisdictions. ' +
    result.summary;
  return result;
}
