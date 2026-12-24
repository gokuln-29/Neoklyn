export default function FollowUpConsent({ checked, onChange }: {
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label style={{ display: "flex", alignItems: "flex-start", gap: 10, lineHeight: 1.55, fontSize: "0.88rem", cursor: "pointer" }}>
      <input type="checkbox" name="followUp" checked={checked}
        style={{ width: 18, height: 18, flexShrink: 0, marginTop: 2, accentColor: "#06b6d4" }}
        onChange={(event) => onChange(event.target.checked)} />
      <span>Email me practical tips and a consultation invitation from NeoKlyn.
        Up to four emails over two weeks. Optional. Unsubscribe anytime.</span>
    </label>
  );
}
