// Optional offline build. Pass the desired HTML path as the first argument.
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
const {build}=createRequire(import.meta.url)('esbuild');
const output=resolve(process.argv[2] || 'Boracay-Island-Run.html');
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const read=path=>fs.readFileSync(path,'utf8');
const uri=(path,type)=>'data:'+type+';base64,'+fs.readFileSync(path).toString('base64');
const out=await build({absWorkingDir:process.cwd(),entryPoints:['main.js'],bundle:true,write:false,format:'esm',minify:true,target:'es2022',charset:'utf8'});
let script=out.outputFiles[0].text;
const css=read('style.css').replace(/\.\/vendor\/[a-z\-0-9]+\.woff2/g,f=>uri(f,'font/woff2'));
const data=uri('../boracay.json','application/json');
script=script.replace('../boracay.json',data).replace('./vendor/kloofendal.jpg',uri('vendor/kloofendal.jpg','image/jpeg')).replace('../index.html','https://kareemmagill.github.io/boracay-island-game/');
for(const name of ['boracay-low.webp','boracay.webp']){
  script=script.replace('./vendor/'+name,uri('vendor/'+name,'image/webp'));
}
const credits=['credits.txt','vendor/three-LICENSE.txt','vendor/barlow-LICENSE.txt','vendor/barlow-condensed-LICENSE.txt'].map(read).join('\n\n');
script=script.replace('href="./credits.txt" target="_blank"', 'href="data:text/plain;charset=utf-8;base64,'+Buffer.from(credits).toString('base64')+'" download="Boracay-Credits.txt"');
const doc=read('index.html').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>').replace('<script type="module" src="./main.js"></script>',()=>'<script type="module">'+script.replaceAll('</script','<\\/script')+'</script>');
if(doc.includes('../boracay.json')||doc.includes('./vendor/')||doc.includes('./credits.txt'))throw new Error('unbundled asset');
fs.writeFileSync(output,doc);
