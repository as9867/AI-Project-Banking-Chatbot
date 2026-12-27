import type { ChatResult, QueryPlan } from "../types.js";
import type { RoutedIntent } from "./intentRouter.js";

export function composeAnswer(question:string,intent:RoutedIntent,plan:QueryPlan,rows:Array<Record<string,string|number|null>>):ChatResult {
  const columns=rows.length?Object.keys(rows[0]):[];
  let answer="", visualization:ChatResult["visualization"]={type:"none"}, kpis:ChatResult["kpis"]=[];
  switch(intent.id){
    case "onboarding_monthly_segment":
      answer=`Found ${rows.reduce((s,r)=>s+Number(r.applications),0)} applications across ${new Set(rows.map(r=>r.month)).size} months, split by Retail and SME.`;
      visualization={type:"line",xKey:"month",series:[{dataKey:"Retail",label:"Retail"},{dataKey:"SME",label:"SME"}]};
      break;
    case "branch_rejection_rate":
      answer=rows.length?`Highest rejection rate: ${rows[0].branch} at ${rows[0].rejection_rate}%. Rates are rejected applications divided by all applications at each branch.`:"No branch data found.";
      visualization={type:"bar",xKey:"branch",series:[{dataKey:"rejection_rate",label:"Rejection rate (%)"}]};
      if(rows[0]) kpis=[{label:"Highest rejection rate",value:`${rows[0].rejection_rate}%`},{label:"Branch",value:String(rows[0].branch)}];
      break;
    case "segment_onboarding_comparison":
      answer=rows.map(r=>`${r.segment}: ${r.applications} applications`).join(" · ");
      visualization={type:"bar",xKey:"segment",series:[{dataKey:"applications",label:"Applications"}]};
      break;
    case "top_customers_transaction_value":
      answer=rows.length?`Ranked the top ${rows.length} customers by total transaction value.`:"No transactions found.";
      visualization={type:"bar",xKey:"customer",series:[{dataKey:"transaction_value",label:"Transaction value"}]};
      if(rows[0]) kpis=[{label:"Top customer",value:String(rows[0].customer)},{label:"Transaction value",value:`₹${Number(rows[0].transaction_value).toLocaleString("en-IN")}`}];
      break;
    case "transaction_monthly_volume":
      answer=`Summed transaction value for ${rows.length} months.`;
      visualization={type:"line",xKey:"month",series:[{dataKey:"transaction_value",label:"Transaction value"}]};
      break;
  }
  // Pivot monthly segment output into one row per month for chart-friendly data.
  let displayRows=rows;
  let displayColumns=columns;
  if(intent.id==="onboarding_monthly_segment"){
    const grouped=new Map<string,Record<string,string|number|null>>();
    for(const r of rows){const key=String(r.month);const item=grouped.get(key)??{month:key};item[String(r.segment)]=Number(r.applications);grouped.set(key,item);}
    displayRows=[...grouped.values()]; displayColumns=["month","Retail","SME"];
  }
  return {question,intent:intent.id,dataset:plan.dataset,explanation:intent.reason,answer,columns:displayColumns,rows:displayRows,visualization,kpis,plan:{id:plan.id,description:plan.description}};
}
