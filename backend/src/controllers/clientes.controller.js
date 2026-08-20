const prisma = require('../config/prisma')

// Genera código único legible: PL-00001
const generarCodigo = async () => {
  const ultimo = await prisma.cliente.findFirst({ orderBy: { id: 'desc' } })
  const siguiente = (ultimo?.id ?? 0) + 1
  return `PL-${String(siguiente).padStart(5, '0')}`
}

const getClientes = async (req, res, next) => {
  try {
    const { buscar, page = 1, limit = 20 } = req.query
    const skip = (Number(page) - 1) * Number(limit)

    const where = buscar
      ? {
          OR: [
            { nombre: { contains: buscar, mode: 'insensitive' } },
            { telefono: { contains: buscar } },
            { codigo: { contains: buscar, mode: 'insensitive' } },
            { email: { contains: buscar, mode: 'insensitive' } },
          ],
          activo: true,
        }
      : { activo: true }

    const [clientes, total] = await Promise.all([
      prisma.cliente.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { nombre: 'asc' },
        select: {
          id: true,
          codigo: true,
          nombre: true,
          telefono: true,
          email: true,
          puntos: true,
          creadoEn: true,
        },
      }),
      prisma.cliente.count({ where }),
    ])

    res.json({
      data: clientes,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
    })
  } catch (err) {
    next(err)
  }
}

const getCliente = async (req, res, next) => {
  try {
    const { id } = req.params
    const cliente = await prisma.cliente.findUnique({
      where: { id: Number(id) },
      include: {
        transacciones: {
          orderBy: { creadoEn: 'desc' },
          take: 20,
        },
      },
    })
    if (!cliente) return res.status(404).json({ error: 'Cliente no encontrado' })
    res.json(cliente)
  } catch (err) {
    next(err)
  }
}

const crearCliente = async (req, res, next) => {
  try {
    const { nombre, telefono, email, fechaNac } = req.body

    if (!nombre || !telefono) {
      return res.status(400).json({ error: 'Nombre y teléfono son requeridos' })
    }

    const codigo = await generarCodigo()
    const cliente = await prisma.cliente.create({
      data: {
        codigo,
        nombre: nombre.trim(),
        telefono: telefono.trim(),
        email: email?.trim() || null,
        fechaNac: fechaNac ? new Date(fechaNac) : null,
      },
    })

    res.status(201).json(cliente)
  } catch (err) {
    next(err)
  }
}

const actualizarCliente = async (req, res, next) => {
  try {
    const { id } = req.params
    const { nombre, telefono, email, fechaNac } = req.body

    const cliente = await prisma.cliente.update({
      where: { id: Number(id) },
      data: {
        nombre: nombre?.trim(),
        telefono: telefono?.trim(),
        email: email?.trim() || null,
        fechaNac: fechaNac ? new Date(fechaNac) : undefined,
      },
    })

    res.json(cliente)
  } catch (err) {
    next(err)
  }
}

const eliminarCliente = async (req, res, next) => {
  try {
    const { id } = req.params
    // Soft delete: marcar como inactivo
    await prisma.cliente.update({
      where: { id: Number(id) },
      data: { activo: false },
    })
    res.json({ mensaje: 'Cliente eliminado correctamente' })
  } catch (err) {
    next(err)
  }
}

module.exports = { getClientes, getCliente, crearCliente, actualizarCliente, eliminarCliente }
