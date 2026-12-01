import { useState } from 'react'
import { useTutorData } from './TutorDataContext'

const weekDays = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
const fullWeekDays = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']

function daysInMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
}

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function sameDate(left: Date, right: Date) {
  return dateKey(left) === dateKey(right)
}

export default function TutorSchedulePage() {
  const { lessons, learners, attendance } = useTutorData()
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  const [selectedDate, setSelectedDate] = useState(() => new Date())
  const monthLabel = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(month)
  const selectedLabel = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(selectedDate)
  const firstWeekday = (new Date(month.getFullYear(), month.getMonth(), 1).getDay() + 6) % 7
  const calendarCellCount = Math.ceil((firstWeekday + daysInMonth(month)) / 7) * 7
  const calendarCells = Array.from({ length: calendarCellCount }, (_, index) => {
    const day = index - firstWeekday + 1
    return day > 0 && day <= daysInMonth(month) ? new Date(month.getFullYear(), month.getMonth(), day) : null
  })
  const calendarWeeks = Array.from({ length: calendarCellCount / 7 }, (_, index) => calendarCells.slice(index * 7, index * 7 + 7))
  const selectedLessons = lessons
    .filter((lesson) => lesson.day === fullWeekDays[selectedDate.getDay()])
    .sort((a, b) => a.time.localeCompare(b.time))

  function changeMonth(offset: number) {
    const nextMonth = new Date(month.getFullYear(), month.getMonth() + offset, 1)
    const nextDay = Math.min(selectedDate.getDate(), daysInMonth(nextMonth))
    setMonth(nextMonth)
    setSelectedDate(new Date(nextMonth.getFullYear(), nextMonth.getMonth(), nextDay))
  }

  return (
    <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(300px,0.85fr)]">
      <section className="p-4 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div><h2>Kalender mengajar</h2><p className="mt-1 text-sm capitalize text-slate-600">{monthLabel}</p></div>
          <div className="flex gap-2">
            <button type="button" onClick={() => changeMonth(-1)} aria-label="Bulan sebelumnya" className="grid size-10 place-items-center rounded-lg border border-amber-900/30 bg-[#fffdf5] text-lg font-bold text-amber-950 hover:bg-amber-100">‹</button>
            <button type="button" onClick={() => changeMonth(1)} aria-label="Bulan berikutnya" className="grid size-10 place-items-center rounded-lg border border-amber-900/30 bg-[#fffdf5] text-lg font-bold text-amber-950 hover:bg-amber-100">›</button>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="tutor-calendar w-full table-fixed" aria-label={`Kalender jadwal ${monthLabel}`}>
            <thead><tr>{weekDays.map((day) => <th key={day} scope="col">{day}</th>)}</tr></thead>
            <tbody>
              {calendarWeeks.map((week, weekIndex) => (
                <tr key={`week-${weekIndex}`}>
                  {week.map((date, dayIndex) => {
                    if (!date) return <td key={`blank-${weekIndex}-${dayIndex}`}><div aria-hidden="true" className="tutor-calendar-empty" /></td>
                    const dayLessons = lessons.filter((lesson) => lesson.day === fullWeekDays[date.getDay()])
                    const isSelected = sameDate(date, selectedDate)
                    const isToday = sameDate(date, new Date())
                    return (
                      <td key={dateKey(date)}>
                        <button
                          type="button"
                          aria-pressed={isSelected}
                          aria-label={`${fullWeekDays[date.getDay()]}, ${date.getDate()} ${monthLabel}${dayLessons.length ? `, ${dayLessons.length} kelas` : ', tidak ada kelas'}`}
                          onClick={() => setSelectedDate(date)}
                          className={`tutor-calendar-day ${isSelected ? 'is-selected' : ''} ${isToday ? 'is-today' : ''}`}
                        >
                          <span>{date.getDate()}</span>
                          {dayLessons.length > 0 && <span className="tutor-calendar-count">{dayLessons.length} kelas</span>}
                        </button>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-xs text-slate-600">Tanggal bertanda jumlah kelas mengikuti jadwal mingguan. Pilih tanggal untuk melihat rinciannya.</p>
      </section>

      <section className="p-5 sm:p-6">
        <h2>Rincian kelas</h2>
        <p className="mt-1 text-sm font-semibold capitalize text-emerald-900">{selectedLabel}</p>
        <div className="mt-4 divide-y divide-slate-200">
          {selectedLessons.map((lesson) => {
            const rosterCount = learners.filter((learner) => learner.level === lesson.level || learner.level === 'Belum dipilih').length
            const attendanceCount = attendance.filter((record) => record.lessonId === lesson.id && record.date === dateKey(selectedDate)).length
            return (
              <article key={lesson.id} className="py-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div><p className="font-semibold text-slate-900">{lesson.subject}</p><p className="mt-1 text-sm text-slate-600">{lesson.level}</p></div>
                  <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-amber-950">{lesson.time}</span>
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded border border-amber-900/15 bg-[#fffdf5] p-3"><dt className="text-slate-600">Siswa kelas</dt><dd className="mt-1 font-semibold text-slate-900">{rosterCount} siswa</dd></div>
                  <div className="rounded border border-amber-900/15 bg-[#fffdf5] p-3"><dt className="text-slate-600">Absensi tanggal ini</dt><dd className="mt-1 font-semibold text-slate-900">{attendanceCount}</dd></div>
                </dl>
              </article>
            )
          })}
          {selectedLessons.length === 0 && <p className="py-6 text-sm text-slate-600">Tidak ada kelas pada tanggal ini. Pilih tanggal lain untuk melihat jadwalnya.</p>}
        </div>
      </section>
    </div>
  )
}
