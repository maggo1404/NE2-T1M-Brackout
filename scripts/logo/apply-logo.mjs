// Post-process the gerber zip: add the 10 mm logo and thicken thin silkscreen strokes.
//  - F_SilkScreen : logo as white silk (G36/G37 regions, as seen from the top)
//  - B_Mask       : logo as solder-mask OPENING (dark = opening in this file) -> exposed (HASL) copper
//  - B_Cu         : nothing is drawn: the logo sits on the solid GND pour (checked by scripts/check-logo-area.mjs),
//                   so the exposed copper is part of the GND pour, not floating.
//  - bottom view  : the logo is MIRRORED about its centre in the (top-view) bottom gerber so it reads correctly
//                   when the board is turned over.
//  - F/B silkscreen: every round stroke aperture < 0.15 mm is raised to 0.15 mm (JLCPCB minimum line width).
// usage: node scripts/logo/apply-logo.mjs fab/NE2-T1M-Breakout-gerbers.zip [assets/logo-silk.json]
import fs from "node:fs"
import { unzipSync, zipSync, strFromU8, strToU8 } from "fflate"

const LOGO_CX = 14.2 // mm, board coordinates (y up), same place on both sides
const LOGO_CY = 10.0
const MIN_SILK = 0.15

const zipPath = process.argv[2] ?? "fab/NE2-T1M-Breakout-gerbers.zip"
const logo = JSON.parse(fs.readFileSync(process.argv[3] ?? "assets/logo-silk.json", "utf8"))
const files = unzipSync(new Uint8Array(fs.readFileSync(zipPath)))

const fmt = (v) => String(Math.round(v * 1e6)) // %FSLAX46Y46, mm
const region = (ring, mirror) => {
  const p = ring.map(([x, y]) => [mirror ? LOGO_CX - x : LOGO_CX + x, LOGO_CY + y])
  let s = "G36*\n"
  p.forEach(([x, y], i) => { s += `X${fmt(x)}Y${fmt(y)}D0${i ? 1 : 2}*\n` })
  s += `X${fmt(p[0][0])}Y${fmt(p[0][1])}D01*\nG37*\n`
  return s
}
const area = (r) => Math.abs(r.reduce((a, [x, y], i) => a + (x * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * y), 0)) / 2
const logoBlock = (mirror, label) => {
  let s = `G04 ${label}: ${logo.polygons.length} polygons, 10 mm logo*\n`
  for (const p of [...logo.polygons].sort((a, b) => area(b.outer) - area(a.outer))) {
    s += "%LPD*%\n" + region(p.outer, mirror)
    if (p.holes.length) { s += "%LPC*%\n"; for (const h of p.holes) s += region(h, mirror) }
  }
  return s + "%LPD*%\n"
}
const find = (re) => Object.keys(files).find((n) => re.test(n))
const patch = (name, fn) => {
  const t = strFromU8(files[name])
  const i = t.lastIndexOf("M02*")
  if (i < 0) throw new Error(`${name}: no M02`)
  files[name] = strToU8(t.slice(0, i) + fn() + t.slice(i))
}
const widen = (name) => {
  let n = 0
  const t = strFromU8(files[name]).replace(/^%ADD(\d+)C,([\d.]+)\*%$/gm, (m, d, w) =>
    Number(w) < MIN_SILK ? (n++, `%ADD${d}C,${MIN_SILK.toFixed(6)}*%`) : m)
  files[name] = strToU8(t)
  console.log(`apply-logo: ${name}: ${n} stroke aperture(s) raised to ${MIN_SILK} mm`)
}
const fs_ = find(/F_Silk/i), bs = find(/B_Silk/i), bm = find(/B_Mask/i)
if (!fs_ || !bs || !bm) throw new Error("silk/mask files not found in zip")
widen(fs_); widen(bs)
patch(fs_, () => logoBlock(false, "top silk logo"))
patch(bm, () => logoBlock(true, "bottom mask opening logo (mirrored)"))
fs.writeFileSync(zipPath, zipSync(files, { level: 9 }))
console.log(`apply-logo: OK, logo at (${LOGO_CX}, ${LOGO_CY}) mm on ${fs_}, ${bm}`)
