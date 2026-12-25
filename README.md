# OTF • Last Ride — local edition 5

Double-click **Play Last Ride.command** on this Mac. It serves the build only on loopback and opens your browser. Close its terminal when you finish. For development use `npm run dev`. Run `npm run build` after editing the source.

This revision is local. Leave the previous GitHub Pages build in docs unchanged. The private asset pack under public/local and its compiled copy under dist/local are intentionally excluded from version control. Keep them on this computer. The launcher needs Node, the installed dependencies and the local pack.

## Play

Hold CALL or W to draw your crew toward the elevator. Calling accelerates the crawler. Release to slow it down. Tap or click its face to repel it. The first point-blank hit at each stop refunds a charge while someone is still running. A rescue restores a flash. Close immediately or press Space when everyone is inside. If the doors jam, hit Close three more times. Escape pauses.

Consecutive closes within 1.15 seconds of the last rescue earn a growing score bonus. Every third quick close restores one flash. Daily runs use the UTC date. The best scores and chosen audio stay on your device. Use headphones at a comfortable volume. Includes flashes, jump scares and camera movement.

## Local assets

The rigged character is the [3DPeople free Vivian scan](https://3dpeople.com/en/free-3dpeople/) with original runtime animation and material variations. One scan is reused. See [3DPeople terms](https://3dpeople.com/en/terms-and-conditions/). To recover the pack from the original free rigged sample, extract the FBX and tex archives. Run `node prepare-scan.mjs /path/to/30017_w_Vivian.fbx`. Put the D and N textures and the Tshirt, Pant and Hair masks in public/local as diffuse.jpg, normal.jpg, shirt.jpg, jeans.jpg and hair.jpg. Use 4096px diffuse and 2048px remaining maps.

The two original drill instrumentals are separate from the written King Von and Lil Durk references. My Track plays a local file while the page stays open.

Run `npm test` for logic, `node campaign.mjs` for an accelerated daily campaign and `node inspect.mjs` to capture staged depth checks. After a production build, use `npx vite preview --host localhost --port 4173` and run `node check.mjs`. Set CPU=1 to exercise the software path.
