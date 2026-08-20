const express = require('express')
const router = express.Router()
const {
  getClientes,
  getCliente,
  crearCliente,
  actualizarCliente,
  eliminarCliente,
} = require('../controllers/clientes.controller')
const { authenticate, requireAdmin } = require('../middleware/auth')

router.use(authenticate)

router.get('/', getClientes)
router.get('/:id', getCliente)
router.post('/', crearCliente)
router.put('/:id', actualizarCliente)
router.delete('/:id', requireAdmin, eliminarCliente)

module.exports = router
