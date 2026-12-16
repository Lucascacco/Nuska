# Maintaining the illustrated guide

[User guide](../guida/README.md) · [Project](../../README.md)

From the repository root, install the development dependencies listed in the main README. Use Node.js 22 or later.

```sh
node docs/tools/build-guide.mjs
node docs/tools/check-guide.mjs
```

If Canvas is installed elsewhere, set DITHER_CANVAS_MODULE to a file URL pointing to its index.js. The generator uses the real effect catalog, validates settings and renders with applyEffectsAsync and renderPipeline. Edit descriptions.json before rebuilding. Generated files include the effect pages, pattern sheets, PNGs and [settings manifest](../guida/assets/manifest.json). The narrative chapters and the Examples grid in the main README are maintained separately.

Check the diff for unexpected changes in labels, images and example values. The validator checks local links, anchors, catalog coverage and PNG signatures. Keep existing page paths stable so saved links continue to work.
