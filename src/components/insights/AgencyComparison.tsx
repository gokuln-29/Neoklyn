"use client";

import { useState } from "react";
import Link from "next/link";

const questions = [
  "Can the team show a live project with a similar customer journey and explain its role?",
  "Does the quote list the pages, integrations, content and revisions included?",
  "Are hosting, licences, maintenance and extra work priced separately?",
  "Will you control the domain, source code, hosting and analytics accounts?",
  "Does the plan name who tests enquiries on mobile and confirms they reach your inbox?",
  "Are the launch date, handover steps and support period written down?",
];

export default function AgencyComparison() {
  const [scores, setScores] = useState([0, 0]);
  return (
    <section className="ins-callout" aria-labelledby="compare-proposals">
      <h2 id="compare-proposals">Compare two web development proposals</h2>
      <p>Tick a box only when the agency has supplied evidence. An empty box gives you a question to ask before paying a deposit.</p>
      <table style={{ width: "100%", fontSize: "0.94rem", lineHeight: 1.5 }}>
        <thead><tr><th style={{ textAlign: "left" }}>What to check</th><th>Agency A</th><th>Agency B</th></tr></thead>
        <tbody>
          {questions.map((question, index) => (
            <tr key={question}>
              <th scope="row" style={{ fontWeight: 400, textAlign: "left", padding: "12px 6px 12px 0" }}>{question}</th>
              {scores.map((mask, column) => (
                <td key={column} style={{ textAlign: "center" }}>
                  <label style={{ display: "inline-grid", placeItems: "center", width: 44, height: 44, cursor: "pointer" }}>
                    <input type="checkbox" style={{ width: 19, height: 19, accentColor: "#06b6d4" }}
                      aria-label={`Agency ${column ? "B" : "A"} — ${question}`}
                      checked={Boolean(mask & (1 << index))}
                      onChange={() => setScores(old => old.map((value, i) => i === column ? value ^ (1 << index) : value))} />
                  </label>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        <tfoot aria-live="polite"><tr><th style={{ textAlign: "left" }}>Confirmed</th>
          {scores.map((mask, i) => <td key={i} style={{ textAlign: "center" }}>{questions.filter((_, j) => mask & (1 << j)).length}/6</td>)}
        </tr></tfoot>
      </table>
      <button type="button" className="btn-ghost" onClick={() => setScores([0, 0])}>Clear comparison</button>
      <p>A high score can still hide a deal breaker. If the agency refuses to give you control of your domain, resolve that before signing.</p>
      <p>For example, a ₹60,000 build with ₹4,000 monthly support costs ₹1,08,000 in year one. A ₹90,000 build with ₹1,000 monthly support costs ₹1,02,000. Compare the same support hours, taxes and hosting in both quotes.</p>
      <p><Link href="/contact">Request an itemised website quote from NeoKlyn</Link>. Share your must-have features, launch date and the action visitors should take.</p>
    </section>
  );
}
