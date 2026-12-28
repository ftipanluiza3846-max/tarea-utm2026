import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createApi } from '../src/server.js';
import { openDatabase } from '../src/database.js';
const data={nombre:'Luna - prueba',categoria:'perro',urgencia:'alta',descripcion:'Animal encontrado con una lesión superficial.',estado:'rescatado',responsable:null};

test('CRUD completo y manejo de errores HTTP',async(t)=>{
  const db=openDatabase(':memory:');
  const server=createApi({db,apiKey:'clave-prueba'}).listen(0,'127.0.0.1');
  await once(server,'listening');
  t.after(()=>new Promise(resolve=>server.close(()=>{db.close();resolve();})));
  const base=`http://127.0.0.1:${server.address().port}/api/v1`;
  const headers={'x-api-key':'clave-prueba','Content-Type':'application/json'};
  let res=await fetch(base+'/salud'); assert.equal(res.status,200);
  res=await fetch(base+'/rescates'); assert.equal(res.status,401);
  res=await fetch(base+'/rescates',{method:'POST',headers,body:JSON.stringify(data)}); assert.equal(res.status,201); const created=await res.json(); assert.equal(created.nombre,data.nombre); assert.equal(res.headers.get('location'),`/api/v1/rescates/${created.id}`);
  res=await fetch(base+'/rescates',{headers}); assert.equal(res.status,200); assert.equal((await res.json()).total,1);
  res=await fetch(base+`/rescates/${created.id}`,{headers}); assert.equal(res.status,200); assert.equal((await res.json()).id,created.id);
  res=await fetch(base+`/rescates/${created.id}`,{method:'PUT',headers,body:JSON.stringify({...data,urgencia:'media',estado:'en_tratamiento',responsable:'Equipo veterinario'})}); assert.equal(res.status,200); assert.equal((await res.json()).estado,'en_tratamiento');
  res=await fetch(base+'/rescates',{method:'POST',headers,body:JSON.stringify({...data,categoria:'invalida'})}); assert.equal(res.status,400);
  res=await fetch(base+`/rescates/${created.id}`,{method:'DELETE',headers}); assert.equal(res.status,204); assert.equal(await res.text(),'');
  res=await fetch(base+`/rescates/${created.id}`,{headers}); assert.equal(res.status,404);
  res=await fetch(base+'/rescates?limite=0',{headers}); assert.equal(res.status,400);
  res=await fetch(base+'/rescates',{method:'PATCH',headers}); assert.equal(res.status,405);
  res=await fetch(base+'/rescates',{method:'POST',headers,body:JSON.stringify({...data,descripcion:'x'.repeat(17000)})}); assert.equal(res.status,413);
  res=await fetch(base+'/rescates',{method:'POST',headers,body:'{not json'}); assert.equal(res.status,400);
  res=await fetch(base+'/rescates',{method:'POST',headers:{'x-api-key':'clave-prueba'},body:JSON.stringify(data)}); assert.equal(res.status,415);
});
