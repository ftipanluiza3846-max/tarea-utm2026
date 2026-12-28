export class HttpError extends Error {
  constructor(status, message) { super(message); this.status=status; }
}
const categorias = ['perro','gato','fauna'];
const urgencias = ['alta','media','baja'];
const estados = ['rescatado','en_tratamiento','en_recuperacion','en_observacion','disponible_adopcion','adoptado','atencion_especializada'];
const allowed = ['nombre','categoria','urgencia','descripcion','estado','responsable'];
function string(value, field, min, max) {
  if (typeof value !== 'string' || value.trim().length < min || value.trim().length > max)
    throw new HttpError(400, `${field} debe tener entre ${min} y ${max} caracteres.`);
  return value.trim();
}
function choice(value, field, options) {
  if (!options.includes(value)) throw new HttpError(400, `${field} debe ser uno de: ${options.join(', ')}.`);
  return value;
}
export function validateRescue(body, isUpdate = false) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400,'Se requiere un objeto JSON.');
  if (Object.keys(body).some(key => !allowed.includes(key))) throw new HttpError(400,'El cuerpo contiene campos no permitidos.');
  return {
    nombre:string(body.nombre,'nombre',3,100), categoria:choice(body.categoria,'categoria',categorias),
    urgencia:choice(body.urgencia,'urgencia',urgencias), descripcion:string(body.descripcion,'descripcion',10,1000),
    estado:choice(body.estado === undefined && !isUpdate ? 'rescatado' : body.estado,'estado',estados),
    responsable:body.responsable == null ? null : string(body.responsable,'responsable',3,100)
  };
}
export function parseId(raw) {
  if (!/^\d+$/.test(raw) || !Number.isSafeInteger(Number(raw)) || Number(raw)<1) throw new HttpError(400,'Identificador inválido.');
  return Number(raw);
}
export function pagination(params) {
  function number(name, fallback, min, max) {
    const value=params.get(name);
    if(value===null) return fallback;
    const n=Number(value);
    if(!/^\d+$/.test(value)||!Number.isSafeInteger(n)||n<min||n>max) throw new HttpError(400,`${name} fuera de rango.`);
    return n;
  }
  return [number('limite',50,1,100),number('desplazamiento',0,0,1000000)];
}
