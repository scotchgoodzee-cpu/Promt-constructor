import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('./dist-web', import.meta.url));
const port = Number(process.env.PORT || 4173);
const types = {'.css':'text/css','.html':'text/html','.js':'text/javascript','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml'};
createServer(async (req,res)=>{
 if (!['GET','HEAD'].includes(req.method)) {res.writeHead(405, {Allow:'GET, HEAD'}).end();return;}
 let path;
 try { path = decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname); } catch {res.writeHead(400).end();return;}
 const file = resolve(root, '.' + (path==='/' ? '/index.html' : path));
 if (!file.startsWith(root+sep)) {res.writeHead(403).end();return;}
 try {if (!(await stat(file)).isFile()) throw new Error('not a file');}
 catch {res.writeHead(404).end();return;}
 res.writeHead(200,{'Content-Type':(types[extname(file)]||'application/octet-stream')+'; charset=utf-8','X-Content-Type-Options':'nosniff'});
 if (req.method==='HEAD') res.end(); else createReadStream(file).on('error',()=>res.destroy()).pipe(res);
}).listen(port,'127.0.0.1',()=>console.log('Prompt Studio: http://127.0.0.1:'+port));
