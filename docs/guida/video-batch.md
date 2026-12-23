# Video, animation and batch processing

[Guide](README.md) · [Export and shortcuts →](salvataggio.md)

## Process a video

1. Open **Menu → Video & Animation** and choose **Import video** or the two-second demo. Choose a frame for adjusting color and composition.
2. Set the start, end, resolution and frame rate. Try a short interval at a small size first.
3. Add a time effect such as trails or slit-scan. These need a sequence of frames. A single still may look unchanged.
4. Choose **Preview 3 seconds**. NUSKA renders the interval before playing it. History starts at the beginning of that interval, so a later section of a full render can look different.
5. Choose a bitrate of 2, 5 or 10 Mbps. Higher values preserve more fine texture. Enable **Keep audio (Opus)** when supported. Export and review the WebM before closing the tab.

Use a recent Chrome or Edge on localhost or HTTPS with WebCodecs. Input decoding depends on your browser. Export uses VP8 video with optional Opus audio. Flatten transparent areas onto a background for video. Keep the original media because a saved project contains the selected frame rather than the full clip.

| Limit | Maximum |
| --- | --- |
| Video input | 500 MB and 16 MP per frame |
| Audio source | 180 seconds and 150 MB |
| Render | 120 seconds, 3,600 frames and 128 MB |
| Active temporal effects | 4 |

<a id="animare-unimmagine-ferma"></a>
Use **Close video & keep frame** to return to still editing with the selected frame.

## Animate a still

Select a pattern, open its animation controls and set vertical scrolling to 2 cells per second. Choose **Menu → Video & Animation → Animate image · 6 s**. For ASCII, try a reveal cycle. Preview three seconds, adjust the speed and export. A static stack with no time-dependent settings produces identical frames.

## Process a folder

Open **Menu → Batch** and select a folder or multiple images. Include subfolders only if needed. Choose the current settings or a preset, an output scale and a filename template. Use `{name}` for the original stem, `{index}` for a sequence starting at 0001 and `{preset}` for the preset name. The editor adds the PNG extension.

Check the sample name and conflict policy. Choose a destination folder where supported or download a ZIP. Test a small set before processing the entire folder. Review the report for skipped files and errors. Canceling leaves files already written in place.

A batch accepts up to 2,000 images. Each result must fit within 24 MP and a ZIP must fit within 256 MB.
