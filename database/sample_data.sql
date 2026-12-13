-- Hackathon Management System - Sample Data
-- Includes upcoming hackathons (open for registration) and one past-deadline hackathon (for validation testing).

USE hackathon_db;

INSERT INTO hackathons (
    name,
    description,
    location,
    start_date,
    end_date,
    registration_deadline,
    max_team_size
) VALUES
(
    'EY Techathon 7.0',
    'EY national hackathon focused on building voice-first AI solutions that understand Indian languages, accents and everyday situations. Participants can choose missions focused on citizens, workers or businesses.',
    'Online - India',
    '2026-12-08',
    '2027-01-17',
    '2027-01-15',
    5
),
(
    'ATLAS Hackathon 2026: Prompt to Product',
    'A national hackathon organized by ATLAS SkillTech University for Grade 11 and 12 students. Teams use AI and technology to convert real-world problem statements into working prototypes in a 24-hour challenge.',
    'Online - India',
    '2026-12-19',
    '2026-12-19',
    '2026-12-16',
    3
),
(
    'GreenTech Sustainability Challenge',
    'Create software and IoT solutions focused on clean energy, smart waste management, and climate resilience.',
    'Online (Virtual)',
    '2027-03-06',
    '2027-03-08',
    '2027-02-28',
    5
),
(
    'HealthCare Data & Diagnostics Jam',
    'Collaborate on patient-friendly healthcare portals, triage workflows, and medical data visualization.',
    'Pune BioMed Center',
    '2027-04-02',
    '2027-04-04',
    '2027-03-25',
    4
),
(
    'Autumn CodeFest 2026 (Closed)',
    'Past hackathon kept in the database to verify that registrations are blocked after the registration deadline.',
    'Chennai Auditorium',
    '2026-11-20',
    '2026-11-22',
    '2026-11-10',
    4
);
