# Only The Family • Last Ride

A first-person elevator survival game with an articulated 3D crawler, six inverse-kinematic limbs, layered photographic environments and a software mesh renderer for systems without WebGL2. Contains flashes, sudden sounds, jump scares and camera motion.

Hold CALL or W to guide your crew. The crawler speeds up while you call. Release to slow it down. Tap or click its mask to repel it. Each rescue restores a flash, up to four. Your first point-blank defense per landing refunds a charge while people are waiting. Press CLOSE or Space when the last person is in. Closing early abandons stragglers. If the doors jam, hit CLOSE three times. Escape pauses.

Quick closes within 1.15 seconds of the last rescue stack a 75-point bonus per link. Each third link restores one flash. Daily runs use the UTC date as a seed. Scores stay in the browser.

The two drill instrumentals are original. Chapter titles reference King Von and Lil Durk. The game does not include their recordings or imply endorsement. My Track uses a local object URL for playback on the player's device.

Run `npm ci` and `npm run dev` for development. Run `npm test` to simulate the game and `node campaign.mjs` for an accelerated touch playthrough in Chrome. After `npm run build`, use `npx vite preview --port 4173` and run `node check.mjs` separately for the opening encounter on two screen sizes. Run `node live.mjs` to check the deployed version.

## Checkpoints and publishing

Keep source on the private main branch. Commit and push each tested milestone with a descriptive message. The public site at https://tejasmehra.github.io/onlythefamily/ serves only the generated docs directory. Everything under public is shipped to players.

Run `npm run release` to test, build, refresh docs and recreate the local ZIP on macOS. Inspect the staged changes, commit docs as a separate release checkpoint, push main and verify the live build. To restore a known release, restore docs from its release commit and push a new commit. Never edit generated files directly.

If Xcode blocks Git on this Mac, run `export DEVELOPER_DIR=/Library/Developer/CommandLineTools` in the current shell first.
