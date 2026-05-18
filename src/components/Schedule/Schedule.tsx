import { Calendar as CalendarIcon, Clock, Video, Coffee, Activity } from 'lucide-react';
import type { Appointment } from '../../data/mockData';
import './Schedule.css';

interface ScheduleProps {
  appointments: Appointment[];
}

export default function Schedule({ appointments }: ScheduleProps) {
  // Configuração básica do calendário para Maio de 2026
  const daysInMonth = 31;
  const firstDayOfMonth = 5; // Sexta-feira (0 = Dom, 5 = Sex)
  const currentMonth = 'Maio 2026';
  
  // Extrai os dias com compromissos
  const daysWithAppointments = appointments.map(apt => {
    // apt.date formato: '2026-05-18'
    return parseInt(apt.date.split('-')[2], 10);
  });

  const calendarDays = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const emptyDays = Array.from({ length: firstDayOfMonth }, (_, i) => i);

  return (
    <div className="schedule-container">
      {/* ─── Calendário ────────────────────────────────────────────── */}
      <div className="calendar-widget">
        <div className="calendar-widget__header">
          <CalendarIcon size={18} />
          <h3 className="calendar-widget__month">{currentMonth}</h3>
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
            const isToday = day === 18; // Hoje é dia 18 no mock
            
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
