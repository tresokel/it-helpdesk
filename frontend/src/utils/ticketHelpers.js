export const STATUS_META = {
  Open: { label: 'Open', className: 'bg-amber-50 text-amber-700 border-amber-200' },
  InProgress: { label: 'In Progress', className: 'bg-blue-50 text-blue-700 border-blue-200' },
  WaitingUser: { label: 'Waiting User', className: 'bg-purple-50 text-purple-700 border-purple-200' },
  Resolved: { label: 'Resolved', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  Closed: { label: 'Closed', className: 'bg-slate-100 text-slate-600 border-slate-200' },
}

export const PRIORITY_META = {
  Low: { label: 'Low', className: 'bg-slate-100 text-slate-600 border-slate-200' },
  Medium: { label: 'Medium', className: 'bg-sky-50 text-sky-700 border-sky-200' },
  High: { label: 'High', className: 'bg-orange-50 text-orange-700 border-orange-200' },
  Critical: { label: 'Critical', className: 'bg-red-50 text-red-700 border-red-200' },
}

export function formatDate(isoString) {
  if (!isoString) return '-'
  return new Date(isoString).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}