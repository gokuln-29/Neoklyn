import { CALL_URL } from "@/lib/contact";
import { escapeHtml, linkBtn, shell } from "@/lib/leadFollowUp";

export const NURTURE_DAYS = [1, 3, 7, 14] as const;
export type Track = "website" | "estimate" | "ai";

const advice = {
  website: {
    topic: "website audit",
    first: ["Try your enquiry form on a phone", "Open your site on a phone and try sending a test enquiry. Can you find the form, complete it and see what happens next? Check that the enquiry reaches your inbox too."],
    second: ["Make the next step clear", "Try replacing a vague button like “Learn more” with a specific action like “Request a quote”. Tell visitors what information they need and when to expect a reply. Compare completed enquiries before and after the change."],
    agenda: "prioritise one improvement from your website audit",
  },
  estimate: {
    topic: "project estimate",
    first: ["A quick check for your project estimate", "Write down the one task your customer must be able to complete on launch day. Then mark which features are essential for that task. The rest can wait for a later estimate."],
    second: ["How to compare two project quotes", "Ask each developer to separate the initial build from recurring costs. Check who pays for hosting, integrations and support, and who owns the source code after handover. Compare both quotes over the same twelve months."],
    agenda: "review the scope behind your estimate and identify what can wait",
  },
  ai: {
    topic: "AI readiness assessment",
    first: ["Where to start with automation", "Choose one repetitive task and record how long it takes for a week. Count how often a person has to make a judgment. Start with a short, predictable step that someone can review."],
    second: ["A small pilot for your first automation", "For example, a tool could sort incoming enquiries by topic and draft a reply. Keep a person in charge of sending it. Test with anonymised examples and track time saved alongside corrections."],
    agenda: "pick a workflow and define a small automation pilot",
  },
};

export function buildNurtureEmail(track: Track, step: number, unsubscribeUrl: string) {
  const a = advice[track];
  const pair = [
    a.first, a.second,
    ["Would a short consultation help?", "We can use a short call to " + a.agenda + ". Bring one question you would like to answer."],
    ["One last note about your " + a.topic, "This is the last email in the series. If you still want to " + a.agenda + ", reply to this email. Otherwise, there is nothing you need to do."],
  ][step - 1];
  if (!pair) throw Error("Invalid follow-up step");
  const [subject, text] = pair;
  const button = step === 3 ? linkBtn(CALL_URL, "Book a consultation") : "";
  const html = shell(subject, `<p>Hi,</p><p>${text}</p>${button}<p>Gokulnath<br>NeoKlyn</p>
    <p style="font-size:13px;color:#a1a1aa">You opted in when requesting your ${a.topic} at neoklyn.com.
    Email ${step} of 4 · Krishnagiri, Tamil Nadu, India · <a style="color:#67e8f9" href="${escapeHtml(unsubscribeUrl)}">Unsubscribe</a></p>`);
  return { subject, html };
}
