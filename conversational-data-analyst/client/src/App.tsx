import {useState} from "react";
import {Bar,BarChart,CartesianGrid,Line,LineChart,ResponsiveContainer,Tooltip,XAxis,YAxis,Legend} from "recharts";
import {Bot,ChartNoAxesCombined,Copy,Database,LoaderCircle,MessageSquare,Send,ShieldCheck,User} from "lucide-react";
import type {ChatResult,ApiError} from "./types";

const examples=[
 "Show monthly onboarding applications by customer segment",
 "Which branches have the highest rejection rate?",
 "Compare retail and SME onboarding volumes",
 "Show the top five customers by transaction value",
 "Show monthly transaction value trend"
];
type Message={role:"user"|"assistant";question?:string;result?:ChatResult;error?:string};
const API_URL=import.meta.env.VITE_API_URL??"http://localhost:4000";

function ResultView({result}:{result:ChatResult}){
 const copy=async(text:string)=>{try{await navigator.clipboard.writeText(text);}catch{alert("Clipboard access is unavailable in this browser.");}};
 const csv=[result.columns.join(","),...result.rows.map(r=>result.columns.map(c=>JSON.stringify(r[c]??"")).join(","))].join("\n");
 const chartData=result.rows;
 return <div className="result">
  <p className="answer">{result.answer}</p>
  <p className="explanation">{result.explanation}</p>
  {result.kpis.length>0&&<div className="kpis">{result.kpis.map(k=><div className="kpi" key={k.label}><span>{k.label}</span><strong>{k.value}</strong></div>)}</div>}
  {result.visualization.type!=="none"&&<div className="chart-wrap"><div className="section-head"><strong>Visualisation</strong><button className="icon-btn" onClick={()=>copy(JSON.stringify(chartData,null,2))} title="Copy chart data"><Copy size={15}/> Copy data</button></div>
   <ResponsiveContainer width="100%" height={260}>
    {result.visualization.type==="line"?
     <LineChart data={chartData} margin={{top:10,right:18,left:0,bottom:5}}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey={result.visualization.xKey}/><YAxis/><Tooltip/><Legend/>{result.visualization.series?.map((s,i)=><Line key={s.dataKey} type="monotone" dataKey={s.dataKey} name={s.label} stroke={["#3867d6","#13a89e"][i%2]} strokeWidth={2.5} dot={false}/>)}</LineChart>:
     <BarChart data={chartData} margin={{top:10,right:18,left:0,bottom:5}}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey={result.visualization.xKey}/><YAxis/><Tooltip/><Legend/>{result.visualization.series?.map((s,i)=><Bar key={s.dataKey} dataKey={s.dataKey} name={s.label} fill={["#3867d6","#13a89e"][i%2]} radius={[5,5,0,0]}/>)}</BarChart>}
   </ResponsiveContainer>
  </div>}
  <div className="table-section"><div className="section-head"><strong>Result data</strong><button className="icon-btn" onClick={()=>copy(csv)}><Copy size={15}/> Copy CSV</button></div>
   <div className="table-scroll"><table><thead><tr>{result.columns.map(c=><th key={c}>{c.replaceAll("_"," ")}</th>)}</tr></thead><tbody>{result.rows.map((r,i)=><tr key={i}>{result.columns.map(c=><td key={c}>{typeof r[c]==="number"&&c.toLowerCase().includes("value")?`₹${Number(r[c]).toLocaleString("en-IN")}`:String(r[c]??"—")}</td>)}</tr>)}</tbody></table></div>
   <div className="footnote"><ShieldCheck size={13}/> Read-only approved query · {result.dataset} · Plan: {result.plan.id}</div>
  </div>
 </div>;
}

export default function App(){
 const [messages,setMessages]=useState<Message[]>([{role:"assistant",result:undefined}]);
 const [question,setQuestion]=useState("");const [loading,setLoading]=useState(false);
 async function ask(q:string){
  const clean=q.trim();if(!clean||loading)return;
  setQuestion("");setMessages(m=>[...m,{role:"user",question:clean}]);setLoading(true);
  try{
   const response=await fetch(`${API_URL}/api/chat`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question:clean})});
   const payload=await response.json();
   if(!response.ok){const e=payload.error as ApiError;setMessages(m=>[...m,{role:"assistant",error:e?.message??"Something went wrong."}]);}
   else setMessages(m=>[...m,{role:"assistant",result:payload.data as ChatResult}]);
  }catch{setMessages(m=>[...m,{role:"assistant",error:"Could not reach the analysis server. Check that the backend is running, then retry."}]);}
  finally{setLoading(false);}
 }
 return <div className="app-shell">
  <aside className="sidebar"><div className="brand"><div className="brand-icon"><ChartNoAxesCombined size={21}/></div><div><b>InsightDesk</b><small>Conversational analyst</small></div></div>
   <button className="new-chat" onClick={()=>setMessages([{role:"assistant"}])}><MessageSquare size={16}/> New conversation</button>
   <div className="side-label">SUPPORTED ANALYSIS</div>{["Onboarding trends","Branch performance","Segment comparison","Customer transactions"].map(x=><div className="side-link" key={x}><Database size={15}/>{x}</div>)}
   <div className="sidebar-bottom"><ShieldCheck size={15}/> Synthetic demo data<br/><span>Read-only query execution</span></div>
  </aside>
  <main className="main">
   <header className="topbar"><div><span className="online-dot"/> Banking analytics workspace</div><span className="model-tag"><Bot size={14}/> Mock AI · Safe query mode</span></header>
   <section className="conversation">
    <div className="welcome"><div className="welcome-icon"><ChartNoAxesCombined size={25}/></div><h1>Ask your data a question.</h1><p>Explore onboarding performance and transaction trends using natural language.</p>
     <div className="example-grid">{examples.map((e,i)=><button key={e} onClick={()=>ask(e)}><span>{["↗","▥","⇄","★","⌁"][i]}</span>{e}</button>)}</div>
    </div>
    {messages.slice(1).map((m,i)=><div className={`message-row ${m.role}`} key={i}><div className="avatar">{m.role==="user"?<User size={16}/>:<Bot size={17}/>}</div><div className="message-content">{m.role==="user"?<div className="user-bubble">{m.question}</div>:m.error?<div className="error-card"><strong>Unable to complete analysis</strong><p>{m.error}</p><button onClick={()=>ask((messages.filter(x=>x.role==="user")[messages.filter(x=>x.role==="user").length-1]?.question)??"")}>Retry last question</button></div>:m.result?<div className="assistant-card"><div className="card-meta"><span>ANALYSIS RESULT</span><span>{m.result.dataset}</span></div><ResultView result={m.result}/></div>:<div className="thinking">Ask a question to get started.</div>}</div></div>)}
    {loading&&<div className="message-row assistant"><div className="avatar"><Bot size={17}/></div><div className="thinking"><LoaderCircle className="spin" size={16}/> Routing intent · validating plan · querying data…</div></div>}
   </section>
   <div className="composer-area"><form className="composer" onSubmit={e=>{e.preventDefault();void ask(question);}}><textarea value={question} onChange={e=>setQuestion(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();void ask(question);}}} placeholder="Ask a question about onboarding or transactions…" rows={1}/><button disabled={!question.trim()||loading} aria-label="Send question"><Send size={17}/></button></form><p>AI suggestions are validated before execution. No arbitrary SQL is run.</p></div>
  </main>
 </div>;
}
