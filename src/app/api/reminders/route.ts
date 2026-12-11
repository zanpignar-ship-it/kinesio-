import { handleSchedule } from '@vercel/schedules';
import { runReminders } from '@/lib/reminders/run';

export const dynamic = 'force-dynamic';

/** Weekly reminder e-mails (Vercel Schedules, private function target – see vercel.json). */
export const POST = handleSchedule(async (metadata) => {
  // After an outage every missed run is delivered; a reminder only makes sense close to its time.
  if (Date.now() - metadata.scheduledAt.getTime() > 12 * 60 * 60_000) return;
  const r = await runReminders();
  console.log(`reminders ${metadata.executionId}: ${r.organizations} organisations, ${r.sent} sent, ${r.failed} failed`);
});
