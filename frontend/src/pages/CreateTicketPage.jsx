import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Loader2, Send } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { createTicket, getApiError, getCategories, getDepartments } from '../api/ticketApi'
import { PRIORITY_META } from '../utils/ticketHelpers'

export default function CreateTicketPage() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [categories, setCategories] = useState([])
  const [departments, setDepartments] = useState([])
  const [loadingMaster, setLoadingMaster] = useState(true)

  const [title, setTitle] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [departmentId, setDepartmentId] = useState('')
  const [priority, setPriority] = useState('Medium')
  const [location, setLocation] = useState('')
  const [assetTag, setAssetTag] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    Promise.all([getCategories('id'), getDepartments('id')])
      .then(([cats, depts]) => {
        setCategories(cats)
        setDepartments(depts)
        if (cats.length) setCategoryId(String(cats[0].id))
        if (user.departmentId) {
          setDepartmentId(String(user.departmentId))
        } else if (depts.length) {
          setDepartmentId(String(depts[0].id))
        }
      })
      .catch((err) => setError(getApiError(err, 'Gagal memuat kategori & departemen.')))
      .finally(() => setLoadingMaster(false))
  }, [user.departmentId])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (title.trim().length < 5) {
      setError('Judul minimal 5 karakter.')
      return
    }
    if (description.trim().length < 10) {
      setError('Deskripsi minimal 10 karakter.')
      return
    }

    setSubmitting(true)
    try {
      const created = await createTicket({
        title: title.trim(),
        description: description.trim(),
        categoryId: Number(categoryId),
        departmentId: departmentId ? Number(departmentId) : null,
        priority,
        location: location.trim() || null,
        assetTag: assetTag.trim() || null,
      })
      navigate(`/tickets/${created.id}`)
    } catch (err) {
      setError(getApiError(err, 'Gagal membuat tiket.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <Link
          to="/tickets"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke daftar tiket
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">Buat Tiket Baru</h1>
        <p className="text-sm text-slate-500">
          Jelaskan kendala IT sedetail mungkin agar tim IT Support cepat menangani.
        </p>
      </div>

      {loadingMaster ? (
        <div className="flex items-center justify-center py-16 text-slate-500 gap-2 rounded-xl border border-slate-200 bg-white">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Memuat data form...</span>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
        >
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Judul Masalah <span className="text-xs text-slate-400">(min. 5 karakter)</span>
            </label>
            <input
              type="text"
              required
              minLength={5}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Tidak bisa konek VPN kantor dari rumah"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Kategori</label>
              <select
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name} (SLA {cat.defaultSlaHours} jam)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Prioritas</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              >
                {Object.entries(PRIORITY_META).map(([value, meta]) => (
                  <option key={value} value={value}>{meta.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Departemen</label>
              <select
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              >
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>{dept.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Lokasi <span className="text-xs text-slate-400">(opsional)</span>
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Lantai 2 / WFH"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Asset Tag <span className="text-xs text-slate-400">(opsional)</span>
              </label>
              <input
                type="text"
                value={assetTag}
                onChange={(e) => setAssetTag(e.target.value)}
                placeholder="TSU-LTP-042"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Deskripsi Detail <span className="text-xs text-slate-400">(min. 10 karakter)</span>
            </label>
            <textarea
              rows={5}
              required
              minLength={10}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tuliskan kronologi, pesan error, dan langkah yang sudah dicoba..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <Link
              to="/tickets"
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Batal
            </Link>
            <button
              type="submit"
              disabled={submitting || !categoryId}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 transition cursor-pointer"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              {submitting ? 'Mengirim...' : 'Kirim Tiket'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}