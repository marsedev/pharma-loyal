const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  console.log('Iniciando seed...')

  // Usuario admin por defecto
  const passwordHash = await bcrypt.hash('admin123', 10)
  await prisma.usuario.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      nombre: 'Administrador',
      username: 'admin',
      password: passwordHash,
      rol: 'ADMIN',
    },
  })

  // Usuario dependiente por defecto
  const depHash = await bcrypt.hash('dependiente123', 10)
  await prisma.usuario.upsert({
    where: { username: 'dependiente' },
    update: {},
    create: {
      nombre: 'Dependiente',
      username: 'dependiente',
      password: depHash,
      rol: 'DEPENDIENTE',
    },
  })

  // Configuración inicial del sistema de puntos
  const configs = [
    {
      clave: 'PUNTOS_POR_DOLAR',
      valor: '1',
      descripcion: 'Puntos acumulados por cada dólar de compra',
    },
    {
      clave: 'MINIMO_CANJE',
      valor: '100',
      descripcion: 'Mínimo de puntos para poder canjear',
    },
    {
      clave: 'VALOR_PUNTO',
      valor: '0.01',
      descripcion: 'Valor en dólares de cada punto al canjear',
    },
    {
      clave: 'NOMBRE_FARMACIA',
      valor: 'Pharma Loyal',
      descripcion: 'Nombre de la farmacia',
    },
  ]

  for (const config of configs) {
    await prisma.configuracion.upsert({
      where: { clave: config.clave },
      update: {},
      create: config,
    })
  }

  console.log('Seed completado.')
  console.log('Usuarios creados:')
  console.log('  admin / admin123 (Administrador)')
  console.log('  dependiente / dependiente123 (Dependiente)')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
