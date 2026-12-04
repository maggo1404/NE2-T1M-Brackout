// `npm run check`: tscircuit skill check chain (source, netlist, pin_specification, schematic-placement, placement).
// Fails on errors; schematic-placement exits 0 even with issues, so its output is inspected (clean run prints nothing).
// pin_specification: only JP1/JP2 (solder jumpers, no power pins) and J1 "no requires_power" (USB-C is a source) remain, allowed below.
import { spawnSync } from "node:child_process"

const FILE = "index.circuit.tsx"
const ALLOWED_PIN_SPEC = [/\b(JP1|JP2)\b/, /J1 has no pin with requires_power/]
let failed = false

const run = (...args) => {
  console.log(`\n> tsci check ${args.join(" ")}`)
  const r = spawnSync("npx", ["tsci", "check", ...args], { encoding: "utf8" })
  const out = (r.stdout ?? "") + (r.stderr ?? "")
  process.stdout.write(out)
  return { code: r.status ?? 1, out }
}
const fail = (msg) => { console.error(`FAIL: ${msg}`); failed = true }

for (const c of ["source", "netlist"]) {
  const { code, out } = run(c, FILE)
  if (code !== 0 || /Errors:\s*[1-9]/.test(out)) fail(c)
}
{
  const { code, out } = run("pin_specification", FILE)
  if (code !== 0 || /Errors:\s*[1-9]/.test(out)) fail("pin_specification errors")
  const bad = out.split("\n").filter((l) => l.startsWith("- ") && !ALLOWED_PIN_SPEC.some((re) => re.test(l)))
  if (bad.length) fail(`pin_specification warnings:\n${bad.join("\n")}`)
}
{
  const { code, out } = run("schematic-placement", FILE)
  if (code !== 0 || /<SchematicPlacementIssues>/.test(out)) fail("schematic-placement issues")
}
{
  const { code, out } = run("placement", FILE)
  if (code !== 0 || /courtyard collision|Errors:\s*[1-9]/.test(out) || !/no placement issues/.test(out)) fail("placement")
}
if (failed) process.exit(1)
console.log("\ncheck: OK")
