# Copilot Instructions for HR24-Connect

## Project Overview
HR24-Connect is a full-stack HR portal application built with React (frontend) and Express.js (backend). It uses Redux for state management, MySQL for persistence, Redis for sessions, and integrates with external services like SMS and PDF generation. The app manages employee records, time management, leave processing, and administrative functions.

## Architecture

### Tech Stack
- **Frontend**: React 18 with Redux Toolkit, Material-UI (MUI), React Router
- **Backend**: Express.js with MySQL2, Redis, Socket.io
- **Database**: MySQL (port configurable, default: localhost)
- **Cache**: Redis (port 6381, configurable)
- **Dev Tools**: Multer (file uploads), Dayjs (date handling), bcryptjs (password hashing), xlsx (Excel export)

### Directory Structure
- **`src/`**: React frontend code
  - **`features/`**: Redux slices organized by domain (users/, hr/, tms/, sms/)
  - **`Pages/`**: Route page components (Adm/, Hr/, Tms/, Pms/)
  - **`api/`**: Axios client, API utilities, PDF generation, validation functions
  - **`components/`**: Reusable React components (forms, modals, charts, nav)
  - **`css/`**: Global and feature-specific styles
- **`src/server/`**: Express backend (6500+ lines)
  - Single `index.js` file with all routes (pattern: monolithic backend)
  - Database connection pool, session management, authentication
- **`public/`**: Static frontend assets
- **`redis/`**: Redis configuration files

## Data Flow & Integration Points

### Authentication Flow
1. User logs in via `/api-eportal/userAuthentication/validate` endpoint
2. Backend validates credentials against MySQL, creates session in Redis
3. Session stored with 1-hour TTL (configurable in `.env`)
4. Frontend dispatches `authenticateUser`, `fetchUserPrivileges`, `fetchSystemPrivileges` thunks
5. Redux stores auth state in `userAuthentication` slice
6. Authorization gates pages based on `systemPrivileges` and `recordLevelRights`

### Data Fetching Pattern
- All data fetching uses Redux async thunks (e.g., `fetchEmployees`, `fetchLeaves`)
- Thunks call Express endpoints via Axios (baseURL: `http://localhost:3500`)
- Express queries MySQL and returns results
- Results cached in Redux slices with loading/error states
- Example thunk in `src/features/users/authsSlice.js` includes progress tracking

### State Management
- **Redux Slices**: `src/features/` organized by domain
  - `users/`: authsSlice, usersSlice, userGroupsSlice, userPrivilegesSlice
  - `hr/`: employeesSlice, departmentsSlice, leavesSlice, shiftsSlice
  - `tms/`: timecardsSlice, otAuthorizationsSlice, changeShiftsSlice
  - `session/`: sessionSlice for global session data
  - `reduxGlobal`: User and Employee context (see `selectUser`, `selectEmployee`)
- **Selector Pattern**: Selectors export both state and status (e.g., `employeeData`, `employeeStatus`)

### API Endpoint Convention
- Base URL: `http://localhost:3500`
- Pattern: `/api-eportal/{module}/{resource}/{action}`
- Example routes:
  - `GET /api-eportal/userAuthentication/validate` - login validation
  - `GET /api-eportal/users` - list all users
  - `POST /api-eportal/users/:mode/:id` - create/update user
  - `GET /api-eportal/employees` - list employees (implied pattern)

## Critical Developer Workflows

### Startup
```powershell
npm start  # Runs 3 parallel services:
           # 1. Redis server (port 6381)
           # 2. Express backend (port 3500 or REACT_APP_PORT_EXPRESS)
           # 3. React dev server (port 3125, not default 3000 due to cross-env)
```

### Build & Deployment
```powershell
npm run build     # Creates optimized bundle in /build
npm run test      # Jest test runner (create React app default)
```

### Database & Session
- **MySQL Connection**: Pool-based (connectionLimit: 10) for concurrent requests
- **Redis**: Stores express-session data, runs locally on port 6381
- **Configuration**: Use `.env` file (loaded via dotenv in server)

## Key Patterns & Conventions

### Redux Thunks
Thunks include progress tracking via `onDownloadProgress`:
```javascript
export const fetchUserPrivileges = createAsyncThunk(
  "userAuthentication/fetchUserPrivileges",
  async ({GrpCode, setfetchProgressValue}) => {
    const configProgress = {
      onDownloadProgress: progressEvent => {
        const total = parseFloat(progressEvent.event.target.getResponseHeader('Content-Length'));
        const percentCompleted = Math.round((current / total) * 100);
        setfetchProgressValue(percentCompleted); // Pass progress to parent component
      }
    };
    return await Axios.get(`/api-eportal/...`, configProgress).then(res => res.data);
  }
);
```

### Component Usage Pattern
- Use `useDispatch` to trigger thunks in `useEffect`
- Use `useSelector` with exported selectors to read state and status
- Handle loading/error states from redux (e.g., `employeeStatus === 'loading'`)

### File Uploads
- Use `InputFileUpload` component from `src/api/functions.js`
- Multer handles file storage on backend (multipart form data)
- Route: `POST /api-eportal/upload` with `storageMu.array('files')`

### Password Handling
- Passwords hashed with bcryptjs (saltRounds: 10)
- Change password route: `POST /api-eportal/users/changepassword/:id`
- Password validation: `GET /api-eportal/userAuthentication/validatePwd`

### Excel Export
- Use `exportExcel(filteredList, fileName)` from `src/api/functions.js`
- Uses `xlsx` library to create and download Excel files

### PDF Generation
- Use `generatePdf` from `src/api/generatePdf.js`
- Route: `POST /api-eportal/generatePdf` with HTML content
- Rendered via `@react-pdf/renderer`

## Important Notes

### Monolithic Backend
- **Single file pattern**: All routes in `src/server/index.js` (6500+ lines)
- To add new routes: append to end of file or find similar pattern and duplicate
- No modular route files; search existing patterns before creating new functionality

### Session Management
- Uses `express-session` + Redis store (TTL: 3600s = 1 hour)
- Session middleware at: `app.use(session({...}))`
- Authentication middleware: `authenticate(req, res, next)` checks `req.session.user`

### CORS Configuration
- Allowed origins: `REACT_APP_PUBLIC_URL` and `http://localhost:3125`
- Update `corsOptions` in backend if adding new frontend domains

### Environment Variables
- Frontend: `REACT_APP_*` prefix (loaded by Create React App)
- Backend: Standard `process.env.*` (loaded via dotenv)
- Key vars: `REACT_APP_PORT_EXPRESS`, `REACT_APP_NODE_ENV`, `REACT_APP_PUBLIC_URL`, `SESSION_SECRET`

### Date Handling
- Use `dayjs` with `customParseFormat` plugin (not moment.js alone)
- Parse local dates without UTC drift: `dayjs('YYYY-MM-DD', 'YYYY-MM-DD', true)`
- Backend uses `dayjs` with `utc` and `isSameOrBefore` plugins

### Timezone Handling
- Device ID cookie (`device_id`) ensures consistent tracking
- Session respects server timezone; no explicit client-side timezone conversion found

## Common Pitfalls

1. **Port conflicts**: Ensure ports 3125 (React), 3500 (Express), 6381 (Redis) are available
2. **CORS issues**: Add domain to `corsOptions` in backend if adding new frontend URL
3. **Session TTL**: Redux state ≠ session state; logout clears both separately
4. **MySQL pool**: Connections limited to 10; monitor for connection exhaustion
5. **Redux state**: Always check `*Status` selector before accessing data (may be 'loading')

## File References for Patterns
- **Redux thunks**: `src/features/users/authsSlice.js`, `src/features/hr/employeesSlice.js`
- **Component + Redux**: `src/Pages/Hr/EmployeeProfile.js`, `src/Pages/Adm/Users.js`
- **File handling**: `src/api/functions.js` (uploadFile, IDGenerator, ModalDisplay patterns)
- **Server routes**: `src/server/index.js` (authentication, file upload, data fetching examples)
- **Store config**: `src/store.js` (all reducer imports)
