# OTF • Last Ride — Waterline

Double-click **Play Last Ride.command** on this Mac. It serves the build only on loopback and opens your browser. Close its terminal when you finish. For development use `npm run dev`. Run `npm run build` after editing the source.

The playable revision lives on the private branch `private/last-ride-v5`. The previous Pages build in docs is unchanged. After cloning this branch run `npm ci`, then `npm run build`. The 11 converted Rocketbox actors are included. The compiled dist directory and unused earlier character files stay local.

## Play

Hold CALL or W to draw your crew toward the elevator. Calling accelerates the crawler. Release to slow it down. Tap or click its face to repel it. The first point-blank hit at each stop refunds a charge while someone is still running. A rescue restores a flash. Close immediately or press Space when everyone is inside. If the doors jam, hit Close three more times. Escape pauses.

On floor 8, a visitor stops at the waterline. Look for the reflection. Scars and blood are common to everyone. A twisted neck and empty water identify an impostor. Press REJECT or Space to banish it and restore a flash. Press LET IN or W for a human. A correct choice brings the real survivor forward automatically. Keep defending them until they board.

The crawler pauses for each inspection. The first is untimed. Later checks have a countdown. Rejecting a human closes the doors on the remaining people at that stop. Admitting a demon or waiting too long ends the run.

Consecutive closes within 1.15 seconds of the last rescue earn a growing score bonus. Every third quick close restores one flash. Daily runs use the UTC date. The best scores and chosen audio stay on your device. Use headphones at a comfortable volume. Includes blood, flashes, jump scares and camera movement.

## Local assets

The eleven adult rigs come from [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) under MIT. See public/Rocketbox-LICENSE.txt. Local builds read converted assets from public/local. To regenerate, place each adult FBX and its corresponding color TGAs together under source/cast/<adult name>/ and run `for f in source/cast/*/*.fbx; do node prepare-cast.mjs "$f"; done` with ffmpeg installed. The cast uses Male_Adult_01, 02, 03, 05, 06, 07, 09 and Female_Adult_02, 04, 06, 08. Run npm run build after converting.

The two original drill instrumentals are separate from the written King Von and Lil Durk references. My Track plays a local file while the page stays open.

Run `npm test` for logic, `node campaign.mjs` for an accelerated daily campaign and `node inspect.mjs` to capture staged depth checks. After a production build, use `npx vite preview --host localhost --port 4173` and run `node check.mjs`. Set CPU=1 to exercise the software path.
