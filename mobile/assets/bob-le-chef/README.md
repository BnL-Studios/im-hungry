# Bob Le Chef
28 transparent SVGs and four optional frame loops for I’m Hungry!. Open preview.html after extracting the whole ZIP. The contact sheet is preview.png.

## Artwork
Classic Bob (panel A) anchors the collection. The asymmetric three-lobed toque, warm outline, sloping lime cuff, basil limbs, tilted oval eyes and coral tongue were redrawn by hand from the supplied concept sheet. The sheet includes several alternative silhouettes. The eight concept files interpret their defining traits on the Classic rig for continuity. The six palette values in manifest.json sample the centre pixel of each named swatch. Additional sampled and coordinated shades describe the character and props.

## Using the assets
Each file has a 256 × 280 viewBox with transparent margins. Preserve its aspect ratio and use the same display box when swapping poses or frames. Use an ordinary image wherever a static illustration is enough. Supply meaningful alt text when the illustration conveys state, or an empty alt when nearby text gives the same information.

For part animation, inline the SVG or import it through your SVG component pipeline. All poses share scene, shadow, bob, hat, face, eye-left, eye-right, mouth, arm-left, arm-right, foot-left, foot-right, prop, hands and accents group IDs. Left and right refer to the viewer. The shadow is outside bob. In scene-local coordinates the classic shoulders are (96,391) and (185,380). The scene shifts by (4,-198) into the viewport. Wrap a part in another group for additive motion so existing transforms are preserved. Prefix IDs and aria-labelledby references per instance when placing multiple inline SVGs in one document. Keep the title or supply the equivalent platform accessibility label.

## Frame playback
Read animations in manifest.json. Show frames in order for their durationMs and repeat from frame zero. Preload the frame files, keep a fixed-size display box, and use poster for reduced motion. The offline preview plays on request. For React Native, resolve file paths to bundled assets at build time using the app’s SVG loader. The frame files carry no scripts, embedded images or external dependencies.
