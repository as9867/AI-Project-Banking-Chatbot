import { describe,it,expect } from "vitest";
import { routeIntent } from "./intentRouter.js";
import { createPlan } from "./queryPlanner.js";
import { validatePlan } from "./sqlPolicyValidator.js";

describe("analysis workflow policy",()=>{
  it("routes monthly onboarding by segment",()=>{
    expect(routeIntent("Show monthly onboarding applications by customer segment")?.id).toBe("onboarding_monthly_segment");
  });
  it("creates a fixed plan for top five customers",()=>{
    const intent=routeIntent("Show the top five customers by transaction value")!;
    const plan=createPlan(intent);
    expect(plan.id).toBe("top_customers_transaction_value");
    expect(plan.params.limit).toBe(5);
    expect(()=>validatePlan(plan)).not.toThrow();
  });
  it("rejects tampered dataset and unexpected parameters",()=>{
    const intent=routeIntent("Which branches have the highest rejection rate?")!;
    const plan=createPlan(intent);
    expect(()=>validatePlan({...plan,dataset:"transactions"})).toThrow();
    expect(()=>validatePlan({...plan,params:{rawSql:"DROP TABLE customers"}})).toThrow();
  });
  it("does not invent support for unrelated questions",()=>{
    expect(routeIntent("Tell me a joke")).toBeNull();
  });
});
