import Link from "next/link";
import { auth } from "@/lib/auth";
import { dailySales } from "@/lib/dailySales";

export default async function DailySales({now}:{now:Date}){
  const session=await auth();
  if(!session?.user || !["ADMIN","EDITOR"].includes(session.user.role)) return null;
  const s=await dailySales(now);
  return <section className="gr-card" style={{marginBottom:24}}>
    <h2 className="gr-h">Daily sales · {s.yesterday} IST</h2>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(125px,1fr))",gap:14}}>
      {Object.entries({"New enquiries":s.leads,"Qualified":s.qualified,"Won":s.won,"Lost":s.lost,"Win rate":s.winRate}).map(([k,v])=>
        <div key={k}><small>{k}</small><strong style={{display:"block",fontSize:24}}>{v}</strong></div>)}
    </div>
    <p style={{marginTop:14}}>Won value · {s.wonValue}</p>
    <p className="gr-note">Win rate uses won and lost decisions. Qualification counts stage changes. Deal amounts exclude payment tracking.</p>
    <h3 style={{margin:"20px 0 10px"}}>Channels by wins</h3>
    {s.channels.map(c=><p key={c.name}>{c.name} · {c.leads} new · {c.wins} won</p>)}
    {!s.channels.length && <p>No new enquiries or wins yesterday.</p>}
    <h3 style={{margin:"20px 0 10px"}}>Today · {s.today}</h3>
    <p>{s.newToday} new enquiries · {s.open} open deals · {s.openValue}</p>
    <div style={{display:"flex",flexWrap:"wrap",gap:16,marginTop:14}}>
      <Link style={{color:"#fb7185"}} href="/admin/leads?status=OVERDUE">{s.overdue} overdue</Link>
      <Link style={{color:"#22d3ee"}} href="/admin/leads?status=TODAY">{s.todayDue} due today</Link>
      <span>{s.upcoming} scheduled later</span>
    </div>
    <p className="gr-note">Daily sales excludes the QA test, newsletter signups and downloads. The date range above applies to the reports below.</p>
  </section>;
}
