import type { QueryPlan } from "../types.js";

const policy: Record<QueryPlan["id"], { dataset:string; allowedParams:string[] }> = {
  onboarding_monthly_segment:{dataset:"onboarding_applications",allowedParams:[]},
  branch_rejection_rate:{dataset:"onboarding_applications",allowedParams:[]},
  segment_onboarding_comparison:{dataset:"onboarding_applications",allowedParams:[]},
  top_customers_transaction_value:{dataset:"transactions",allowedParams:["limit"]},
  transaction_monthly_volume:{dataset:"transactions",allowedParams:[]}
};

export function validatePlan(plan: QueryPlan): void {
  const rule=policy[plan.id];
  if(!rule || plan.dataset!==rule.dataset) throw new Error("POLICY_DATASET_NOT_ALLOWED");
  if(Object.keys(plan.params).some(k=>!rule.allowedParams.includes(k))) throw new Error("POLICY_PARAMETER_NOT_ALLOWED");
  if(plan.maxRows<1 || plan.maxRows>100) throw new Error("POLICY_ROW_LIMIT");
  if(plan.id==="top_customers_transaction_value" && (typeof plan.params.limit!=="number" || plan.params.limit<1 || plan.params.limit>10)) throw new Error("POLICY_INVALID_LIMIT");
}
