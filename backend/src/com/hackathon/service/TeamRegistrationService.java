package com.hackathon.service;

import com.hackathon.dao.HackathonDAO;
import com.hackathon.dao.TeamDAO;
import com.hackathon.model.Hackathon;
import com.hackathon.model.Team;
import com.hackathon.model.TeamMember;
import java.sql.SQLException;
import java.sql.SQLIntegrityConstraintViolationException;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.regex.Pattern;

/**
 * Validates team registration business rules and saves team + members transactionally.
 */
public class TeamRegistrationService {

    private static final Pattern EMAIL_PATTERN =
        Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");

    private final HackathonDAO hackathonDAO = new HackathonDAO();
    private final TeamDAO teamDAO = new TeamDAO();

    public Team registerTeam(Team input) throws SQLException {
        if (input == null || input.getHackathonId() <= 0) {
            throw new ValidationException(400, "A valid hackathonId is required.");
        }

        Hackathon hackathon = hackathonDAO.findById(input.getHackathonId());
        if (hackathon == null) {
            throw new ValidationException(404, "Selected hackathon was not found.");
        }

        String teamName = trimToEmpty(input.getTeamName());
        String leaderName = trimToEmpty(input.getLeaderName());
        String leaderEmail = trimToEmpty(input.getLeaderEmail());

        if (teamName.isEmpty()) {
            throw new ValidationException(400, "Team name is required.");
        }
        if (leaderName.isEmpty()) {
            throw new ValidationException(400, "Team leader name is required.");
        }
        if (leaderEmail.isEmpty() || !EMAIL_PATTERN.matcher(leaderEmail).matches()) {
            throw new ValidationException(400, "A valid team leader email is required.");
        }

        LocalDate deadline = LocalDate.parse(hackathon.getRegistrationDeadline());
        if (LocalDate.now().isAfter(deadline)) {
            throw new ValidationException(
                400,
                "Registration deadline has passed for this hackathon."
            );
        }

        List<TeamMember> normalizedMembers = normalizeAndValidateMembers(
            input.getMembers(),
            leaderName,
            leaderEmail,
            hackathon.getMaxTeamSize()
        );

        if (teamDAO.existsByHackathonAndTeamName(hackathon.getHackathonId(), teamName)) {
            throw new ValidationException(
                409,
                "A team with this name is already registered for this hackathon."
            );
        }

        Team teamToSave = new Team();
        teamToSave.setHackathonId(hackathon.getHackathonId());
        teamToSave.setTeamName(teamName);
        teamToSave.setLeaderName(leaderName);
        teamToSave.setLeaderEmail(leaderEmail);
        teamToSave.setMembers(normalizedMembers);

        try {
            return teamDAO.createTeamWithMembers(teamToSave);
        } catch (SQLIntegrityConstraintViolationException ex) {
            throw new ValidationException(
                409,
                "A team with this name is already registered for this hackathon."
            );
        }
    }

    public List<Team> getTeamsForHackathon(int hackathonId) throws SQLException {
        if (hackathonId <= 0) {
            throw new ValidationException(400, "Invalid hackathon ID.");
        }
        if (hackathonDAO.findById(hackathonId) == null) {
            throw new ValidationException(404, "Hackathon not found.");
        }
        return teamDAO.findByHackathonIdWithMembers(hackathonId);
    }

    private List<TeamMember> normalizeAndValidateMembers(
        List<TeamMember> rawMembers,
        String leaderName,
        String leaderEmail,
        int maxTeamSize
    ) {
        List<TeamMember> normalized = new ArrayList<>();
        Set<String> seenEmails = new HashSet<>();
        boolean leaderIncluded = false;

        if (rawMembers != null) {
            for (TeamMember member : rawMembers) {
                if (member == null) {
                    throw new ValidationException(400, "Invalid team member entry.");
                }
                String memberName = trimToEmpty(member.getMemberName());
                String email = trimToEmpty(member.getEmail());

                if (memberName.isEmpty()) {
                    throw new ValidationException(400, "Every team member must have a name.");
                }
                if (email.isEmpty() || !EMAIL_PATTERN.matcher(email).matches()) {
                    throw new ValidationException(400, "Invalid email address for member: " + memberName);
                }

                String normalizedEmail = email.toLowerCase();
                if (!seenEmails.add(normalizedEmail)) {
                    throw new ValidationException(
                        400,
                        "Duplicate member email addresses are not allowed in the same team."
                    );
                }
                if (normalizedEmail.equals(leaderEmail.toLowerCase())) {
                    leaderIncluded = true;
                }

                normalized.add(new TeamMember(memberName, email));
            }
        }

        // Ensure the team leader is always included as a team member
        if (!leaderIncluded) {
            normalized.add(0, new TeamMember(leaderName, leaderEmail));
        }

        if (normalized.isEmpty()) {
            throw new ValidationException(400, "A team must have at least one member.");
        }
        if (normalized.size() > maxTeamSize) {
            throw new ValidationException(
                400,
                "Team size (" + normalized.size() + ") exceeds maximum allowed (" + maxTeamSize + ")."
            );
        }

        return normalized;
    }

    private static String trimToEmpty(String value) {
        return value == null ? "" : value.trim();
    }
}
