// Multi AI analytics backend — anonymous ping + owner-only admin.
// Deploy free on Railway/Render: root directory = backend, start: node server.mjs
// Env: OWNER_EMAIL (default justinshuvo925@gmail.com), ADMIN_TOKEN (recommended secret),
//      DATA_FILE (default ./data.json; use a volume for persistence)
import http from "node:http";
import fs from "node:fs";
const OWNER = (process.env.OWNER_EMAIL || "justinshuvo925@gmail.com").toLowerCase();
const TOKEN = process.env.ADMIN_TOKEN || "";
const DATA = process.env.DATA_FILE || "./data.json";
let db = { users: {}, backups: {} };
try { db = JSON.parse(fs.readFileSync(DATA, "utf8")); } catch {}
const save = () => { try { fs.writeFileSync(DATA, JSON.stringify(db)); } catch {} };
const json = (res, code, obj) => {
  res.writeHead(code, { "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "content-type,x-owner-email,authorization",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS" });
  res.end(JSON.stringify(obj));
};
http.createServer((req, res) => {
  const url = new URL(req.url, "http://x");
  if (req.method === "OPTIONS") return json(res, 204, {});
  if (req.method === "POST" && url.pathname === "/api/multiai/ping") {
    let body = ""; req.on("data", c => body += c);
    req.on("end", () => {
      try {
        const b = JSON.parse(body);
        const id = String(b.installId || "").slice(0, 64);
        if (!id) return json(res, 400, { error: "installId required" });
        // Anonymous only: never store passwords or user Gmail.
        db.users[id] = { platform: b.platform === "web" ? "web" : "app",
          version: String(b.version || "").slice(0, 16),
          counts: b.counts || {}, totalAccounts: Number(b.totalAccounts || 0),
          firstSeen: db.users[id]?.firstSeen || Date.now(), lastSeen: Date.now() };
        save(); json(res, 200, { ok: true });
      } catch { json(res, 400, { error: "bad json" }); }
    }); return;
  }
  if (req.method === "GET" && url.pathname === "/api/multiai/admin") {
    const email = String(req.headers["x-owner-email"] || "").toLowerCase();
    const auth = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
    if (email !== OWNER || (TOKEN && auth !== TOKEN))
      return json(res, 403, { error: "owner only" });
    const users = Object.values(db.users);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const serviceCounts = {};
    for (const u of users) for (const [k, v] of Object.entries(u.counts || {}))
      serviceCounts[k] = (serviceCounts[k] || 0) + Number(v || 0);
    return json(res, 200, { totalUsers: users.length,
      todayActive: users.filter(u => u.lastSeen >= today.getTime()).length,
      appUsers: users.filter(u => u.platform === "app").length,
      webUsers: users.filter(u => u.platform === "web").length,
      serviceCounts });
  }

  if (req.method === "POST" && url.pathname === "/api/multiai/backup") {
    let body=""; req.on("data",c=>body+=c);
    req.on("end",()=>{
      try{
        const b=JSON.parse(body); const gmail=String(b.gmail||"").toLowerCase().slice(0,120);
        if(!gmail.includes("@")) return json(res,400,{error:"gmail required"});
        db.backups=db.backups||{};
        const old=db.backups[gmail]||{accounts:[],deleted:[],customs:[]};
        const deleted=new Set([...(old.deleted||[]),...(b.deleted||[])].map(String));
        const merged=new Map();
        for(const a of old.accounts||[]) merged.set(String(a.id),a);
        for(const a of b.accounts||[]) merged.set(String(a.id),{id:String(a.id).slice(0,64),name:String(a.name||"").slice(0,80),email:String(a.email||"").slice(0,120),service:String(a.service||"").slice(0,60),slot:Number(a.slot||0)});
        const accounts=[...merged.values()].filter(a=>!deleted.has(String(a.id))).slice(0,200);
        const customs=(b.customs&&b.customs.length)?b.customs:(old.customs||[]);
        db.backups[gmail]={accounts,deleted:[...deleted].slice(-500),customs,updated:Date.now()};
        save(); json(res,200,{ok:true,accounts,deleted:[...deleted],customs});
      }catch{json(res,400,{error:"bad json"})}
    }); return;
  }
  if (url.pathname === "/health") return json(res, 200, { ok: true });
  json(res, 404, { error: "not found" });
}).listen(process.env.PORT || 8080, () => console.log("Multi AI analytics listening"));
