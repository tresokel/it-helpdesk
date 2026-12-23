import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Clock, Loader, PlusCircle, Ticket } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useTickets } from '../context/TicketContext'
import { ROLES } from '../data/mockData'
import { PriorityBadge, StatusBadge } from '../components/StatusBadge'
import { formatDate } from '../utils/ticketHelpers'

export default function DashboardPage() {
  const { user } = useAuth()
  const { tickets } = useTickets()

  const visibleTickets =
    user.role === ROLES.EMPLOYEE
      ? tickets.filter((t) => t.createdBy.id === user.id)
      : tickets

  const totalCount = visibleTickets.length
  const openCount = visibleTickets.filter((t) => t.status === 'Open').length
  const inProgressCount = visibleTickets.filter((t) => t.status === 'InProgress').length
  const doneCount = visibleTickets.filter(
    (t) => t.status === 'Resolved' || t.status === 'Closed',
  ).length

  const stats = [
    { label: 'Total Tiket', value: totalCount, icon: Ticket, color: 'text-slate-700 bg-slate-100' },
    { label: 'Open', value: openCount, icon: Clock, color: 'text-amber-700 bg-amber-50' },
    { label: 'In Progress', value: inProgressCount, icon: Loader, color: 'text-blue-700 bg-blue-50' },
    { label: 'Selesai', value: doneCount, icon: CheckCircle2, color: 'text-emerald-700 bg-emerald-50' },
  ]

  const recentTickets = visibleTickets.slice(0, 5)

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Halo, {user.name}</h1>
          <p className="text-sm text-slate-500">
            Ringkasan tiket IT Helpdesk · Role: <span className="font-medium text-slate-700">{user.role}</span>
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
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((item) => {
          const Icon = item.icon
          return (
            <div key={item.label} className="rounded-xl border border-slate-200 bg-white p-5">
              <div className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${item.color}`}>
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
                <th className="px-5 py-3">Diperbarui</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {recentTickets.map((ticket) => (
                <tr key={ticket.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3">
                    <Link to={`/tickets/${ticket.id}`} className="font-medium text-slate-900 hover:text-blue-600">
                      {ticket.title}
                    </Link>
                    <p className="text-xs text-slate-500">
                      {ticket.ticketNumber} · {ticket.category}
                    </p>
                  </td>
                  <td className="px-5 py-3">
                    <PriorityBadge priority={ticket.priority} />
                  </td>
                  <td className="px-5 py-3">
                    <StatusBadge status={ticket.status} />
                  </td>
                  <td className="px-5 py-3 text-xs text-slate-500 whitespace-nowrap">
                    {formatDate(ticket.updatedAt)}
                  </td>
                </tr>
              ))}
              {recentTickets.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-slate-500">
                    Belum ada tiket.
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