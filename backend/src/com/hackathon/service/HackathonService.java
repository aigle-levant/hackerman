package com.hackathon.service;

import com.hackathon.dao.HackathonDAO;
import com.hackathon.model.Hackathon;
import java.sql.SQLException;
import java.util.List;

/**
 * Service layer for retrieving hackathons.
 */
public class HackathonService {

    private final HackathonDAO hackathonDAO = new HackathonDAO();

    public List<Hackathon> getAllHackathons() throws SQLException {
        return hackathonDAO.findAll();
    }

    public Hackathon getHackathonById(int hackathonId) throws SQLException {
        if (hackathonId <= 0) {
            throw new ValidationException(400, "Invalid hackathon ID.");
        }
        Hackathon hackathon = hackathonDAO.findById(hackathonId);
        if (hackathon == null) {
            throw new ValidationException(404, "Hackathon not found.");
        }
        return hackathon;
    }
}
