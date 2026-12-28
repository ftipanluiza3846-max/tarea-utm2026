# Actividad 8 — API REST del Sistema de Control de Rescate y Adopción Animal

Backend académico desarrollado con Node.js 24 y SQLite relacional (módulo integrado `node:sqlite`), sin dependencias externas. No modifica la interfaz HTML de las actividades anteriores.

## Preparación

1. Instalar Node.js 24.x (preferiblemente LTS) desde https://nodejs.org/.
2. Abrir una terminal dentro de la carpeta `backend`.
3. Ejecutar `node --version`, después `npm test` y finalmente `npm start`.
4. Comprobar http://127.0.0.1:3000/api/v1/salud. La base se crea automáticamente en `data/rescates.sqlite` con el esquema de `src/schema.sql`.

## Servicios

| Método | Ruta | Resultado correcto |
|---|---|---|
| GET | /api/v1/salud | 200, conexión operativa |
| POST | /api/v1/rescates | 201, caso creado |
| GET | /api/v1/rescates | 200, colección paginada |
| GET | /api/v1/rescates/:id | 200, caso individual |
| PUT | /api/v1/rescates/:id | 200, reemplazo de datos del caso |
| DELETE | /api/v1/rescates/:id | 204, eliminación |
| GET | /api/v1/rescates/:id (eliminado) | 404, confirmación de ausencia |

Todos los cuerpos enviados con POST y PUT deben usar `Content-Type: application/json`. Ejemplo:

```json
{
  "nombre": "Luna - prueba académica",
  "categoria": "perro",
  "urgencia": "alta",
  "descripcion": "Animal encontrado durante una jornada de rescate, requiere valoración.",
  "estado": "rescatado",
  "responsable": null
}
```

Valores admitidos: categoría `perro`, `gato`, `fauna`; urgencia `alta`, `media`, `baja`; estado `rescatado`, `en_tratamiento`, `en_recuperacion`, `en_observacion`, `disponible_adopcion`, `adoptado`, `atencion_especializada`. Para PUT enviar los datos completos incluyendo estado. La lista admite `?limite=20&desplazamiento=0`.

## Postman

Importar `postman/Actividad8_Rescates.postman_collection.json` y ejecutar las peticiones en orden. La petición POST guarda automáticamente el identificador del caso recién creado en la variable de colección `rescateId`. Capturar la URL, método, cuerpo enviado (si corresponde), código HTTP y respuesta de cada petición. Todos los datos son de prueba, no casos reales.

## Seguridad y alcance

El servidor escucha en 127.0.0.1 por defecto, limita cuerpos a 16 KiB, valida datos, usa consultas SQL parametrizadas y responde con errores sin exponer trazas internas. Se puede definir la variable de entorno API_KEY y enviar el encabezado X-API-Key en cada operación CRUD; si se configura HOST externo, se exige una clave de al menos 24 caracteres. No exponer este prototipo directamente a Internet; una implementación productiva exige autenticación de usuarios por rol, HTTPS, auditoría, respaldo, control de concurrencia y revisión de datos. SQLite facilita una ejecución local reproducible; para alta concurrencia de escritura, evaluar PostgreSQL u otro motor cliente-servidor.

## Gitflow

La rama objetivo de la actividad es `feature/backend-api` creada desde `develop`. No se debe subir la base de datos generada, secretos ni archivos temporales. El backend se ubica en la carpeta `backend/` del repositorio.

## Referencia técnica

Node.js, documentación del módulo SQLite: https://nodejs.org/download/release/latest-v24.x/docs/api/sqlite.html
