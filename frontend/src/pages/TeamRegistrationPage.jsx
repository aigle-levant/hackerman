import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { LoadingBox, StatusAlert } from '../components/StatusAlert';
import {
  fetchHackathonById,
  fetchHackathons,
  registerTeam,
} from '../services/api';
import {
  formatDate,
  isDeadlinePassed,
  isValidEmail,
} from '../utils/dateUtils';

function TeamRegistrationPage() {
  const { id } = useParams();

  const [hackathons, setHackathons] = useState([]);
  const [selectedHackathonId, setSelectedHackathonId] = useState(id || '');
  const [selectedHackathon, setSelectedHackathon] = useState(null);
  const [loadingHackathon, setLoadingHackathon] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [teamName, setTeamName] = useState('');
  const [leaderName, setLeaderName] = useState('');
  const [leaderEmail, setLeaderEmail] = useState('');
  const [extraMembers, setExtraMembers] = useState([]);

  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Load either the hackathon from the URL or the list of hackathons for selection
  useEffect(() => {
    let ignore = false;

    async function loadData() {
      setLoadingHackathon(true);
      setLoadError('');

      try {
        if (id) {
          const data = await fetchHackathonById(id);
          if (!ignore) {
            setSelectedHackathon(data);
            setSelectedHackathonId(String(data.hackathonId));
          }
        } else {
          const list = await fetchHackathons();
          if (!ignore) {
            const items = Array.isArray(list) ? list : [];
            setHackathons(items);
            if (items.length > 0) {
              const firstOpen =
                items.find((h) => !isDeadlinePassed(h.registrationDeadline)) ||
                items[0];
              setSelectedHackathonId(String(firstOpen.hackathonId));
              setSelectedHackathon(firstOpen);
            }
          }
        }
      } catch (err) {
        if (!ignore) {
          setLoadError(err.message || 'Failed to load hackathon information.');
        }
      } finally {
        if (!ignore) {
          setLoadingHackathon(false);
        }
      }
    }

    loadData();
    return () => {
      ignore = true;
    };
  }, [id]);

  function handleHackathonSelect(event) {
    const nextId = event.target.value;
    setSelectedHackathonId(nextId);
    const found = hackathons.find(
      (item) => String(item.hackathonId) === String(nextId)
    );
    setSelectedHackathon(found || null);
    setFieldErrors({});
    setSubmitError('');
    setSuccessMessage('');
  }

  const maxTeamSize = selectedHackathon ? selectedHackathon.maxTeamSize : 1;
  const totalTeamCount = 1 + extraMembers.length;
  const deadlinePassed = selectedHackathon
    ? isDeadlinePassed(selectedHackathon.registrationDeadline)
    : false;
  const canAddMember = totalTeamCount < maxTeamSize && !deadlinePassed;

  function handleAddMember() {
    if (!canAddMember) return;
    setExtraMembers((prev) => [...prev, { memberName: '', email: '' }]);
  }

  function handleRemoveMember(index) {
    setExtraMembers((prev) => prev.filter((_, i) => i !== index));
    setFieldErrors({});
  }

  function handleMemberChange(index, key, value) {
    setExtraMembers((prev) =>
      prev.map((member, i) =>
        i === index ? { ...member, [key]: value } : member
      )
    );
  }

  function validateForm() {
    const errors = {};

    if (!selectedHackathon) {
      errors.hackathon = 'Please select a hackathon.';
    } else if (deadlinePassed) {
      errors.hackathon = 'Registration deadline for this hackathon has passed.';
    }

    if (!teamName.trim()) {
      errors.teamName = 'Team name is required.';
    }

    if (!leaderName.trim()) {
      errors.leaderName = 'Team leader name is required.';
    }

    if (!leaderEmail.trim()) {
      errors.leaderEmail = 'Team leader email is required.';
    } else if (!isValidEmail(leaderEmail)) {
      errors.leaderEmail = 'Enter a valid email address for the team leader.';
    }

    if (selectedHackathon && totalTeamCount > maxTeamSize) {
      errors.members = `Total team size (including leader) cannot exceed ${maxTeamSize}.`;
    }

    const seenEmails = new Set();
    if (leaderEmail.trim()) {
      seenEmails.add(leaderEmail.trim().toLowerCase());
    }

    extraMembers.forEach((member, index) => {
      if (!member.memberName.trim()) {
        errors[`memberName_${index}`] = 'Member name is required.';
      }
      const trimmedEmail = member.email.trim();
      if (!trimmedEmail) {
        errors[`memberEmail_${index}`] = 'Member email is required.';
      } else if (!isValidEmail(trimmedEmail)) {
        errors[`memberEmail_${index}`] = 'Enter a valid email address.';
      } else {
        const normalized = trimmedEmail.toLowerCase();
        if (seenEmails.has(normalized)) {
          errors[`memberEmail_${index}`] =
            'Duplicate email within the same team.';
        } else {
          seenEmails.add(normalized);
        }
      }
    });

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError('');
    setSuccessMessage('');

    if (!validateForm()) {
      return;
    }

    const allMembers = [
      { memberName: leaderName.trim(), email: leaderEmail.trim() },
      ...extraMembers.map((m) => ({
        memberName: m.memberName.trim(),
        email: m.email.trim(),
      })),
    ];

    const payload = {
      hackathonId: Number(selectedHackathon.hackathonId),
      teamName: teamName.trim(),
      leaderName: leaderName.trim(),
      leaderEmail: leaderEmail.trim(),
      members: allMembers,
    };

    setSubmitting(true);
    try {
      const result = await registerTeam(payload);
      setSuccessMessage(
        result.message ||
          `Team "${payload.teamName}" registered successfully for ${selectedHackathon.name}!`
      );
      setTeamName('');
      setLeaderName('');
      setLeaderEmail('');
      setExtraMembers([]);
      setFieldErrors({});
    } catch (err) {
      setSubmitError(err.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container">
      <Link
        to={id ? `/hackathons/${id}` : '/hackathons'}
        className="back-link"
      >
        &larr; {id ? 'Back to Hackathon Details' : 'Back to Hackathons'}
      </Link>

      <div className="page-header">
        <div>
          <h1>Team Registration</h1>
          <p className="page-subtitle">
            Register your team and members. The team leader is automatically
            counted as Member 1.
          </p>
        </div>
      </div>

      <StatusAlert type="error" message={loadError} />

      {loadingHackathon ? (
        <LoadingBox message="Loading registration form..." />
      ) : (
        <form className="surface-card form-card" onSubmit={handleSubmit} noValidate>
          <StatusAlert type="success" message={successMessage} />
          <StatusAlert type="error" message={submitError} />

          {/* Hackathon Selection / Summary */}
          <div className="form-section">
            <h2>1. Selected Hackathon</h2>

            {!id && (
              <div className="field-group">
                <label htmlFor="hackathonSelect">Hackathon *</label>
                <select
                  id="hackathonSelect"
                  value={selectedHackathonId}
                  onChange={handleHackathonSelect}
                  className={fieldErrors.hackathon ? 'input-error' : ''}
                >
                  {hackathons.length === 0 && (
                    <option value="">No hackathons available</option>
                  )}
                  {hackathons.map((item) => (
                    <option key={item.hackathonId} value={item.hackathonId}>
                      {item.name} (Deadline:{' '}
                      {formatDate(item.registrationDeadline)})
                    </option>
                  ))}
                </select>
                {fieldErrors.hackathon && (
                  <span className="field-error">{fieldErrors.hackathon}</span>
                )}
              </div>
            )}

            {selectedHackathon && (
              <div className="meta-list">
                <div className="meta-row">
                  <span className="meta-label">Hackathon</span>
                  <span className="meta-value">{selectedHackathon.name}</span>
                </div>
                <div className="meta-row">
                  <span className="meta-label">Location</span>
                  <span className="meta-value">
                    {selectedHackathon.location}
                  </span>
                </div>
                <div className="meta-row">
                  <span className="meta-label">Registration Deadline</span>
                  <span className="meta-value">
                    {formatDate(selectedHackathon.registrationDeadline)}
                  </span>
                </div>
                <div className="meta-row">
                  <span className="meta-label">Max Team Size</span>
                  <span className="meta-value">
                    {selectedHackathon.maxTeamSize} members (including leader)
                  </span>
                </div>
              </div>
            )}

            {deadlinePassed && (
              <div style={{ marginTop: '14px' }}>
                <StatusAlert
                  type="error"
                  message="Registration is closed because the deadline for this hackathon has passed."
                />
              </div>
            )}
          </div>

          {/* Team & Leader Details */}
          <div className="form-section">
            <h2>2. Team &amp; Leader Details</h2>

            <div className="field-group">
              <label htmlFor="teamName">Team Name *</label>
              <input
                id="teamName"
                type="text"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                placeholder="e.g., Code Ninjas"
                disabled={deadlinePassed || submitting}
                className={fieldErrors.teamName ? 'input-error' : ''}
              />
              {fieldErrors.teamName && (
                <span className="field-error">{fieldErrors.teamName}</span>
              )}
            </div>

            <div className="form-grid">
              <div className="field-group">
                <label htmlFor="leaderName">Team Leader Name *</label>
                <input
                  id="leaderName"
                  type="text"
                  value={leaderName}
                  onChange={(e) => setLeaderName(e.target.value)}
                  placeholder="e.g., Asha Rao"
                  disabled={deadlinePassed || submitting}
                  className={fieldErrors.leaderName ? 'input-error' : ''}
                />
                {fieldErrors.leaderName && (
                  <span className="field-error">{fieldErrors.leaderName}</span>
                )}
              </div>

              <div className="field-group">
                <label htmlFor="leaderEmail">Team Leader Email *</label>
                <input
                  id="leaderEmail"
                  type="email"
                  value={leaderEmail}
                  onChange={(e) => setLeaderEmail(e.target.value)}
                  placeholder="e.g., asha@example.com"
                  disabled={deadlinePassed || submitting}
                  className={fieldErrors.leaderEmail ? 'input-error' : ''}
                />
                {fieldErrors.leaderEmail && (
                  <span className="field-error">{fieldErrors.leaderEmail}</span>
                )}
              </div>
            </div>
          </div>

          {/* Team Members */}
          <div className="form-section">
            <div className="form-section-header">
              <div>
                <h2>
                  3. Team Members ({totalTeamCount} / {maxTeamSize})
                </h2>
                <p className="field-hint">
                  Member 1 is your team leader ({leaderName.trim() || 'Leader'}).
                  Add up to {Math.max(0, maxTeamSize - 1)} additional member(s).
                </p>
              </div>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleAddMember}
                disabled={!canAddMember || submitting}
              >
                + Add Member
              </button>
            </div>

            {fieldErrors.members && (
              <p className="field-error" style={{ marginBottom: '12px' }}>
                {fieldErrors.members}
              </p>
            )}

            {extraMembers.map((member, index) => (
              <div className="member-row" key={index}>
                <div className="member-row-header">
                  <span className="member-row-title">
                    Additional Member #{index + 2}
                  </span>
                  <button
                    type="button"
                    className="btn btn-danger-outline btn-sm"
                    onClick={() => handleRemoveMember(index)}
                    disabled={submitting}
                  >
                    Remove Member
                  </button>
                </div>

                <div className="form-grid">
                  <div className="field-group" style={{ marginBottom: 0 }}>
                    <label htmlFor={`memberName_${index}`}>Member Name *</label>
                    <input
                      id={`memberName_${index}`}
                      type="text"
                      value={member.memberName}
                      onChange={(e) =>
                        handleMemberChange(index, 'memberName', e.target.value)
                      }
                      placeholder="Full name"
                      disabled={deadlinePassed || submitting}
                      className={
                        fieldErrors[`memberName_${index}`] ? 'input-error' : ''
                      }
                    />
                    {fieldErrors[`memberName_${index}`] && (
                      <span className="field-error">
                        {fieldErrors[`memberName_${index}`]}
                      </span>
                    )}
                  </div>

                  <div className="field-group" style={{ marginBottom: 0 }}>
                    <label htmlFor={`memberEmail_${index}`}>
                      Member Email *
                    </label>
                    <input
                      id={`memberEmail_${index}`}
                      type="email"
                      value={member.email}
                      onChange={(e) =>
                        handleMemberChange(index, 'email', e.target.value)
                      }
                      placeholder="member@example.com"
                      disabled={deadlinePassed || submitting}
                      className={
                        fieldErrors[`memberEmail_${index}`] ? 'input-error' : ''
                      }
                    />
                    {fieldErrors[`memberEmail_${index}`] && (
                      <span className="field-error">
                        {fieldErrors[`memberEmail_${index}`]}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={deadlinePassed || submitting || !selectedHackathon}
          >
            {submitting ? 'Submitting Registration...' : 'Submit Registration'}
          </button>
        </form>
      )}
    </div>
  );
}

export default TeamRegistrationPage;
