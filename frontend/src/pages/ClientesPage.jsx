import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import toast from 'react-hot-toast'

function ModalCrearCliente({ onClose, onCreado }) {
  const [form, setForm] = useState({ nombre: '', telefono: '', email: '', fechaNac: '' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await api.post('/clientes', form)
      toast.success('Cliente registrado correctamente')
      onCreado()
      onClose()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al crear cliente')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="card w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-semibold text-gray-900">Nuevo cliente</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre completo *</label>
            <input className="input" value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              placeholder="María García" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono *</label>
            <input className="input" value={form.telefono}
              onChange={(e) => setForm({ ...form, telefono: e.target.value })}
              placeholder="7777-1234" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input className="input" type="email" value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="opcional" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de nacimiento</label>
            <input className="input" type="date" value={form.fechaNac}
              onChange={(e) => setForm({ ...form, fechaNac: e.target.value })} />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancelar</button>
            <button type="submit" className="btn-primary flex-1" disabled={loading}>
              {loading ? 'Guardando...' : 'Registrar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function ClientesPage() {
  const [clientes, setClientes] = useState([])
  const [total, setTotal] = useState(0)
  const [buscar, setBuscar] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [modalAbierto, setModalAbierto] = useState(false)

  const cargar = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/clientes', {
        params: { buscar: buscar || undefined, page, limit: 15 },
      })
      setClientes(data.data)
      setTotal(data.total)
    } catch {
      toast.error('Error al cargar clientes')
    } finally {
      setLoading(false)
    }
  }, [buscar, page])

  useEffect(() => {
    const delay = setTimeout(cargar, buscar ? 300 : 0)
    return () => clearTimeout(delay)
  }, [cargar])

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Clientes</h1>
          <p className="text-sm text-gray-500 mt-0.5">{total} registrados</p>
        </div>
        <button onClick={() => setModalAbierto(true)} className="btn-primary">
          + Nuevo cliente
        </button>
      </div>

      <div className="relative">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          className="input pl-10"
          placeholder="Buscar por nombre, teléfono o código…"
          value={buscar}
          onChange={(e) => { setBuscar(e.target.value); setPage(1) }}
        />
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-40">
            <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : clientes.length === 0 ? (
          <div className="text-center py-12 text-gray-400 text-sm">
            {buscar ? 'Sin resultados para esa búsqueda' : 'Aún no hay clientes registrados'}
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left">
                <th className="px-5 py-3 font-medium text-gray-500">Código</th>
                <th className="px-5 py-3 font-medium text-gray-500">Nombre</th>
                <th className="px-5 py-3 font-medium text-gray-500">Teléfono</th>
                <th className="px-5 py-3 font-medium text-gray-500 text-right">Puntos</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {clientes.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3 font-mono text-xs text-gray-500">{c.codigo}</td>
                  <td className="px-5 py-3 font-medium text-gray-900">{c.nombre}</td>
                  <td className="px-5 py-3 text-gray-600">{c.telefono}</td>
                  <td className="px-5 py-3 text-right">
                    <span className="badge bg-brand-50 text-brand-700">{c.puntos.toLocaleString()} pts</span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Link to={`/clientes/${c.id}`} className="text-brand-600 hover:underline text-xs">
                      Ver →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {total > 15 && (
        <div className="flex items-center justify-center gap-2">
          <button className="btn-secondary text-xs" disabled={page === 1} onClick={() => setPage(p => p - 1)}>
            ← Anterior
          </button>
          <span className="text-sm text-gray-500">Página {page}</span>
          <button className="btn-secondary text-xs" disabled={clientes.length < 15} onClick={() => setPage(p => p + 1)}>
            Siguiente →
          </button>
        </div>
      )}

      {modalAbierto && (
        <ModalCrearCliente onClose={() => setModalAbierto(false)} onCreado={cargar} />
      )}
    </div>
  )
}
