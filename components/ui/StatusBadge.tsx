const cfg: Record<string, string> = {
  pending:   'badge badge-amber',
  active:    'badge badge-green',
  completed: 'badge badge-indigo',
  rejected:  'badge badge-red',
  approved:  'badge badge-green',
  flagged:   'badge badge-red',
  banned:    'badge badge-red',
}
export default function StatusBadge({ status }: { status: string }) {
  const labels: Record<string,string> = { pending:'Pending', active:'Active', completed:'Completed', rejected:'Rejected', approved:'Approved', flagged:'Flagged', banned:'Banned' }
  return <span className={cfg[status] ?? 'badge badge-gray'}>{labels[status] ?? status}</span>
}
