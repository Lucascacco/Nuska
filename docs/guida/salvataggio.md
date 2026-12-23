# Saving, exporting and shortcuts

[Guide](README.md) · [Troubleshooting →](problemi.md)

## Choose what to save

- **Full project** saves the editable stack, source image, masks and named variants in a `.dstudio` file. Choose **Project → Save full project** and reopen the file with **Open project**. Keep the original video separately.
- **Preset** saves reusable settings. Export presets as JSON before changing browser, server address or port, or clearing site data. Check presets for embedded images and masks before sharing them.
- **Export** creates a finished image or video. Save the editable project separately if you will need it again.

<a id="esportare-unimmagine"></a>
## Export an image

Use **Preview PNG** for the exact pixel dimensions of the current preview. For a full render, choose the output resolution and inspect the final pixels. At 1× the output matches the source dimensions. At 2× and 4× both sides increase, changing the number of samples in the pattern. The limit is 24 MP and 16,384 pixels per side.

For a page layout, check the output dimensions because the paper can change the aspect ratio. Choose **Canvas → Check final pixels** after setting the output scale. Wait for **Final pixels** before judging color. JPEG glitch changes bytes in a compressed image. A different resolution changes those bytes and can shift the color of large areas. To keep the draft exactly, use **Preview PNG** while the draft is displayed. For the full render, choose PNG and **Export image**.

![Export dialog with original dimensions and separate Preview PNG action](ui/export.jpg)

| Format | Best use |
| --- | --- |
| PNG | Lossless marks, flat colors and transparency |
| JPG | A smaller file with a white background at 95% quality |
| SVG, all colors | Rectangles for horizontal runs of pixels. Text and curves are flattened. |
| SVG, black on transparent | Pixels with luminance below 128 become black. The rest are transparent. |
| Preview SVG | Pixel runs at the current preview resolution |

SVG supports up to 150,000 runs. Reduce the image size, noise or number of colors if the file is too complex. Use PNG when you need exact pixel edges. See [video and batch export](video-batch.md) for WebM and folders.

## Keyboard shortcuts

| Action | Windows / Linux | macOS |
| --- | --- | --- |
| Undo | Ctrl+Z | Cmd+Z |
| Redo | Ctrl+Shift+Z or Ctrl+Y | Cmd+Shift+Z |
| Save project | Ctrl+S | Cmd+S |
| Show or hide panels | F | F |
| Exit focus or close a panel | Esc | Esc |
| Find a block | Space | Space |
| Select a range | Shift-click | Shift-click |

Leave text and number fields before using project shortcuts. Double-click a group to edit its contents.

## Local recovery

Use **Menu → Project → Resume session saved in this browser** to review a recovered project after a reload. Save a full project before discarding recovery data. Browser storage depends on the origin, available space and privacy settings. A local recovery record is not a permanent backup.
