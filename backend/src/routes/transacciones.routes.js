const express = require('express')
const router = express.Router()
const {
  getTransacciones,
  acumularPuntos,
  canjearPuntos,
  ajustarPuntos,
} = require('../controllers/transacciones.controller')
const { authenticate, requireAdmin } = require('../middleware/auth')

router.use(authenticate)

router.get('/', getTransacciones)
router.post('/acumular', acumularPuntos)
router.post('/canjear', canjearPuntos)
router.post('/ajustar', requireAdmin, ajustarPuntos)

module.exports = router
