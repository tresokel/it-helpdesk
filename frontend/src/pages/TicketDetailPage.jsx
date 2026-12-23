import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  MessageSquare,
  Send,
  Tag,
  User,
  UserCheck,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useTickets } from '../context/TicketContext'
import { ROLES } from '../data/mockData'
import { PriorityBadge, StatusBadge } from '../components/StatusBadge'
import { STATUS_META, formatDate } from '../utils/ticketHelpers'

export default function TicketDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const { tickets, updateTicketStatus, assignTicket, addComment } = useTickets()
  const [commentText, setCommentText] = useState('')

  const ticket = tickets.find((t) => t.id === Number(id))
  const isStaff = user.role === ROLES.IT_SUPPORT || user.role === ROLES.ADMIN
  const canView = ticket && (isStaff || ticket.createdBy.id === user.id)

  if (!canView) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <h1 className="text-lg font-semibold text-slate-900">Tiket tidak ditemukan</h1>
        <p className="mt-1 text-sm text-slate-500">
          Tiket mungkin tidak ada atau kamu tidak punya akses untuk melihatnya.
        </p>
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

  const handleAssignToMe = () => {
    assignTicket(ticket.id, { id: user.id, name: user.name })
    if (ticket.status === 'Open') {
      updateTicketStatus(ticket.id, 'InProgress')
    }
  }

  const handleCommentSubmit = (e) => {
    e.preventDefault()
    if (!commentText.trim()) return
    addComment(ticket.id, commentText, user)
    setCommentText('')
  }

  return (
    <div className="space-y-5">
      <div>
        <Link
          to="/tickets"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke daftar tiket
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Kolom kiri: detail & komentar */}
        <div className="lg:col-span-2 space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-medium text-slate-500">
                {ticket.ticketNumber}
              </span>
              <StatusBadge status={ticket.status} />
              <PriorityBadge priority={ticket.priority} />
            </div>

            <h1 className="text-xl font-bold text-slate-900">{ticket.title}</h1>

            <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 text-sm text-slate-700 whitespace-pre-line">
              {ticket.description}
            </div>
          </div>

          {/* Bagian komentar */}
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
                  className="rounded-lg border border-slate-200 bg-slate-50 p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900">
                        {comment.authorName}
                      </span>
                      <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700">
                        {comment.authorRole}
                      </span>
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
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                  Kirim Komentar
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Kolom kanan: info & panel aksi */}
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900">Informasi Tiket</h2>

            <dl className="space-y-3 text-sm">
              <div className="flex items-start gap-2.5">
                <User className="h-4 w-4 text-slate-400 mt-0.5" />
                <div>
                  <dt className="text-xs text-slate-500">Pelapor</dt>
                  <dd className="font-medium text-slate-800">
                    {ticket.createdBy.name} ({ticket.createdBy.department})
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <UserCheck className="h-4 w-4 text-slate-400 mt-0.5" />
                <div>
                  <dt className="text-xs text-slate-500">Ditangani oleh</dt>
                  <dd className="font-medium text-slate-800">
                    {ticket.assignedTo ? ticket.assignedTo.name : 'Belum ditugaskan'}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Tag className="h-4 w-4 text-slate-400 mt-0.5" />
                <div>
                  <dt className="text-xs text-slate-500">Kategori</dt>
                  <dd className="font-medium text-slate-800">{ticket.category}</dd>
                </div>
              </div>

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
                  <dt className="text-xs text-slate-500">Terakhir diperbarui</dt>
                  <dd className="text-slate-700">{formatDate(ticket.updatedAt)}</dd>
                </div>
              </div>
            </dl>
          </div>

          {/* Panel aksi untuk ITSupport & Admin */}
          {isStaff && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <h2 className="text-sm font-semibold text-slate-900">Aksi Tim IT</h2>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Ubah Status
                </label>
                <select
                  value={ticket.status}
                  onChange={(e) => updateTicketStatus(ticket.id, e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                >
                  {Object.entries(STATUS_META).map(([value, meta]) => (
                    <option key={value} value={value}>{meta.label}</option>
                  ))}
                </select>
              </div>

              {ticket.assignedTo?.id !== user.id && (
                <button
                  type="button"
                  onClick={handleAssignToMe}
                  className="w-full flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 transition cursor-pointer"
                >
                  <UserCheck className="h-4 w-4" />
                  Ambil Tiket Ini
                </button>
              )}
            </div>
          )}

          {/* Konfirmasi selesai untuk Employee */}
          {!isStaff && ticket.status === 'Resolved' && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 space-y-3">
              <p className="text-sm text-emerald-900">
                Masalah ini sudah ditandai <strong>Resolved</strong> oleh tim IT. Kalau sudah beres, tutup tiketnya ya.
              </p>
              <button
                type="button"
                onClick={() => updateTicketStatus(ticket.id, 'Closed')}
                className="w-full flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                Konfirmasi Selesai (Close)
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}