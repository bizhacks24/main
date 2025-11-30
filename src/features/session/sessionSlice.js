import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// =================================================================
// ASYNC THUNKS
// =================================================================

// 1. RENAMED the thunk to match the AuthGuard component
export const checkServerSession = createAsyncThunk("session/checkServerSession", async (_, { rejectWithValue }) => {
    try {
        const res = await fetch("/api-eportal/session", {
            method: "GET",
            credentials: "include", // Essential for sending the session cookie
        });

        // Handle specific HTTP failure codes
        if (!res.ok) {
            const status = res.status;

            if (status === 401 || status === 403) {
                // This is the expected status for a logged-out user (Unauthorized).
                return rejectWithValue("Unauthorized access. User must log in."); 
            }
            
            // Handle other HTTP errors (e.g., 404, 500)
            return rejectWithValue(`Server error (${status}). Could not check session.`);
        }

        const data = await res.json();
        
        // Handle Logical Errors (Backend returns OK but no session data, which is common)
        if (!data || !data.session || !data.session.EmployeeID) {
            return rejectWithValue("No active user session found.");  
        }
        
        // Success: The payload is the active session/user data
        return data.session;
    } catch (error) {
        // Catch network errors (e.g., server completely unreachable)
        console.error("Network or parsing error during session fetch:", error);
        return rejectWithValue("Network connection failed. Server is unreachable.");
    }
});

// =================================================================
// SLICE DEFINITION
// =================================================================

const sessionSlice = createSlice({
    name: "session",
    // status: 'idle' is the starting state, user: null indicates no logged-in user
    initialState: { user: null, status: "idle" }, 
    
    reducers: {
        setSession: (state, action) => {
           // alert('setSession action payload *** ' + JSON.stringify(action.payload))
            // Used for successful login action to save user data
            state.user = action.payload.user || action.payload; 
            state.status = "succeeded"; 
        },
        
        clearSession: (state) => {
            // Used for manual logout
            state.user = null;
            state.status = "idle";
        },
    },

    extraReducers: (builder) => {
        builder
        // checkServerSession is the thunk that runs on initial page load (in AuthGuard)
        .addCase(checkServerSession.pending, (state) => {
            state.status = "loading";
        })
        .addCase(checkServerSession.fulfilled, (state, action) => {
            state.status = "succeeded";
            // action.payload is the basic user data object (e.g., {EmployeeID: 123, USRCode: "JDOE"})
            state.user = action.payload; 
        })
        .addCase(checkServerSession.rejected, (state) => {
            // On failure (401, 403, or no session data), clear any residual user data.
            state.status = "failed";
            state.user = null; // CRUCIAL: Must be null to signal unauthorized state
        });
    },
    
});



// 2. ADDED the crucial selectIsAuthenticated selector
// This selector is the single source of truth for the AuthGuard component.
export const selectIsAuthenticated = state => !!state.session.user; // Converts user object to true/null to false

export const selectSessionUser = state => state.session.user;
export const selectSessionStatus = state => state.session.status;

// =================================================================
// ACTIONS AND SELECTORS (Crucial for AuthGuard.js)
// =================================================================
export const { setSession, clearSession } = sessionSlice.actions;


export default sessionSlice.reducer;