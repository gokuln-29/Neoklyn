"use client";

import { useSession, signOut } from "next-auth/react";
import { useState, useRef, useEffect } from "react";

type SalesCounts = { newLeads: number; today: number; overdue: number };

function SalesAlerts() {
  const [counts, setCounts] = useState<SalesCounts | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active: AbortController | undefined;
    async function load() {
      active?.abort();
      if (document.hidden) return;
      const request = new AbortController();
      active = request;
      try {
        const res = await fetch("/api/admin/leads?alerts=1", {
          signal: request.signal, cache: "no-store",
        });
        if (!res.ok) throw Error();
        const next = await res.json();
        if (request.signal.aborted) return;
        setCounts(next);
        setFailed(false);
      } catch {
        if (!request.signal.aborted) setFailed(true);
      }
    }
    void load();
    const timer = window.setInterval(load, 60000);
    document.addEventListener("visibilitychange", load);
    window.addEventListener("neoklyn:refresh-sales", load);
    return () => {
      active?.abort();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", load);
      window.removeEventListener("neoklyn:refresh-sales", load);
    };
  }, []);
  if (failed) return <a href="/admin/leads">Sales alerts unavailable</a>;
  if (!counts) return null;
  return (
    <nav className="sales-alerts" aria-label="Sales reminders" aria-live="polite">
      {([
        ["INBOX", "New", counts.newLeads],
        ["TODAY", "Today", counts.today],
        ["OVERDUE", "Overdue", counts.overdue],
      ] as const).map(([status, label, count]) => (
        <a key={status} href={"/admin/leads?status=" + status}
          data-active={count > 0} data-status={status}
          aria-label={count + " " + (status === "INBOX" ? "new enquiries" : "follow-ups " + label.toLowerCase())}>
          {label} <strong>{count}</strong>
        </a>
      ))}
    </nav>
  );
}

export default function TopBar() {
  const { data: session } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSignOut = () => {
    signOut({ callbackUrl: "/admin/login" });
  };

  return (
    <header className="admin-topbar">
      <div className="topbar-left">
        <h2 className="topbar-title">Admin Panel</h2>
      </div>

      <div className="topbar-right">
        {(session?.user?.role === "ADMIN" || session?.user?.role === "EDITOR") &&
          <SalesAlerts key={session.user.id} />}
        {/* User menu */}
        <div className="topbar-user" ref={menuRef}>
          <button
            className="topbar-user-btn"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
          >
            <span className="topbar-avatar">
              {session?.user?.name?.charAt(0)?.toUpperCase() || "A"}
            </span>
            <span className="topbar-username">{session?.user?.name || "Admin"}</span>
            <span className="topbar-chevron">{menuOpen ? "▴" : "▾"}</span>
          </button>

          {menuOpen && (
            <div className="topbar-dropdown">
              <div className="topbar-dropdown-header">
                <span className="topbar-dropdown-name">{session?.user?.name}</span>
                <span className="topbar-dropdown-email">{session?.user?.email}</span>
              </div>
              <div className="topbar-dropdown-divider" />
              <a href="/admin/settings/profile" className="topbar-dropdown-item">
                Profile Settings
              </a>
              <button className="topbar-dropdown-item danger" onClick={handleSignOut}>
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
