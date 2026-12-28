import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

export function openDatabase(filename = process.env.DB_PATH || resolve('data/rescates.sqlite')) {
  if (filename !== ':memory:') mkdirSync(dirname(resolve(filename)), { recursive: true });
  const db = new DatabaseSync(filename, { timeout: 5000 });
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
  return db;
}

export function rescueRepository(db) {
  const list = db.prepare('SELECT * FROM rescates ORDER BY id DESC LIMIT ? OFFSET ?');
  const count = db.prepare('SELECT COUNT(*) AS total FROM rescates');
  const get = db.prepare('SELECT * FROM rescates WHERE id = ?');
  const insert = db.prepare(`INSERT INTO rescates (nombre,categoria,urgencia,descripcion,estado,responsable)
    VALUES (?,?,?,?,?,?)`);
  const update = db.prepare(`UPDATE rescates SET nombre=?,categoria=?,urgencia=?,descripcion=?,estado=?,responsable=?,
    actualizado_en=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=?`);
  const remove = db.prepare('DELETE FROM rescates WHERE id = ?');
  const values = r => [r.nombre,r.categoria,r.urgencia,r.descripcion,r.estado,r.responsable];
  return {
    list(limit, offset) { return { datos: list.all(limit,offset),total: count.get().total,limite:limit,desplazamiento:offset }; },
    get(id) { return get.get(id); },
    create(r) { const result=insert.run(...values(r)); return get.get(result.lastInsertRowid); },
    update(id,r) { return update.run(...values(r),id).changes ? get.get(id) : undefined; },
    delete(id) { return Boolean(remove.run(id).changes); }
  };
}
