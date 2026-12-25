# ONLYTHEFAMILY • OTF

A fictional survival horror game set in a flooded recording studio. Contains flickering lights, sudden sounds and jump scares. Use a current WebGL2 browser with hardware acceleration.

Run `npm ci`, then `npm run dev`. Use `npm run build` to produce the static site in dist. Serve its contents over HTTPS or a local HTTP server. Opening index.html directly from disk will fail.

Hold D to record. Space seals the door. Escape pauses. Touch controls support the same actions. Save four tapes while surviving rushes, sudden silences, jams and attempts to pry open the doors. The third hit ends your run. Best scores stay in this browser.

Run `npm test` for deterministic failure cases and randomized campaign simulations. For visual checks run `npx vite preview --port 4173` after building, then launch `node check.mjs` separately. Run `node campaign.mjs` to exercise a full fallback campaign in Chrome. Run `node live.mjs` to test the deployed game.

The four cassette labels reference artists and titles. All four instrumental recordings are original. No affiliation or endorsement.

## Checkpoints and publishing

Keep source on the private main branch. Commit and push each tested milestone with a descriptive message. The public site at https://tejasmehra.github.io/onlythefamily/ serves only the generated docs directory. Everything under public is shipped to players.

Run `npm run release` to test, build, refresh docs and recreate the local ZIP on macOS. Inspect the staged changes, commit docs as a separate release checkpoint, push main and verify the live build. To restore a known release, restore docs from its release commit and push a new commit. Never edit generated files directly.

If Xcode blocks Git on this Mac, run `export DEVELOPER_DIR=/Library/Developer/CommandLineTools` in the current shell first.
