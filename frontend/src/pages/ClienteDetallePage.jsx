import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../services/api'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

const TIPO_BADGE = {
  ACUMULACION: 'bg-green-50 text-green-700',
  CANJE: 'bg-amber-50 text-amber-700',
  AJUSTE: 'bg-blue-50 text-blue-700',
  VENCIMIENTO: 'bg-red-50 text-red-700',
}

function ModalAcumular({ cliente, onClose, onSuccess }) {
  const [monto, setMonto] = useState('')
  const [referencia, setReferencia] = useState('')
  const [loading, setLoading] = useState(false)

  const puntosEstimados = monto ? Math.floor(Number(monto)) : 0

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await api.post('/transacciones/acumular', {
        clienteId: cliente.id,
        monto: Number(monto),
        referencia,
      })
      toast.success(`¡${data.puntosGanados} puntos acumulados!`)
      onSuccess()
      onClose()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al acumular puntos')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="card w-full max-w-sm p-6">
        <h2 className="font-semibold text-gray-900 mb-1">Acumular puntos</h2>
        <p className="text-sm text-gray-500 mb-5">{cliente.nombre}</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Monto de compra ($) *</label>
            <input className="input" type="number" step="0.01" min="0.01" value={monto}
              onChange={(e) => setMonto(e.target.value)} placeholder="0.00" required autoFocus />
            {puntosEstimados > 0 && (
              <p className="text-xs text-brand-600 mt-1">+{puntosEstimados} puntos estimados</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">N° de factura</label>
            <input className="input" value={referencia}
              onChange={(e) => setReferencia(e.target.value)} placeholder="opcional" />
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancelar</button>
            <button type="submit" className="btn-primary flex-1" disabled={loading}>
              {loading ? 'Procesando...' : 'Acumular'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function ModalCanjear({ cliente, onClose, onSuccess }) {
  const [puntos, setPuntos] = useState('')
  const [loading, setLoading] = useState(false)

  const valorCanjeado = puntos ? (Number(puntos) * 0.01).toFixed(2) : '0.00'

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await api.post('/transacciones/canjear', {
        clienteId: cliente.id,
        puntos: Number(puntos),
      })
      toast.success(`Canje exitoso: ${data.valorCanjeado}`)
      onSuccess()
      onClose()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al canjear puntos')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="card w-full max-w-sm p-6">
        <h2 className="font-semibold text-gray-900 mb-1">Canjear puntos</h2>
        <p className="text-sm text-gray-500 mb-1">{cliente.nombre}</p>
        <p className="text-xs text-brand-600 mb-5">Saldo disponible: {cliente.puntos.toLocaleString()} pts</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Puntos a canjear *</label>
            <input className="input" type="number" min="1" max={cliente.puntos} value={puntos}
              onChange={(e) => setPuntos(e.target.value)} placeholder="100" required autoFocus />
            {Number(puntos) > 0 && (
              <p className="text-xs text-amber-600 mt-1">Equivale a ${valorCanjeado} de descuento</p>
            )}
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancelar</button>
            <button type="submit" className="btn-primary flex-1" disabled={loading || !puntos}>
              {loading ? 'Procesando...' : 'Canjear'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function ClienteDetallePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { usuario } = useAuth()
  const [cliente, setCliente] = useState(null)
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null) // 'acumular' | 'canjear'

  const cargar = async () => {
    try {
      const { data } = await api.get(`/clientes/${id}`)
      setCliente(data)
    } catch {
      toast.error('Cliente no encontrado')
      navigate('/clientes')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { cargar() }, [id])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!cliente) return null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <button onClick={() => navigate('/clientes')} className="text-sm text-gray-400 hover:text-gray-600 mb-2 flex items-center gap-1">
            ← Volver
          </button>
          <h1 className="text-xl font-semibold text-gray-900">{cliente.nombre}</h1>
          <p className="text-sm text-gray-400 font-mono">{cliente.codigo}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setModal('acumular')} className="btn-primary">
            + Acumular
          </button>
          <button onClick={() => setModal('canjear')} className="btn-secondary" disabled={cliente.puntos < 100}>
            Canjear
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card p-4 text-center">
          <p className="text-2xl font-semibold text-brand-600">{cliente.puntos.toLocaleString()}</p>
          <p className="text-xs text-gray-500 mt-1">Puntos disponibles</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-2xl font-semibold text-gray-700">{cliente.transacciones?.length ?? 0}</p>
          <p className="text-xs text-gray-500 mt-1">Transacciones</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-2xl font-semibold text-gray-700">
            ${(cliente.puntos * 0.01).toFixed(2)}
          </p>
          <p className="text-xs text-gray-500 mt-1">Valor acumulado</p>
        </div>
      </div>

      {/* Info */}
      <div className="card p-5 grid grid-cols-2 gap-4 text-sm">
        {cliente.telefono && (
          <div><p className="text-gray-400 text-xs mb-0.5">Teléfono</p><p className="text-gray-800">{cliente.telefono}</p></div>
        )}
        {cliente.email && (
          <div><p className="text-gray-400 text-xs mb-0.5">Email</p><p className="text-gray-800">{cliente.email}</p></div>
        )}
        {cliente.fechaNac && (
          <div>
            <p className="text-gray-400 text-xs mb-0.5">Fecha de nacimiento</p>
            <p className="text-gray-800">{new Date(cliente.fechaNac).toLocaleDateString('es-SV')}</p>
          </div>
        )}
        <div>
          <p className="text-gray-400 text-xs mb-0.5">Cliente desde</p>
          <p className="text-gray-800">{new Date(cliente.creadoEn).toLocaleDateString('es-SV')}</p>
        </div>
      </div>

      {/* Historial de transacciones */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="font-medium text-gray-900 text-sm">Historial de transacciones</h2>
        </div>
        {!cliente.transacciones?.length ? (
          <div className="text-center py-10 text-sm text-gray-400">Sin transacciones aún</div>
        ) : (
          <div className="divide-y divide-gray-50">
            {cliente.transacciones.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between px-5 py-3">
                <div>
                  <p className="text-sm text-gray-800">{tx.descripcion}</p>
                  <p className="text-xs text-gray-400">
                    {new Date(tx.creadoEn).toLocaleDateString('es-SV', {
                      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                    })}
                    {tx.creadoPor && ` · ${tx.creadoPor}`}
                  </p>
                </div>
                <span className={`badge ${TIPO_BADGE[tx.tipo]}`}>
                  {tx.puntos > 0 ? '+' : ''}{tx.puntos} pts
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {modal === 'acumular' && (
        <ModalAcumular cliente={cliente} onClose={() => setModal(null)} onSuccess={cargar} />
      )}
      {modal === 'canjear' && (
        <ModalCanjear cliente={cliente} onClose={() => setModal(null)} onSuccess={cargar} />
      )}
    </div>
  )
}
