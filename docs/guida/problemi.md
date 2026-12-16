# Troubleshooting and glossary

[Guide](README.md) · [Report an issue](https://github.com/Lucascacco/Nuska/issues)

## The editor is blank

Start the local server from the folder containing index.html. Open [localhost:8080](http://localhost:8080) and reload. Check that the entire ZIP was extracted. Stop any previous server using the same port.

## A block appears to do nothing

Check that it is enabled, has nonzero intensity and opacity, and receives an image. Temporarily remove its mask. An opaque layer farther down the stack can hide earlier changes. Open the group to check the order of its blocks.

## A layer covers everything

Check the source background and alpha. Lower layer opacity or use a mask. Place effects inside the layer if they should affect only that source.

## Dots change at different zoom levels

Fit view resamples the canvas. Check the final pixels at 100% and compare with a preview PNG. Export scale can change the sampling grid.

## Motion is missing

Use a video preview for effects that rely on previous frames. A still needs a moving parameter, such as scrolling or ASCII reveal. Confirm that the preview interval contains movement.

## Undo changes the text instead of the project

Leave the input field, then press Ctrl+Z or Cmd+Z. See [keyboard shortcuts](salvataggio.md).

## Rendering is slow or an effect was skipped

Reduce preview size and disable expensive blocks one at a time. Check the status message for a missing asset, unsupported codec or memory limit. Retry with a smaller image or shorter clip. Save a project before reloading.

## The SVG is too complex

Noise and many colors create short pixel runs. Reduce the size or number of colors, or use PNG for a lossless raster export.

## Video or direct folder access is unavailable

Use an up-to-date Chrome or Edge on localhost or HTTPS. Try the demo clip to separate codec problems from source-file problems. Disable audio if the encoder is unavailable. For batches, select several files and choose ZIP when folder access is unavailable.

## Reporting a problem

Include your operating system, browser version, steps, expected result and actual result. Reproduce with the built-in demo when possible. Check diagnostics and attachments for personal information before sharing.

## Glossary

- **Block** — one operation in the stack.
- **Screen** — an arrangement of marks that represents tone.
- **Seed** — a starting value for repeatable random variation.
- **Mask** — a map controlling where an operation applies.
- **Variant** — a named snapshot of project settings.
- **LUT** — a lookup table that maps input colors to output colors.
