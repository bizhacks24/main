// sessionSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

export const fetchSession = createAsyncThunk("session/fetchSession", async () => {
    
    const res = await fetch("/api-eportal/session", {
        method: "GET",
        credentials: "include",
    });

    if (!res.ok) throw new Error("No active session");

    const data = await res.json();
   // alert (`data: ${JSON.stringify(data)}`)
    return data.session || null;

});

const sessionSlice = createSlice({
    name: "session",
    initialState: { user: null, status: "idle" },
    reducers: {
        setSession: (state, action) => {
          state.user = action.payload;   // <-- directly set session data
          state.status = "succeeded";    // optional, mark as succeeded
        },
        
        clearSession: (state) => {
            state.user = null;
        },
    },

    extraReducers: (builder) => {
        builder
        .addCase(fetchSession.pending, (state) => {
            state.status = "loading";
        })
        .addCase(fetchSession.fulfilled, (state, action) => {
            state.status = "succeeded";
            state.user = action.payload;
        })
        .addCase(fetchSession.rejected, (state) => {
            state.status = "failed";
            state.user = null;
        });
    },
    
});

export const { setSession, clearSession } = sessionSlice.actions;
export default sessionSlice.reducer;
