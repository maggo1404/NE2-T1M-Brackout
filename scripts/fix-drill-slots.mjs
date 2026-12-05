// Post-process the tscircuit gerber zip:
//  1. Excellon routed slots are exported as two lines:   X-5.1250Y0.9300 / G85X-4.925Y0.930
//     Many fabs (JLCPCB included) expect ONE line:       X-5.125Y0.93G85X-4.925Y0.93
//     -> merge them in every *.drl file.
//  2. Remove tscircuit's own bom.csv / pick_and_place.csv from the zip (the JLC-format
//     BOM/CPL in fab/ come from scripts/make-jlc-bom-cpl.mjs and are the authoritative ones).
//
//  3. Optional 3rd argument `--strip-fab` (hand variant only): also remove F_Fab.gbr (EasyEDA fab layer of D203, not a manufacturing file).
//     Without the flag the JLC zip is processed exactly as before.
//
// usage: node scripts/fix-drill-slots.mjs fab/NE2-T1M-Breakout-gerbers.zip [expectedPlatedSlots=18] [--strip-fab]
import fs from "node:fs"
import { unzipSync, zipSync, strFromU8, strToU8 } from "fflate"

const zipPath = process.argv[2] ?? "fab/NE2-T1M-Breakout-gerbers.zip"
const expected = Number(process.argv[3]?.startsWith("--") ? 18 : (process.argv[3] ?? 18))
const stripFab = process.argv.includes("--strip-fab")
const files = unzipSync(new Uint8Array(fs.readFileSync(zipPath)))

const num = (s) => String(Number(s)) // 0.9300 -> "0.93", -5.1250 -> "-5.125"
let platedSlots = 0, npthSlots = 0
const out = {}
for (const [name, data] of Object.entries(files)) {
  if (/(^|\/)(bom|pick_and_place)\.csv$/i.test(name)) { console.log(`fix-drill-slots: removed ${name}`); continue }
  if (stripFab && /(^|\/)F_Fab\.gbr$/i.test(name)) { console.log(`fix-drill-slots: removed ${name}`); continue }
  if (!/\.drl$/i.test(name)) { out[name] = data; continue }
  const lines = strFromU8(data).split(/\r?\n/)
  const res = []
  let n = 0
  for (let i = 0; i < lines.length; i++) {
    const hit = /^X(-?[\d.]+)Y(-?[\d.]+)$/.exec(lines[i])
    const g85 = i + 1 < lines.length && /^G85X(-?[\d.]+)Y(-?[\d.]+)$/.exec(lines[i + 1])
    if (hit && g85) {
      res.push(`X${num(hit[1])}Y${num(hit[2])}G85X${num(g85[1])}Y${num(g85[2])}`)
      i++
      n++
    } else {
      res.push(lines[i])
    }
  }
  if (/npth/i.test(name)) npthSlots += n; else platedSlots += n
  console.log(`fix-drill-slots: ${name}: merged ${n} slot(s) into one-line G85`)
  // sanity: no dangling G85 left
  if (res.some((l) => /^G85/.test(l))) { console.error(`fix-drill-slots: ERROR dangling G85 line in ${name}`); process.exit(1) }
  out[name] = strToU8(res.join("\n"))
}
if (platedSlots !== expected) {
  console.error(`fix-drill-slots: ERROR expected ${expected} plated slots, found ${platedSlots}`)
  process.exit(1)
}
fs.writeFileSync(zipPath, zipSync(out, { level: 9 }))
console.log(`fix-drill-slots: OK, ${platedSlots} plated slots (+${npthSlots} NPTH), zip rewritten`)
