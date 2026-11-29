-- 1. Limpiar tablas si ya existen
DROP TABLE IF EXISTS historial_reportes CASCADE;
DROP TABLE IF EXISTS reportes CASCADE;
DROP TABLE IF EXISTS edificios CASCADE;
DROP TABLE IF EXISTS categorias CASCADE;
DROP TABLE IF EXISTS usuarios CASCADE;
DROP SEQUENCE IF EXISTS folio_reporte_seq;

-- 2. Secuencia para generar los folios automáticos: CF-1001, CF-1002...
CREATE SEQUENCE folio_reporte_seq START 1001;

-- 3. Tabla de Usuarios
CREATE TABLE usuarios (
  id SERIAL PRIMARY KEY,
  nombre TEXT NOT NULL,
  correo TEXT UNIQUE NOT NULL,
  contrasena_hash TEXT NOT NULL,
  rol TEXT NOT NULL DEFAULT 'user' CHECK (rol IN ('user', 'tech', 'admin')),
  especialidad TEXT, -- solo para técnicos
  matricula TEXT,    -- para estudiantes
  carrera TEXT,
  semestre INTEGER,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Tabla de Categorías
CREATE TABLE categorias (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  nombre TEXT NOT NULL
);

-- 5. Tabla de Edificios
CREATE TABLE edificios (
  id SERIAL PRIMARY KEY,
  nombre TEXT UNIQUE NOT NULL
);

-- 6. Tabla de Reportes (Incidencias)
CREATE TABLE reportes (
  id TEXT PRIMARY KEY DEFAULT ('CF-' || nextval('folio_reporte_seq')),
  titulo TEXT NOT NULL,
  descripcion TEXT NOT NULL,
  edificio_id INTEGER NOT NULL REFERENCES edificios(id) ON DELETE RESTRICT,
  salon TEXT,
  ubicacion TEXT,
  categoria_id INTEGER NOT NULL REFERENCES categorias(id) ON DELETE RESTRICT,
  prioridad TEXT NOT NULL DEFAULT 'medium' CHECK (prioridad IN ('low', 'medium', 'high')),
  estado TEXT NOT NULL DEFAULT 'pending' CHECK (estado IN ('pending', 'review', 'progress', 'resolved')),
  creado_por INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  asignado_a INTEGER REFERENCES usuarios(id) ON DELETE SET NULL, -- nulo = sin asignar
  nota_tecnico TEXT,
  foto_url TEXT,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resuelto_en TIMESTAMPTZ
);

-- 7. Tabla de Historial de Reportes (Tracking)
CREATE TABLE historial_reportes (
  id SERIAL PRIMARY KEY,
  reporte_id TEXT NOT NULL REFERENCES reportes(id) ON DELETE CASCADE,
  estado_anterior TEXT,
  estado_nuevo TEXT NOT NULL,
  cambiado_por INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  nota TEXT,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
