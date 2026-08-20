const express = require('express')
const router = express.Router()
const { getConfiguracion, actualizarConfiguracion } = require('../controllers/configuracion.controller')
const { authenticate, requireAdmin } = require('../middleware/auth')

router.use(authenticate)

router.get('/', getConfiguracion)
router.put('/', requireAdmin, actualizarConfiguracion)

module.exports = router
