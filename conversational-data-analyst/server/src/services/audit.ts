export interface AuditEvent { requestId:string; intent:string; planId:string; outcome:"success"|"rejected"|"error"; rowCount:number }
export function writeAudit(event:AuditEvent):void {
  // Demo audit sink. Production: durable append-only log with retention and access controls.
  process.stdout.write(`[AUDIT] ${JSON.stringify(event)}\n`);
}
