<div align="center">

# Photochemistry Explorer

**Where does the energy go after a molecule absorbs light?**

[Open the interactive viewer](https://dilawars9.github.io/photochemistry-explorer/)  ·  [Parameter lab](https://dilawars9.github.io/photochemistry-explorer/lab.html)  ·  [Illustrated model guide](docs/model-guide.md)  ·  [Code and maintenance](docs/maintenance.md)

</div>

[![The triplet pathway at phosphorescence. The white arrow drops from the purple triplet surface to the blue ground state at fixed geometry.](docs/images/emission.png)](https://dilawars9.github.io/photochemistry-explorer/)

*Triplet pathway, step 7 of 8.* Follow the dashed line from absorption on the left to emission on the right. Both arrows are vertical. The molecule has changed its shape in between.

## A first experiment

Choose **01 · Fluorescence**, switch to **2D energy view**, then select **Absorption** and **Fluorescence** in turn. Compare the lengths of the two vertical arrows. Why is the second one shorter? [Work it out from the model](docs/model-guide.md#why-the-second-arrow-is-shorter).

| Pathway | What to try | What to look for |
| --- | --- | --- |
| **01**  Fluorescence | Step through relaxation | The excited state has its minimum at a different geometry. |
| **02**  Triplet pathway | Pause at intersystem crossing | The spin character changes before light is emitted. |
| **03**  CI pathway | Compare both outgoing directions | Two paths can leave the same conical intersection (CI). |
| **04**  CI close-up | Change the model at the centre | Tilting both surfaces and opening a gap have different effects. |

### One point, three landscapes

| Peaked | Sloped | Gapped |
| :---: | :---: | :---: |
| ![Two branches meet at the peak](docs/images/peaked.png) | ![The surface tilts while the branches still touch](docs/images/sloped.png) | ![A finite gap separates the two curves](docs/images/avoided.png) |
| Zero gap | Zero gap | 0.70 energy units |

The white marker tracks **nuclear geometry**. Height represents energy in arbitrary units. Each path is chosen for explanation. The viewer cannot determine a reaction yield, rate or molecular lifetime.

## Change the equations

[![Parameter lab showing a rotated tilt, an anisotropic cone and its cross-section](docs/images/lab.png)](https://dilawars9.github.io/photochemistry-explorer/lab.html)

In the **[Parameter lab](https://dilawars9.github.io/photochemistry-explorer/lab.html)**, change the tilt and rotate a cut through the two sheets. Move a singlet minimum to compare absorption with emission. Finally, vary three competing decay rates and see why two samples can have the same lifetime but different fluorescence yields.

## Use it in a classroom or offline

[Download the project](https://github.com/Dilawars9/photochemistry-explorer/archive/refs/heads/main.zip), extract the folder and open `index.html`. Keep `assets/` beside it. JavaScript draws the surfaces and the bundled [KaTeX](assets/vendor/katex/LICENSE) files render the equations. No installation or account is needed.

- **Rotate** by dragging the surface or focusing it and using the arrow keys.
- **Inspect** a single step with the process buttons or the progress slider. **Restart** resets the pathway and **Reset camera** resets the view.
- **Read** the equations below the viewer. The text and references remain available with JavaScript disabled.

---

Built by [Dilawar Singh Sisodiya](https://dilawars9.github.io/) · [Photochemistry research](https://dilawars9.github.io/research.html#photochemistry) · [Report an issue](https://github.com/Dilawars9/photochemistry-explorer/issues)
