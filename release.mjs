import { cp, rm, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'

// GitHub Pages serves only docs/. Keep stale hashed bundles out of each release.
await rm('docs', { recursive: true, force: true })
await cp('dist', 'docs', { recursive: true })
await writeFile('docs/.nojekyll', '')
await rm('OTF-web.zip', { force: true })
execFileSync('zip', ['-qr', '../OTF-web.zip', '.'], { cwd: 'dist' })
