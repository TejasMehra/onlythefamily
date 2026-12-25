import {execFileSync} from 'node:child_process'
execFileSync(process.execPath,['check.mjs','https://tejasmehra.github.io/onlythefamily/'],{stdio:'inherit'})
