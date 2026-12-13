import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { LoadingBox, StatusAlert } from '../components/StatusAlert';
import { fetchHackathonById } from '../services/api';
import { formatDate, isDeadlinePassed } from '../utils/dateUtils';

function HackathonDetailsPage() {
  const { id } = useParams();
  const [hackathon, setHackathon] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;

    async function loadDetails() {
      setLoading(true);
      setError('');
      try {
        const data = await fetchHackathonById(id);
        if (!ignore) {
          setHackathon(data);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Failed to load hackathon details.');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadDetails();
    return () => {
      ignore = true;
    };
  }, [id]);

  const closed = hackathon
    ? isDeadlinePassed(hackathon.registrationDeadline)
    : false;

  return (
    <div className="container">
      <Link to="/hackathons" className="back-link">
        &larr; Back to Compete
      </Link>

      <StatusAlert type="error" message={error} />

      {loading ? (
        <LoadingBox message="Loading hackathon details..." />
      ) : (
        hackathon && (
          <article className="surface-card details-card">
            <div className="details-header">
              <div>
                <div className="hero-pill" style={{ marginBottom: '12px' }}>
                  <span
                    className="hero-pill-dot"
                    style={
                      closed
                        ? { backgroundColor: '#f87171', boxShadow: 'none' }
                        : undefined
                    }
                  />
                  <span>
                    {closed
                      ? 'Registration Closed'
                      : 'Registration Open · H4CKERMAN'}
                  </span>
                </div>
                <h1>{hackathon.name}</h1>
                <p className="page-subtitle">{hackathon.location}</p>
              </div>
              <span className={`badge ${closed ? 'badge-closed' : 'badge-open'}`}>
                <span className="status-dot" />
                {closed ? 'Closed' : 'Open'}
              </span>
            </div>

            <p>{hackathon.description}</p>

            <div className="details-stats">
              <div className="stat-box">
                <div className="stat-label">Start Date</div>
                <div className="stat-value">
                  {formatDate(hackathon.startDate)}
                </div>
              </div>
              <div className="stat-box">
                <div className="stat-label">End Date</div>
                <div className="stat-value">
                  {formatDate(hackathon.endDate)}
                </div>
              </div>
              <div className="stat-box">
                <div className="stat-label">Registration Deadline</div>
                <div className="stat-value">
                  {formatDate(hackathon.registrationDeadline)}
                </div>
              </div>
              <div className="stat-box">
                <div className="stat-label">Maximum Team Size</div>
                <div className="stat-value">
                  {hackathon.maxTeamSize} members (including leader)
                </div>
              </div>
            </div>

            {closed ? (
              <StatusAlert
                type="info"
                message="The registration deadline for this hackathon has passed."
              />
            ) : (
              <Link
                to={`/hackathons/${hackathon.hackathonId}/register`}
                className="btn btn-primary"
              >
                Register Team for This Hackathon
              </Link>
            )}
          </article>
        )
      )}
    </div>
  );
}

export default HackathonDetailsPage;
