# Do Not Let Her In • OTF

A short first-person elevator horror game. Contains sudden sounds, flashes, jump scares and simulated head movement. Works with pointer or touch in a modern browser using Canvas 2D. Visuals use layered photographic artwork. Headphones help locate footsteps.

Eleven residents are waiting between floors nine and two. Tap the woman to repel her. Every person who reaches the cab restores one flash, up to four. The first point-blank hit on each landing refunds the flash. Close early to escape or wait to save everyone. Press Space or use Close. If the doors jam, hit Close three more times. Escape pauses.

A new shift randomizes the stops' timing and the apparition. Daily descent uses a shared UTC date seed. Personal bests are local to this browser.

Run `npm ci` and `npm run dev` for development. Run `npm test` to simulate the game and `node campaign.mjs` for an accelerated touch playthrough in Chrome. After `npm run build`, use `npx vite preview --port 4173` and run `node check.mjs` separately for the opening encounter on two screen sizes. Run `node live.mjs` to check the deployed version.

## Checkpoints and publishing

Keep source on the private main branch. Commit and push each tested milestone with a descriptive message. The public site at https://tejasmehra.github.io/onlythefamily/ serves only the generated docs directory. Everything under public is shipped to players.

Run `npm run release` to test, build, refresh docs and recreate the local ZIP on macOS. Inspect the staged changes, commit docs as a separate release checkpoint, push main and verify the live build. To restore a known release, restore docs from its release commit and push a new commit. Never edit generated files directly.

If Xcode blocks Git on this Mac, run `export DEVELOPER_DIR=/Library/Developer/CommandLineTools` in the current shell first.
