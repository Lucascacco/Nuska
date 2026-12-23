# <img src="docs/assets/nuska.svg" alt="NUSKA" width="216">

**An open-source image and video editor for dithering, print textures and motion.**

Turn a photograph into a two-color print, draw a scene with ASCII characters or make a video look like worn VHS tape. NUSKA runs in your browser and processes files on your computer.

**4.3.0** &nbsp; · &nbsp; [Website & guide](https://www.nuska.it/) &nbsp; · &nbsp; [Download ZIP](https://github.com/Lucascacco/Nuska/archive/refs/heads/main.zip) &nbsp; · &nbsp; [Quick start](#quick-start) &nbsp; · &nbsp; [User guide](docs/guida/README.md)

## Examples

![Nine NUSKA variations on a punk portrait, a Doberman and orange lilies, using halftones, dithering, analog distortion and print effects](docs/assets/nuska-examples.png)

All nine examples were processed with NUSKA. The top row shows halftone dots, Bayer dithering and Floyd–Steinberg error diffusion. The next two rows combine effects.

[Explore 27 modes](docs/guida/retini-tavole.md) · [Browse the effects catalog](docs/guida/effetti.md)

## Features

[Release notes](CHANGELOG.md) · [Five page layouts](docs/guida/layouts.md) · [Fonts and SVG](docs/guida/composizione.md)

- **Dithering and halftones.** Choose from 27 modes, including ordered dithering, error diffusion, ASCII and simulated CMYK screens.
- **82 effects.** Combine three-ink Risograph, film grain, reeded glass, CRT distortion and motion trails. [Browse the illustrated catalog](docs/guida/effetti.md).
- **Layers and masks.** Stack images, text, gradients and shapes. Group effects and mask them to change just one area.
- **Color.** Build palettes of up to 32 colors, import and export swatches, or apply a 3D LUT from a `.cube` file.
- **Motion and batch processing.** Animate a still, process a video or apply a preset to a folder of images.
- **Compare and export.** Save named variants, inspect the result at 100% and export PNG, JPG, SVG or WebM. Batch output is PNG.

## Quick start

You need [Python 3](https://www.python.org/downloads/) and a modern browser. Use a recent version of Chrome or Edge for video export and direct folder access. No build step or npm install is required to run the editor.

[Download the source ZIP](https://github.com/Lucascacco/Nuska/archive/refs/heads/main.zip) and extract the entire folder, or clone the repository.

```sh
git clone https://github.com/Lucascacco/Nuska.git
cd Nuska
```

### Windows

Double-click `Avvia-NUSKA.bat` in the extracted or cloned folder. The launcher starts a local server and opens the editor in your browser.

### macOS and Linux

Run this command in the folder containing `index.html`.

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Open [localhost:8080](http://localhost:8080). If you already have Node.js and Python 3, `npm start` runs the same command.

> Keep the terminal open while you work. Opening `index.html` directly prevents modules and workers from loading correctly. Press **Ctrl+C** in the terminal to stop the server.

## Make your first print

The editor opens in Fit view with a 900 px preview limit. Drag the divider to compare the original lilies on the left with Atkinson dithering on the right. Use **Compare** to see the full print. Use **Open** or drop an image or video onto the canvas to replace the demo.

1. Start with the built-in demo. Select **Atkinson** in the stack and set **Dot size** to **3**.
2. Choose **Two colors** and pick a dark ink and a light paper color.
3. Click **+ Effect**. Place **Paper and fibers** below Atkinson and set its intensity to **20**.
4. Toggle the paper effect off and on. Then move it above Atkinson to see how the texture changes the placement of the dots.
5. Choose **Export → Preview PNG** to keep the pattern you see. For a larger print, check the final pixel dimensions and inspect the pattern at 100% before exporting.

**Save your work.** Choose **Project → Save full project** to download a `.dstudio` file. Keep the original video separately. A video project saves the selected frame only.

## Guides

[Full user guide](docs/guida/README.md) · [Three step-by-step recipes](docs/guida/ricette.md)

| Learn how to | Guide |
| --- | --- |
| Start a project and organize the stack | [First steps](docs/guida/primi-passi.md) · [Everyday controls](docs/guida/uso.md) |
| Combine images and apply masks | [Composition and masks](docs/guida/composizione.md) |
| Choose a pattern or effect | [Dithering and ASCII](docs/guida/retini.md) · [Effects](docs/guida/effetti.md) |
| Animate a still or process a folder | [Video and batch processing](docs/guida/video-batch.md) |
| Save, export or recover work | [Formats and shortcuts](docs/guida/salvataggio.md) · [Troubleshooting](docs/guida/problemi.md) |

**Output limits.** CMYK screens simulate print texture. They do not produce press separations. SVG export represents pixel runs as rectangles. Older projects with branching node graphs cannot be converted automatically. [Stack migration notes](docs/guida/stack-4.md)

## Feedback and contributions

[Open an issue](https://github.com/Lucascacco/Nuska/issues) with your browser version, operating system, steps to reproduce and expected result. If possible, use the built-in demo so others can reproduce the problem without your private files.

For pull requests, describe the change and how you tested it. For rendering changes, include a before-and-after comparison using the same input and settings.

<details>
<summary><strong>Developer setup and tests</strong></summary>

Use Node.js 22 or later. Install FFmpeg and make sure both `ffmpeg` and `ffprobe` are on your PATH for the WebM tests.

```sh
npm install --no-save --package-lock=false @napi-rs/canvas playwright
npx playwright install chromium
npm test
npm run test:ui
node docs/tools/check-guide.mjs
```

Check the skipped-test count. To use existing installations, set `DITHER_CANVAS_MODULE`, `DITHER_PLAYWRIGHT_MODULE` or `DITHER_BROWSER_PATH` as needed. [Rebuild the illustrated guide](docs/tools/README.md).

</details>

## Author and licenses

The [example grid](docs/assets/nuska-examples.png) uses three AI-generated source images. NUSKA was used to apply the effects shown.

Luca Scacchetti developed NUSKA with AI assistance for programming and testing.

**[MIT](LICENSE)** covers the code, including the SVG interface icons, and the written documentation.

**[CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/)** applies only to the demo materials listed below. To the extent of his rights, Luca Scacchetti dedicates these materials to the public domain.

- The 15 PNG images in [the guide assets](docs/guida/assets/) and the [AI-generated lily demo](examples/lilies.jpg) and the original procedural fallback image.
- [The demo video and its audio](examples/video-demo.webm).
- The 12 example presets in [Mask Studio](examples/Mask-Studio-presets.json) and [Stack Studio](examples/Stack-Studio-3-presets.json).
- The [Identity](examples/Identity.cube) and [Invert](examples/Invert.cube) example LUTs.

The [guide generator](docs/tools/build-guide.mjs) and [video generator](docs/tools/demo.sh) remain under MIT. The NUSKA name, [logo](docs/assets/nuska.svg) and trademarks are excluded from these licenses.

Bundled fonts retain their [individual licenses](fonts/README.md). Local font files are never included in the download.
