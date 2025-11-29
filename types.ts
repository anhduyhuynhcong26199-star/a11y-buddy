export interface Issue {
  id: string;
  title: string;
  severity: 'Critical' | 'Serious' | 'Moderate' | 'Minor';
  businessExplanation: string;
  developerFix: string;
  codeSnippet: string;
}

export interface AuditReport {
  url: string;
  score: number;
  summary: string;
  issues: Issue[];
  timestamp: string;
}

export interface ScanState {
  status: 'idle' | 'scanning' | 'complete' | 'error';
  report: AuditReport | null;
  error: string | null;
}
