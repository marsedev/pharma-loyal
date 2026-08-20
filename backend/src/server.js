require('dotenv').config()
const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const compression = require('compression')
const morgan = require('morgan')
const path = require('path')

const clientesRoutes = require('./routes/clientes.routes')
const transaccionesRoutes = require('./routes/transacciones.routes')
const authRoutes = require('./routes/auth.routes')
const configuracionRoutes = require('./routes/configuracion.routes')
const { errorHandler } = require('./middleware/errorHandler')

const app = express()
const PORT = process.env.PORT || 3001

// Seguridad y utilidades
app.use(helmet({ contentSecurityPolicy: false }))
app.use(compression())
app.use(morgan(process.env.NODE_ENV === 'development' ? 'dev' : 'combined'))

// CORS: en producción local solo permite localhost
app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? ['http://localhost:5173', 'http://localhost:3001']
    : process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}))

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Rutas API
app.use('/api/auth', authRoutes)
app.use('/api/clientes', clientesRoutes)
app.use('/api/transacciones', transaccionesRoutes)
app.use('/api/configuracion', configuracionRoutes)

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// En producción, servir el build de React
if (process.env.NODE_ENV === 'production') {
  const frontendBuild = path.join(__dirname, '../../frontend/dist')
  app.use(express.static(frontendBuild))
  app.get('*', (req, res) => {
    res.sendFile(path.join(frontendBuild, 'index.html'))
  })
}

// Manejo de errores global
app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`\n🚀 Servidor corriendo en http://localhost:${PORT}`)
  console.log(`📊 Ambiente: ${process.env.NODE_ENV || 'development'}`)
  console.log(`🔗 API: http://localhost:${PORT}/api\n`)
})

module.exports = app
