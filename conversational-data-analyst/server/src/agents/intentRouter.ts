import type { IntentId } from "../types.js";

export interface RoutedIntent { id: IntentId; confidence: number; reason: string }

const rules: Array<{ id: IntentId; patterns: RegExp[]; reason: string }> = [
  { id:"onboarding_monthly_segment", patterns:[/monthly|month.?wise/i,/onboard|application/i,/segment/i], reason:"Monthly application trend grouped by customer segment." },
  { id:"branch_rejection_rate", patterns:[/branch/i,/reject/i], reason:"Rejections divided by total applications for each branch." },
  { id:"segment_onboarding_comparison", patterns:[/compare|comparison|versus|\bvs\b/i,/retail/i,/sme/i], reason:"Application counts grouped by Retail and SME segment." },
  { id:"top_customers_transaction_value", patterns:[/top|highest|most/i,/customer/i,/transaction|value|amount/i], reason:"Customers ranked by total transaction value." },
  { id:"transaction_monthly_volume", patterns:[/monthly|month.?wise|trend/i,/transaction/i], reason:"Monthly transaction value trend." }
];

export function routeIntent(question: string): RoutedIntent | null {
  const normalized=question.trim();
  for (const rule of rules) if(rule.patterns.every(p=>p.test(normalized))) return {id:rule.id,confidence:0.9,reason:rule.reason};
  return null;
}
