# TRUSS LAB — Truss Analysis Simulator

Built to `Instructions_updated.md` (DESIGN.md) using the parts in `ASSETS/`.
No build step, no npm. ES modules + one import map (Three.js r128, pinned).

## Run it
ES modules do not load from `file://`, so serve the folder:

    python3 -m http.server 8000      # then open http://localhost:8000

Or deploy the folder to Vercel as a static site.

## What is inside
    index.html                      shell + 4 views, shared import map
    css/shared/tokens.css           the ONLY place hex colours live (dark + light)
    css/shared/fonts.css            Goride-sans (headings), Google Sans (body) from ASSETS/fonts
    css/shared/base.css             shell, cards, tables
    css/shared/components.css       ports of ASSETS/components (button, slider, switch, theme toggle)
    css/simulators/truss-lab.css    simulator styles, every class prefixed truss-
    js/main.js, js/registry.js      loader + ONE line per simulator
    js/shared/                      shell.js (views, theme), hardware.js (quality tiers), ui/ (components)
    js/simulators/truss-lab/        index.js (init/update/dispose), logic.js, scene.js, ui.js,
                                    canvas2d.js (2D view), practice.js (question generator + Solver tab)
    js/simulators/_template/        copy this to start a new simulator
    ASSETS/                         your components, fonts, and models/ folders

## Features
- Draw members, supports and loads; Warren / Pratt / Howe templates; 2D and 3D views.
- Members are named A, B, C... (switch: **Member names**). Force labels sit beside each member and avoid each other (switch: **Force labels**).
- Tension = solid line, compression = dashed, zero-force = dotted (monochrome, per the guide).
- **Generate practice question** builds a random problem and opens the **Solver** tab: diagram, answer check, and a full member-force table (member, joints, length, force, tension/compression) plus reactions.
- Calculations tab, CSV export, dark/light theme synced to the 3D scene.

## Adding another simulator
Copy `js/simulators/_template/` and `css/simulators/_template.css`, rename, then add one line to `js/registry.js`.
