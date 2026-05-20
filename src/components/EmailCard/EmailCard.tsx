import { Mail, Clock, Calendar } from 'lucide-react';
import type { Email } from '../../data/mockData';
import './EmailCard.css';

interface EmailCardProps {
  email: Email;
}

const categoryColors: Record<Email['category'], string> = {
  work: '#6c5ce7',
  personal: '#00cec9',
  newsletter: '#fdcb6e',
  social: '#e17055',
};

export default function EmailCard({ email }: EmailCardProps) {
  return (
    <article
      className={`email-card ${email.read ? 'email-card--read' : ''}`}
      id={`email-${email.id}`}
    >
      <div
        className="email-card__avatar"
        style={{ '--category-color': categoryColors[email.category] } as React.CSSProperties}
      >
        {email.fromAvatar}
      </div>

      <div className="email-card__content">
        <div className="email-card__top">
          <span className="email-card__from">{email.from}</span>
          <div className="email-card__meta">
            <span className="email-card__date">
              <Calendar size={12} />
              {email.date}
            </span>
            <span className="email-card__time">
              <Clock size={12} />
              {email.time}
            </span>
          </div>
        </div>

        <h4 className="email-card__subject">
          {!email.read && <span className="email-card__unread-dot" />}
          {email.subject}
        </h4>

        <p className="email-card__preview">{email.preview}</p>
      </div>

      <div
        className="email-card__category-indicator"
        style={{ background: categoryColors[email.category] }}
      />
    </article>
  );
}

/* ─── Stats badge used in Home page ─────────────── */
interface EmailStatsBadgeProps {
  total: number;
  label: string;
}

export function EmailStatsBadge({ total, label }: EmailStatsBadgeProps) {
  return (
    <div className="email-stats-badge" id="email-stats-badge" aria-label={label}>
      <div className="email-stats-badge__icon">
        <Mail size={24} />
      </div>
      <div className="email-stats-badge__info">
        <span className="email-stats-badge__total">{total}</span>
        <span className="email-stats-badge__label">{label}</span>
      </div>
    </div>
  );
}
