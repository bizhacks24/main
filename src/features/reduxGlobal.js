import { createSlice } from "@reduxjs/toolkit";

const initialState = { 
                        User:        { USRCode: "", USRName: "", EmployeeID: "" }, 
                        Employee:    { EmployeeID: "", LastName: "", FirstName: '', MiddleName: '', FullName: '', EnrollNo: ''},
                        Department:  { DeptID: "", Department: ""}  
};

const reduxGlobalSlice = createSlice({
    name: "reduxGlobal",
    initialState,
    reducers: {
        setUser(state, action) {
            // 1. Define the whitelist for the User object
            const allowedKeys = ['USRCode', 'USRName', 'EmployeeID'];
            
            // 2. Filter the incoming payload
            const filteredPayload = Object.fromEntries(
                Object.entries(action.payload).filter(([key]) => allowedKeys.includes(key))
            );
            
            // 3. Update the state with ONLY the filtered data
            Object.assign(state.User, filteredPayload);
        },
        
        setEmployee(state, action) { 
            // Existing filteredPayload logic remains the same
            const allowedKeys = ['EmployeeID', 'LastName', 'FirstName', 'MiddleName', 'FullName', 'EnrollNo'];
            const filteredPayload = Object.fromEntries(
                Object.entries(action.payload).filter(([key]) => allowedKeys.includes(key))
            );
            Object.assign(state.Employee, filteredPayload);
        }
    }
});


export const selectUser = (state) => state.reduxGlobal.User;
export const selectEmployee = (state) => state.reduxGlobal.Employee;

export const { setUser, setEmployee } = reduxGlobalSlice.actions;
export default reduxGlobalSlice.reducer;