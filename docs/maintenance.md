[Photochemistry Explorer](../README.md) / **Maintainer notes** · [Model guide](model-guide.md) · [Parameter lab](https://dilawars9.github.io/photochemistry-explorer/lab.html)

# How the Explorer works

The two pages share the same energy functions. Start in the lab to change a parameter temporarily. Edit the shared model only when the default experiment itself needs to change.

| I want to change… | Start here | Also check |
| --- | --- | --- |
| The four pathways or the order of events | [explorer.js](../assets/explorer.js) → `setup()` | Keep each entry in `frames` paired with one in `stages`. |
| A surface, gap or lifetime | [models.js](../assets/models.js) | Revisit equations in both HTML files, this guide, presets and tests. |
| Lab sliders, units or presets | [lab.js](../assets/lab.js) → `fields`, `presets` and `load()` | Every range must include the default and all presets. Test the endpoints. |
| The guided introduction, glossary and sources | [index.html](../index.html) | Keep the plain-text equation fallback beside each `data-tex` value. |
| Theory and worked experiments | [lab.html](../lab.html) | Check `data-eq` expressions in the browser. |
| Light and dark colours, spacing, typography | [style.css](../assets/style.css) | [explorer.css](../assets/explorer.css) and [lab.css](../assets/lab.css) handle page layouts. Canvas colours live in the drawing scripts. |
| Surface resolution, shading or contours | [surfaces.js](../assets/surfaces.js) | Rotate the camera and test mobile performance. Shading changes the display only. |

## Trace one number through the code

Choose **Parameter lab → Conical intersections → Gapped**. `load()` copies the CI defaults and overrides `delta` with 0.35. `cut()` converts the slider position to two coordinates. `cone()` evaluates both energies. At the centre they are 1.65 and 2.35. `render()` prints the gap, `surface()` paints the shaded surfaces and `graph()` samples the selected cut. Increase the tilt. The gap at the centre should remain 0.70.

To add a lab preset, place a named object in `presets.ci` in [lab.js](../assets/lab.js). For example, `Rotated: {tilt:1.4, heading:90, angle:90}` turns both the tilt and the cut. Keep angles in degrees. Add a test for the new geometry before publishing.

The viewer caches the static 3D layer while the marker moves. If you introduce a parameter there, include it in `layerKey`. The lab renders its plots directly on each input. The intersection camera, the physical tilt heading and the sampled direction are independent.

## Preview and check

Open either HTML file directly or run these commands from the project folder.

```sh
python3 -m http.server 8001 --bind 127.0.0.1
```

Visit [the local pathways](http://127.0.0.1:8001/) or [the lab](http://127.0.0.1:8001/lab.html). Stop with Control+C. No build step is required.

For automated checks, use a recent Node.js release and Google Chrome. In a second terminal, install Playwright once and run the checks.

```sh
npm install --no-save --no-package-lock playwright
node check-model.cjs
node check.cjs
node check-lab.cjs
node capture.cjs
```

- **Model** checks the path frames, pause and replay, crossing energies and exit geometries without a browser.
- **Viewer** exercises both screen sizes, all modes, keyboard controls, equations and the no-script fallback.
- **Lab** checks the tilt classification against sampled slopes, decay constants, level gaps and browser behaviour from 320 to 1440 pixels.
- **Capture** replaces the tracked figures in [docs/images](images). Inspect them before committing. Temporary test screenshots stay under `outputs/`.

## Publish and recover

GitHub Pages serves the root of `main`. Keep `.nojekyll` and relative asset paths so the project works under `/photochemistry-explorer/`. Preserve the [KaTeX license](../assets/vendor/katex/LICENSE) and [IBM Plex font license](../assets/fonts/ibm-plex-sans-LICENSE.txt).

Review `git status --short` and `git diff`. Stage the intended files, review `git diff --cached`, commit and push to `origin main`. Check [deployments](https://github.com/Dilawars9/photochemistry-explorer/actions) and open both public pages. If a release breaks the site, use `git revert BAD_COMMIT` with the actual commit ID, then push the revert. The [academic site](https://github.com/Dilawars9/dilawars9.github.io) can remain unchanged unless the project address moves.
