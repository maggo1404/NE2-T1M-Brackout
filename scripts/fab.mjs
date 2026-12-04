// `npm run fab`: build ONCE, then export everything from that single circuit.json.
//  0. tsci check placement (fails on courtyard collisions)
//  1. tsci build           -> dist/index/circuit.json  (fails on any build error)
//  2. verify-ic-orientation (pin 1 / counter-clockwise order of U2, U3, U4)
//  3. check-clearance       (copper >= 0.15 mm everywhere, fails the run on violation)
//  4. gerbers (tsci export) + fix-drill-slots (one-line G85, 18 plated slots, strip tscircuit bom/pnp)
//  5. JLC BOM/CPL, pcb/schematic SVG + PNG
//  6. 3D: GLB export + rendered images docs/img/3d-*.png
import { execFileSync } from "node:child_process"
import fs from "node:fs"

const sh = (cmd, args) => {
  console.log(`\n> ${cmd} ${args.join(" ")}`)
  execFileSync(cmd, args, { stdio: "inherit" })
}
const tsci = (...a) => sh("npx", ["tsci", ...a])
const node = (...a) => sh("node", a)

const SRC = "dist/index/circuit.json"
const TMP = "built.circuit.json" // tsci export wants a *.circuit.json file name
try {
  tsci("check", "placement", "index.circuit.tsx") // exit 1 on courtyard collisions / placement DRC errors
  tsci("build", "index.circuit.tsx")
  node("scripts/verify-ic-orientation.mjs", SRC)
  node("scripts/check-clearance.mjs", SRC)
  fs.copyFileSync(SRC, TMP)
  fs.mkdirSync("fab", { recursive: true })
  tsci("export", TMP, "-f", "gerbers", "-o", "fab/NE2-T1M-Breakout-gerbers.zip")
  node("scripts/fix-drill-slots.mjs", "fab/NE2-T1M-Breakout-gerbers.zip", "18")
  node("scripts/logo/apply-logo.mjs", "fab/NE2-T1M-Breakout-gerbers.zip", "assets/logo-silk.json")
  node("scripts/make-jlc-bom-cpl.mjs", SRC)
  tsci("export", TMP, "-f", "pcb-svg", "-o", "docs/img/pcb.svg")
  node("scripts/logo/overlay-preview.mjs", "docs/img/pcb.svg", "assets/logo-silk.json")
  tsci("export", TMP, "-f", "schematic-svg", "-o", "docs/img/schematic.svg")
  node("scripts/svg2png.mjs", "docs/img/schematic.svg", "docs/img/schematic.png", "2400")
  node("scripts/svg2png.mjs", "docs/img/pcb.svg", "docs/img/pcb.png", "1800")
  // 3D: populated board incl. self-built NE2-T1M model (assets/models/ne2-t1m). Logo is gerber post-processing -> not in 3D.
  tsci("export", TMP, "-f", "glb", "-o", "dist/board.glb")
  for (const v of ["usb", "front", "bottom"]) node("scripts/render-3d.cjs", "dist/board.glb", `docs/img/3d-${v}.png`, v)
} finally {
  fs.rmSync(TMP, { force: true })
}
console.log("\nfab: OK")
