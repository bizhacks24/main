import { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

// --- Session Slice Imports ---
import { 
    checkServerSession, 
    selectIsAuthenticated, 
    selectSessionStatus,
    selectSessionUser 
} from './features/session/sessionSlice'; 

// --- Profile Data Imports ---
import { fetchProfile } from './features/hr/employeesSlice'; 
import { selectEmployee, setEmployee, setUser } from './features/reduxGlobal'; 

// --- UI Component ---
import LoadingScreen from './LoadingScreen'; 

// ----------------------------------------------------------------------

const AuthGuard = ({ children }) => {
    
    const dispatch = useDispatch();
    const navigate = useNavigate();
    
    // --- Redux Selectors (Unconditional Hook Calls) ---
    const isAuthenticated = useSelector(selectIsAuthenticated);
    const sessionStatus = useSelector(selectSessionStatus);    
    const sessionUser = useSelector(selectSessionUser);         
    const profile = useSelector(selectEmployee);                
    
    // --- Local State for Staged Checking (The Fix for Double Execution) ---
    const [checkedSession, setCheckedSession] = useState(false);
    const [checkedProfile, setCheckedProfile] = useState(false);


    // ----------------------------------------------------------------------
    // STAGE 1 LOGIC: Check Server Session 🚀
    // ----------------------------------------------------------------------
    const checkSession = useCallback(async () => {
        // Only run if the initial state is 'idle'
        if (sessionStatus === 'idle') { 
            try {
                await dispatch(checkServerSession()).unwrap(); 
            } catch (error) {
                console.error("AuthGuard: Session check failed. Redirecting.");
                navigate('/login', { replace: true });
            } finally {
                // CRITICAL FIX: Set the flag AFTER the async operation completes
                setCheckedSession(true); 
            }
        }
    }, [dispatch, navigate, sessionStatus]);


    // Effect to trigger STAGE 1 (Session Check)
    useEffect(() => {
        // Condition 1: If session is idle AND we haven't already completed a check
        if (sessionStatus === 'idle' && !checkedSession) {
            checkSession();
        } 
        
        // Safety: If Redux status is already succeeded, mark this stage as checked.
        if (sessionStatus === 'succeeded') {
            setCheckedSession(true);
        }

    // Dependencies: checkSession (from useCallback), sessionStatus, checkedSession
    }, [checkSession, sessionStatus, checkedSession]); 


    // ----------------------------------------------------------------------
    // STAGE 2 LOGIC: Fetch Detailed Profile Data 💾
    // ----------------------------------------------------------------------
    useEffect(() => {
        const userId = sessionUser?.EmployeeID;

        // Condition 1: Session succeeded
        // Condition 2: User ID available
        // Condition 3: Profile data is missing
        // Condition 4: We haven't completed the profile check (to prevent double-dispatch)
        if (
            sessionStatus === 'succeeded' && 
            userId && 
            !profile?.EmployeeID && 
            !checkedProfile
        ) {
            
            console.log("AuthGuard: Session valid. Dispatching detailed profile fetch for ID:", userId);

            dispatch(fetchProfile({ Id: userId })) 
                .unwrap()
                .then(result => {
                    dispatch(setEmployee(result)); 
                    dispatch(setUser(result)); 
                })
                .catch(err => {
                    console.warn('Error fetching detailed profile. Redirecting to login.', err);
                    navigate('/login', { replace: true });
                })
                .finally(() => {
                    // Set the flag AFTER the profile fetch resolves
                    setCheckedProfile(true); 
                });
        }
        
        // Safety: If profile data is already in Redux, mark the stage as complete to allow render.
        if (profile?.EmployeeID) {
            setCheckedProfile(true);
        }

    }, [sessionStatus, sessionUser, profile, checkedProfile, dispatch, navigate]);


    // ----------------------------------------------------------------------
    // 3. RENDER LOGIC
    // ----------------------------------------------------------------------

    // If any stage is loading, show the spinner.
    const isLoading = sessionStatus === 'loading' || !checkedSession || !checkedProfile;
    
    if (isLoading) {
        return <LoadingScreen />; 
    }

    // If check failed and we are not authenticated, redirect (should have already happened in effects).
    if (!isAuthenticated) {
        if (window.location.pathname !== '/login') {
             navigate('/login', { replace: true });
        }
        return null;
    }

    // All checks passed. Render the protected content.
    return children;
};

export default AuthGuard;