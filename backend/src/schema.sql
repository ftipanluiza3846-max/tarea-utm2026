PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS rescates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL CHECK(length(trim(nombre)) BETWEEN 3 AND 100),
    categoria TEXT NOT NULL CHECK(categoria IN ('perro','gato','fauna')),
    urgencia TEXT NOT NULL CHECK(urgencia IN ('alta','media','baja')),
    descripcion TEXT NOT NULL CHECK(length(trim(descripcion)) BETWEEN 10 AND 1000),
    estado TEXT NOT NULL DEFAULT 'rescatado' CHECK(estado IN (
        'rescatado','en_tratamiento','en_recuperacion','en_observacion',
        'disponible_adopcion','adoptado','atencion_especializada'
    )),
    responsable TEXT CHECK(responsable IS NULL OR length(trim(responsable)) BETWEEN 3 AND 100),
    creado_en TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
    actualizado_en TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
) STRICT;
CREATE INDEX IF NOT EXISTS idx_rescates_estado_urgencia ON rescates(estado, urgencia);
