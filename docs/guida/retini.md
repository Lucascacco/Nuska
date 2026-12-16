# Patterns and ASCII

[Guide](README.md) · [Comparison sheets](retini-tavole.md) · [Effect catalog](effetti.md)

## Common controls

**Dot size** controls the sampling grid. A larger value creates fewer, larger marks. **Scale** changes sampling relative to the source. Contrast and brightness determine which tones become ink. For geometric screens, adjust cell pitch, angle and spacing. Stacking a second screen can erase detail from the first.

## All 27 modes

<a id="ascii"></a>
### ASCII / symbols

Map brightness to ordered characters, shapes or image stamps.

<a id="none"></a>
### Continuous tone

Keep continuous color for effects without a screen.

<a id="bayer"></a>
### Bayer 8×8

Use a regular 8×8 dispersed matrix for an even geometric texture.

<a id="floyd"></a>
### Floyd–Steinberg

Diffuse quantization error to nearby pixels for smooth photographic tones.

<a id="atkinson"></a>
### Atkinson

Distribute part of the error to six neighbors for brighter highlights and stronger contrast.

<a id="ordered"></a>
### Ordered Dither

Use a clustered 4×4 matrix for compact marks.

<a id="random"></a>
### Random

Scatter dots using a stable seed for repeatable noise.

<a id="halftone"></a>
### Halftone

Vary dot area with tone. Rotate the screen to change the pattern direction.

<a id="lines"></a>
### Lines

Change the width of parallel strokes with brightness.

<a id="crosshatch"></a>
### Crosshatch

Combine horizontal and vertical strokes for a pen texture.

<a id="diamond"></a>
### Diamonds

Use diamond cells. Change their angle and spacing to control the lattice.

<a id="rings"></a>
### Rings

Build concentric bands with width controlled by tone.

<a id="wave"></a>
### Waves

Modulate wavy strokes using angle, pitch and amplitude.

<a id="shapes"></a>
### Shapes by brightness

Assign a different shape to each of four brightness ranges.

<a id="jarvis"></a>
### Jarvis

Spread error across twelve neighbors in three rows for smooth transitions.

<a id="stucki"></a>
### Stucki

Use a wide diffusion kernel with Stucki weights for fine detail.

<a id="burkes"></a>
### Burkes

Diffuse across two rows for a more compact texture.

<a id="sierra"></a>
### Sierra

Distribute error over three rows with Sierra weights.

<a id="sierra-lite"></a>
### Sierra Lite

Use three neighbors for a lighter diffusion pattern.

<a id="bayer2"></a>
### Bayer 2×2

Choose four matrix positions for a coarse repeating texture.

<a id="bayer4"></a>
### Bayer 4×4

Use a medium-sized matrix for a visible but compact grid.

<a id="bayer16"></a>
### Bayer 16×16

Use a larger matrix for finer tonal increments and a longer repeat.

<a id="threshold"></a>
### Hard threshold

Split the image at a brightness cutoff without diffusion.

<a id="hex"></a>
### Hexagonal cells

Arrange cells on a hexagonal grid.

<a id="modulationX"></a>
### Modulation X

Modulate the pattern along the horizontal axis.

<a id="modulationY"></a>
### Modulation Y

Modulate the pattern along the vertical axis.

<a id="cmyk"></a>
### CMYK screen

Simulate four ink screens. Set paper and ink colors and inspect registration at 100%. This creates a composite image rather than press separations.

## Build an ASCII or stamp set

1. Choose ASCII and set columns and cell aspect ratio. Fewer columns create larger characters.
2. Select a character set or arrange up to 64 characters, shapes or stamps from light to dark. Each JPG, PNG or WebP stamp must fit within 2 MB and 16 MP. The stamp library has a 16 MB limit.
3. Choose source colors, a custom monochrome color or original stamp colors. Set the background or use transparency. Invert the tonal map if the order looks reversed.
4. Adjust mark size, spacing and rotation. Leave scatter and orientation variation at zero for a uniform grid.
5. Reveal the continuous image from the highlights first. To animate this transition set a reveal speed and [animate the still](video-batch.md#animare-unimmagine-ferma).

Export a text preview for characters. Use PNG or SVG for shapes and stamps. Generic fonts can vary across operating systems.
