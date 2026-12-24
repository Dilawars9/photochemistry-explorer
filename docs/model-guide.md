[Photochemistry Explorer](../README.md)  /  **Model guide**  ·  [Open the viewer](https://dilawars9.github.io/photochemistry-explorer/)  ·  [Implementation](maintenance.md)

# Following an excitation

A molecule absorbs light. It can give some energy back as a photon, change its spin character, or reach a geometry where two electronic states have the same energy. This guide connects those possibilities to the curves you see in the viewer.

**Read the picture first.** Imagine holding the nuclei fixed and asking what energy each electronic state would have. At one horizontal position the surfaces give several answers. Move along a surface to change the geometry. Move vertically to change the electronic state at fixed geometry. The bright dot marks the configuration. The line behind it records the selected path.

| Colour | State | Meaning in the viewer |
| --- | --- | --- |
| Blue | $S_0$ | Ground singlet or lower singlet surface |
| Gold | $S_1$ | Excited singlet or upper singlet surface |
| Purple | $T_1$ | Triplet in pathway 02 |

## Why the second arrow is shorter

Select **01 · Fluorescence → 2D energy view**. At absorption, the system starts at $x=-1$. After relaxation on the excited surface it emits at $x=0.8$. The two vertical gaps are different because the two curves have different minima.

The viewer calls the horizontal coordinates $q_1,q_2$. Write them as $x,y$ for the equations. The 2D view fixes $y=0$.

$$
\begin{aligned}
E_{S_0} &= 0.35(x+1)^2 + 0.25y^2 \\
E_{S_1} &= 3 + 0.35(x-0.8)^2 + 0.30y^2 \\
E_{T_1} &= 2.8 + 0.30x^2 + 0.30y^2
\end{aligned}
$$

| Event | Geometry | Lower energy | Upper energy | Photon energy |
| --- | ---: | ---: | ---: | ---: |
| Absorption | $(-1,0)$ | 0 | 4.134 | 4.134 |
| Fluorescence | $(0.8,0)$ | 1.134 | 3 | 1.866 |

The difference is **2.268 model units**. In this example 1.134 units are lost during excited-state relaxation and another 1.134 during ground-state relaxation. This illustrates the origin of a Stokes shift. The values have no assigned conversion to electronvolts or wavelengths.

## What changes on the triplet path?

![Triplet emission at a different horizontal position from absorption](images/emission.png)

Switch to **02 · Triplet pathway**. On the $y=0$ slice, subtracting $E_{T_1}$ from $E_{S_1}$ gives $0.05x^2-0.56x+0.424$. Its smaller root is near $0.817$. The viewer chooses this crossing to switch from singlet to triplet. The two energies coincide there because this model omits spin–orbit coupling.

After relaxation to $x=0$, phosphorescence connects $T_1$ to $S_0$ at that same geometry. The displayed emission gap is $2.8-0.35=2.45$. A real transition depends on state mixing and competing relaxation channels. The chosen crossing alone gives no transition probability.

## Which changes remove a conical intersection?

A conical intersection is a degeneracy between electronic states. Here two independent displacements, $g$ and $h$, lift the degeneracy. The other coordinates along the seam are left out.

Choose **04 · CI close-up**, enter **2D energy view** and set progress to **50%** after each model change. The plots use the same $h=0$ slice. Each plot fits its own vertical range.

| Peaked CI | Sloped CI | Gapped comparison |
| :---: | :---: | :---: |
| ![Symmetric meeting point](images/peaked.png) | ![Tilted meeting point](images/sloped.png) | ![Nonzero gap at the origin](images/avoided.png) |
| $t=0,\ \delta=0$ | $t=1.4,\ \delta=0$ | $t=0,\ \delta=0.35$ |

$$
E_{\pm}=2+0.30(g^2+h^2)+tg\ \pm\sqrt{g^2+h^2+\delta^2}
$$

Subtract the two energies. The common tilt cancels, leaving $\Delta E=2\sqrt{g^2+h^2+\delta^2}$. At the origin this is $2|\delta|$. Tilting changes the downhill directions while preserving the degeneracy. Choosing $\delta=0.35$ opens a 0.70-unit gap. In that comparison the path stays on the upper surface.

**Try a prediction.** Return to 3D, choose the sloped model and compare the approach at 0° and 180°. The two starting points have equal radii and equal gaps, but different mean energies. Changing the angle changes the path through the surface. Dragging the camera only changes your view.

In **03 · CI pathway** the two exit choices show where a prescribed path could go. Assigning chemical products would require actual molecular geometries. Estimating their relative yields would also require information about dynamics.

## Beyond the three presets

[![Linked surface, cut and live energy gaps](images/lab.png)](https://dilawars9.github.io/photochemistry-explorer/lab.html)

The [Parameter lab](https://dilawars9.github.io/photochemistry-explorer/lab.html) lets you change the coefficients of the guided examples. The lab starts a separate experiment. The guided paths keep their reference values.

| Control | What moves | What to hold fixed |
| --- | --- | --- |
| Centre $E_0$ and curvature $c$ | The common energy and quadratic bending of both sheets | Compare the gap at the same geometry. |
| Tilt $t$ and heading $\phi$ | Strength and direction of a common linear slope | Changing the camera leaves both unchanged. |
| Splittings $a,b$ | Opening along the two branching-plane axes | The anisotropic preset makes one axis steeper. |
| Half-gap $\delta$ | Half the minimum energetic separation | A positive value removes the degeneracy. |
| Cut $\theta$ and position $s$ | Sampled geometry $(s\cos\theta,s\sin\theta)$ | The surfaces stay fixed as you move the probe. |

$$
E_{\pm}=E_0+c(g^2+h^2)+t(g\cos\phi+h\sin\phi)\pm\sqrt{a^2g^2+b^2h^2+\delta^2}
$$

When $\delta=0$, the two energies are the eigenvalues of a real symmetric matrix with diagonal entries $m+ag$ and $m-ag$ and off-diagonal entry $bh$. Here $m$ denotes the common part of the surface. Rescale the two coordinates by $a,b$. The cone now has unit opening and the tilt has magnitude

$$
\rho=t\sqrt{\frac{\cos^2\phi}{a^2}+\frac{\sin^2\phi}{b^2}}.
$$

For this branching-plane model the smallest outward slope **in the rescaled coordinates** is $1-\rho$. It vanishes at the critical tilt. Try the anisotropic preset. Its $t=0.8$ can already produce a sloped intersection because $a=0.6$. Turn the heading to 90° and watch the classification change. The 3D plot fits its height to the sampled energy range. Use the 2D axis and numeric readouts for quantitative comparisons.

In **Electronic states** each state has a minimum $e_i$ at $(x_i,0)$ and quadratic coefficients $k_i,\ell_i$. The lab plots $E_i=e_i+k_i(x-x_i)^2+\ell_i y^2$. Vary the excited-state displacement until the two singlet minima coincide. The absorption and emission gaps then agree. Free adjustment can also reverse energy ordering, so read the sign of each gap before assigning it to a photon.

## How to interpret the clock

The player gives every stage an equal fraction of the progress bar. For simple first-order decay, $\tau=1/\sum_i k_i$ accounts for all competing channels, while $\tau_{\mathrm{rad}}=1/k_{\mathrm r}$ uses just the radiative rate. The examples of 5 ns and 1 ms illustrate two possible population lifetimes. Neither is fitted to a molecule. Playback speed only changes the time you spend watching.

### Equal lifetimes, different yields

![Remaining population and accumulated exits in the lifetime lab](images/lifetime.png)

Choose **Lifetimes**. The dashed curve is the remaining excited fraction. Each coloured curve accumulates population leaving through one channel. With a normalized starting population and no repopulation, these four fractions sum to one.

$$
K=k_{\mathrm r}+k_{\mathrm{IC}}+k_{\mathrm{ISC}},\qquad
P(t)=e^{-Kt},\qquad F_i(t)=\frac{k_i}{K}(1-P(t)).
$$

| Example | Radiative | Internal conversion | Intersystem crossing | Lifetime | Fluorescence yield |
| --- | ---: | ---: | ---: | ---: | ---: |
| Faster emission | 3 | 0.6 | 0.4 | 2.5 ns | 75% |
| More internal conversion | 1 | 2.6 | 0.4 | 2.5 ns | 25% |

Each rate is in units of $10^8$ per second. Both rows have the same sum, but different radiative fractions. The triplet curve counts entries into the triplet channel. This simple model ends at that point. See [IUPAC on radiative lifetime](https://goldbook.iupac.org/terms/view/R05064).

## Further reading

- [IUPAC glossary of photochemistry](https://publications.iupac.org/pac/79/3/0293/index.html) and [intersystem crossing](https://goldbook.iupac.org/terms/view/I03123) for terminology.
- [CI topography and photochemical reactions](https://doi.org/10.1039/D0CP03464A) and [peaked and sloped intersections](https://doi.org/10.1039/D1CP05028A) for context beyond this model.
- [Read the implementation](../assets/explorer.js) to follow each energy, frame and drawing operation.

[Back to the viewer](https://dilawars9.github.io/photochemistry-explorer/) · [Code and maintenance →](maintenance.md)
