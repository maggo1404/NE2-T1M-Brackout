# NE2-T1M 3D model

Self-built (no vendor model obtainable). Frame = footprint frame: origin = footprint origin, +Y toward RJ45 front,
+Z up from board top surface, mm. Body z 0..14, pins/tabs down to z=-3.5.

Files: NE2-T1M.step (colored STEP), NE2-T1M.glb / .obj (+colors in glb), preview_*.png,
build_model.py (CadQuery generator, `python build_model.py <outdir>`), render_previews.py (numpy rasterizer, needs trimesh/PIL/matplotlib).

Search results: Ebyte PcbLib has no embedded STEP; not on LCSC/JLC (no part), SamacSys (no result), web search (nothing).
Known inaccuracies: simplified shield (no bevel/notch on side, no text), RJ45 pocket and contacts approximate (from product photo),
pin cross sections guessed (0.5x0.3 square, LED pins round 0.5), shield tabs 0.3x2.0, post length guessed.

## tscircuit use (verified with tsci export -f glb)
In lib/NE2T1M.tsx:
    import ne2Glb from "../assets/models/ne2-t1m/NE2-T1M.glb"
    cadModel={{ glbUrl: ne2Glb, modelOriginPosition: { x: 0, y: 0, z: 0 } }}
- modelOriginPosition {0,0,0} is REQUIRED: default alignment centers on the pcb component bbox (shifts model by -0.38 mm in y).
- doNotPlace on the chip suppresses the cad_component entirely (no 3D model in export). U1 therefore has no doNotPlace; scripts/make-jlc-bom-cpl.mjs excludes it by name.
- The GLB uses PBR materials per part (vertex colours alone are dropped by the tscircuit GLB export). NE2-T1M.obj has no colours.
- The exported GLB uses frame (x_out,y_out,z_out)=(-X, Z, Y) of the PCB; that is tscircuit's own convention (verified with soic8).
