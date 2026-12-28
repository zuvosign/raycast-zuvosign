// One invented page as a PDF, for the pictures only.
import { writeFileSync } from "node:fs";
const text = "BT /F1 20 Tf 72 720 Td (Harbor Lane lease) Tj 0 -40 Td /F1 12 Tf (Invented document for pictures.) Tj ET";
const o = ["<</Type/Catalog/Pages 2 0 R>>", "<</Type/Pages/Kids[3 0 R]/Count 1>>", "<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>", `<</Length ${text.length}>>stream\n${text}\nendstream`, "<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>"];
// The comment line gives the file the size of a real one page document.
let s = `%PDF-1.4\n%${"-".repeat(184000)}\n`; const at = [];
o.forEach((b, i) => { at.push(s.length); s += `${i + 1} 0 obj\n${b}\nendobj\n`; });
const x = s.length;
s += `xref\n0 6\n0000000000 65535 f \n${at.map((a) => String(a).padStart(10, "0") + " 00000 n \n").join("")}trailer<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF\n`;
writeFileSync(process.argv[2], s);
