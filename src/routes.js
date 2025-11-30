import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { Navigate, useRoutes } from 'react-router-dom';

// --- Global Data Slices (Kept as requested) ---
import { selectUser, selectEmployee } from './features/reduxGlobal'; 
import { selectSessionUser } from './features/session/sessionSlice'; 

// --- Main Components ---
import App from './App';
import Login from './Login';
import AuthGuard from './AuthGuard'; // Now handles all loading/guards

// --- Pages ---
import Home from './home';
import { default as EProfile } from './Pages/Hr/EmployeeProfile';
import Leaves from './Pages/Hr/Leaves';
import Timecards from './Pages/Tms/Timecards';
import ChangeShifts from './Pages/Tms/ChangeShifts';
import ChangeRestdays from './Pages/Tms/ChangeRestdays';
import OTAuthorizations from './Pages/Tms/OTAuthorizations';


// ----------------------------------------------------------------------

export default function Router() {
    
    // --- 1. HOOKS: PROFILE DATA ACCESS (REQUIRED for Home.js) ---
    // All these selectors are kept here unconditionally.
    const user = useSelector(selectUser); 
    const profile = useSelector(selectEmployee); 
    const sessionUser = useSelector(selectSessionUser); 

    // Data Consolidation (Must be a Hook call - KEPT)
    const profileData = useMemo(() => ({
        eProfile: {
            ...user, 
            ...profile, 
            EmployeeID: user?.EmployeeID || profile?.EmployeeID || sessionUser?.EmployeeID
        }
    }), [user, profile, sessionUser]);


    // ----------------------------------------------------------------------
    // 2. ROUTE CONFIGURATION
    // ----------------------------------------------------------------------
    const routes = useRoutes([
        {
            path: '/',
            element: <AuthGuard><App /></AuthGuard>, // AuthGuard protects the entire App layout
            
            children: [
                { element: <Navigate to="/home" />, index: true },
                
                // Pass profileData to components
                { path: 'home', element: <Home data={ profileData } /> },
                { path: 'eprofile', element: <EProfile Active={true} eProfile={profileData.eProfile} eMode='EditRecord' /> },
                
                // Nested Routes (HR)
                { path: 'hr', children: [
                    { element: <Navigate to="/hr/leaves" />, index: true },
                    { path: 'leaves', element: <Leaves eProfile={ profileData.eProfile } /> },
                ]},
                
                // Nested Routes (TMS)
                { path: 'tms', children: [
                    { element: <Navigate to="/tms/timecards" />, index: true },
                    { path: 'timecards', element: <Timecards eProfile={ profileData.eProfile } /> },
                    { path: 'change-shifts', element: <ChangeShifts eProfile={profileData.eProfile} /> },
                    { path: 'change-restdays', element: <ChangeRestdays eProfile={profileData.eProfile} /> },
                    { path: 'o.t-authorizations', element: <OTAuthorizations eProfile={profileData.eProfile} type='std' /> },
                ]}, 
            ], 
        },

        // Unauthenticated Routes
        { path: 'login', element: <Login /> },
        // { path: 'logoff', //element: <LogoffPage /> 
        { path: 'logoff', element: <Navigate to="/login" replace />},

        // Fallback
        { path: '*', element: <Navigate to="/404" replace /> },
    ]);

    return routes;
}