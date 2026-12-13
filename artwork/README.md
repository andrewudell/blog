# Rendering the room

The PNGs here are the original 1584 × 993 day and night illustrations. Keep both views registered to the same coordinates. The script samples these textures in a 3840 × 2400 scene with procedural materials, shadows and the projected wool rug. It writes a compact 1584 × 990 version of each view as well.

Run `node scripts/render-room.mjs` from the site root after installing the site dependencies. The script uses Sharp, installed with Next.js (tested with Sharp 0.34.5). Use `node scripts/render-room.mjs --bare` for the wood floor without the rug. Either command replaces both sizes of the two WebP views in `public/`. The four rendered files ship with the site, so ordinary builds and page loads do not run the renderer.

The remaining details are positioned in `components/Desk.tsx`, `components/RoomLife.tsx` and `components/room.css`. The same CSS variables supply the day and night textures to the room and cutouts, so all layers use one resolution per viewport. Test lamp switches in both lighting conditions, at 1× and 2×, whenever changing the geometry.
