import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Loader,
  Loader2,
  PlusCircle,
  Ticket,
  UserX,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getApiError, getDashboardSummary } from '../api/ticketApi'
import { PriorityBadge, StatusBadge } from '../components/StatusBadge'
import { formatDate } from '../utils/ticketHelpers'

export default function DashboardPage() {
  const { user } = useAuth()
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getDashboardSummary()
      .then((data) => setSummary(data))
      .catch((err) => setError(getApiError(err, 'Gagal memuat ringkasan dashboard.')))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-500 gap-2">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span>Memuat dashboard...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        {error}
      </div>
    )
  }

  const stats = [
    { label: 'Total Tiket', value: summary.totalTickets, icon: Ticket, color: 'text-slate-700 bg-slate-100' },
    { label: 'Open', value: summary.openCount, icon: Clock, color: 'text-amber-700 bg-amber-50' },
    { label: 'In Progress', value: summary.inProgressCount, icon: Loader, color: 'text-blue-700 bg-blue-50' },
    {
      label: 'Selesai',
      value: summary.resolvedCount + summary.closedCount,
      icon: CheckCircle2,
      color: 'text-emerald-700 bg-emerald-50',
    },
    { label: 'Belum Ditugaskan', value: summary.unassignedCount, icon: UserX, color: 'text-purple-700 bg-purple-50' },
    { label: 'Overdue (SLA)', value: summary.overdueCount, icon: AlertTriangle, color: 'text-red-700 bg-red-50' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Halo, {user.fullName}</h1>
          <p className="text-sm text-slate-500">
            Ringkasan tiket IT Helpdesk · Role:{' '}
            <span className="font-medium text-slate-700">{user.role}</span>
          </p>
        </div>
        <Link
          to="/tickets/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition"
        >
          <PlusCircle className="h-4 w-4" />
          Buat Tiket Baru
        </Link>
      </div>

      {/* Kartu statistik */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {stats.map((item) => {
          const Icon = item.icon
          return (
            <div key={item.label} className="rounded-xl border border-slate-200 bg-white p-4">
              <div className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${item.color}`}>
                <Icon className="h-4 w-4" />
              </div>
              <p className="mt-3 text-2xl font-bold text-slate-900">{item.value}</p>
              <p className="text-xs text-slate-500">{item.label}</p>
            </div>
          )
        })}
      </div>

      {/* Tiket terbaru */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">Tiket Terbaru</h2>
          <Link
            to="/tickets"
            className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            Lihat semua <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Tiket</th>
                <th className="px-5 py-3">Prioritas</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Teknisi</th>
                <th className="px-5 py-3">Dibuat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {summary.recentTickets.map((ticket) => (
                <tr key={ticket.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3">
                    <Link
                      to={`/tickets/${ticket.id}`}
                      className="font-medium text-slate-900 hover:text-blue-600"
                    >
                      {ticket.title}
                    </Link>
                    <p className="text-xs text-slate-500">
                      {ticket.ticketNumber} · {ticket.categoryName}
                    </p>
                  </td>
                  <td className="px-5 py-3">
                    <PriorityBadge priority={ticket.priority} />
                  </td>
                  <td className="px-5 py-3">
                    <StatusBadge status={ticket.status} />
                  </td>
                  <td className="px-5 py-3 text-slate-600 whitespace-nowrap">
                    {ticket.assignedToName || 'Belum ditugaskan'}
                  </td>
                  <td className="px-5 py-3 text-xs text-slate-500 whitespace-nowrap">
                    {formatDate(ticket.createdAt)}
                  </td>
                </tr>
              ))}
              {summary.recentTickets.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-slate-500">
                    Belum ada tiket di database. Coba buat tiket pertamamu!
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