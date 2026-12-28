import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  History,
  Loader2,
  Lock,
  MapPin,
  MessageSquare,
  Send,
  Tag,
  User,
  UserCheck,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import {
  addComment,
  assignTicket,
  getAgents,
  getApiError,
  getTicketById,
  updateTicketStatus,
} from '../api/ticketApi'
import { ROLES } from '../data/mockData'
import { PriorityBadge, StatusBadge } from '../components/StatusBadge'
import { STATUS_META, formatDate } from '../utils/ticketHelpers'

export default function TicketDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const isStaff = user.role === ROLES.IT_SUPPORT || user.role === ROLES.ADMIN

  const [ticket, setTicket] = useState(null)
  const [agents, setAgents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionMsg, setActionMsg] = useState('')

  const [selectedStatus, setSelectedStatus] = useState('Open')
  const [resolutionSummary, setResolutionSummary] = useState('')
  const [selectedAgentId, setSelectedAgentId] = useState('')
  const [savingAction, setSavingAction] = useState(false)

  const [commentText, setCommentText] = useState('')
  const [isInternal, setIsInternal] = useState(false)
  const [sendingComment, setSendingComment] = useState(false)

  const syncForm = (data) => {
    setSelectedStatus(data.status)
    setResolutionSummary(data.resolutionSummary || '')
  }

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')

    const requests = [getTicketById(id)]
    if (isStaff) requests.push(getAgents())

    Promise.all(requests)
      .then(([ticketData, agentList]) => {
        if (!active) return
        setTicket(ticketData)
        syncForm(ticketData)
        if (agentList) {
          setAgents(agentList)
          const matched = agentList.find((a) => a.fullName === ticketData.assignedToName)
          setSelectedAgentId(matched ? String(matched.id) : '')
        }
      })
      .catch((err) => {
        if (active) setError(getApiError(err, 'Tiket tidak ditemukan atau akses ditolak.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [id, isStaff])

  const handleAssign = async (targetId) => {
    setSavingAction(true)
    setActionMsg('')
    try {
      const updated = await assignTicket(ticket.id, targetId ? Number(targetId) : null)
      setTicket(updated)
      syncForm(updated)
      setSelectedAgentId(targetId ? String(targetId) : '')
      setActionMsg('Penugasan teknisi berhasil diperbarui.')
    } catch (err) {
      setActionMsg(getApiError(err, 'Gagal memperbarui teknisi.'))
    } finally {
      setSavingAction(false)
    }
  }

  const handleStatusSave = async (statusValue, summaryValue = resolutionSummary) => {
    setSavingAction(true)
    setActionMsg('')
    try {
      const updated = await updateTicketStatus(ticket.id, {
        status: statusValue,
        resolutionSummary: summaryValue.trim() || null,
      })
      setTicket(updated)
      syncForm(updated)
      setActionMsg('Status tiket berhasil diperbarui.')
    } catch (err) {
      setActionMsg(getApiError(err, 'Gagal memperbarui status.'))
    } finally {
      setSavingAction(false)
    }
  }

  const handleCommentSubmit = async (e) => {
    e.preventDefault()
    if (!commentText.trim()) return

    setSendingComment(true)
    setActionMsg('')
    try {
      const newComment = await addComment(ticket.id, {
        message: commentText.trim(),
        isInternal: isStaff ? isInternal : false,
      })
      setTicket((prev) => ({ ...prev, comments: [...prev.comments, newComment] }))
      setCommentText('')
      setIsInternal(false)
    } catch (err) {
      setActionMsg(getApiError(err, 'Gagal mengirim komentar.'))
    } finally {
      setSendingComment(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-500 gap-2">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span>Memuat detail tiket...</span>
      </div>
    )
  }

  if (error || !ticket) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <h1 className="text-lg font-semibold text-slate-900">Tiket tidak ditemukan</h1>
        <p className="mt-1 text-sm text-slate-500">{error}</p>
        <Link
          to="/tickets"
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke daftar tiket
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <Link
        to="/tickets"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke daftar tiket
      </Link>

      {actionMsg && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm text-blue-800">
          {actionMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Kolom kiri */}
        <div className="lg:col-span-2 space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-medium text-slate-500">
                {ticket.ticketNumber}
              </span>
              <StatusBadge status={ticket.status} />
              <PriorityBadge priority={ticket.priority} />
              {ticket.isOverdue && (
                <span className="inline-flex items-center gap-1 rounded-full bg-red-50 border border-red-200 px-2.5 py-0.5 text-xs font-semibold text-red-700">
                  <AlertTriangle className="h-3 w-3" />
                  Overdue SLA
                </span>
              )}
            </div>

            <h1 className="text-xl font-bold text-slate-900">{ticket.title}</h1>

            <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 text-sm text-slate-700 whitespace-pre-line">
              {ticket.description}
            </div>

            {ticket.resolutionSummary && (
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-4">
                <p className="text-xs font-semibold text-emerald-800 mb-1">Ringkasan Penyelesaian</p>
                <p className="text-sm text-emerald-900 whitespace-pre-line">
                  {ticket.resolutionSummary}
                </p>
              </div>
            )}
          </div>

          {/* Komentar */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-slate-500" />
              <h2 className="text-base font-semibold text-slate-900">
                Diskusi ({ticket.comments.length})
              </h2>
            </div>

            <div className="space-y-3">
              {ticket.comments.map((comment) => (
                <div
                  key={comment.id}
                  className={`rounded-lg border p-3.5 ${
                    comment.isInternal
                      ? 'border-amber-200 bg-amber-50'
                      : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900">
                        {comment.authorName}
                      </span>
                      <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700">
                        {comment.authorRole}
                      </span>
                      {comment.isInternal && (
                        <span className="inline-flex items-center gap-1 rounded bg-amber-200/70 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900">
                          <Lock className="h-2.5 w-2.5" />
                          Catatan Internal
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-slate-400">
                      {formatDate(comment.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm text-slate-700 whitespace-pre-line">
                    {comment.message}
                  </p>
                </div>
              ))}
              {ticket.comments.length === 0 && (
                <p className="text-sm text-slate-500 py-2">
                  Belum ada balasan. Tulis komentar pertama di bawah!
                </p>
              )}
            </div>

            <form onSubmit={handleCommentSubmit} className="space-y-3 pt-2 border-t border-slate-200">
              <textarea
                rows={3}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Tulis balasan atau update pengerjaan..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                {isStaff ? (
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isInternal}
                      onChange={(e) => setIsInternal(e.target.checked)}
                      className="rounded border-slate-300"
                    />
                    Catatan internal (hanya terlihat tim IT)
                  </label>
                ) : (
                  <span />
                )}
                <button
                  type="submit"
                  disabled={sendingComment || !commentText.trim()}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 transition cursor-pointer"
                >
                  {sendingComment ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  Kirim Komentar
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Kolom kanan */}
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900">Informasi Tiket</h2>
            <dl className="space-y-3 text-sm">
              <div className="flex items-start gap-2.5">
                <User className="h-4 w-4 text-slate-400 mt-0.5" />
                <div>
                  <dt className="text-xs text-slate-500">Pelapor</dt>
                  <dd className="font-medium text-slate-800">{ticket.requesterName}</dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Building2 className="h-4 w-4 text-slate-400 mt-0.5" />
                <div>
                  <dt className="text-xs text-slate-500">Departemen</dt>
                  <dd className="font-medium text-slate-800">{ticket.departmentName}</dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <UserCheck className="h-4 w-4 text-slate-400 mt-0.5" />
                <div>
                  <dt className="text-xs text-slate-500">Ditangani oleh</dt>
                  <dd className="font-medium text-slate-800">
                    {ticket.assignedToName || 'Belum ditugaskan'}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Tag className="h-4 w-4 text-slate-400 mt-0.5" />
                <div>
                  <dt className="text-xs text-slate-500">Kategori</dt>
                  <dd className="font-medium text-slate-800">{ticket.categoryName}</dd>
                </div>
              </div>
              {(ticket.location || ticket.assetTag) && (
                <div className="flex items-start gap-2.5">
                  <MapPin className="h-4 w-4 text-slate-400 mt-0.5" />
                  <div>
                    <dt className="text-xs text-slate-500">Lokasi / Asset Tag</dt>
                    <dd className="text-slate-700">
                      {ticket.location || '-'} {ticket.assetTag ? `· ${ticket.assetTag}` : ''}
                    </dd>
                  </div>
                </div>
              )}
              <div className="flex items-start gap-2.5">
                <Calendar className="h-4 w-4 text-slate-400 mt-0.5" />
                <div>
                  <dt className="text-xs text-slate-500">Dibuat</dt>
                  <dd className="text-slate-700">{formatDate(ticket.createdAt)}</dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Calendar className="h-4 w-4 text-slate-400 mt-0.5" />
                <div>
                  <dt className="text-xs text-slate-500">Target SLA</dt>
                  <dd className={ticket.isOverdue ? 'font-semibold text-red-600' : 'text-slate-700'}>
                    {formatDate(ticket.dueAt)}
                  </dd>
                </div>
              </div>
            </dl>
          </div>

          {isStaff && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <h2 className="text-sm font-semibold text-slate-900">Aksi Tim IT</h2>

              <div className="space-y-2">
                <label className="block text-xs font-medium text-slate-500">
                  Tugaskan ke Teknisi
                </label>
                <div className="flex gap-2">
                  <select
                    value={selectedAgentId}
                    onChange={(e) => setSelectedAgentId(e.target.value)}
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  >
                    <option value="">-- Belum ditugaskan --</option>
                    {agents.map((a) => (
                      <option key={a.id} value={a.id}>{a.fullName}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={savingAction}
                    onClick={() => handleAssign(selectedAgentId)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-60 cursor-pointer"
                  >
                    Simpan
                  </button>
                </div>
                {ticket.assignedToName !== user.fullName && (
                  <button
                    type="button"
                    disabled={savingAction}
                    onClick={() => handleAssign(user.id)}
                    className="w-full flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-60 cursor-pointer"
                  >
                    <UserCheck className="h-4 w-4" />
                    Ambil Tiket Ini
                  </button>
                )}
              </div>

              <div className="space-y-2 pt-3 border-t border-slate-200">
                <label className="block text-xs font-medium text-slate-500">
                  Ubah Status
                </label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                >
                  {Object.entries(STATUS_META).map(([value, meta]) => (
                    <option key={value} value={value}>{meta.label}</option>
                  ))}
                </select>
                <textarea
                  rows={2}
                  value={resolutionSummary}
                  onChange={(e) => setResolutionSummary(e.target.value)}
                  placeholder="Ringkasan penyelesaian (opsional, bagus diisi saat Resolved)..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="button"
                  disabled={savingAction}
                  onClick={() => handleStatusSave(selectedStatus)}
                  className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
                >
                  Update Status
                </button>
              </div>
            </div>
          )}

          {!isStaff && ticket.status === 'Resolved' && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 space-y-3">
              <p className="text-sm text-emerald-900">
                Masalah sudah ditandai <strong>Resolved</strong>. Jika sudah beres, tutup tiketnya ya.
              </p>
              <button
                type="button"
                disabled={savingAction}
                onClick={() => handleStatusSave('Closed')}
                className="w-full flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                Konfirmasi Selesai (Close)
              </button>
            </div>
          )}

          {/* Riwayat aktivitas */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-slate-500" />
              <h2 className="text-sm font-semibold text-slate-900">Riwayat Aktivitas</h2>
            </div>
            <ul className="space-y-3">
              {ticket.activityLogs.map((log) => (
                <li key={log.id} className="border-l-2 border-blue-200 pl-3 text-xs">
                  <p className="font-semibold text-slate-800">{log.action}</p>
                  {log.details && <p className="text-slate-600">{log.details}</p>}
                  <p className="text-slate-400 mt-0.5">
                    {log.performedByName} · {formatDate(log.createdAt)}
                  </p>
                </li>
              ))}
              {ticket.activityLogs.length === 0 && (
                <li className="text-xs text-slate-500">Belum ada aktivitas.</li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}