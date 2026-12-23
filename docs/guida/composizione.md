# Sources, composition and masks

[Guide](README.md) · [Patterns and ASCII →](retini.md)

## Sources

Open **Menu → Media** to import another image or add text, a shape, a gradient, solid color or procedural noise. Choose a transparent background for marks that should sit above another image. Use the position and size controls to place the element. X increases from the left and Y from the top.

For text, adjust the font, weight, alignment and line spacing before resizing. For shapes, choose fill and border colors and set the border thickness relative to the shorter side. For noise, use a seed to make the texture repeatable.

## Combine two images

1. Open a background photo. Add a layer and choose **Edit content**.
2. Add the second source inside the layer. Apply a transform to scale and position it. The pivot determines which point stays fixed.
3. Add a pattern or effect inside the layer so only the second image changes.
4. Return to the main stack and adjust opacity or the blend mode. An opaque layer can hide the entire background.

<a id="maschere"></a>
## Masks

Create a shared mask, name it and choose a component. White applies the treatment. Black preserves the input. Gray values give partial coverage. Use the mask view to check edges and the overlay to check alignment. Adjust feathering to soften an edge or invert the result to swap the affected area.

- Use a linear gradient for a transition, a radial gradient for a spotlight or a frame for the edges.
- Use noise or cells to break up coverage. Change the seed for another arrangement.
- Select a color range by sampling a color and adjusting tolerance. Assisted selection follows similar, connected colors. Click the subject or exclude the background, then refine with the brush or eraser.
- Load a grayscale image for a custom mask. Combine components with Add, Subtract or Intersect. Order matters when subtracting.

A project can contain up to 16 shared masks with up to six components each. Editing a shared mask updates every block using it. Masks follow the canvas coordinates, so a moving subject can leave the masked area.

## Blur only the edges

Add Gaussian blur. Create a radial mask, invert it so the corners are white, then feather the transition. Assign it to the blur block and toggle the block to check that the center stays sharp.

## Import an SVG or set type offline

Choose **Open** and select an SVG. The browser renders the artwork to pixels. Keep the original for editing paths. SVG export describes the processed pixels.

1. Add **Text** from **+ Effect**, choose **Edit content** and select the text block.
2. Search for **Archivo** under **Font**, then select it in the list. Bundled Google Fonts load from the extracted [fonts folder](../../fonts/README.md) without internet access. Keep that folder beside the app.
3. For an installed face, choose **Local fonts** in a supported browser and grant access. Projects reference the face by name. On another computer install the same face and grant access again, or choose a bundled family.

![Text Inspector with Archivo selected](ui/font.jpg)

[Try the five page layouts](layouts.md)
