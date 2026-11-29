import 'dotenv/config'
import pg from 'pg'

const { Pool } = pg

// Verificar variable de entorno
if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL no está configurada')
}

// Conexión con PostgreSQL
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000
})

// Comprobar conexión con la base de datos
export async function conectarDB() {
  try {
    const result = await pool.query(
      'SELECT current_database() AS database, NOW() AS fecha'
    )

    console.log('PostgreSQL conectado correctamente')
    console.log('Base de datos:', result.rows[0].database)

  } catch (error) {
    console.error('Error de conexión:', error.message)
    throw error
  }
}

// Manejar errores inesperados
pool.on('error', (error) => {
  console.error('Error inesperado en PostgreSQL:', error)
})
