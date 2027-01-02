'use strict';
// Copies the published files into output/pages for GitHub Pages.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),vm=require('node:vm'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),out=path.join(root,'output/pages'),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const omitted=new Set(['.github','tests','scripts','node_modules','output']),names=new Set(['.gitignore','AGENTS.md','package.json','package-lock.json','.DS_Store']);
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
const tracked=cp.execFileSync('git',['ls-files','-z'],{cwd:root}).toString().split('\0').filter(Boolean);
// The release lists every offline file, including numbered media that may be added later.
const context={self:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'release.js'),'utf8'),context);
const release=context.self.FD_RELEASE;
let total=0;
for(const file of new Set([...tracked,...release.shell,...release.media.map(m=>m[0])])){
 const parts=file.split('/');if(parts.some(p=>omitted.has(p))||names.has(parts.at(-1)))continue;
 const source=path.join(root,file);if(!fs.existsSync(source))continue;
 const target=path.join(out,file);fs.mkdirSync(path.dirname(target),{recursive:true});fs.copyFileSync(source,target);total++;
}
for(const f of release.shell)if(!fs.existsSync(path.join(out,f)))throw Error('Missing offline file: '+f);
for(const [f,h] of release.media)if(h!==sha(fs.readFileSync(path.join(out,f))).slice(0,10))throw Error('Stale offline file: '+f);
fs.writeFileSync(path.join(out,'.nojekyll'),'');
console.log(`Pages artifact: ${total} files in output/pages; offline release ${release.version} verified.`);
