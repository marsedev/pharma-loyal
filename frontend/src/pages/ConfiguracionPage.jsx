import { useState, useEffect } from 'react'
import api from '../services/api'
import toast from 'react-hot-toast'

const CAMPOS = [
  { clave: 'PUNTOS_POR_DOLAR', label: 'Puntos por dólar de compra', tipo: 'number' },
  { clave: 'MINIMO_CANJE', label: 'Mínimo de puntos para canjear', tipo: 'number' },
  { clave: 'VALOR_PUNTO', label: 'Valor en $ de cada punto', tipo: 'number' },
  { clave: 'NOMBRE_FARMACIA', label: 'Nombre de la farmacia', tipo: 'text' },
]

export default function ConfiguracionPage() {
  const [config, setConfig] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(null)

  useEffect(() => {
    api.get('/configuracion')
      .then(({ data }) => setConfig(data))
      .catch(() => toast.error('Error al cargar configuración'))
      .finally(() => setLoading(false))
  }, [])

  const handleSave = async (clave) => {
    setSaving(clave)
    try {
      await api.put('/configuracion', { clave, valor: config[clave]?.valor })
      toast.success('Guardado correctamente')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al guardar')
    } finally {
      setSaving(null)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-5 max-w-lg">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Configuración</h1>
        <p className="text-sm text-gray-500 mt-0.5">Parámetros del sistema de puntos</p>
      </div>

      <div className="card divide-y divide-gray-50">
        {CAMPOS.map(({ clave, label, tipo }) => (
          <div key={clave} className="px-5 py-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
            {config[clave]?.descripcion && (
              <p className="text-xs text-gray-400 mb-2">{config[clave].descripcion}</p>
            )}
            <div className="flex gap-2">
              <input
                className="input flex-1"
                type={tipo}
                step={tipo === 'number' ? '0.01' : undefined}
                value={config[clave]?.valor ?? ''}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    [clave]: { ...prev[clave], valor: e.target.value },
                  }))
                }
              />
              <button
                className="btn-primary px-4"
                onClick={() => handleSave(clave)}
                disabled={saving === clave}
              >
                {saving === clave ? '...' : 'Guardar'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
