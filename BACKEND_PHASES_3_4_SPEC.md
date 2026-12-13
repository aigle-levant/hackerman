# Backend Implementation Guide — Phases 3 & 4 (H4CKERMAN)

**Target Agent Objective:**  
Implement **Phase 3 (JDBC Connectivity)** and **Phase 4 (Models, DAOs, Services, Jakarta Servlet REST APIs, CORS, and Tomcat Deployment)** inside `d:\2026178027\hackerman\backend\`.

The MySQL database (`hackathon_db`) and the React + Vite frontend (`frontend/`) are **already implemented**. Your backend must match the exact contracts below so the existing frontend works without modification.

---

## 1. Non-Negotiable Rules & Constraints

1. **Allowed Stack Only:**
   - **Java 21** (installed at `C:\Program Files\Eclipse Adoptium\jdk-21.0.3.9-hotspot`; also JDK 17 is installed).
     - *Warning:* Default `java` / `javac` on system `PATH` points to Java 8. Always prepend JDK 21 `bin` in PowerShell before running `javac`, `java`, or `jar`.
   - **Plain Jakarta Servlets** (`jakarta.servlet.*` — Tomcat 10.1 / Jakarta EE 6.0).
   - **Plain JDBC** (`java.sql.*`, `PreparedStatement`, `try-with-resources`, manual transactions).
   - **Gson** (`backend/web/WEB-INF/lib/gson-2.13.2.jar` — already present).
   - **MySQL Connector/J** (`backend/web/WEB-INF/lib/mysql-connector-j-26.10.0.jar` — already present).
   - **Compile-time Servlet API:** `C:\Program Files (x86)\Apache Software Foundation\Tomcat 10.1\lib\servlet-api.jar` (pass via `javac -cp`, **never** copy into `backend/web/WEB-INF/lib/`).
2. **Strictly Prohibited:**
   - Do **NOT** use Spring, Spring Boot, Hibernate, JPA, Spring Data, Maven, Gradle, or JAX-RS.
3. **Scope Boundaries:**
   - Do **NOT** modify `frontend/` or `database/schema.sql`.
   - Do **NOT** hardcode real MySQL or Admin passwords in committed Java source code.
   - Complete and verify **Phase 3** before moving to **Phase 4**.

---

## 2. Existing Project Layout

```text
d:\2026178027\hackerman\
├── backend\
│   ├── src\com\hackathon\
│   │   ├── db\
│   │   ├── model\
│   │   ├── dao\
│   │   ├── service\
│   │   └── servlet\
│   │       └── HealthServlet.java        (existing: GET /api/health)
│   ├── web\WEB-INF\
│   │   ├── web.xml                       (Jakarta EE 6.0)
│   │   ├── classes\                      (compiled .class output)
│   │   └── lib\
│   │       ├── gson-2.13.2.jar
│   │       └── mysql-connector-j-26.10.0.jar
│   └── build\                            (hackathon.war output)
├── database\
│   ├── schema.sql                        (already executed)
│   └── sample_data.sql                   (already executed)
└── frontend\                             (React app calling http://localhost:8080/hackathon)
```

---

## 3. Database Schema (`hackathon_db`)

Already created in MySQL 8.0:

- **`hackathons`**
  - `hackathon_id` (`INT` PK AI)
  - `name` (`VARCHAR(150)`)
  - `description` (`TEXT`)
  - `location` (`VARCHAR(200)`)
  - `start_date` (`DATE`)
  - `end_date` (`DATE`)
  - `registration_deadline` (`DATE`)
  - `max_team_size` (`INT`)
- **`teams`**
  - `team_id` (`INT` PK AI)
  - `hackathon_id` (`INT` FK → `hackathons.hackathon_id`)
  - `team_name` (`VARCHAR(150)`)
  - `leader_name` (`VARCHAR(100)`)
  - `leader_email` (`VARCHAR(150)`)
  - `registered_at` (`TIMESTAMP`, default `CURRENT_TIMESTAMP`)
  - Unique constraint: `uq_hackathon_team_name (hackathon_id, team_name)`
- **`team_members`**
  - `member_id` (`INT` PK AI)
  - `team_id` (`INT` FK → `teams.team_id`)
  - `member_name` (`VARCHAR(100)`)
  - `email` (`VARCHAR(150)`)

---

## 4. Configuration & Secrets Strategy (Windows + Tomcat Friendly)

On Windows, Apache Tomcat started as a Windows Service does **not** automatically inherit variables set inside a temporary PowerShell window. To make configuration reliable in both CLI tests and Tomcat:

1. Create a helper `com.hackathon.db.AppConfig` (or handle inside `DBConnection` / `AdminAuthService`) that checks in order:
   1. Environment variables (`System.getenv(...)`)
   2. A gitignored properties file `backend/web/WEB-INF/config.properties` (loaded via `ServletContext` or classpath / `WEB-INF/classes/config.properties`).
2. Add `config.properties` to `.gitignore` and commit a template `backend/config.example.properties` showing:
   ```properties
   db.url=jdbc:mysql://localhost:3306/hackathon_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
   db.user=root
   db.password=YOUR_MYSQL_PASSWORD
   admin.username=admin
   admin.password=CHANGE_THIS_PASSWORD
   frontend.origin=http://localhost:5173
   ```
3. Fail fast with a clear `IllegalStateException` / `SQLException` message if `db.password` or `admin.password` is not configured.

---

## 5. Phase 3: JDBC Layer (`com.hackathon.db`)

### Files to Create
1. `backend/src/com/hackathon/db/DBConnection.java`
   - Load driver explicitly: `Class.forName("com.mysql.cj.jdbc.Driver");`
   - Method: `public static Connection getConnection() throws SQLException` using `DriverManager.getConnection(url, user, password)`.
2. `backend/src/com/hackathon/db/DBConnectionTest.java`
   - `main(String[] args)` method that opens a connection using `try-with-resources`, runs `SELECT hackathon_id, name, registration_deadline FROM hackathons ORDER BY hackathon_id`, and prints each row to `System.out`.

### Phase 3 Verification Command (PowerShell)
```powershell
$env:PATH = "C:\Program Files\Eclipse Adoptium\jdk-21.0.3.9-hotspot\bin;$env:PATH"
javac -cp "backend\web\WEB-INF\lib\*" -d "backend\web\WEB-INF\classes" backend\src\com\hackathon\db\*.java
java -cp "backend\web\WEB-INF\classes;backend\web\WEB-INF\lib\*" com.hackathon.db.DBConnectionTest
```
**Gate:** Do not start Phase 4 until `DBConnectionTest` prints the 5 rows from `hackathons`.

---

## 6. Phase 4: Backend Architecture & File Inventory

### File List to Create

| Layer | File (`backend/src/com/hackathon/...`) | Responsibility |
| :--- | :--- | :--- |
| **model** | `model/Hackathon.java` | POJO for `hackathons` |
| **model** | `model/TeamMember.java` | POJO for `team_members` |
| **model** | `model/Team.java` | POJO for `teams` + `List<TeamMember> members` |
| **dao** | `dao/HackathonDAO.java` | `findAll()`, `findById(int id)` |
| **dao** | `dao/TeamDAO.java` | `existsByHackathonAndTeamName(...)`, `createTeamWithMembers(...)` (transactional), `findByHackathonIdWithMembers(...)` |
| **service** | `service/ValidationException.java` | Custom runtime/checked exception carrying HTTP status (`400`, `404`, `409`) |
| **service** | `service/HackathonService.java` | Lists/gets hackathons |
| **service** | `service/TeamRegistrationService.java` | Business rules, normalization, and validation |
| **service** | `service/AdminAuthService.java` | Verifies admin credentials |
| **servlet** | `servlet/CorsFilter.java` | `@WebFilter("/api/*")` CORS + preflight `OPTIONS` |
| **servlet** | `servlet/JsonUtil.java` | Shared Gson instance, request body reader, JSON response writer |
| **servlet** | `servlet/HackathonServlet.java` | `@WebServlet("/api/hackathons/*")` |
| **servlet** | `servlet/TeamRegistrationServlet.java` | `@WebServlet("/api/teams/register")` |
| **servlet** | `servlet/AdminLoginServlet.java` | `@WebServlet("/api/admin/login")` |
| **servlet** | `servlet/AdminLogoutServlet.java` | `@WebServlet("/api/admin/logout")` |
| **servlet** | `servlet/AdminHackathonServlet.java` | `@WebServlet("/api/admin/hackathons/*")` |

*(Keep existing `servlet/HealthServlet.java` untouched.)*

---

### A. Exact Model Fields (Must Match Frontend JSON)

Gson serializes Java field names directly to JSON. Use these exact camelCase names and `String` dates (`YYYY-MM-DD`) so no custom date adapter is required:

1. **`Hackathon.java`**:
   - `int hackathonId`
   - `String name`
   - `String description`
   - `String location`
   - `String startDate`
   - `String endDate`
   - `String registrationDeadline`
   - `int maxTeamSize`
2. **`TeamMember.java`**:
   - `int memberId`
   - `int teamId`
   - `String memberName`
   - `String email`
3. **`Team.java`**:
   - `int teamId`
   - `int hackathonId`
   - `String teamName`
   - `String leaderName`
   - `String leaderEmail`
   - `String registeredAt`
   - `List<TeamMember> members`

---

### B. DAO Implementation Rules

Use `PreparedStatement` and `try-with-resources` for all `Connection`, `PreparedStatement`, and `ResultSet` objects.

- **`HackathonDAO.java`**:
  - `findAll()`: `SELECT hackathon_id, name, description, location, start_date, end_date, registration_deadline, max_team_size FROM hackathons ORDER BY start_date ASC`
  - `findById(int id)`: same columns with `WHERE hackathon_id = ?`; return `null` if not found.
- **`TeamDAO.java`**:
  - `existsByHackathonAndTeamName(int hackathonId, String teamName)`: `SELECT 1 FROM teams WHERE hackathon_id = ? AND LOWER(TRIM(team_name)) = LOWER(TRIM(?)) LIMIT 1`
  - `createTeamWithMembers(Team team)`:
    1. `conn.setAutoCommit(false)`
    2. Insert into `teams` using `Statement.RETURN_GENERATED_KEYS`, read `teamId`.
    3. Batch-insert all `team.getMembers()` into `team_members` (`team_id`, `member_name`, `email`).
    4. `conn.commit()`; on exception `conn.rollback()`; in `finally` reset `conn.setAutoCommit(true)`.
    5. Fetch or populate `registeredAt` and generated `memberId` values before returning `Team`.
  - `findByHackathonIdWithMembers(int hackathonId)`:
    - Fetch teams for `hackathon_id` ordered by `registered_at DESC, team_id DESC`, then fetch members for each team (`SELECT member_id, team_id, member_name, email FROM team_members WHERE team_id = ? ORDER BY member_id ASC`) — or use a single `JOIN` query grouped by `team_id`.

---

### C. Business Logic & Validation Rules (`TeamRegistrationService`)

Check in this order and throw `ValidationException(statusCode, message)`:

1. `team == null` or `team.getHackathonId() <= 0` → `400` `"Valid hackathonId is required."`
2. Look up hackathon via `HackathonDAO.findById(...)` → if `null`, `404` `"Hackathon not found."`
3. Mandatory trimmed fields: `teamName`, `leaderName`, `leaderEmail` must be non-blank → `400`.
4. Email regex check on `leaderEmail` → `400` `"Invalid team leader email address."`
5. Deadline check: `LocalDate.now().isAfter(LocalDate.parse(hackathon.getRegistrationDeadline()))` → `400` `"Registration deadline has passed for this hackathon."`
6. Normalize & validate `members`:
   - Start from submitted `members` (treat `null` as empty list).
   - Trim each `memberName` and `email`. Reject any entry with blank `memberName` or invalid `email` (`400`).
   - **Leader inclusion:** If no entry in `members` matches `leaderEmail` (case-insensitive), prepend `new TeamMember(leaderName, leaderEmail)`.
   - Reject duplicate emails within the same team (case-insensitive) → `400` `"Duplicate member email addresses are not allowed in the same team."`
   - Size check: must have `members.size() >= 1` and `members.size() <= hackathon.getMaxTeamSize()` → `400` `"Team size must be between 1 and " + hackathon.getMaxTeamSize() + " members."`
7. Duplicate team name check: `TeamDAO.existsByHackathonAndTeamName(...)` → `409` `"A team with this name is already registered for this hackathon."` (Also catch `SQLIntegrityConstraintViolationException` in case of race conditions and return `409`.)

---

### D. Servlet Routing, CORS, Sessions & Exact Payloads

#### 1. `CorsFilter.java` (`@WebFilter("/api/*")`)
React runs on `http://localhost:5173` and uses `fetch(..., { credentials: 'include' })`.
- Check incoming `Origin` header; if it matches `http://localhost:5173` (or `http://localhost:5174` or configured `frontend.origin`), set:
  - `Access-Control-Allow-Origin: <origin>` *(never `*` when `Allow-Credentials: true`)*
  - `Vary: Origin`
  - `Access-Control-Allow-Credentials: true`
  - `Access-Control-Allow-Methods: GET, POST, OPTIONS`
  - `Access-Control-Allow-Headers: Content-Type`
- If `"OPTIONS".equalsIgnoreCase(req.getMethod())`, set status `204` (`SC_NO_CONTENT`) and return immediately without calling `chain.doFilter(...)`.

#### 2. `HackathonServlet.java` (`@WebServlet("/api/hackathons/*")`)
- `GET /api/hackathons` (`pathInfo == null || "/".equals(pathInfo)`):
  - `200 OK` → JSON array of `Hackathon` objects.
- `GET /api/hackathons/{id}` (`pathInfo` like `"/1"`):
  - Parse integer ID (if invalid → `400` `{"error": "Invalid hackathon ID."}`).
  - If not found → `404` `{"error": "Hackathon not found."}`.
  - `200 OK` → single `Hackathon` JSON object.

#### 3. `TeamRegistrationServlet.java` (`@WebServlet("/api/teams/register")`)
- `POST`:
  - Request JSON:
    ```json
    {
      "hackathonId": 1,
      "teamName": "Code Ninjas",
      "leaderName": "Asha Rao",
      "leaderEmail": "asha@example.com",
      "members": [
        { "memberName": "Asha Rao", "email": "asha@example.com" },
        { "memberName": "Rohan Verma", "email": "rohan@example.com" }
      ]
    }
    ```
  - Success (`201 Created`):
    ```json
    {
      "message": "Team registered successfully!",
      "team": { "teamId": 1, "hackathonId": 1, "teamName": "Code Ninjas", "..." : "..." }
    }
    ```
  - Validation / DB Error (`400` / `404` / `409` / `500`):
    ```json
    { "error": "Human-readable error message" }
    ```

#### 4. Admin Auth Servlets
- **`POST /api/admin/login`** (`AdminLoginServlet`):
  - Request JSON: `{ "username": "...", "password": "..." }`
  - Missing fields → `400` `{ "error": "Username and password are required." }`
  - Invalid credentials → `401` `{ "error": "Invalid username or password." }`
  - Valid credentials:
    ```java
    HttpSession session = request.getSession(true);
    session.setAttribute("adminUser", username);
    ```
    Return `200 OK` `{ "message": "Login successful.", "username": "..." }`.
- **`POST /api/admin/logout`** (`AdminLogoutServlet`):
  - `HttpSession session = request.getSession(false); if (session != null) session.invalidate();`
  - Return `200 OK` `{ "message": "Logged out successfully." }`.

#### 5. Protected Admin Data (`@WebServlet("/api/admin/hackathons/*")`)
Every request must first verify:
```java
HttpSession session = request.getSession(false);
if (session == null || session.getAttribute("adminUser") == null) {
    JsonUtil.writeError(response, 401, "Unauthorized. Please log in as admin.");
    return;
}
```
- `GET /api/admin/hackathons` (`pathInfo == null || "/".equals(pathInfo)`):
  - `200 OK` → JSON array of `Hackathon` objects.
- `GET /api/admin/hackathons/{id}/teams` (`pathInfo` matches `^/(\d+)/teams$`):
  - If hackathon doesn't exist → `404` `{ "error": "Hackathon not found." }`.
  - If invalid path/id → `400` `{ "error": "Invalid request path." }`.
  - `200 OK`:
    ```json
    {
      "hackathonId": 1,
      "totalTeams": 1,
      "teams": [
        {
          "teamId": 1,
          "hackathonId": 1,
          "teamName": "Code Ninjas",
          "leaderName": "Asha Rao",
          "leaderEmail": "asha@example.com",
          "registeredAt": "2026-12-13 12:10:00",
          "members": [
            { "memberId": 1, "teamId": 1, "memberName": "Asha Rao", "email": "asha@example.com" }
          ]
        }
      ]
    }
    ```

---

## 7. Build, Package & Deploy (Windows PowerShell, JDK 21)

```powershell
# 1. Activate JDK 21 in the current PowerShell session
$env:PATH = "C:\Program Files\Eclipse Adoptium\jdk-21.0.3.9-hotspot\bin;$env:PATH"

# 2. Clean classes & compile all Java source files
Remove-Item -Recurse -Force "backend\web\WEB-INF\classes\*" -ErrorAction SilentlyContinue
$javaFiles = Get-ChildItem -Recurse -Path "backend\src" -Filter "*.java" | ForEach-Object { $_.FullName }
javac -cp "C:\Program Files (x86)\Apache Software Foundation\Tomcat 10.1\lib\servlet-api.jar;backend\web\WEB-INF\lib\*" -d "backend\web\WEB-INF\classes" $javaFiles

# 3. Package WAR
jar -cvf backend\build\hackathon.war -C backend\web .

# 4. Deploy WAR to Tomcat 10.1 (run PowerShell as Administrator if Program Files requires elevation)
Copy-Item "backend\build\hackathon.war" "C:\Program Files (x86)\Apache Software Foundation\Tomcat 10.1\webapps\hackathon.war" -Force
```

---

## 8. Phase 4 Verification Checklist (PowerShell)

Run after deploying `hackathon.war` and starting Tomcat:

```powershell
$base = "http://localhost:8080/hackathon"

# 1. Health & Public Endpoints
Invoke-RestMethod "$base/api/health"
Invoke-RestMethod "$base/api/hackathons"
Invoke-RestMethod "$base/api/hackathons/1"

# 2. Confirm admin endpoint rejects unauthenticated calls (expect 401)
try { Invoke-RestMethod "$base/api/admin/hackathons" } catch { $_.Exception.Response.StatusCode }

# 3. Admin login with cookie session
$session = $null
Invoke-RestMethod -Method POST -Uri "$base/api/admin/login" -ContentType "application/json" `
  -Body '{"username":"admin","password":"YOUR_ADMIN_PASSWORD"}' -SessionVariable session

# 4. Authenticated admin requests
Invoke-RestMethod -Uri "$base/api/admin/hackathons" -WebSession $session
Invoke-RestMethod -Uri "$base/api/admin/hackathons/1/teams" -WebSession $session

# 5. Team registration + validation checks
Invoke-RestMethod -Method POST -Uri "$base/api/teams/register" -ContentType "application/json" `
  -Body '{"hackathonId":1,"teamName":"Test Squad","leaderName":"Asha Rao","leaderEmail":"asha@example.com","members":[{"memberName":"Asha Rao","email":"asha@example.com"}]}'
```

Also verify negative cases:
- Duplicate team name in same hackathon → `409`
- Team size > `maxTeamSize` → `400`
- Invalid email or missing mandatory field → `400`
- Closed hackathon (`hackathonId: 5`) → `400`
- Logout (`POST /api/admin/logout`) then calling `/api/admin/hackathons` with `$session` → `401`
