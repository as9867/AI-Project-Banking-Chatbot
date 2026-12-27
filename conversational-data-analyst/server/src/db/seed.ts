import fs from "node:fs";
import path from "node:path";
import { db } from "./database.js";

const schema = fs.readFileSync(new URL("./schema.sql", import.meta.url), "utf8");
db.exec(schema);
db.exec("DELETE FROM transactions; DELETE FROM onboarding_applications; DELETE FROM customers; DELETE FROM branches;");
const branches = [
  ["Mumbai Fort","Mumbai"],["Pune Central","Pune"],["Nashik Road","Nashik"],
  ["Thane West","Thane"],["Nagpur Main","Nagpur"]
];
const insertBranch = db.prepare("INSERT INTO branches(name,city) VALUES (?,?)");
branches.forEach(b => insertBranch.run(...b));
const insertCustomer = db.prepare("INSERT INTO customers(customer_name,segment,home_branch_id) VALUES (?,?,?)");
const names = ["Aarav Shah","Meera Joshi","Ishaan Patel","Ananya Rao","Kabir Desai","Sara Khan","Vivaan Mehta","Diya Nair","Arjun Kulkarni","Myra Singh","Reyansh Gupta","Aditi Iyer"];
const customerIds: number[] = [];
names.forEach((name,i) => customerIds.push(Number(insertCustomer.run(name, i % 3 === 0 ? "SME" : "Retail", (i % 5)+1).lastInsertRowid)));

const insertApp = db.prepare(`INSERT INTO onboarding_applications(customer_id,branch_id,segment,status,rejection_reason,submitted_at) VALUES (?,?,?,?,?,?)`);
const statuses = ["Approved","Rejected","Pending","Approved","Rejected","Approved","Approved","Pending"];
for (let i=0;i<180;i++) {
  const c=i%customerIds.length, branch=(i*3)%5, month=(i%12)+1, day=(i%25)+1;
  const segment=c%3===0?"SME":"Retail", status=statuses[(i*7)%statuses.length];
  insertApp.run(customerIds[c],branch+1,segment,status,status==="Rejected"?(i%2?"Incomplete documents":"KYC mismatch"):null,`2026-${String(month).padStart(2,"0")}-${String(day).padStart(2,"0")}`);
}
const insertTxn=db.prepare(`INSERT INTO transactions(customer_id,branch_id,segment,amount,transaction_date) VALUES (?,?,?,?,?)`);
for(let i=0;i<240;i++){
  const c=(i*5)%customerIds.length, branch=(i*7)%5, month=(i%12)+1, day=(i%27)+1;
  const segment=c%3===0?"SME":"Retail";
  insertTxn.run(customerIds[c],branch+1,segment,Math.round((500+(i*137)%95000)*100)/100,`2026-${String(month).padStart(2,"0")}-${String(day).padStart(2,"0")}`);
}
console.log("Seeded synthetic banking data: 5 branches, 12 customers, 180 applications, 240 transactions.");
db.close();
