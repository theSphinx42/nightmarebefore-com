import {readFileSync, readdirSync, existsSync, statSync} from 'node:fs';
import {resolve,join} from 'node:path';
const dir=resolve('dist');
let count=0;let failed=[];
function walk(path){for(const name of readdirSync(path)){const file=join(path,name);if(statSync(file).isDirectory())walk(file);else if(file.endsWith('.html')){count++;const html=readFileSync(file,'utf8');if(/horizons-cdn\.hostinger|index-aa75ce28/.test(html))failed.push(file+': legacy CDN/bundle');for(const m of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)){let link=m[1];const target=join(dir,link);if(!existsSync(target)&&!existsSync(target+'.html')&&!existsSync(join(target,'index.html')))failed.push(file+': broken link '+link)}if(!/<h1[ >]/.test(html))failed.push(file+': missing h1')}}}
walk(dir);const films=JSON.parse(readFileSync('src/films.json','utf8'));if(films.length!==12||new Set(films.map(x=>x.slug)).size!==12)failed.push('Invalid chapter inventory');if(films.at(-1).youtube)failed.push('Finale must be locked until official release');if(failed.length){console.error(failed.join('\n'));process.exit(1)}console.log('Validated '+count+' HTML pages, internal URLs and twelve unique chapters.');
