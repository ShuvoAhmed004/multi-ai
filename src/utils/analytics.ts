// Multi AI web analytics + owner-only Admin. Admin UI renders ONLY for owner Gmail.
export const ANALYTICS_BASE = "https://multi-ai-production-a267addb.up.railway.app";
export const OWNER_EMAIL = "justinshuvo925@gmail.com";
export const isOwner = (gmail?: string | null) => (gmail || "").toLowerCase() === OWNER_EMAIL;
export const mainGmail = () => localStorage.getItem("multiai_main_gmail") || "";
export function installId() {
  let id = localStorage.getItem("multiai_install_id");
  if (!id) { id = crypto.randomUUID(); localStorage.setItem("multiai_install_id", id); }
  return id;
}
export async function pingAnalytics(counts: Record<string, number>, totalAccounts: number) {
  try {
    const r = await fetch(ANALYTICS_BASE + "/api/multiai/ping", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ installId: installId(), platform: "web", version: "2.6", gmail: mainGmail(), counts, totalAccounts }),
    });
    if (!r.ok) return null;
    const d = await r.json();
    localStorage.setItem("multiai_blocked", d.blocked ? "1" : "0");
    localStorage.setItem("multiai_free", d.freePremium ? "1" : "0");
    return d as { blocked: boolean; freePremium: boolean };
  } catch { return null; }
}
export async function fetchAdminStats(ownerGmail: string, idToken = "") {
  const r = await fetch(ANALYTICS_BASE + "/api/multiai/admin", { headers: { "x-owner-email": ownerGmail.toLowerCase(), ...(idToken ? {authorization: "Bearer " + idToken} : {}) } });
  if (!r.ok) throw new Error("owner only / backend not live");
  return r.json();
}
export async function adminAction(ownerGmail: string, installId: string, action: string, idToken = "") {
  const r = await fetch(ANALYTICS_BASE + "/api/multiai/admin/action", {
    method: "POST", headers: { "Content-Type": "application/json", "x-owner-email": ownerGmail.toLowerCase(), ...(idToken ? {authorization: "Bearer " + idToken} : {}) },
    body: JSON.stringify({ installId, action }),
  });
  return r.ok;
}

// Cloud backup (same backend/shape as Android app): account labels only, no password/session.
export interface BackupAccount { id: string; name: string; email: string; service: string; slot: number; }
export async function syncBackup(
  gmail: string,
  idToken: string,
  accounts: BackupAccount[],
  deleted: string[],
  customs: unknown[],
): Promise<{accounts: BackupAccount[]; deleted: string[]; customs: any[]} | null> {
  try {
    const r = await fetch(ANALYTICS_BASE + "/api/multiai/backup", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ gmail: gmail.toLowerCase(), idToken, accounts, deleted, customs }),
    });
    if (!r.ok) return null;
    return await r.json();
  } catch { return null; }
}
