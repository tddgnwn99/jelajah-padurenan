'use strict';
// Run from a clone. Use the current Git credential manager, never a token in this file.
const {execFileSync}=require('node:child_process');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
const fail=msg=>{console.error(msg);process.exit(1)};
const message=process.argv.slice(2).join(' ').trim();
if(!message)fail('Contoh: node tools/release.cjs "V8 - Perbarui kendaraan"');
if(git('rev-parse','--show-prefix') || git('branch','--show-current')!=='main')fail('Jalankan dari checkout main.');
const remote=git('remote','get-url','--push','--all','origin');
if(!/^(?:https:\/\/github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)tddgnwn99\/jelajah-padurenan(?:\.git)?$/i.test(remote))fail('Tujuan push tidak sesuai.');
if(git('diff','--cached','--name-only'))fail('Index Git harus kosong sebelum merilis.');
const head=git('rev-parse','HEAD');
const upstream=git('ls-remote',remote,'refs/heads/main').split(/\s+/)[0];
if(upstream!==head)fail('HEAD berbeda dari GitHub. Periksa perbedaan sebelum merilis.');
const dirty=git('status','--porcelain','--untracked-files=all','--','docs');
if(!dirty)fail('Tidak ada perubahan di docs.');
for(const line of dirty.split('\n')){
 if(!/^[ MAD?]{1,2} docs\/[A-Za-z0-9_-]+\.(?:html|css|js|svg|webmanifest|webp|glb\.gz)$/.test(line) && !line.endsWith(' docs/.nojekyll'))fail('Tinjau aset ini secara manual: '+line);
}
execFileSync(process.execPath,['tools/check.cjs'],{cwd:root,stdio:'inherit'});
git('add','--all','--','docs');
console.log(git('commit','-m',message,'--','docs'));
console.log(git('push',remote,'HEAD:refs/heads/main'));
console.log('Push berhasil. Cek status publikasi melalui tab Actions di GitHub.');
