import { db } from "../db/database.js";
import type { QueryPlan } from "../types.js";

export function executePlan(plan: QueryPlan): Array<Record<string,string|number|null>> {
  // Fixed, reviewed SQL templates only. No model/user text is interpolated into SQL.
  const queries: Record<QueryPlan["id"], string> = {
    onboarding_monthly_segment: `
      SELECT substr(submitted_at,1,7) AS month, segment, COUNT(*) AS applications
      FROM onboarding_applications GROUP BY month, segment ORDER BY month, segment LIMIT ?`,
    branch_rejection_rate: `
      SELECT b.name AS branch, COUNT(*) AS applications,
      SUM(CASE WHEN a.status='Rejected' THEN 1 ELSE 0 END) AS rejected,
      ROUND(100.0*SUM(CASE WHEN a.status='Rejected' THEN 1 ELSE 0 END)/COUNT(*),1) AS rejection_rate
      FROM onboarding_applications a JOIN branches b ON b.id=a.branch_id
      GROUP BY b.id,b.name ORDER BY rejection_rate DESC LIMIT ?`,
    segment_onboarding_comparison: `
      SELECT segment, COUNT(*) AS applications FROM onboarding_applications
      GROUP BY segment ORDER BY applications DESC LIMIT ?`,
    top_customers_transaction_value: `
      SELECT c.customer_name AS customer, ROUND(SUM(t.amount),2) AS transaction_value
      FROM transactions t JOIN customers c ON c.id=t.customer_id
      GROUP BY c.id,c.customer_name ORDER BY transaction_value DESC LIMIT ?`,
    transaction_monthly_volume: `
      SELECT substr(transaction_date,1,7) AS month, ROUND(SUM(amount),2) AS transaction_value
      FROM transactions GROUP BY month ORDER BY month LIMIT ?`
  };
  const stmt=db.prepare(queries[plan.id]);
  const limit=plan.id==="top_customers_transaction_value" ? Number(plan.params.limit) : plan.maxRows;
  return stmt.all(limit) as Array<Record<string,string|number|null>>;
}
