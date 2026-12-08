import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {join,extname} from 'node:path';
import {chatHandler} from './chat.mjs';
const chat = chatHandler(process.env);
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json'};
createServer(async(req,res)=>{
  const path = (req.url || '/').split('?')[0];
  if(path === '/api/motion') return chat(req,res);
  if(path === '/healthz') return res.end('ok\n');
  const file = path === '/' ? '/index.html' : path;
  if(!/^\/(?:index\.html|release\.json|assets\/[\w.-]+\.(?:js|css))$/.test(file)) return res.writeHead(404).end();
  try {
    const data = await readFile(join(process.env.STATIC_DIR || 'dist',file));
    res.setHeader('Content-Type',mime[extname(file)]);
    res.setHeader('Cache-Control',file.startsWith('/assets/')?'public, max-age=31536000, immutable':'no-store');
    res.end(data);
  } catch {res.writeHead(404).end();}
}).listen(Number(process.env.PORT || 8080));
