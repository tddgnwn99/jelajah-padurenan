'use strict';
// Local-only, dependency-free Windows/Linux/macOS development server.
// Serves docs/ only, with no directory listing or remote bind.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {execFile}=require('node:child_process');
const root=fs.realpathSync(path.join(__dirname,'..','docs'));
const host='127.0.0.1';
const check=(name)=>{const rel=path.relative(root,name);return rel!=='' && rel!=='..' && !rel.startsWith('..'+path.sep) && !path.isAbsolute(rel);};
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.gif':'image/gif','.ico':'image/x-icon','.gz':'application/gzip','.glb':'model/gltf-binary','.webmanifest':'application/manifest+json','.woff':'font/woff','.woff2':'font/woff2','.mp3':'audio/mpeg','.ogg':'audio/ogg','.wav':'audio/wav'};
const server=http.createServer(async(req,res)=>{
 const error=(code,message)=>{res.writeHead(code,{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(req.method==='HEAD'?undefined:message)};
 if(req.method!=='GET'&&req.method!=='HEAD')return error(405,'Method not allowed');
 let pathname;
 try{pathname=decodeURIComponent(new URL(req.url,'http://'+host).pathname)}catch{return error(400,'Invalid path')}
 if(pathname==='/')pathname='/index.html';
 if(pathname.includes('\\')||pathname.includes('\0')||pathname.split('/').some(s=>s==='..'))return error(403,'Forbidden');
 const candidate=path.resolve(root,'.'+pathname);
 if(!check(candidate))return error(403,'Forbidden');
 try {
   const actual=await fs.promises.realpath(candidate);
   if(!check(actual))return error(403,'Forbidden');
   const stat=await fs.promises.stat(actual);
   if(!stat.isFile())return error(404,'Not found');
   // The app decompresses existing .gz files itself; never send Content-Encoding here.
   res.writeHead(200,{'Content-Type':types[path.extname(actual).toLowerCase()]||'application/octet-stream','Content-Length':stat.size,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
   if(req.method==='HEAD'){res.end();return;}
   const stream=fs.createReadStream(actual);stream.on('error',()=>res.destroy());stream.pipe(res);
 }catch{if(!res.headersSent)error(404,'Not found');else res.destroy()}
});
const open=process.argv.includes('--open');
let triedFallback=false;
server.on('error',err=>{
 if(err.code==='EADDRINUSE'&&!triedFallback){triedFallback=true;server.listen(0,host);return;}
 console.error('Server lokal gagal: '+err.message);process.exitCode=1;
});
server.on('listening',()=>{
 const url='http://'+host+':'+server.address().port+'/';
 console.log('\nJelajah Padurenan V10.8 (kandidat lokal)\n'+url+'\nPilih Jelajah 5 km (Uji), atau dunia V10.7. Tekan Ctrl+C untuk berhenti.\n');
 if(open){
  const [cmd,args]=process.platform==='win32'?['rundll32.exe',['url.dll,FileProtocolHandler',url]]:process.platform==='darwin'?['open',[url]]:['xdg-open',[url]];
  execFile(cmd,args,{windowsHide:true},err=>{if(err)console.log('Buka URL di atas secara manual.');});
 }
});
server.listen(8765,host);
