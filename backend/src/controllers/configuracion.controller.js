const prisma = require('../config/prisma')

const getConfiguracion = async (req, res, next) => {
  try {
    const configs = await prisma.configuracion.findMany()
    // Devolver como objeto clave-valor para fácil consumo en el frontend
    const resultado = configs.reduce((acc, c) => {
      acc[c.clave] = { valor: c.valor, descripcion: c.descripcion }
      return acc
    }, {})
    res.json(resultado)
  } catch (err) {
    next(err)
  }
}

const actualizarConfiguracion = async (req, res, next) => {
  try {
    const { clave, valor } = req.body
    if (!clave || valor === undefined) {
      return res.status(400).json({ error: 'clave y valor son requeridos' })
    }

    const config = await prisma.configuracion.update({
      where: { clave },
      data: { valor: String(valor) },
    })

    res.json(config)
  } catch (err) {
    next(err)
  }
}

module.exports = { getConfiguracion, actualizarConfiguracion }
