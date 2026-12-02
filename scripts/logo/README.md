# Logo pipeline

```
python3 -m venv .venv && .venv/bin/pip install opencv-python-headless numpy shapely
.venv/bin/python scripts/logo/make_logo.py        # assets/blackswan-logo.jpg -> assets/logo-silk.json (+ logo.svg)
npm run fab                                       # apply-logo.mjs adds it to the gerbers, overlay-preview.mjs to pcb.svg
# optional visual check (needs gerbonara shapely matplotlib):
python3 scripts/logo/render_gerbers.py
```
Placement (14.2, 10.0) mm and the mirroring of the bottom copy are in `apply-logo.mjs`.
