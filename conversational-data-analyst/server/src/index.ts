import express from "express";
import cors from "cors";
import helmet from "helmet";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { routeIntent } from "./agents/intentRouter.js";
import { createPlan } from "./agents/queryPlanner.js";
import { validatePlan } from "./agents/sqlPolicyValidator.js";
import { executePlan } from "./agents/queryExecutor.js";
import { composeAnswer } from "./agents/answerComposer.js";
import { writeAudit } from "./services/audit.js";

const app=express();
const port=Number(process.env.PORT??4000);
const origin=process.env.CLIENT_ORIGIN??"http://localhost:5173";
app.use(helmet());
app.use(cors({origin}));
app.use(express.json({limit:"20kb"}));

const requestSchema=z.object({question:z.string().trim().min(5).max(300)}).strict();
app.get("/api/health",(_req,res)=>res.json({success:true,data:{status:"ok"}}));
app.post("/api/chat",(req,res)=>{
  const requestId=randomUUID(), started=Date.now();
  const parsed=requestSchema.safeParse(req.body);
  if(!parsed.success) return res.status(400).json({success:false,error:{code:"INVALID_INPUT",message:"Enter a question between 5 and 300 characters.",requestId}});
  let intentId="unknown", planId="none";
  try{
    const intent=routeIntent(parsed.data.question);
    if(!intent){
      writeAudit({requestId,intent:intentId,planId,outcome:"rejected",rowCount:0});
      return res.status(422).json({success:false,error:{code:"UNSUPPORTED_QUESTION",message:"I couldn't map that question to a supported banking analysis. Try one of the example questions.",requestId}});
    }
    intentId=intent.id;
    const plan=createPlan(intent); planId=plan.id;
    validatePlan(plan);
    const rows=executePlan(plan);
    const data=composeAnswer(parsed.data.question,intent,plan,rows);
    writeAudit({requestId,intent:intentId,planId,outcome:"success",rowCount:rows.length});
    return res.json({success:true,data,meta:{requestId,durationMs:Date.now()-started}});
  }catch(error){
    writeAudit({requestId,intent:intentId,planId,outcome:"error",rowCount:0});
    const message=error instanceof Error?error.message:"Unknown error";
    console.error(`[${requestId}]`,message);
    return res.status(500).json({success:false,error:{code:"ANALYSIS_FAILED",message:"The analysis could not be completed. Please retry.",requestId}});
  }
});
app.use((_req,res)=>res.status(404).json({success:false,error:{code:"NOT_FOUND",message:"Endpoint not found."}}));
app.listen(port,()=>console.log(`Analyst API listening on http://localhost:${port}`));
