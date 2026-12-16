# First steps

[Guide](README.md) · [Everyday controls →](uso.md)

## Start NUSKA

1. Follow the [installation instructions](../../README.md#quick-start). Extract the entire ZIP before opening the launcher.
2. On Windows, double-click `Avvia-NUSKA.bat`. On macOS or Linux, open a terminal in the folder containing `index.html` and run `python3 -m http.server 8080 --bind 127.0.0.1`.
3. Keep the server running and visit [localhost:8080](http://localhost:8080). If another copy is running, stop it first. Opening the HTML file directly can prevent scripts and workers from loading.

## Make your first image

1. Drag the divider across the lily demo to compare the original and the Atkinson pattern. Choose **Open file** or drop a file on the canvas to see your own image in the processed view. Use **Replace** to change it again. For a first test, choose a JPG, PNG or WebP with strong shadows and some smooth gradients.
2. Select **Atkinson** in the stack. Increase **Dot size** to 3. Larger cells preserve less detail and make the pattern easier to see.
3. Choose **Two colors** and use a dark foreground and light background. Change **Contrast** to recover a missing edge or open up a shadow.
4. Use **Add effect** and search for **Paper and fibers**. Move it below the pattern. Try intensity 20 and compare with the effect disabled.
5. Compare the original with the processed image. Use **Fit** for composition and **100%** for individual marks. Press **F** to hide the panels and **Esc** to return.
6. Choose **Export → Preview PNG** to keep the current preview. For a larger file, choose the output scale and check the final pixels first.

Save a [full project](salvataggio.md) before closing the tab if you want to edit the stack later.
