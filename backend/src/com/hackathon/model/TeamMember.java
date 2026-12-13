package com.hackathon.model;

/**
 * Represents an individual member belonging to a registered team.
 */
public class TeamMember {

    private int memberId;
    private int teamId;
    private String memberName;
    private String email;

    public TeamMember() {
    }

    public TeamMember(String memberName, String email) {
        this.memberName = memberName;
        this.email = email;
    }

    public int getMemberId() {
        return memberId;
    }

    public void setMemberId(int memberId) {
        this.memberId = memberId;
    }

    public int getTeamId() {
        return teamId;
    }

    public void setTeamId(int teamId) {
        this.teamId = teamId;
    }

    public String getMemberName() {
        return memberName;
    }

    public void setMemberName(String memberName) {
        this.memberName = memberName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }
}
