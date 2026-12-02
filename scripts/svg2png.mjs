// Usage: node scripts/svg2png.mjs in.svg out.png [width]
import { Resvg } from "@resvg/resvg-js"
import fs from "fs"
const [inp, out, w = "1600"] = process.argv.slice(2)
const png = new Resvg(fs.readFileSync(inp), { fitTo: { mode: "width", value: Number(w) }, background: "#101418" }).render().asPng()
fs.writeFileSync(out, png)
