// The Next server starts this once per production process, never during builds.
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.NODE_ENV !== "production" ||
      process.env.NEXT_PHASE === "phase-production-build" || process.env.PORT !== "3001") return;
  const { startOutbox } = await import("./lib/outbox");
  startOutbox();
  if (process.env.NURTURE_DISABLED === "1") return;
  const { startScheduler } = await import("./lib/nurtureScheduler");
  startScheduler();
}
