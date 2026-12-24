import { db } from "./db";
import { indiaDay, openStages, pipelineTotals, isClosed } from "./pipeline";
import { channelOf } from "./leadMetrics";
import { CONTACT_EMAIL } from "./contact";
import { sendMail, isMailerConfigured } from "./mailer";
import type { Prisma } from "@prisma/client";

const day = 86400000;
export const excludeQA: Prisma.LeadWhereInput = {
  OR: [{email:{not:"hello@neoklyn.com"}},{name:null},{name:{not:"NeoKlyn QA — please ignore"}}],
};
export function percent(n:number,total:number) {
  return total ? (100*n/total).toFixed(1)+"%" : "—";
}

export async function dailySales(now=new Date()) {
  const today=indiaDay(now);
  const end=new Date(today+"T00:00:00+05:30");
  const start=new Date(+end-day);
  const period={gte:start,lt:end};
  const sales: Prisma.LeadWhereInput = {
    ...excludeQA, type:{in:["CONTACT","CONSULTATION","AI_DEMO","AUDIT_QUIZ"]},
  };
  const [rows,changes]=await db.$transaction([
    db.lead.findMany({
      where:{AND:[sales,{OR:[{status:{in:openStages}},{closedAt:{gte:start}},{createdAt:{gte:start}}]}]},
      select:{id:true,type:true,source:true,segment:true,metadata:true,sequenceStage:true,status:true,
        createdAt:true,closedAt:true,nextFollowUp:true,currency:true,dealValue:true},
    }),
    db.auditLog.findMany({where:{entity:"Lead",action:"UPDATE",createdAt:period,
      metadata:{path:["status"],equals:"QUALIFIED"}},select:{entityId:true,metadata:true}}),
  ],{isolationLevel:"RepeatableRead"});
  const qualifiedIds=new Set(changes.filter(c=>(c.metadata as {from?:string})?.from!=="QUALIFIED").map(c=>c.entityId));
  const fresh=rows.filter(r=>r.createdAt>=start && r.createdAt<end);
  const open=rows.filter(r=>!isClosed(r.status));
  const closed=rows.filter(r=>r.closedAt && r.closedAt>=start && r.closedAt<end);
  const won=closed.filter(r=>r.status==="WON");
  const lost=closed.filter(r=>r.status==="LOST").length;
  const values=pipelineTotals([...open,...won].map(r=>({status:r.status,currency:r.currency,
    _sum:{dealValue:r.dealValue},_count:{_all:1}}))).amounts;
  const amount=(field:"open"|"won")=>values.filter(v=>v[field]!=="0.00").map(v=>v.code+" "+v[field]).join(" · ")||"No value recorded";
  const channels=new Map<string,{name:string;leads:number;wins:number}>();
  for(const row of fresh){
    const name=channelOf(row);
    const item=channels.get(name)??{name,leads:0,wins:0};
    item.leads++;
    channels.set(name,item);
  }
  for(const row of won){
    const name=channelOf(row);
    const item=channels.get(name)??{name,leads:0,wins:0};
    item.wins++;
    channels.set(name,item);
  }
  const due=open.map(r=>r.nextFollowUp?.toISOString().slice(0,10)).filter((s):s is string=>!!s);
  return {today,yesterday:indiaDay(start),newToday:rows.filter(r=>r.createdAt>=end).length,
    leads:fresh.length,qualified:rows.filter(r=>qualifiedIds.has(r.id)).length,
    won:won.length,lost,winRate:percent(won.length,won.length+lost),open:open.length,
    openValue:amount("open"),wonValue:amount("won"),todayDue:due.filter(d=>d===today).length,
    overdue:due.filter(d=>d<today).length,upcoming:due.filter(d=>d>today).length,
    channels:[...channels.values()].sort((a,b)=>b.wins-a.wins||b.leads-a.leads||a.name.localeCompare(b.name))};
}

export async function sendDailySales(now=new Date()){
  const date=indiaDay(now);
  const hour=new Date(+now+19800000).getUTCHours();
  if(hour!==9 || !isMailerConfigured()) return false;
  const key="daily-sales-"+date;
  if(await db.siteSetting.findUnique({where:{key},select:{id:true}})) return false;
  const s=await dailySales(now);
  const html=`<div style="font:16px/1.6 Arial;color:#172338;max-width:600px">
    <h2>NeoKlyn sales · ${s.yesterday} IST</h2>
    <p>${s.leads} new enquiries · ${s.qualified} qualified · ${s.won} won · ${s.lost} lost</p>
    <p>Win rate among decisions: ${s.winRate}<br>Won value: ${s.wonValue}</p>
    <h3>Channels by wins</h3>${s.channels.map(c=>`<div>${c.name} · ${c.leads} new · ${c.wins} won</div>`).join("")||"No new enquiries or wins."}
    <h3>Today · ${s.today}</h3><p>${s.open} open deals · ${s.openValue}<br>
    ${s.overdue} overdue · ${s.todayDue} due today · ${s.upcoming} scheduled later</p>
    <a href="https://neoklyn.com/admin/leads?status=DUE">Review follow-ups</a>
    <p>Values reflect agreed or estimated amounts, excluding payment tracking.</p></div>`;
  // A persistent unique claim prevents duplicates after a restart or ambiguous SMTP response.
  const claim=await db.siteSetting.createMany({data:[{key,value:"pending"}],skipDuplicates:true});
  if(!claim.count)return false;
  let ok=false;
  try{
    ok=await sendMail({from:`"NeoKlyn Sales" <${CONTACT_EMAIL}>`,to:CONTACT_EMAIL,subject:"NeoKlyn daily sales · "+s.yesterday,html});
  }finally{
    await db.siteSetting.update({where:{key},data:{value:ok?"accepted":"unconfirmed"}});
  }
  return ok;
}
