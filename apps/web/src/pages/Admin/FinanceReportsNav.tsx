import { NavLink } from 'react-router-dom'

const linkStyle = ({ isActive }: { isActive: boolean }) => `rounded-full border px-4 py-2 text-sm font-semibold transition ${isActive ? 'border-amber-950 bg-amber-200 text-amber-950 shadow-inner' : 'border-amber-900/25 bg-[#fffdf5] text-slate-700 hover:bg-amber-50'}`

export default function FinanceReportsNav() {
  return (
    <nav aria-label="Navigasi pemasukan, pengeluaran, dan laporan" className="print-hidden mt-6 flex w-fit max-w-full flex-wrap gap-2 rounded-full border border-amber-900/25 bg-amber-950/5 p-1.5">
      <NavLink to="/admin/keuangan" end className={linkStyle}>Pemasukan</NavLink>
      <NavLink to="/admin/keuangan/pengeluaran" end className={linkStyle}>Pengeluaran</NavLink>
      <NavLink to="/admin/keuangan/laporan" end className={linkStyle}>Laporan</NavLink>
    </nav>
  )
}
