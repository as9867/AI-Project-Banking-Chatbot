export type IntentId =
  | "onboarding_monthly_segment"
  | "branch_rejection_rate"
  | "segment_onboarding_comparison"
  | "top_customers_transaction_value"
  | "transaction_monthly_volume";

export type Dataset = "onboarding_applications" | "transactions";

export interface QueryPlan {
  id: IntentId;
  dataset: Dataset;
  description: string;
  params: Record<string, string | number>;
  maxRows: number;
}

export interface Visualization {
  type: "line" | "bar" | "none";
  xKey?: string;
  series?: Array<{ dataKey: string; label: string }>;
}

export interface ChatResult {
  question: string;
  intent: IntentId;
  dataset: Dataset;
  explanation: string;
  answer: string;
  columns: string[];
  rows: Array<Record<string, string | number | null>>;
  visualization: Visualization;
  kpis: Array<{ label: string; value: string }>;
  plan: { id: string; description: string };
}
