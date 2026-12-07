import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=fileURLToPath(new URL('..',import.meta.url));
await import('./sync-assets.mjs');
const out=path.join(root,'dist');
await fs.rm(out,{recursive:true,force:true});
await fs.cp(path.join(root,'src'),out,{recursive:true});
console.log('Portfolio built in dist/.');
