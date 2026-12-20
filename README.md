InternTrack
A full-stack MERN application that helps students track internship applications in one place: stages, deadlines, notes and a progress dashboard.
Built as the practical assessment for the Software Developer Intern role at Frigga Cloud.
Repository: https://github.com/priya-ai370/interntrack.git
1. Project description
Students often apply to many internships and lose track of where each application stands and which deadlines are close. Interntrack replaces messy spreadsheets with a private, searchable tracker.
Target user: a student applying to many internships. With only one application, the main value is notes and deadlines. The dashboard and filters become more useful as the number of applications grows.
Core workflow: register or log in, add an application, move it through its stages, add notes, and check the dashboard for counts and upcoming deadlines.
2. Features and functionality
User registration and login with JWT authentication
Add, view, edit and delete internship applications (company, role, deadline, job link, location)
Five stages: Applied, Online Test, Interview, Offer, Rejected, changed from a dropdown on each application
Status history: each stage change is recorded with a date
Notes on each application (add and delete)
Search by company or role, filter by status, and pagination
Dashboard with total applications, a count per stage, and deadlines in the next 7 days with a "days left" label
Each user can only see and change their own data
Input validation on the client and the server, and consistent error messages
3. Technologies used
Layer	Technology
Frontend	React (Vite), React Router, axios, plain CSS
Backend	Node.js, Express
Database	MongoDB Atlas with Mongoose
Authentication	JSON Web Tokens, bcryptjs
Validation	express-validator
Testing	TODO Jest and Supertest (keep only if you added them)
Tools	Git and GitHub, Postman, VS Code, Code0 extension
4. Application architecture
React client (Vite, port 5173)
        |  axios with "Authorization: Bearer <token>"
        v
Express API (port 5000)
   routes -> validate -> auth middleware -> controllers -> Mongoose models
        |
        v
MongoDB Atlas (users, applications, notes)

Folder structure
interntrack/
├── client/
│   └── src/
│       ├── api/          axios instance and error helper
│       ├── context/      AuthContext (login state)
│       ├── components/   Navbar, ProtectedRoute, ApplicationForm
│       ├── pages/        Login, Register, Dashboard, Applications, ApplicationDetail
│       └── utils/        shared constants and date helpers
└── server/
    ├── config/           database connection
    ├── models/           User, Application, Note
    ├── middleware/       auth, validate, errorHandler
    ├── controllers/      auth, application, note logic
    ├── routes/           URL to controller mapping
    └── server.js         app setup and startup
Data model
User: name, email (unique), password (hashed, hidden from queries)
Application: user, company, role, status, appliedDate, deadline, link, location, statusHistory
Note: application, user, text
Design decisions
Every query is filtered by the logged-in user's id, and another user's record returns 404.
The allowed statuses are defined once on the server and validated there.
All errors pass through one error handler so responses share the same format.
API reference
Method	Endpoint	Description
POST	/api/auth/register	Create an account
POST	/api/auth/login	Log in and receive a token
GET	/api/auth/me	Current user
GET	/api/applications	List with status, search and page query parameters
POST	/api/applications	Create an application
GET	/api/applications/:id	Get one application
PUT	/api/applications/:id	Update an application
DELETE	/api/applications/:id	Delete an application and its notes
GET	/api/applications/stats	Counts per status and deadlines in the next 7 days
GET	/api/applications/:id/notes	List notes
POST	/api/applications/:id/notes	Add a note
DELETE	/api/notes/:id	Delete a note
All routes except register, login and the health check need a Bearer token.
5. Setup and installation
Requirements: Node.js (LTS), npm, Git, and a MongoDB Atlas account (a free cluster is enough).
bash
git clone https://github.com/priya-ai370/interntrack.git
cd interntrack

Server
bash
cd server
npm install
Create `server/.env` from the example file:
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/interntrack?retryWrites=true&w=majority
JWT_SECRET=use_a_long_random_string
CLIENT_URL=http://localhost:5173
In Atlas, create a database user, and under Network Access allow your IP address.
Client
bash
cd client
npm install

Create `client/.env`:

VITE_API_URL=http://localhost:5000/api

6. Running the application
Use two terminals.
\bash
# terminal 1
cd server
npm run dev
bash
# terminal 2
cd client
npm run dev

Open http://localhost:5173, register an account, and add your first application.
Quick check that the API is running: http://localhost:5000/api/health
Testing
Manual testing of the main workflows: register, login, add, edit, change status, add and delete notes, search and filter, dashboard, logout.
8. AI development experience: how I used Code0
TODO Write this in your own words, based on what really happened. Include:
Which Code0 features or agents you used (chat, Security Reviewer, Bug Hunter, Test Writer, PR Reviewer) and in which mode.
How it helped you.
What you verified yourself, and where you disagreed with it or changed its output.
Anything it got wrong or could not do, and what you learned.
Be honest. A real description with one rejected suggestion is more convincing than a perfect one.
I also used a general AI assistant (Claude) for planning, scaffolding and debugging explanations. TODO Keep this sentence only if it is true, and describe how you checked its output.
9. Specific Code0 tasks
.
Task1: Getting Code0 running and understanding server.js
Prompt: "Explain what this server.js does line by line."
Setup problem: The chat kept saying "Not logged in" because it was using the Claude Code provider, which had no login. I switched the provider to OpenRouter in the CodeZero provider menu, and the chat started working.
How Code0 helped: It read server.js and explained each line: loading .env, CORS with CLIENT_URL, JSON parsing, the health route, mounting the three route files, the 404 handler, the error handler, the start() function, the require.main === module check, and exporting app.
Outcome: It confirmed why server.js exports app without listening on import, which is what makes Supertest testing possible.
Activity 2: Authentication explanation and security review
Prompt: "Explain how authentication works in this repository, from the register request in the React client to the protected API routes on the server. Name the files involved and list any security weaknesses."
How Code0 helped: It traced the flow through AuthContext.jsx, the auth routes, the controller and middleware/auth.js, and listed nine weaknesses.
What I verified myself: I checked each claim against my code. It was right that the token is kept in localStorage, that login has no rate limiting, and that the password minimum is only 6 characters. It was wrong or unsupported on password hashing (User.js uses bcrypt), on validation (routes/auth.js uses express-validator), and on CORS (only one origin is allowed). The CSRF warning doesn't apply while the token travels in an Authorization header. Code0's first answer said several things were "not shown", which suggests it hadn't read all the files. In a later message, after reading more, it correctly mentioned bcrypt and express-validator.
What I changed or rejected:I rejected moving the token to httpOnly cookies, because it needs CSRF protection too, and I listed it as a known limitation instead.
Activity 3: Refactoring a shared helper
Prompt: I asked Code0 to move findOwned out of applicationController.js into server/utils/findOwned.js, update both controllers, change no behavior, edit only those files, and run no commands.
How Code0 helped: It created utils/findOwned.js and changed the imports in applicationController.js and noteController.js. It asked for permission before each write, and I read the diff before allowing it.
What I verified myself: Code0's summary said it removed exports.findOwned = findOwned; and also that it preserved it. I checked with Select-String -Pattern "findOwned" and found a leftover wrapper at lines 11 and 12 of applicationController.js that nothing uses any more. I also read utils/findOwned.js and confirmed the logic is unchanged: it looks up by both _id and user, and throws a 404 error if nothing is found.
What I changed or rejected: I removed the unused wrapper.
Outcome: findOwned lives in one shared helper, and both controllers import it from there, which reduces coupling between them.
Bugs found and fixed during development
MongoDB Atlas authentication failure: the connection string used the wrong database user password. Fixed by resetting the database user and updating the environment file.
Missing module error: a route file name did not match its import. Fixed by renaming it.
Empty middleware files caused Express to receive an object instead of a function. Fixed by adding the code.
Mongoose "Cannot overwrite model" error: one import used a different letter case for the same model file. Fixed by using one exact name, which also matters on case-sensitive systems such as Linux.
Registration failed with "next is not a function": the async pre-save hook no longer receives `next` in this Mongoose version. Fixed by removing it.
Dashboard deadlines: clarified the wording and corrected the query to start from the beginning of today.
Environment files and `node_modules` were committed by mistake. Fixed by adding `.gitignore` files, untracking them, and rotating the exposed secrets.
Known limitations
The JWT is stored in localStorage and cannot be revoked before it expires (7 days). httpOnly cookies and refresh tokens would be safer.
No rate limiting on login. TODO Remove this line if you add it.
Search uses a regular expression, which will not scale to very large data sets. A text index would be better.
Deleting an application and its notes happens in two steps, not in one transaction.
The list of statuses is defined in both the client and the server.
Updating an application requires company and role in the request body.
No email verification or password reset.
Future improvements
Rate limiting and security headers
A dedicated endpoint to change status only
Kanban board view
Email or calendar reminders for deadlines
Docker setup and CI for tests
Author
Lakshmi Priya Layagrahi
GitHub: https://github.com/priya-ai370
