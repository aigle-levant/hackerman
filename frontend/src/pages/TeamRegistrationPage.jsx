import { ArrowLeft, ArrowRight, Check, Plus, Trash, Users } from 'lucide-react';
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

const STEPS = [
  { id: 1, title: 'Hackathon' },
  { id: 2, title: 'Team & Leader' },
  { id: 3, title: 'Squad Members' },
  { id: 4, title: 'Review & Submit' },
];

function TeamRegistrationPage() {
  const { id } = useParams();

  const [step, setStep] = useState(1);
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
  const [registeredTeam, setRegisteredTeam] = useState(null);
  const [submitting, setSubmitting] = useState(false);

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
    setRegisteredTeam(null);
  }

  const maxTeamSize = selectedHackathon ? selectedHackathon.maxTeamSize : 1;
  const totalTeamCount = 1 + extraMembers.length;
  const deadlinePassed = selectedHackathon
    ? isDeadlinePassed(selectedHackathon.registrationDeadline)
    : false;
  const canAddMember = totalTeamCount < maxTeamSize && !deadlinePassed;
  const squadFillPct = Math.min(
    100,
    Math.round((totalTeamCount / Math.max(maxTeamSize, 1)) * 100)
  );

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

  function validateStep(targetStep) {
    const errors = {};

    if (targetStep === 1) {
      if (!selectedHackathon) {
        errors.hackathon = 'Please select a hackathon.';
      } else if (deadlinePassed) {
        errors.hackathon =
          'Registration deadline for this hackathon has passed.';
      }
    }

    if (targetStep === 2) {
      if (!teamName.trim()) {
        errors.teamName = 'Team name is required.';
      }
      if (!leaderName.trim()) {
        errors.leaderName = 'Team leader name is required.';
      }
      if (!leaderEmail.trim()) {
        errors.leaderEmail = 'Team leader email is required.';
      } else if (!isValidEmail(leaderEmail)) {
        errors.leaderEmail =
          'Enter a valid email address for the team leader.';
      }
    }

    if (targetStep === 3) {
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
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  function handleNextStep() {
    setSubmitError('');
    if (validateStep(step)) {
      setStep((prev) => Math.min(4, prev + 1));
    }
  }

  function handlePrevStep() {
    setFieldErrors({});
    setSubmitError('');
    setStep((prev) => Math.max(1, prev - 1));
  }

  function jumpToStep(target) {
    if (target < step && !registeredTeam) {
      setFieldErrors({});
      setSubmitError('');
      setStep(target);
    }
  }

  function handleResetWizard() {
    setTeamName('');
    setLeaderName('');
    setLeaderEmail('');
    setExtraMembers([]);
    setFieldErrors({});
    setSubmitError('');
    setRegisteredTeam(null);
    setStep(1);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError('');

    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) {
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
      setRegisteredTeam(
        result.team || {
          teamName: payload.teamName,
          members: allMembers,
        }
      );
    } catch (err) {
      setSubmitError(err.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  const allMembersPreview = [
    { memberName: leaderName.trim(), email: leaderEmail.trim(), isLeader: true },
    ...extraMembers.map((m) => ({
      memberName: m.memberName.trim(),
      email: m.email.trim(),
      isLeader: false,
    })),
  ];

  const progressWidth = `${(step / STEPS.length) * 100}%`;

  return (
    <div className="container">
      <div className="form-page-wrap">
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
              Complete the 4 quick steps below to lock in your squad.
            </p>
          </div>
        </div>

        <StatusAlert type="error" message={loadError} />

        {loadingHackathon ? (
          <LoadingBox message="Loading registration wizard..." />
        ) : (
          <div className="surface-card form-card">
            {/* 4-Step Progress Stepper */}
            <div className="wizard-stepper" aria-label="Registration steps">
              <div className="wizard-progress-track">
                <div
                  className="wizard-progress-fill"
                  style={{ width: progressWidth }}
                />
              </div>

              <div className="wizard-steps">
                {STEPS.map((item) => {
                  const isDone = item.id < step || Boolean(registeredTeam);
                  const isActive = item.id === step && !registeredTeam;
                  const canJump = item.id < step && !registeredTeam;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => jumpToStep(item.id)}
                      disabled={!canJump && !isActive}
                      className={`wizard-step-btn ${
                        isActive ? 'active' : isDone ? 'done' : ''
                      } ${canJump ? 'clickable' : ''}`}
                    >
                      <span className="wizard-step-badge">
                        {isDone ? <Check size={13} /> : `0${item.id}`}
                      </span>
                      <span className="wizard-step-meta">
                        <span className="wizard-step-num">Step {item.id}</span>
                        <span className="wizard-step-label">{item.title}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {registeredTeam ? (
              <div>
                <StatusAlert
                  type="success"
                  message={`Team "${registeredTeam.teamName}" registered successfully for ${selectedHackathon?.name}!`}
                />

                <div className="review-block" style={{ marginBottom: '20px' }}>
                  <div className="review-block-head">
                    <h3>Registration Confirmation</h3>
                    <span className="badge badge-open">
                      <span className="status-dot" />
                      Confirmed
                    </span>
                  </div>
                  <div className="meta-list">
                    <div className="meta-row">
                      <span className="meta-label">Team Name</span>
                      <span className="meta-value">
                        {registeredTeam.teamName}
                      </span>
                    </div>
                    {registeredTeam.teamId && (
                      <div className="meta-row">
                        <span className="meta-label">Team ID</span>
                        <span className="meta-value mono">
                          #{registeredTeam.teamId}
                        </span>
                      </div>
                    )}
                    <div className="meta-row">
                      <span className="meta-label">Total Members</span>
                      <span className="meta-value">
                        {registeredTeam.members?.length || totalTeamCount}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="hero-actions" style={{ marginBottom: 0 }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleResetWizard}
                  >
                    Register Another Team
                  </button>
                  <Link to="/hackathons" className="btn btn-secondary">
                    Browse Hackathons
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <StatusAlert type="error" message={submitError} />

                {/* STEP 1: SELECT HACKATHON */}
                {step === 1 && (
                  <div>
                    <div className="wizard-panel-head">
                      <h2>1. Choose Your Hackathon</h2>
                      <p className="page-subtitle">
                        Verify the event schedule, registration deadline, and
                        squad limit.
                      </p>
                    </div>

                    {!id && (
                      <div className="field-group">
                        <label htmlFor="hackathonSelect">Hackathon *</label>
                        <select
                          id="hackathonSelect"
                          value={selectedHackathonId}
                          onChange={handleHackathonSelect}
                          className={
                            fieldErrors.hackathon ? 'input-error' : ''
                          }
                        >
                          {hackathons.length === 0 && (
                            <option value="">No hackathons available</option>
                          )}
                          {hackathons.map((item) => (
                            <option
                              key={item.hackathonId}
                              value={item.hackathonId}
                            >
                              {item.name} (Deadline:{' '}
                              {formatDate(item.registrationDeadline)})
                            </option>
                          ))}
                        </select>
                        {fieldErrors.hackathon && (
                          <span className="field-error">
                            {fieldErrors.hackathon}
                          </span>
                        )}
                      </div>
                    )}

                    {selectedHackathon && (
                      <div className="meta-list">
                        <div className="meta-row">
                          <span className="meta-label">Hackathon</span>
                          <span className="meta-value">
                            {selectedHackathon.name}
                          </span>
                        </div>
                        <div className="meta-row">
                          <span className="meta-label">Location</span>
                          <span className="meta-value">
                            {selectedHackathon.location}
                          </span>
                        </div>
                        <div className="meta-row">
                          <span className="meta-label">Event Dates</span>
                          <span className="meta-value">
                            {formatDate(selectedHackathon.startDate)} –{' '}
                            {formatDate(selectedHackathon.endDate)}
                          </span>
                        </div>
                        <div className="meta-row">
                          <span className="meta-label">
                            Registration Deadline
                          </span>
                          <span className="meta-value">
                            {formatDate(selectedHackathon.registrationDeadline)}
                          </span>
                        </div>
                        <div className="meta-row">
                          <span className="meta-label">Max Team Size</span>
                          <span className="meta-value">
                            {selectedHackathon.maxTeamSize} members (including
                            leader)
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

                    <div className="wizard-footer">
                      <span className="field-hint mono">Step 1 of 4</span>
                      <button
                        type="button"
                        className="btn btn-primary"
                        disabled={deadlinePassed || !selectedHackathon}
                        onClick={handleNextStep}
                      >
                        <span>Next: Team &amp; Leader</span>
                        <ArrowRight size={16} />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 2: TEAM & LEADER DETAILS */}
                {step === 2 && (
                  <div>
                    <div className="wizard-panel-head">
                      <h2>2. Team &amp; Leader Details</h2>
                      <p className="page-subtitle">
                        Pick a unique team name and enter the team leader&apos;s
                        contact details.
                      </p>
                    </div>

                    <div className="field-group">
                      <label htmlFor="teamName">Team Name *</label>
                      <input
                        id="teamName"
                        type="text"
                        value={teamName}
                        onChange={(e) => setTeamName(e.target.value)}
                        placeholder="e.g., Code Ninjas"
                        className={fieldErrors.teamName ? 'input-error' : ''}
                      />
                      {fieldErrors.teamName && (
                        <span className="field-error">
                          {fieldErrors.teamName}
                        </span>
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
                          className={
                            fieldErrors.leaderName ? 'input-error' : ''
                          }
                        />
                        {fieldErrors.leaderName && (
                          <span className="field-error">
                            {fieldErrors.leaderName}
                          </span>
                        )}
                      </div>

                      <div className="field-group">
                        <label htmlFor="leaderEmail">
                          Team Leader Email *
                        </label>
                        <input
                          id="leaderEmail"
                          type="email"
                          value={leaderEmail}
                          onChange={(e) => setLeaderEmail(e.target.value)}
                          placeholder="e.g., asha@example.com"
                          className={
                            fieldErrors.leaderEmail ? 'input-error' : ''
                          }
                        />
                        {fieldErrors.leaderEmail && (
                          <span className="field-error">
                            {fieldErrors.leaderEmail}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="wizard-footer">
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={handlePrevStep}
                      >
                        <ArrowLeft size={16} />
                        <span>Back</span>
                      </button>

                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={handleNextStep}
                      >
                        <span>Next: Squad Members</span>
                        <ArrowRight size={16} />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 3: DYNAMIC SQUAD MEMBERS */}
                {step === 3 && (
                  <div>
                    <div className="form-section-header">
                      <div>
                        <h2 className="heading-with-icon" style={{ marginBottom: '4px' }}>
                          <Users size={18} style={{ color: 'var(--emerald)' }} />
                          <span>3. Build Your Squad</span>
                        </h2>
                        <p className="field-hint">
                          Your team leader is automatically Member 1. Add up to{' '}
                          {Math.max(0, maxTeamSize - 1)} additional member(s).
                        </p>
                      </div>

                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={handleAddMember}
                        disabled={!canAddMember}
                      >
                        <Plus size={15} />
                        <span>Add Member</span>
                      </button>
                    </div>

                    <div className="squad-meter">
                      <div className="stats-bar-meta">
                        <span>Squad capacity</span>
                        <span className="mono">
                          {totalTeamCount} / {maxTeamSize} members
                        </span>
                      </div>
                      <div className="stats-track">
                        <div
                          className="stats-fill is-emerald"
                          style={{ width: `${squadFillPct}%` }}
                        />
                      </div>
                    </div>

                    {fieldErrors.members && (
                      <p
                        className="field-error"
                        style={{ marginBottom: '12px' }}
                      >
                        {fieldErrors.members}
                      </p>
                    )}

                    {/* Locked Leader Row */}
                    <div className="leader-locked-card">
                      <div>
                        <div className="member-row-title">
                          Member #1 &mdash; {leaderName.trim()}
                        </div>
                        <div className="field-hint">{leaderEmail.trim()}</div>
                      </div>
                      <span className="badge badge-open">Team Leader</span>
                    </div>

                    {extraMembers.length === 0 && (
                      <p className="field-hint" style={{ marginBottom: '12px' }}>
                        Registering solo? You can proceed with just the team
                        leader, or click <strong>Add Member</strong> above.
                      </p>
                    )}

                    {extraMembers.map((member, index) => (
                      <div className="member-row" key={index}>
                        <div className="member-row-header">
                          <span className="member-row-title">
                            Member #{index + 2}
                          </span>
                          <button
                            type="button"
                            className="btn btn-danger-outline btn-sm"
                            onClick={() => handleRemoveMember(index)}
                          >
                            <Trash size={14} />
                            <span>Remove</span>
                          </button>
                        </div>

                        <div className="form-grid">
                          <div
                            className="field-group"
                            style={{ marginBottom: 0 }}
                          >
                            <label htmlFor={`memberName_${index}`}>
                              Member Name *
                            </label>
                            <input
                              id={`memberName_${index}`}
                              type="text"
                              value={member.memberName}
                              onChange={(e) =>
                                handleMemberChange(
                                  index,
                                  'memberName',
                                  e.target.value
                                )
                              }
                              placeholder="Full name"
                              className={
                                fieldErrors[`memberName_${index}`]
                                  ? 'input-error'
                                  : ''
                              }
                            />
                            {fieldErrors[`memberName_${index}`] && (
                              <span className="field-error">
                                {fieldErrors[`memberName_${index}`]}
                              </span>
                            )}
                          </div>

                          <div
                            className="field-group"
                            style={{ marginBottom: 0 }}
                          >
                            <label htmlFor={`memberEmail_${index}`}>
                              Member Email *
                            </label>
                            <input
                              id={`memberEmail_${index}`}
                              type="email"
                              value={member.email}
                              onChange={(e) =>
                                handleMemberChange(
                                  index,
                                  'email',
                                  e.target.value
                                )
                              }
                              placeholder="member@example.com"
                              className={
                                fieldErrors[`memberEmail_${index}`]
                                  ? 'input-error'
                                  : ''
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

                    <div className="wizard-footer">
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={handlePrevStep}
                      >
                        <ArrowLeft size={16} />
                        <span>Back</span>
                      </button>

                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={handleNextStep}
                      >
                        <span>Next: Review &amp; Submit</span>
                        <ArrowRight size={16} />
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 4: REVIEW & SUBMIT */}
                {step === 4 && (
                  <div>
                    <div className="wizard-panel-head">
                      <h2>4. Review &amp; Confirm</h2>
                      <p className="page-subtitle">
                        Double-check your details before submitting to{' '}
                        {selectedHackathon?.name}.
                      </p>
                    </div>

                    <div className="review-grid">
                      <div className="review-block">
                        <div className="review-block-head">
                          <h3>Hackathon</h3>
                          {!id && (
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => setStep(1)}
                            >
                              Edit
                            </button>
                          )}
                        </div>
                        <div className="meta-row">
                          <span className="meta-label">Event</span>
                          <span className="meta-value">
                            {selectedHackathon?.name}
                          </span>
                        </div>
                        <div className="meta-row">
                          <span className="meta-label">Location</span>
                          <span className="meta-value">
                            {selectedHackathon?.location}
                          </span>
                        </div>
                      </div>

                      <div className="review-block">
                        <div className="review-block-head">
                          <h3>Team &amp; Leader</h3>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => setStep(2)}
                          >
                            Edit
                          </button>
                        </div>
                        <div className="meta-row">
                          <span className="meta-label">Team Name</span>
                          <span className="meta-value">{teamName.trim()}</span>
                        </div>
                        <div className="meta-row">
                          <span className="meta-label">Leader</span>
                          <span className="meta-value">
                            {leaderName.trim()} ({leaderEmail.trim()})
                          </span>
                        </div>
                      </div>

                      <div className="review-block">
                        <div className="review-block-head">
                          <h3>Squad Roster ({allMembersPreview.length})</h3>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => setStep(3)}
                          >
                            Edit
                          </button>
                        </div>
                        <ul className="review-members-list">
                          {allMembersPreview.map((member, idx) => (
                            <li key={idx}>
                              <span>
                                <strong>{member.memberName}</strong> &mdash;{' '}
                                {member.email}
                              </span>
                              {member.isLeader && (
                                <span className="badge badge-info">Leader</span>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="wizard-footer">
                      <button
                        type="button"
                        className="btn btn-secondary"
                        disabled={submitting}
                        onClick={handlePrevStep}
                      >
                        <ArrowLeft size={16} />
                        <span>Back</span>
                      </button>

                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={deadlinePassed || submitting}
                      >
                        <Check size={16} />
                        <span>
                          {submitting
                            ? 'Submitting Registration...'
                            : 'Submit Registration'}
                        </span>
                      </button>
                    </div>
                  </div>
                )}
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default TeamRegistrationPage;
