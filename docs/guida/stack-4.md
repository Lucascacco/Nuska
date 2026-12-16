# Stack 4 and project compatibility

[Guide](README.md) · [Everyday controls](uso.md)

## Build a stack

Start with a source, adjust its tones, add a pattern and finish with a print texture. The editor processes each block in order. Select a block to edit it, drag it to reorder it or hold the bypass control to compare. Use Shift-click to select a range and group it. Open a group to edit its contents without flattening the result.

Use a layer for an independent source. Place its transform, pattern or texture inside the layer, then adjust the layer blend mode or mask from its parent. You can export a group preset and reuse it in another stack.

## Opening older work

Linear projects can open in Stack. A legacy graph with branching connections is rejected before the current image changes. Open that file in the earlier version that created it. Groups use project format 5, which older versions cannot open. Keep a copy of the original project before resaving.

Local recovery omits the original video and undo history. Keep your saved project and original footage together.

## Limits

Each container supports 32 blocks. A project supports 128 blocks in total, six levels of groups and four active temporal effects. Output is limited to 24 MP and 16,384 pixels per side. Adjustment chains can retain fractional precision, but effects and Canvas still have 8-bit boundaries. Check the final pixels at 100% before export.
