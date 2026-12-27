export interface ChatResult {
 question:string; intent:string; dataset:string; explanation:string; answer:string;
 columns:string[]; rows:Array<Record<string,string|number|null>>;
 visualization:{type:"line"|"bar"|"none";xKey?:string;series?:Array<{dataKey:string;label:string}>};
 kpis:Array<{label:string;value:string}>;plan:{id:string;description:string};
}
export interface ApiError {code:string;message:string;requestId?:string}
