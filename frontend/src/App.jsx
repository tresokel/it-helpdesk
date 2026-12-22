import { useEffect, useState } from 'react'
import { CheckCircle2, XCircle, Loader2, Headset } from 'lucide-react'
import api from './api/client'

function App() {
  const [health, setHealth] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/health')
      .then((res) => setHealth(res.data))
      .catch(() => setError('Backend belum nyala atau gagal terhubung.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm border border-slate-200 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-blue-600 text-white">
          <Headset className="h-7 w-7" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">IT Helpdesk</h1>
        <p className="mt-1 text-sm text-slate-500">PT. Treemas Solusi Utama</p>

        <div className="mt-6 rounded-xl bg-slate-50 p-4 border border-slate-200">
          {loading && (
            <div className="flex items-center justify-center gap-2 text-slate-600">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Mengecek koneksi backend...</span>
            </div>
          )}
          {!loading && health && (
            <div className="space-y-1 text-sm">
              <div className="flex items-center justify-center gap-2 font-semibold text-emerald-600">
                <CheckCircle2 className="h-4 w-4" />
                <span>Backend Connected: {health.status}</span>
              </div>
              <p className="text-slate-600">{health.company}</p>
              <p className="text-xs text-slate-400">{health.timeUtc}</p>
            </div>
          )}
          {!loading && error && (
            <div className="flex items-center justify-center gap-2 text-sm text-red-600">
              <XCircle className="h-4 w-4" />
              <span>{error}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default App