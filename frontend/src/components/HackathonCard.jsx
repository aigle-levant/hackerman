import { SquareLetterH } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate, isDeadlinePassed } from '../utils/dateUtils';

function getInitials(text) {
  const words = String(text || 'HK')
    .trim()
    .split(/\s+/)
    .slice(0, 2);
  return words.map((w) => w[0]?.toUpperCase() || '').join('') || 'HK';
}

function HackathonCard({ hackathon }) {
  const closed = isDeadlinePassed(hackathon.registrationDeadline);

  return (
    <article className="surface-card hackathon-card">
      <div className="hackathon-card-banner">
        <span className="hackathon-card-brand heading-with-icon" style={{ gap: '6px' }}>
          <SquareLetterH size={14} />
          <span>{hackathon.theme || 'H4CKERMAN // EVENT'}</span>
        </span>
        <span className={`badge ${closed ? 'badge-closed' : 'badge-open'}`}>
          <span className="status-dot" />
          {closed ? 'Closed' : 'Open'}
        </span>
      </div>

      <div className="hackathon-card-body">
        <h2>{hackathon.name}</h2>

        <div className="hackathon-location-row">
          <span className="org-square">{getInitials(hackathon.location)}</span>
          <span>{hackathon.location}</span>
        </div>

        <p className="hackathon-desc">{hackathon.description}</p>

        <div className="meta-list">
          <div className="meta-row">
            <span className="meta-label">Event Dates</span>
            <span className="meta-value">
              {formatDate(hackathon.startDate)} – {formatDate(hackathon.endDate)}
            </span>
          </div>
          <div className="meta-row">
            <span className="meta-label">Reg. Deadline</span>
            <span className="meta-value">
              {formatDate(hackathon.registrationDeadline)}
            </span>
          </div>
          <div className="meta-row">
            <span className="meta-label">Max Team Size</span>
            <span className="meta-value">{hackathon.maxTeamSize} members</span>
          </div>
        </div>

        <div className="card-actions">
          {closed ? (
            <button type="button" className="btn btn-primary" disabled>
              Registration Closed
            </button>
          ) : (
            <Link
              to={`/hackathons/${hackathon.hackathonId}/register`}
              className="btn btn-primary"
            >
              Join Now
            </Link>
          )}
          <Link
            to={`/hackathons/${hackathon.hackathonId}`}
            className="btn btn-secondary"
          >
            Details
          </Link>
        </div>
      </div>
    </article>
  );
}

export default HackathonCard;
