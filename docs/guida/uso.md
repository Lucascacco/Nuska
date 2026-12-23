# Everyday controls

[Guide](README.md) · [Sources and masks →](composizione.md)

## Find a command

**Open** and the undo and redo arrows remain visible when the menu is closed. Open the menu beside NUSKA for **Project** (projects, presets and local recovery), **Media** (still sources and palette extraction), **Video & Animation** (clips and animated stills) or **Batch** (multiple PNGs).

![Menu expanded above the stack](ui/menu.jpg)

## Add and organize blocks

Press **Space** outside an input or choose **+ Effect**. Search by name or browse Sources, Composition, Patterns, Adjustments and Effects. Use Favorites to keep frequently used blocks close. Judge the final result on your canvas.

**Names** opens without generating thumbnails. Choose **Previews** to render samples. NUSKA remembers this choice in your browser. All, individual categories and Favorites sort by displayed name. Recent shows the latest additions first. Search ranks matches across categories.

![Names view with search and categories](ui/names.jpg)

![Previews of the same catalog](ui/previews.jpg)

The stack runs from top to bottom. Select a block to edit it in the inspector. Disable it to keep its parameters while comparing the result. Duplicate it to try different settings. Move it to change which pixels it receives.

For example, blur before a pattern reduces fine detail in the source. Blur after a pattern softens the printed dots themselves. A full-size opaque source placed later can cover everything above it.

## Groups and layers

Click the first block, then Shift-click the last to select a range. Choose **Group selection**. Double-click a group or choose **Edit content** to open it. Use the back control to return to its parent. Group opacity and blending apply to the combined result. A layer lets you process an image separately before combining it with the background.

Keep the stack within 32 blocks per container, 128 overall, six nested group levels and four active temporal effects. See [Stack compatibility](stack-4.md).

## Quick controls

Drag a slider for a live preview or type an exact number in its field and press Tab. Open **Advanced** for extra controls. Use the reset action to return to the opening value. Hold the eye in the Inspector header (or focus it and hold Space or Enter) to compare the result without the selected block.

<a id="intensita-opacita-e-fusione"></a>
## Intensity, opacity and blending

| Control | What changes |
| --- | --- |
| Intensity | How strongly the effect processes its input. |
| Opacity | How much of the processed result is mixed back in. |
| Blend mode | How the two sets of colors interact. Try Multiply to darken, Screen to lighten or Difference to compare. |
| Mask | Where the result appears. White reveals the effect, black keeps the input and gray mixes them. |

Some controls only appear for particular blocks. Try a [shared mask](composizione.md#maschere) to apply several effects to the same area.

## Adjustments and color

Use exposure to shift brightness, contrast to separate light and dark areas, curves to shape a tonal range, and saturation or color balance to adjust color. Place adjustments before a pattern to change the distribution of marks. Put them after it to change ink colors.

Choose **Menu → Media → Extract palette**. Preview 4 or 8 colors from the source before effects. Check **Apply to**, select the intended pattern and confirm. If there is no pattern, add one first or cancel. Undo restores the previous palette.

![Four extracted colors targeted at Atkinson](ui/palette.jpg)

In the pattern inspector choose black and white, two colors, a custom palette or RGB when available. Edit a swatch with a six-digit HEX value. Custom palettes support up to 32 colors. Extract colors from the source or import JSON or GPL swatches. Export a copy before replacing a palette. A 3D LUT uses a separate **LUT .cube** block.

## Preview and variants

The preview quality sets the working size. Use a smaller preview while adjusting expensive effects. **Fit** scales the view to the window. **100%** shows individual pixels. Check final pixels after changing output dimensions because fine marks can shift with sampling.

Open **Variants** to capture and name up to eight versions. Apply one to restore its settings. Save the project to keep variants. For random combinations choose categories, generate alternatives and lock any result you want to retain in the next round. Applying a combination adds editable blocks.
