import express from 'express'

const app = express()
const PORT = 3000

// Middleware para que Express entienda datos en formato JSON
app.use(express.json())

// Ruta de prueba
app.get('/api/saludo', (req, res) => {
  res.json({ mensaje: '¡Hola desde Express!' })
})

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`)
})
