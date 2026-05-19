import { useState } from 'react';
import { Calendar as CalendarIcon, Clock, Video, Coffee, Activity } from 'lucide-react';
import type { Appointment } from '../../data/mockData';
import './Schedule.css';

interface ScheduleProps {
  appointments: Appointment[];
  onMonthChange?: (year: number, month: number) => void;
}

export default function Schedule({ appointments, onMonthChange }: ScheduleProps) {
  const today = new Date();
  const [viewDate, setViewDate] = useState<Date>(new Date(today.getFullYear(), today.getMonth(), 1));

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth(); // 0-based

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0 = Sun

  // Extrai os dias com compromissos (for the viewed month)
  const daysWithAppointments = appointments
    .filter(apt => apt.date.startsWith(`${year}-${String(month + 1).padStart(2, '0')}`))
    .map(apt => parseInt(apt.date.split('-')[2], 10));

  const calendarDays = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const emptyDays = Array.from({ length: firstDayOfMonth }, (_, i) => i);

  const isSameDate = (d: Date, year: number, month: number, day: number) => {
    return d.getFullYear() === year && d.getMonth() === month && d.getDate() === day;
  };

  const handlePrevMonth = () => {
    const next = new Date(year, month - 1, 1);
    setViewDate(next);
    onMonthChange?.(next.getFullYear(), next.getMonth());
  };

  const handleNextMonth = () => {
    const next = new Date(year, month + 1, 1);
    setViewDate(next);
    onMonthChange?.(next.getFullYear(), next.getMonth());
  };

  const handleMonthSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const [y, m] = e.target.value.split('-').map(Number);
    const next = new Date(y, m - 1, 1);
    setViewDate(next);
    onMonthChange?.(y, m - 1);
  };

  return (
    <div className="schedule-container">
      {/* ─── Calendário ────────────────────────────────────────────── */}
      <div className="calendar-widget">
        <div className="calendar-widget__header">
          <div className="calendar-widget__title-row">
            <CalendarIcon size={18} />
            <h3 className="calendar-widget__month">Calendário</h3>
          </div>
          <div className="calendar-widget__controls">
            <button className="calendar-widget__nav-button" onClick={handlePrevMonth} aria-label="Mês anterior">‹</button>
            <input className="calendar-widget__month-picker" type="month" value={`${year}-${String(month + 1).padStart(2, '0')}`} onChange={handleMonthSelect} />
            <button className="calendar-widget__nav-button" onClick={handleNextMonth} aria-label="Próximo mês">›</button>
          </div>
        </div>

        <div className="calendar-widget__grid">
          {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(day => (
            <div key={day} className="calendar-widget__weekday">{day}</div>
          ))}

          {emptyDays.map(empty => (
            <div key={`empty-${empty}`} className="calendar-widget__day calendar-widget__day--empty" />
          ))}

          {calendarDays.map(day => {
            const hasAppt = daysWithAppointments.includes(day);
            const isToday = isSameDate(today, year, month, day);

            return (
              <div 
                key={day} 
                className={`calendar-widget__day ${isToday ? 'calendar-widget__day--today' : ''} ${hasAppt ? 'calendar-widget__day--active' : ''}`}
              >
                {day}
                {hasAppt && <span className="calendar-widget__day-dot" />}
              </div>
            );
          })}
        </div>
      </div>

      {/* ─── Agenda ────────────────────────────────────────────────── */}
      <div className="agenda-widget">
        <h3 className="agenda-widget__title">Próximos Compromissos</h3>
        <div className="agenda-widget__list">
          {appointments.map(apt => {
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
