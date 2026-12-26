// Run after the static Next export, before copying out/ to Capacitor.
import { readdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
const root=path.resolve(process.argv[2] || 'out');
let count=0;
function walk(dir,entry=null) {
  for (const file of readdirSync(dir,{withFileTypes:true})) {
    const src=path.join(dir,file.name);
    if (file.isDirectory()) {
      if (file.name!=='_next') walk(src,entry || (file.name.startsWith('__next.') ? dir : null));
    } else if (entry && file.name.endsWith('.txt')) {
      const dest=path.join(entry,path.relative(entry,src).split(path.sep).join('.'));
      const bytes=readFileSync(src);
      if (existsSync(dest)) {
        if (!bytes.equals(readFileSync(dest))) throw new Error('Route file conflict: '+dest);
      } else {
        writeFileSync(dest,bytes,{flag:'wx'});
        count++;
      }
    }
  }
}
walk(root);
console.log('Added route files',count);
