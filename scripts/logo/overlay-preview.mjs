// Composite the top-silk logo into the tscircuit pcb.svg preview (tscircuit itself does not know the logo; it is added to
// the gerbers by apply-logo.mjs). The svg is 800x600 with 10.345 px/mm, board centre (0,0) at px (400,300), y flipped.
// usage: node scripts/logo/overlay-preview.mjs docs/img/pcb.svg [assets/logo-silk.json]
import fs from "node:fs"
// (constants duplicated from apply-logo.mjs, which runs its main body on import)
const LOGO_CX = 14.2, LOGO_CY = 10.0
const [svgPath, logoPath = "assets/logo-silk.json"] = process.argv.slice(2)
const logo = JSON.parse(fs.readFileSync(logoPath, "utf8"))
const S = 10.344827586, X0 = 400, Y0 = 300
let svg = fs.readFileSync(svgPath, "utf8")
if (!svg.includes('width="800" height="600"')) throw new Error("unexpected svg size, scale constants need updating")
const ring = (r) => "M" + r.map(([x, y]) => `${(X0 + (LOGO_CX + x) * S).toFixed(2)},${(Y0 - (LOGO_CY + y) * S).toFixed(2)}`).join("L") + "Z"
const d = logo.polygons.map((p) => [p.outer, ...p.holes].map(ring).join("")).join("")
svg = svg.replace(/<g id="logo-preview">.*?<\/g>/s, "").replace("</svg>", `<g id="logo-preview"><path d="${d}" fill="#f2eda1" fill-rule="evenodd" opacity="0.95"/></g></svg>`)
fs.writeFileSync(svgPath, svg)
console.log("overlay-preview: top silk logo added to", svgPath)
