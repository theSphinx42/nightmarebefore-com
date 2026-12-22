import {readFileSync, readdirSync, existsSync, statSync} from 'node:fs';
import {resolve,join} from 'node:path';
const dir=resolve('dist');
let count=0;let failed=[];
function walk(path){for(const name of readdirSync(path)){const file=join(path,name);if(statSync(file).isDirectory())walk(file);else if(file.endsWith('.html')){count++;const html=readFileSync(file,'utf8');if(/horizons-cdn\.hostinger|index-aa75ce28/.test(html))failed.push(file+': legacy CDN/bundle');for(const m of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)){let link=m[1];const target=join(dir,link);if(!existsSync(target)&&!existsSync(target+'.html')&&!existsSync(join(target,'index.html')))failed.push(file+': broken link '+link)}if(!/<h1[ >]/.test(html))failed.push(file+': missing h1')}}}
walk(dir);const films=JSON.parse(readFileSync('src/films.json','utf8'));if(films.length!==12||new Set(films.map(x=>x.slug)).size!==12)failed.push('Invalid chapter inventory');if(films.at(-1).youtube)failed.push('Finale must be locked until official release');if(failed.length){console.error(failed.join('\n'));process.exit(1)}console.log('Validated '+count+' HTML pages, internal URLs and twelve unique chapters.');

// Verify the machine-readable publication layer against the generated HTML and source data.
const catalog=JSON.parse(readFileSync(join(dir,'catalog.json'),'utf8'));
const records=catalog.chapters;
if(records.length!==films.length)throw Error('Catalog chapter count mismatch');
for(let i=0;i<films.length;i++){
  const f=films[i],r=records[i];
  if(r.chapter!==i+1||r.slug!==f.slug||r.watchUrl!==(f.youtube??null))throw Error('Catalog mismatch: '+f.slug);
  for(const imageUrl of [r.soundtrack.artworkUrl,r.soundtrack.thumbnailUrl]){
    if(!existsSync(join(dir,new URL(imageUrl).pathname)))throw Error('Missing catalog image: '+imageUrl);
  }
  const html=readFileSync(join(dir,'film',f.slug,'index.html'),'utf8');
  const match=html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/);
  if(!match)throw Error('Missing film structured data: '+f.slug);
  const movie=JSON.parse(match[1])['@graph'].find(x=>x['@type']==='Movie');
  if(movie.name!==r.title||movie.potentialAction?.target!==(f.youtube??undefined))throw Error('Movie metadata mismatch: '+f.slug);
}
for(const path of ['index.html','music/index.html','gallery/index.html','behind-scenes/index.html','creator-info/index.html']){
  const html=readFileSync(join(dir,path),'utf8');
  if(!html.includes('max-image-preview:large')||!html.includes('href="/catalog.json"'))throw Error('Missing discovery metadata: '+path);
  const match=html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/);
  if(!match||!JSON.parse(match[1])['@graph'].length)throw Error('Missing or invalid JSON-LD: '+path);
}
for(const r of records){
  if(!readFileSync(join(dir,'llms-full.txt'),'utf8').includes(r.url))throw Error('Missing full-text chapter: '+r.slug);
  if(!readFileSync(join(dir,'sitemap.xml'),'utf8').includes(r.url))throw Error('Missing sitemap chapter: '+r.slug);
}
if(!readFileSync(join(dir,'robots.txt'),'utf8').includes('User-agent: *\nAllow: /'))throw Error('Crawler access rules missing');
console.log('Validated open crawler policy, JSON catalog, JSON-LD, full text index and image sitemap.');
