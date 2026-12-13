# Rendering the room

The PNGs here are the original 1584 × 993 day and night illustrations. Keep both views registered to the same coordinates. The script samples these textures in a 3840 × 2400 scene with procedural materials, shadows and the projected wool rug. It writes a compact 1584 × 990 version of each view as well.

The renderer clears the original mug and its reflection beside the rolled map, then composites `coffee-day.webp` and `coffee-night.webp` into the corresponding room views. Each includes the ceramic mug, coffee, green felt coaster and their shadows. The 100 × 72 footprint starts at (925, 487) in the source illustration. If you move it, update `.coffee` in `components/room.css` so the steam and highlight follow the rim.

The renderer also clears the original keyboard, mouse mat and letter. The keyboard, mouse and mat share one projection in `public/keyboard.svg`. The sealed letter in `public/envelope.svg` sits on the Contact link above the two clickable journal spines.

The two flush walnut circles on the surfboard use `surfboard-inlays.webp`. The renderer centers them on either side of the seam at the same height in both exposures.

The renderer places `ziggy.webp` behind the paper shade and wire legs on the left. The small honey jar beside the journals uses the same image as the Beekeeping dialog, `public/honey.webp`. If you replace that image, update the outline in `honeyJar` and the hover shape in `components/room.css` to match.

Run `node scripts/render-room.mjs` from the site root after installing the site dependencies. The script uses Sharp, installed with Next.js (tested with Sharp 0.34.5). Use `node scripts/render-room.mjs --bare` for the wood floor without the rug. Either command replaces both sizes of the two WebP views in `public/`. The four rendered files ship with the site, so ordinary builds and page loads do not run the renderer.

The remaining details are positioned in `components/Desk.tsx`, `components/RoomLife.tsx` and `components/room.css`. The same CSS variables supply the day and night textures to the room and cutouts, so all layers use one resolution per viewport. Test lamp switches in both lighting conditions, at 1× and 2×, whenever changing the geometry.
