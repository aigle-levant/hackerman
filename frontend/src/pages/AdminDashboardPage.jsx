import { DiamondMinus } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LoadingBox, StatusAlert } from '../components/StatusAlert';
import {
  adminLogout,
  fetchAdminHackathons,
  fetchAdminHackathonTeams,
} from '../services/api';
import { formatDate, formatTimestamp } from '../utils/dateUtils';

function AdminDashboardPage() {
  const navigate = useNavigate();

  const [hackathons, setHackathons] = useState([]);
  const [selectedHackathonId, setSelectedHackathonId] = useState(null);
  const [teams, setTeams] = useState([]);
  const [expandedTeamId, setExpandedTeamId] = useState(null);

  const [loadingHackathons, setLoadingHackathons] = useState(true);
  const [loadingTeams, setLoadingTeams] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;

    async function loadHackathons() {
      setLoadingHackathons(true);
      setError('');
      try {
        const data = await fetchAdminHackathons();
        if (!ignore) {
          const items = Array.isArray(data) ? data : [];
          setHackathons(items);
          if (items.length > 0) {
            setSelectedHackathonId(items[0].hackathonId);
          }
        }
      } catch (err) {
        if (!ignore) {
          if (err.status === 401) {
            navigate('/admin/login', {
              state: { message: 'Please sign in to access the Admin Dashboard.' },
            });
            return;
          }
          setError(err.message || 'Failed to load hackathons.');
        }
      } finally {
        if (!ignore) {
          setLoadingHackathons(false);
        }
      }
    }

    loadHackathons();
    return () => {
      ignore = true;
    };
  }, [navigate]);

  useEffect(() => {
    if (!selectedHackathonId) return;
    let ignore = false;

    async function loadTeams() {
      setLoadingTeams(true);
      setError('');
      setExpandedTeamId(null);
      try {
        const data = await fetchAdminHackathonTeams(selectedHackathonId);
        if (!ignore) {
          const teamList = Array.isArray(data)
            ? data
            : Array.isArray(data?.teams)
              ? data.teams
              : [];
          setTeams(teamList);
        }
      } catch (err) {
        if (!ignore) {
          if (err.status === 401) {
            navigate('/admin/login', {
              state: { message: 'Your admin session expired. Please log in again.' },
            });
            return;
          }
          setError(err.message || 'Failed to load registered teams.');
        }
      } finally {
        if (!ignore) {
          setLoadingTeams(false);
        }
      }
    }

    loadTeams();
    return () => {
      ignore = true;
    };
  }, [selectedHackathonId, navigate]);

  async function handleLogout() {
    try {
      await adminLogout();
    } finally {
      navigate('/admin/login');
    }
  }

  function toggleMembers(teamId) {
    setExpandedTeamId((prev) => (prev === teamId ? null : teamId));
  }

  const selectedHackathon = hackathons.find(
    (h) => h.hackathonId === selectedHackathonId
  );

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="heading-with-icon">
            <DiamondMinus size={24} style={{ color: 'var(--primary)' }} />
            <span>Admin Dashboard</span>
          </h1>
          <p className="page-subtitle">
            Select a hackathon to inspect registered teams and their members.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleLogout}
        >
          Log Out
        </button>
      </div>

      <StatusAlert type="error" message={error} />

      {loadingHackathons ? (
        <LoadingBox message="Loading admin dashboard..." />
      ) : hackathons.length === 0 ? (
        <div className="surface-card empty-box">No hackathons found.</div>
      ) : (
        <div className="admin-layout">
          <aside className="surface-card admin-sidebar">
            <h2>Hackathons ({hackathons.length})</h2>
            <div className="hackathon-list">
              {hackathons.map((hackathon) => (
                <button
                  key={hackathon.hackathonId}
                  type="button"
                  onClick={() => setSelectedHackathonId(hackathon.hackathonId)}
                  className={`hackathon-list-item ${
                    hackathon.hackathonId === selectedHackathonId
                      ? 'selected'
                      : ''
                  }`}
                >
                  <span className="hackathon-list-title">{hackathon.name}</span>
                  <span className="hackathon-list-meta">
                    {formatDate(hackathon.startDate)} &middot; Max{' '}
                    {hackathon.maxTeamSize} members
                  </span>
                </button>
              ))}
            </div>
          </aside>

          <section className="surface-card admin-panel">
            <div className="admin-panel-header">
              <div>
                <h2 style={{ marginBottom: '4px' }}>
                  {selectedHackathon ? selectedHackathon.name : 'Teams'}
                </h2>
                <p className="page-subtitle">
                  {selectedHackathon
                    ? `${selectedHackathon.location} · Deadline ${formatDate(
                        selectedHackathon.registrationDeadline
                      )}`
                    : ''}
                </p>
              </div>
              <span className="badge badge-info">
                Total Registered Teams: {teams.length}
              </span>
            </div>

            {loadingTeams ? (
              <LoadingBox message="Loading teams..." />
            ) : teams.length === 0 ? (
              <div className="empty-box">
                No teams have registered for this hackathon yet.
              </div>
            ) : (
              <div className="table-wrapper">
                <table className="teams-table">
                  <thead>
                    <tr>
                      <th>Team Name</th>
                      <th>Team Leader</th>
                      <th>Leader Email</th>
                      <th>Registered At</th>
                      <th>Members</th>
                    </tr>
                  </thead>
                  <tbody>
                    {teams.map((team) => {
                      const members = Array.isArray(team.members)
                        ? team.members
                        : [];
                      const isExpanded = expandedTeamId === team.teamId;

                      return (
                        <Fragment key={team.teamId}>
                          <tr>
                            <td>
                              <strong>{team.teamName}</strong>
                            </td>
                            <td>{team.leaderName}</td>
                            <td>{team.leaderEmail}</td>
                            <td>{formatTimestamp(team.registeredAt)}</td>
                            <td>
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => toggleMembers(team.teamId)}
                              >
                                {isExpanded
                                  ? `Hide Members (${members.length})`
                                  : `View Members (${members.length})`}
                              </button>
                            </td>
                          </tr>
                          {isExpanded && (
                            <tr>
                              <td colSpan={5}>
                                <div className="members-drawer">
                                  <strong>
                                    Members of {team.teamName} ({members.length})
                                  </strong>
                                  {members.length === 0 ? (
                                    <p style={{ marginTop: '6px' }}>
                                      No member records found.
                                    </p>
                                  ) : (
                                    <ul>
                                      {members.map((member, idx) => (
                                        <li key={member.memberId || idx}>
                                          <strong>{member.memberName}</strong>{' '}
                                          &mdash; {member.email}
                                        </li>
                                      ))}
                                    </ul>
                                  )}
                                </div>
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

export default AdminDashboardPage;
