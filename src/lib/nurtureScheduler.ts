import { sendDailySales } from "./dailySales";
import { writeFileSync } from "node:fs";
import { runNurture, sendingWindow } from "./nurture";

let started = false;
export function startScheduler() {
  if (started || (process.env.pm_exec_path || process.argv[1]) !== "/var/www/neoklyn.com/.next/standalone/server.js") return;
  started = true;
  let running = false;
  async function tick() {
    if (running || !sendingWindow(new Date())) return;
    running = true;
    try {
      const result = await runNurture({dryRun:false});
      if (result.considered) console.log("NeoKlyn follow-ups", result);
    } catch {
      console.error("NeoKlyn follow-up check failed");
    } finally {
      running = false;
    }
  }
  // Align with 09:00 IST, with recovery during the 9 AM hour after restarts.
  let completed = "";
  async function summary() {
    const now = new Date();
    if (new Date(+now + 19800000).getUTCHours() !== 9 || completed === now.toISOString().slice(0,10)) return;
    try {
      await sendDailySales(now);
      completed = now.toISOString().slice(0,10);
    } catch { console.error("Daily sales email could not be confirmed"); }
  }
  setInterval(summary, 60000).unref();
  setInterval(tick, 15 * 60 * 1000).unref();
  writeFileSync(".nurture-ready", String(process.pid), {mode: 0o600});
  console.log("NeoKlyn follow-up scheduler ready", process.pid);
}
