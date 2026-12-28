import { createServer } from 'node:http';
import { timingSafeEqual } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { openDatabase, rescueRepository } from './database.js';
import { HttpError, validateRescue, parseId, pagination } from './validation.js';

const BASE = '/api/v1/rescates';
const MAX_BODY = 16 * 1024;
function respond(res,status,data,extra={}) {
  res.writeHead(status, {'Content-Type':'application/json; charset=utf-8','X-Content-Type-Options':'nosniff','Cache-Control':'no-store',...extra});
  res.end(status===204 ? undefined : JSON.stringify(data));
}
async function readJSON(req) {
  if ((req.headers['content-type']||'').split(';')[0].trim().toLowerCase()!=='application/json') throw new HttpError(415,'Use Content-Type: application/json.');
  if (Number(req.headers['content-length'] || 0) > MAX_BODY) { req.resume(); throw new HttpError(413,'El cuerpo supera el límite de 16 KiB.'); }
  let size=0, chunks=[];
  for await (const chunk of req.iterator({destroyOnReturn:false})) {
    size+=chunk.length;
    if (size>MAX_BODY) { req.resume(); throw new HttpError(413,'El cuerpo supera el límite de 16 KiB.'); }
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { throw new HttpError(400,'JSON inválido.'); }
}
function authorize(req, apiKey) {
  if (!apiKey) return;
  const actual=Buffer.from(String(req.headers['x-api-key']||''));
  const expected=Buffer.from(apiKey);
  if (actual.length!==expected.length || !timingSafeEqual(actual,expected)) throw new HttpError(401,'Clave API ausente o incorrecta.');
}
export function createApi({ db = openDatabase(), apiKey = process.env.API_KEY || '' } = {}) {
  const repository=rescueRepository(db);
  return createServer({requestTimeout:15000,headersTimeout:10000,maxHeaderSize:8192}, async(req,res)=>{
    try {
      const url=new URL(req.url,'http://localhost');
      const path=url.pathname.replace(/\/$/,'') || '/';
      if(path==='/api/v1/salud' && req.method==='GET') {
        db.prepare('SELECT 1 AS ok').get();
        return respond(res,200,{estado:'operativo',base_datos:'conectada'});
      }
      if(path===BASE) {
        authorize(req,apiKey);
        if(req.method==='GET') return respond(res,200,repository.list(...pagination(url.searchParams)));
        if(req.method==='POST') {
          const rescue=repository.create(validateRescue(await readJSON(req)));
          return respond(res,201,rescue,{Location:`${BASE}/${rescue.id}`});
        }
        return respond(res,405,{error:'Método no permitido.'},{Allow:'GET, POST'});
      }
      if(path.startsWith(BASE+'/') && path.slice(BASE.length+1).split('/').length===1) {
        authorize(req,apiKey);
        const id=parseId(path.slice(BASE.length+1));
        if(req.method==='GET') {
          const rescue=repository.get(id);
          if(!rescue) throw new HttpError(404,'Caso de rescate no encontrado.');
          return respond(res,200,rescue);
        }
        if(req.method==='PUT') {
          const rescue=repository.update(id,validateRescue(await readJSON(req),true));
          if(!rescue) throw new HttpError(404,'Caso de rescate no encontrado.');
          return respond(res,200,rescue);
        }
        if(req.method==='DELETE') {
          if(!repository.delete(id)) throw new HttpError(404,'Caso de rescate no encontrado.');
          return respond(res,204);
        }
        return respond(res,405,{error:'Método no permitido.'},{Allow:'GET, PUT, DELETE'});
      }
      throw new HttpError(404,'Ruta no encontrada.');
    } catch(error) {
      if(!error.status) console.error('Error interno:',error.message);
      if(!res.headersSent && !res.destroyed) respond(res,error.status || 500,{error:error.status ? error.message : 'Error interno del servidor.'});
    }
  });
}
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const host=process.env.HOST || '127.0.0.1';
  const port=Number(process.env.PORT || 3000);
  const apiKey=process.env.API_KEY || '';
  if (!['127.0.0.1','localhost','::1'].includes(host) && apiKey.length<24) throw new Error('Para acceso externo defina API_KEY con al menos 24 caracteres.');
  const db=openDatabase();
  const server=createApi({db,apiKey});
  server.listen(port,host,()=>console.log(`API de rescates disponible en http://${host}:${port}/api/v1/rescates`));
  const stop=()=>server.close(()=>{ db.close(); process.exit(0); });
  process.once('SIGINT',stop); process.once('SIGTERM',stop);
}
