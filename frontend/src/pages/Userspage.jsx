import { useEffect, useState } from 'react'
import { Loader2, Search, Shield } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getApiError } from '../api/ticketApi'
import { getUsers, updateUser } from '../api/userApi'
import { ROLES } from '../data/mockData'

const ROLE_OPTIONS = [ROLES.EMPLOYEE, ROLES.IT_SUPPORT, ROLES.ADMIN]

export default function UsersPage() {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')
  const [search, setSearch] = useState('')
  const [savingId, setSavingId] = useState(null)

  useEffect(() => {
    getUsers()
      .then((data) => setUsers(data))
      .catch((err) => setError(getApiError(err, 'Gagal memuat daftar pengguna.')))
      .finally(() => setLoading(false))
  }, [])

  const handleUpdate = async (target, patch) => {
    setSavingId(target.id)
    setFeedback('')
    setError('')
    try {
      const updated = await updateUser(target.id, patch)
      setUsers((prev) =>
        prev.map((u) =>
          u.id === target.id
            ? { ...u, role: updated.role, isActive: updated.isActive }
            : u,
        ),
      )
      setFeedback(`Data ${updated.fullName} berhasil diperbarui.`)
    } catch (err) {
      setError(getApiError(err, 'Gagal memperbarui pengguna.'))
    } finally {
      setSavingId(null)
    }
  }

  const filtered = users.filter((u) => {
    const q = search.trim().toLowerCase()
    return (
      !q ||
      u.fullName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.employeeCode.toLowerCase().includes(q) ||
      (u.departmentName || '').toLowerCase().includes(q)
    )
  })

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-blue-600" />
          <h1 className="text-2xl font-bold text-slate-900">Kelola Pengguna</h1>
        </div>
        <p className="text-sm text-slate-500">
          Atur role dan status aktif akun karyawan (khusus Admin).
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="relative max-w-md">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama, email, kode karyawan, atau departemen..."
            className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      {feedback && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">
          {feedback}
        </div>
      )}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Kode</th>
                <th className="px-5 py-3">Nama & Email</th>
                <th className="px-5 py-3">Departemen</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                    <div className="inline-flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Memuat pengguna...
                    </div>
                  </td>
                </tr>
              )}
              {!loading &&
                filtered.map((u) => {
                  const isSelf = u.id === currentUser.id
                  const isSaving = savingId === u.id
                  return (
                    <tr key={u.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3 font-mono text-xs text-slate-600 whitespace-nowrap">
                        {u.employeeCode}
                      </td>
                      <td className="px-5 py-3">
                        <p className="font-medium text-slate-900">
                          {u.fullName}{' '}
                          {isSelf && (
                            <span className="ml-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                              Kamu
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </td>
                      <td className="px-5 py-3 text-slate-700 whitespace-nowrap">
                        <p>{u.departmentName || '-'}</p>
                        {u.jobTitle && <p className="text-xs text-slate-400">{u.jobTitle}</p>}
                      </td>
                      <td className="px-5 py-3">
                        <select
                          value={u.role}
                          disabled={isSelf || isSaving}
                          onChange={(e) => handleUpdate(u, { role: e.target.value })}
                          className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium focus:border-blue-500 focus:outline-none disabled:bg-slate-100 disabled:text-slate-500"
                        >
                          {ROLE_OPTIONS.map((r) => (
                            <option key={r} value={r}>{r}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                            u.isActive
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-red-50 text-red-700 border-red-200'
                          }`}
                        >
                          {u.isActive ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          disabled={isSelf || isSaving}
                          onClick={() => handleUpdate(u, { isActive: !u.isActive })}
                          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                        >
                          {u.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                        </button>
                      </td>
                    </tr>
                  )
                })}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                    Tidak ada pengguna ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}