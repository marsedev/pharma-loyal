const prisma = require('../config/prisma')

const getConfig = async (clave) => {
  const config = await prisma.configuracion.findUnique({ where: { clave } })
  return config ? Number(config.valor) : null
}

const getTransacciones = async (req, res, next) => {
  try {
    const { clienteId, page = 1, limit = 20 } = req.query
    const skip = (Number(page) - 1) * Number(limit)

    const where = clienteId ? { clienteId: Number(clienteId) } : {}

    const [transacciones, total] = await Promise.all([
      prisma.transaccion.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { creadoEn: 'desc' },
        include: {
          cliente: { select: { nombre: true, codigo: true } },
        },
      }),
      prisma.transaccion.count({ where }),
    ])

    res.json({
      data: transacciones,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
    })
  } catch (err) {
    next(err)
  }
}

const acumularPuntos = async (req, res, next) => {
  try {
    const { clienteId, monto, descripcion, referencia } = req.body

    if (!clienteId || !monto) {
      return res.status(400).json({ error: 'clienteId y monto son requeridos' })
    }

    const puntosPorDolar = await getConfig('PUNTOS_POR_DOLAR') ?? 1
    const puntosGanados = Math.floor(Number(monto) * puntosPorDolar)

    if (puntosGanados <= 0) {
      return res.status(400).json({ error: 'El monto no genera puntos suficientes' })
    }

    const [transaccion] = await prisma.$transaction([
      prisma.transaccion.create({
        data: {
          clienteId: Number(clienteId),
          tipo: 'ACUMULACION',
          puntos: puntosGanados,
          monto: Number(monto),
          descripcion: descripcion || `Compra por $${Number(monto).toFixed(2)}`,
          referencia,
          creadoPor: req.user?.nombre,
        },
        include: { cliente: { select: { nombre: true, codigo: true, puntos: true } } },
      }),
      prisma.cliente.update({
        where: { id: Number(clienteId) },
        data: { puntos: { increment: puntosGanados } },
      }),
    ])

    res.status(201).json({
      transaccion,
      puntosGanados,
      nuevoSaldo: transaccion.cliente.puntos + puntosGanados,
    })
  } catch (err) {
    next(err)
  }
}

const canjearPuntos = async (req, res, next) => {
  try {
    const { clienteId, puntos, descripcion } = req.body

    if (!clienteId || !puntos) {
      return res.status(400).json({ error: 'clienteId y puntos son requeridos' })
    }

    const minimoCanje = await getConfig('MINIMO_CANJE') ?? 100
    const puntosACanjear = Number(puntos)

    if (puntosACanjear < minimoCanje) {
      return res.status(400).json({
        error: `Mínimo de puntos para canjear: ${minimoCanje}`,
      })
    }

    const cliente = await prisma.cliente.findUnique({ where: { id: Number(clienteId) } })
    if (!cliente) return res.status(404).json({ error: 'Cliente no encontrado' })

    if (cliente.puntos < puntosACanjear) {
      return res.status(400).json({
        error: `Puntos insuficientes. Saldo actual: ${cliente.puntos}`,
      })
    }

    const valorPunto = await getConfig('VALOR_PUNTO') ?? 0.01
    const valorCanjeado = (puntosACanjear * valorPunto).toFixed(2)

    const [transaccion] = await prisma.$transaction([
      prisma.transaccion.create({
        data: {
          clienteId: Number(clienteId),
          tipo: 'CANJE',
          puntos: -puntosACanjear,
          descripcion: descripcion || `Canje de ${puntosACanjear} puntos ($${valorCanjeado})`,
          creadoPor: req.user?.nombre,
        },
      }),
      prisma.cliente.update({
        where: { id: Number(clienteId) },
        data: { puntos: { decrement: puntosACanjear } },
      }),
    ])

    res.json({
      transaccion,
      puntosCanjeados: puntosACanjear,
      valorCanjeado: `$${valorCanjeado}`,
      nuevoSaldo: cliente.puntos - puntosACanjear,
    })
  } catch (err) {
    next(err)
  }
}

const ajustarPuntos = async (req, res, next) => {
  try {
    const { clienteId, puntos, descripcion } = req.body

    if (!clienteId || puntos === undefined) {
      return res.status(400).json({ error: 'clienteId y puntos son requeridos' })
    }

    const cliente = await prisma.cliente.findUnique({ where: { id: Number(clienteId) } })
    if (!cliente) return res.status(404).json({ error: 'Cliente no encontrado' })

    const puntosAjuste = Number(puntos)
    const nuevoSaldo = cliente.puntos + puntosAjuste
    if (nuevoSaldo < 0) {
      return res.status(400).json({ error: 'El ajuste dejaría el saldo en negativo' })
    }

    const [transaccion] = await prisma.$transaction([
      prisma.transaccion.create({
        data: {
          clienteId: Number(clienteId),
          tipo: 'AJUSTE',
          puntos: puntosAjuste,
          descripcion: descripcion || `Ajuste manual de ${puntosAjuste > 0 ? '+' : ''}${puntosAjuste} puntos`,
          creadoPor: req.user?.nombre,
        },
      }),
      prisma.cliente.update({
        where: { id: Number(clienteId) },
        data: { puntos: { increment: puntosAjuste } },
      }),
    ])

    res.json({ transaccion, nuevoSaldo })
  } catch (err) {
    next(err)
  }
}

module.exports = { getTransacciones, acumularPuntos, canjearPuntos, ajustarPuntos }
