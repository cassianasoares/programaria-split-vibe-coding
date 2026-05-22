import { useState } from 'react';
import { Clock, Video, Coffee, Activity, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Appointment } from '../../data/mockData';
import './Schedule.css';

interface ScheduleProps {
  appointments: Appointment[];
  onMonthChange?: (year: number, month: number) => void;
}

const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

export default function Schedule({ appointments, onMonthChange }: ScheduleProps) {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth()); // 0-indexed
  const [selectedDate, setSelectedDate] = useState<string>(today.toISOString().slice(0, 10));

  const daysWithAppointments = new Set(appointments.map(apt => apt.date));

  // Days in month + offset for first weekday
  const firstDay = new Date(viewYear, viewMonth, 1).getDay(); // 0=Sun
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const goToPrev = () => {
    const prev = viewMonth === 0
      ? { year: viewYear - 1, month: 11 }
      : { year: viewYear, month: viewMonth - 1 };
    setViewYear(prev.year);
    setViewMonth(prev.month);
    onMonthChange?.(prev.year, prev.month);
  };

  const goToNext = () => {
    const next = viewMonth === 11
      ? { year: viewYear + 1, month: 0 }
      : { year: viewYear, month: viewMonth + 1 };
    setViewYear(next.year);
    setViewMonth(next.month);
    onMonthChange?.(next.year, next.month);
  };

  const todayStr = today.toISOString().slice(0, 10);

  const dayStr = (day: number) =>
    `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

  // Appointments for selected date
  const selectedAppointments = appointments.filter(apt => apt.date === selectedDate);
  // All upcoming appointments sorted
  const upcoming = [...appointments]
    .filter(apt => apt.date >= todayStr)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5);

  const displayAppointments = selectedAppointments.length > 0 ? selectedAppointments : upcoming;
  const listTitle = selectedAppointments.length > 0
    ? `Compromissos em ${selectedDate.split('-').reverse().join('/')}`
    : 'Próximos Compromissos';

  return (
    <div className="schedule-container">

      {/* ─── Calendário custom ─── */}
      <div className="calendar-widget">
        <div className="calendar-widget__header">
          <button className="calendar-widget__nav-button" onClick={goToPrev} aria-label="Mês anterior">
            <ChevronLeft size={16} />
          </button>
          <span className="calendar-widget__month">
            {MONTHS[viewMonth]} {viewYear}
          </span>
          <button className="calendar-widget__nav-button" onClick={goToNext} aria-label="Próximo mês">
            <ChevronRight size={16} />
          </button>
        </div>

        <div className="calendar-widget__grid">
          {WEEKDAYS.map(d => (
            <div key={d} className="calendar-widget__weekday">{d}</div>
          ))}

          {/* empty cells before first day */}
          {Array.from({ length: firstDay }).map((_, i) => (
            <div key={`empty-${i}`} className="calendar-widget__day calendar-widget__day--empty" />
          ))}

          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const ds = dayStr(day);
            const isToday = ds === todayStr;
            const isSelected = ds === selectedDate;
            const hasAppt = daysWithAppointments.has(ds);

            return (
              <button
                key={ds}
                className={[
                  'calendar-widget__day',
                  isToday ? 'calendar-widget__day--today' : '',
                  isSelected && !isToday ? 'calendar-widget__day--selected' : '',
                ].join(' ')}
                onClick={() => setSelectedDate(ds)}
                aria-label={ds}
              >
                {day}
                {hasAppt && <span className="calendar-widget__day-dot" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* ─── Agenda ─── */}
      <div className="agenda-widget">
        <h3 className="agenda-widget__title">{listTitle}</h3>
        <div className="agenda-widget__list">
          {displayAppointments.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              Nenhum compromisso encontrado.
            </p>
          ) : displayAppointments.map(apt => {
            const isMeeting = apt.type === 'meeting';
            const isHealth = apt.type === 'health';
            return (
              <div key={apt.id} className="agenda-card">
                <div className={`agenda-card__icon agenda-card__icon--${apt.type}`}>
                  {isMeeting ? <Video size={16} /> : isHealth ? <Activity size={16} /> : <Coffee size={16} />}
                </div>
                <div className="agenda-card__content">
                  <h4 className="agenda-card__title">{apt.title}</h4>
                  <div className="agenda-card__meta">
                    <span className="agenda-card__time">
                      <Clock size={12} /> {apt.time} ({apt.duration})
                    </span>
                    <span className="agenda-card__date">
                      {apt.date.split('-').reverse().join('/')}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
