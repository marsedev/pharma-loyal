import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'

function StatCard({ label, value, sub, color = 'brand' }) {
  return (
    <div className="card p-5">
      <p className="text-sm text-gray-500 mb-1">{label}</p>
      <p className={`text-3xl font-semibold text-${color}-600`}>{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  )
}

export default function DashboardPage() {
  const [stats, setStats] = useState(null)
  const [recientes, setRecientes] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const cargar = async () => {
      try {
        const [clientesRes, txRes] = await Promise.all([
          api.get('/clientes?limit=1'),
          api.get('/transacciones?limit=5'),
        ])
        setStats({ totalClientes: clientesRes.data.total })
        setRecientes(txRes.data.data)
      } catch {
        // silencioso
      } finally {
        setLoading(false)
      }
    }
    cargar()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-0.5">Resumen del sistema de puntos</p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <StatCard
          label="Clientes registrados"
          value={stats?.totalClientes ?? '—'}
        />
        <StatCard
          label="Transacciones hoy"
          value={recientes.length}
          sub="últimas 5 mostradas"
          color="gray"
        />
        <Link to="/clientes" className="card p-5 flex flex-col justify-between hover:shadow-md transition-shadow">
          <p className="text-sm text-gray-500">Acción rápida</p>
          <div className="mt-3">
            <span className="btn-primary text-xs px-3 py-1.5">+ Nuevo cliente</span>
          </div>
        </Link>
      </div>

      <div className="card">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="font-medium text-gray-900 text-sm">Transacciones recientes</h2>
          <Link to="/transacciones" className="text-xs text-brand-600 hover:underline">Ver todas</Link>
        </div>
        {recientes.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-gray-400">
            No hay transacciones aún
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {recientes.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between px-5 py-3">
                <div>
                  <p className="text-sm font-medium text-gray-800">{tx.cliente?.nombre}</p>
                  <p className="text-xs text-gray-400">{tx.descripcion}</p>
                </div>
                <span className={`badge ${
                  tx.tipo === 'ACUMULACION'
                    ? 'bg-green-50 text-green-700'
                    : tx.tipo === 'CANJE'
                    ? 'bg-amber-50 text-amber-700'
                    : 'bg-gray-100 text-gray-600'
                }`}>
                  {tx.puntos > 0 ? '+' : ''}{tx.puntos} pts
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
