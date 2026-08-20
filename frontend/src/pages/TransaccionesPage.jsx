import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import toast from 'react-hot-toast'

const TIPO_BADGE = {
  ACUMULACION: 'bg-green-50 text-green-700',
  CANJE: 'bg-amber-50 text-amber-700',
  AJUSTE: 'bg-blue-50 text-blue-700',
  VENCIMIENTO: 'bg-red-50 text-red-700',
}

const TIPO_LABEL = {
  ACUMULACION: 'Acumulación',
  CANJE: 'Canje',
  AJUSTE: 'Ajuste',
  VENCIMIENTO: 'Vencimiento',
}

export default function TransaccionesPage() {
  const [transacciones, setTransacciones] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)

  const cargar = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/transacciones', { params: { page, limit: 20 } })
      setTransacciones(data.data)
      setTotal(data.total)
    } catch {
      toast.error('Error al cargar transacciones')
    } finally {
      setLoading(false)
    }
  }, [page])

  useEffect(() => { cargar() }, [cargar])

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Transacciones</h1>
        <p className="text-sm text-gray-500 mt-0.5">{total} en total</p>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-40">
            <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : transacciones.length === 0 ? (
          <div className="text-center py-12 text-sm text-gray-400">Sin transacciones aún</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left">
                <th className="px-5 py-3 font-medium text-gray-500">Fecha</th>
                <th className="px-5 py-3 font-medium text-gray-500">Cliente</th>
                <th className="px-5 py-3 font-medium text-gray-500">Tipo</th>
                <th className="px-5 py-3 font-medium text-gray-500">Descripción</th>
                <th className="px-5 py-3 font-medium text-gray-500 text-right">Puntos</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {transacciones.map((tx) => (
                <tr key={tx.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3 text-xs text-gray-400 whitespace-nowrap">
                    {new Date(tx.creadoEn).toLocaleDateString('es-SV', {
                      day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
                    })}
                  </td>
                  <td className="px-5 py-3">
                    <Link to={`/clientes/${tx.clienteId}`} className="text-brand-600 hover:underline font-medium">
                      {tx.cliente?.nombre}
                    </Link>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`badge ${TIPO_BADGE[tx.tipo]}`}>{TIPO_LABEL[tx.tipo]}</span>
                  </td>
                  <td className="px-5 py-3 text-gray-600 max-w-xs truncate">{tx.descripcion}</td>
                  <td className="px-5 py-3 text-right font-medium">
                    <span className={tx.puntos > 0 ? 'text-green-600' : 'text-amber-600'}>
                      {tx.puntos > 0 ? '+' : ''}{tx.puntos}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {total > 20 && (
        <div className="flex items-center justify-center gap-2">
          <button className="btn-secondary text-xs" disabled={page === 1} onClick={() => setPage(p => p - 1)}>
            ← Anterior
          </button>
          <span className="text-sm text-gray-500">Página {page} de {Math.ceil(total / 20)}</span>
          <button className="btn-secondary text-xs" disabled={transacciones.length < 20} onClick={() => setPage(p => p + 1)}>
            Siguiente →
          </button>
        </div>
      )}
    </div>
  )
}
