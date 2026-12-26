import { cp, rm, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'

// GitHub Pages serves only docs/. Keep stale hashed bundles out of each release.
await rm('docs', { recursive: true, force: true })
const published = new Set(execFileSync('git',['ls-files','public/local'],{encoding:'utf8'}).trim().split('\n'))
if(published.size!==44)throw Error('Expected eleven licensed actor packs')
await cp('dist','docs',{
 recursive:true,
 filter:path=>!path.startsWith('dist/local/')||published.has(path.replace(/^dist\//,'public/'))
})
await writeFile('docs/.nojekyll', '')
await rm('OTF-web.zip', { force: true })
execFileSync('zip', ['-qr', '../OTF-web.zip', '.'], { cwd: 'dist' })
