// Manual runs and any legacy scheduled commands are read-only previews.
// The NeoKlyn production server owns the delivery schedule.
import "dotenv/config";
import { runNurture } from "../../src/lib/nurture";
import { db } from "../../src/lib/db";

runNurture({dryRun:true})
  .then(result => console.log("Follow-up preview only", result))
  .catch(() => { console.error("Follow-up preview failed"); process.exitCode = 1; })
  .finally(async () => { await db.$disconnect(); process.exit(process.exitCode || 0); });
