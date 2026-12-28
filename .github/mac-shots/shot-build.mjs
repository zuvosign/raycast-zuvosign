// Pictures only, never in the Store code: invented answers in place of the API, the file and the fields filled in.
import { readFileSync, writeFileSync } from "node:fs";
const edit = (f, ...r) => { let s = readFileSync(f, "utf8"); for (const [a, b] of r) { if (!s.includes(a)) throw new Error(`${f}: ${a}`); s = s.replace(a, () => b); } writeFileSync(f, s); };
edit("package.json", ['"required": true', '"required": false']);
edit("src/send-pdf.tsx", ["getSelectedFinderItems()\n", 'Promise.resolve([{ path: "/tmp/demo/harbor-lane-lease.pdf" }])\n'],
  ['title="Signer" placeholder="Name"', 'title="Signer" defaultValue="Ines Duarte" placeholder="Name"'], ['placeholder="name@example.com"', 'defaultValue="ines.duarte@example.com" placeholder="name@example.com"'],
  ['title="Second Signer" placeholder="Optional"', 'title="Second Signer" defaultValue="Bram Visser" placeholder="Optional"'], ['id="email2" title="Email" placeholder="Optional"', 'id="email2" title="Email" defaultValue="bram.visser@example.com" placeholder="Optional"'],
  ['title="Message" placeholder', 'title="Message" defaultValue="Please sign the lease by Friday." placeholder']);
const day = (n) => new Date(Date.now() - n * 864e5).toISOString();
const who = (name, status) => ({ id: name, name, email: `${name.toLowerCase().replace(" ", ".")}@example.com`, role: "signer", status });
const e = (i, title, status, days, ...people) => ({ id: `env_${String(i).padStart(32, "0")}`, title, status, created_at: day(days), sent_at: day(days), completed_at: status === "completed" ? day(days - 0.5) : null, recipients: people });
const data = [
  e(1, "Harbor Lane lease", "sent", 0.1, who("Ines Duarte", "sent"), who("Bram Visser", "sent")),
  e(2, "Photo release, spring campaign", "completed", 1, who("Lena Park", "signed")),
  e(3, "Consulting agreement 2027", "sent", 2, who("Tomas Novak", "sent")),
  e(4, "Supplier terms", "completed", 3, who("Omar Haddad", "signed"), who("Nadia Rahman", "signed")),
  e(5, "Website care plan", "declined", 5, who("Iris Vale", "declined")),
  e(6, "Studio hire contract", "completed", 6, who("Mateo Ruiz", "signed")),
  e(7, "Freelance design brief", "completed", 8, who("Ingrid Solberg", "signed")),
];
writeFileSync("/tmp/demo-list.json", JSON.stringify(data));
edit("src/my-requests.tsx", ["(await call<{ data: Envelope[] }>(\"GET\", `/envelopes?limit=50${s ? `&status=${s}` : \"\"}`)).data", '(JSON.parse(require("node:fs").readFileSync("/tmp/demo-list.json", "utf8")) as Envelope[]).filter((x) => !s || x.status === s)']);
