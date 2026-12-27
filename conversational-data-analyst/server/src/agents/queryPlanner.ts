import type { QueryPlan } from "../types.js";
import type { RoutedIntent } from "./intentRouter.js";

const definitions: Record<RoutedIntent["id"], Omit<QueryPlan,"id">> = {
  onboarding_monthly_segment:{dataset:"onboarding_applications",description:"Count applications per month and segment.",params:{},maxRows:100},
  branch_rejection_rate:{dataset:"onboarding_applications",description:"Calculate rejected applications as a percentage of total applications by branch.",params:{},maxRows:100},
  segment_onboarding_comparison:{dataset:"onboarding_applications",description:"Compare total applications across Retail and SME.",params:{},maxRows:10},
  top_customers_transaction_value:{dataset:"transactions",description:"Rank customers by sum of transaction amount.",params:{limit:5},maxRows:5},
  transaction_monthly_volume:{dataset:"transactions",description:"Sum transaction amount per month.",params:{},maxRows:100}
};

export function createPlan(intent: RoutedIntent): QueryPlan {
  return {id:intent.id,...definitions[intent.id]};
}
