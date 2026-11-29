import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import bcrypt from 'bcrypt'
import { pool } from './db.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

async function seed() {
  try {
    console.log('Reiniciando base de datos...')

    // 1. Ejecutar el archivo db/schema.sql
    const schemaPath = path.join(__dirname, '../db/schema.sql')
    const schemaSql = fs.readFileSync(schemaPath, 'utf8')
    await pool.query(schemaSql)
    console.log('Tablas creadas correctamente')

    // 2. Encriptar contraseña común (campusfix123)
    const passwordHash = await bcrypt.hash('campusfix123', 10)

    // 3. Insertar los 7 usuarios de prueba
    const usuariosRes = await pool.query(
      `INSERT INTO usuarios (nombre, correo, contrasena_hash, rol, especialidad, matricula, carrera, semestre)
       VALUES 
        ('Admin CampusFix', 'admin@campusfix.edu', $1, 'admin', NULL, NULL, NULL, NULL),
        ('Ing. Carlos', 'carlos@campusfix.edu', $1, 'tech', 'Electricidad', NULL, NULL, NULL),
        ('Téc. Lucía', 'lucia@campusfix.edu', $1, 'tech', 'Cómputo', NULL, NULL, NULL),
        ('Téc. Andrés', 'andres@campusfix.edu', $1, 'tech', 'Infraestructura', NULL, NULL, NULL),
        ('Téc. Iván', 'ivan@campusfix.edu', $1, 'tech', 'Mobiliario', NULL, NULL, NULL),
        ('Téc. Marta', 'marta@campusfix.edu', $1, 'tech', 'Limpieza', NULL, NULL, NULL),
        ('Marco Rivera', 'marco@campusfix.edu', $1, 'user', NULL, '20214587', 'Ingeniería en Sistemas', 6)
       RETURNING id, correo`,
      [passwordHash]
    )

    // Mapear IDs de usuarios para usarlos en los reportes
    const u = {}
    usuariosRes.rows.forEach((row) => (u[row.correo] = row.id))
    console.log('7 usuarios insertados')

    // 4. Insertar Categorías
    const catRes = await pool.query(
      `INSERT INTO categorias (slug, nombre)
       VALUES 
        ('electricidad', 'Electricidad'),
        ('computo', 'Cómputo y Redes'),
        ('infraestructura', 'Infraestructura'),
        ('mobiliario', 'Mobiliario'),
        ('limpieza', 'Limpieza')
       RETURNING id, slug`
    )
    const c = {}
    catRes.rows.forEach((row) => (c[row.slug] = row.id))

    // 5. Insertar Edificios
    const edifRes = await pool.query(
      `INSERT INTO edificios (nombre)
       VALUES 
        ('Edificio A - Aulas Generales'),
        ('Edificio B - Laboratorios de Cómputo'),
        ('Edificio C - Ingeniería'),
        ('Biblioteca Central'),
        ('Cafetería y Áreas Comunes')
       RETURNING id, nombre`
    )
    const e = edifRes.rows.map((row) => row.id)
    console.log('Categorías y edificios insertados')

    // 6. Insertar 12 reportes de ejemplo
    const reportesData = [
      // Sin asignar (pending) - 3 reportes
      ['Fuga de agua en lavabo', 'El lavabo principal gotea constantemente y moja el piso.', e[0], 'Baños PB', 'Planta Baja', c.infraestructura, 'high', 'pending', u['marco@campusfix.edu'], null, null, null],
      ['Proyector no enciende', 'El proyector del aula no da señal HDMI ni enciende el foco.', e[0], 'A-204', 'Segundo Piso', c.computo, 'medium', 'pending', u['marco@campusfix.edu'], null, null, null],
      ['Banca metálica rota', 'Una de las patas de la banca está desoldada y es peligrosa.', e[4], 'Patio Central', 'Exterior', c.mobiliario, 'low', 'pending', u['marco@campusfix.edu'], null, null, null],

      // En revisión (review) - 3 reportes
      ['Contacto eléctrico quemado', 'Se escuchó un chispazo en el enchufe cerca del pizarrón.', e[2], 'C-102', 'Primer Piso', c.electricidad, 'high', 'review', u['marco@campusfix.edu'], u['carlos@campusfix.edu'], 'Revisando diagrama eléctrico del aula.', null],
      ['Sin internet en laboratorio', 'Ninguna de las 25 máquinas tiene acceso a la red.', e[1], 'Lab 3', 'Planta Alta', c.computo, 'high', 'review', u['marco@campusfix.edu'], u['lucia@campusfix.edu'], 'Verificando switch principal del piso.', null],
      ['Derrame de aceite en pasillo', 'Se cayó un bote de aceite industrial frente al taller.', e[2], 'Pasillo Norte', 'Planta Baja', c.limpieza, 'high', 'review', u['marco@campusfix.edu'], u['marta@campusfix.edu'], 'Personal en camino con señalización.', null],

      // En progreso (progress) - 3 reportes
      ['Aire acondicionado goteando', 'Cae agua directamente sobre las mesas de estudio.', e[3], 'Sala de Lectura', 'Segundo Piso', c.infraestructura, 'medium', 'progress', u['marco@campusfix.edu'], u['andres@campusfix.edu'], 'Destapando ducto de desagüe.', null],
      ['Pizarrón acrílico desprendido', 'El pizarrón se está cayendo de la pared izquierda.', e[0], 'A-105', 'Planta Baja', c.mobiliario, 'high', 'progress', u['marco@campusfix.edu'], u['ivan@campusfix.edu'], 'Colocando taquetes de expansión nuevos.', null],
      ['Lámparas parpadeando', 'Tres lámparas LED del techo parpadean sin parar.', e[3], 'Hemeroteca', 'Primer Piso', c.electricidad, 'low', 'progress', u['marco@campusfix.edu'], u['carlos@campusfix.edu'], 'Cambiando balastros dañados.', null],

      // Resueltos (resolved) - 3 reportes
      ['PC #12 con pantalla azul', 'No arranca Windows, se reinicia en bucle.', e[1], 'Lab 1', 'Planta Baja', c.computo, 'medium', 'resolved', u['marco@campusfix.edu'], u['lucia@campusfix.edu'], 'Se reinstaló el sistema operativo y quedó lista.', new Date()],
      ['Puerta de emergencia atorada', 'La barra antipánico estaba trabada por fuera.', e[2], 'Salida Sur', 'Planta Baja', c.infraestructura, 'high', 'resolved', u['marco@campusfix.edu'], u['andres@campusfix.edu'], 'Se lubricó y ajustó el mecanismo de cierre.', new Date()],
      ['Sillas faltantes en aula', 'Faltan 5 pupitres para completar el cupo del grupo.', e[0], 'A-301', 'Tercer Piso', c.mobiliario, 'low', 'resolved', u['marco@campusfix.edu'], u['ivan@campusfix.edu'], 'Se subieron 5 pupitres nuevos desde bodega.', new Date()]
    ]

    for (const r of reportesData) {
      const repRes = await pool.query(
        `INSERT INTO reportes 
          (titulo, descripcion, edificio_id, salon, ubicacion, categoria_id, prioridad, estado, creado_por, asignado_a, nota_tecnico, resuelto_en)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
         RETURNING id, estado, creado_por, asignado_a, nota_tecnico`,
        r
      )

      const rep = repRes.rows[0]

      // Registrar creación en el historial
      await pool.query(
        `INSERT INTO historial_reportes (reporte_id, estado_anterior, estado_nuevo, cambiado_por, nota)
         VALUES ($1, NULL, 'pending', $2, 'Reporte creado por el estudiante')`,
        [rep.id, rep.creado_por]
      )

      // Si ya avanzó de estado, registrar ese movimiento también
      if (rep.estado !== 'pending') {
        await pool.query(
          `INSERT INTO historial_reportes (reporte_id, estado_anterior, estado_nuevo, cambiado_por, nota)
           VALUES ($1, 'pending', $2, $3, $4)`,
          [rep.id, rep.estado, rep.asignado_a || u['admin@campusfix.edu'], rep.nota_tecnico]
        )
      }
    }

    console.log('12 reportes y su historial insertados')
    process.exit(0)
  } catch (error) {
    console.error('Error ejecutando seed:', error)
    process.exit(1)
  }
}

seed()
