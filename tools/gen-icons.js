// Builds icons.js: Tabler line icons (MIT, tabler.io) for words without a hand-drawn picture.
// Usage: npm i @tabler/icons in any folder, then: node tools/gen-icons.js /path/to/node_modules/@tabler/icons
const fs=require('fs'),path=require('path');const R=__dirname+'/../';const T=process.argv[2];
const map=fs.readFileSync(__dirname+'/icon-map.txt','utf8').trim().split('\n').map(l=>l.trim().split(/\s+/));
const used={},words={};
for(const [id,n] of map){ if(!used[n]){ const s=fs.readFileSync(path.join(T,'icons/outline',n+'.svg'),'utf8');
  used[n]=s.replace(/^[\s\S]*?>\s*/,'').replace(/<\/svg>\s*$/,'').replace(/<path stroke="none" d="M0 0h24v24H0z" fill="none"\s*\/>/,'').replace(/\s*\n\s*/g,'').replace(/ \/>/g,'/>'); }
  words[id]=n; }
const out=`/* Line icons from Tabler Icons (MIT licence, https://tabler.io/icons) for words without a hand-drawn picture. */\nconst IKON=${JSON.stringify(used)};\nconst IKON_WORD=${JSON.stringify(words)};\n`;
fs.writeFileSync(R+'icons.js',out);fs.copyFileSync(path.join(T,'LICENSE'),R+'LICENSE-tabler-icons');
console.log(Object.keys(words).length,'words,',Object.keys(used).length,'icons,',out.length,'bytes');
