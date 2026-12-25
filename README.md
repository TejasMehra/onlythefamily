# ONLYTHEFAMILY • OTF

A fictional survival horror game set in a flooded recording studio. Contains flickering lights, sudden sounds and jump scares. Use a current WebGL2 browser with hardware acceleration.

Run `npm ci`, then `npm run dev`. Use `npm run build` to produce the static site in dist. Serve its contents over HTTPS or a local HTTP server. Opening index.html directly from disk will fail.

Use A to seal, S for UV and D to admit. Choose Water Cam to inspect reflections. Escape pauses. All controls also work by touch. Rescue eight people in sixteen stops. Three mistakes cut power. The best score is saved on this device.

`npm test` runs accelerated gameplay tests in installed Chrome with the renderer stubbed. For visual checks run `npx vite preview --port 4173` after building and launch `node check.mjs` separately.

Only deploy dist. The source folder contains original ambience generation files. Portraits and locations are fictional. Artist references are written details of the setting. No affiliation or endorsement.

## Checkpoints and publishing

Keep source on the private main branch. Commit and push each tested milestone with a descriptive message. The public site at https://tejasmehra.github.io/onlythefamily/ serves only the generated docs directory. Everything under public is shipped to players.

Run `npm run release` to test, build, refresh docs and recreate the local ZIP on macOS. Inspect the staged changes, commit docs as a separate release checkpoint, push main and verify the live build. To restore a known release, restore docs from its release commit and push a new commit. Never edit generated files directly.

If Xcode blocks Git on this Mac, run `export DEVELOPER_DIR=/Library/Developer/CommandLineTools` in the current shell first.
