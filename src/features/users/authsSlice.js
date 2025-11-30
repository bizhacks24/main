
// use for user authentication purposes ...
import {createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import Axios from 'axios';

// import axiosRetry from 'axios-retry';  // axios.get('/your-api-endpoint', { timeout: 10000 }) // 10 seconds
// axiosRetry(Axios, { retries: 3 });

import {setSession, clearSession} from '../session/sessionSlice';
import {setUser, setEmployee} from '../reduxGlobal';

export const fetchUserPrivileges =  createAsyncThunk("userAuthentication/fetchUserPrivileges",  async ({GrpCode, setfetchProgressValue}) => {
      
     
      let response = [];

      const configProgress = {
            onDownloadProgress: progressEvent => {
                                                      const total = parseFloat(progressEvent.event.target.getResponseHeader('Content-Length'));
                                                      const current = progressEvent.event.target.response.length
                                                
                                                      const percentCompleted = Math.round((current / total) * 100)
                                                      
                                                      setfetchProgressValue(percentCompleted) 

                                                    
                                                 }
      };

      
      try {
            response = await Axios.get(`/api-eportal/userAuthentication/privileges/usertype`, { params: { GrpCode} },  configProgress)
                                  .then ((res) => res.data);
            
      } catch (err) {
            console.error(`fetchUserPrivileges thunk: error: ${err}`);
      }
      
      
      // alert (`fetchEmployees thunk ${Object.keys(response)}`)
      
      // console.log (`fetchUserPrivileges thunk: response ${ JSON.stringify(response)}`)
      return response;

  
  });



export const fetchUserRecordLevelRights =  createAsyncThunk("userAuthentication/fetchUserRecordLevelRights",  async ({USRCode, setfetchProgressValue}) => {
  
      
      let response = [];

      const configProgress = {
            onDownloadProgress: progressEvent => {
                                                      const total = parseFloat(progressEvent.event.target.getResponseHeader('Content-Length'));
                                                      const current = progressEvent.event.target.response.length
                                                
                                                      const percentCompleted = Math.round((current / total) * 100)
                                                      
                                                      setfetchProgressValue(percentCompleted) 

                                                    
                                                 }
      };
      
      // alert (`USRCode ${USRCode}`)
  
      try {
            response = await Axios.get(`/api-eportal/userAuthentication/userrecordlevelrights/usercode`, { params: { USRCode} },  configProgress)
                                  .then ((res) => res.data);
            
      } catch (err) {
            console.error(`fetchUserRecordLevelRights thunk: error: ${err}`);
      }
      
            // alert (`fetchEmployees thunk ${Object.keys(response)}`)
            return response;
  
  });



  // System Privileges is based on Group / Role
  export const fetchSystemPrivileges =  createAsyncThunk("userAuthentication/fetchSystemPrivileges",  async ({GrpCode}) => {
  
      
         let response = [];

         // alert (`USRCode ${GrpCode}`)
  
         try {
                response = await Axios.get(`/api-eportal/userAuthentication/systemprivileges/role`, { params: { GrpCode} })
                                      .then ((res) => res.data);
            
         } catch (err) {
                console.error(`fetchUserRecordLevelRights thunk: error: ${err}`);
         }
      
         // alert (`fetchEmployees thunk ${Object.keys(response)}`)
         return response;
  
  });





  export const authenticateUser_Old01072025 =  createAsyncThunk("userAuthentication/validate",  async ( {Username, Password, isAdminAccess, isValidate} ) => {
      
      let response = {};
   
      try {
             response =  await Axios.get('/api-eportal/userAuthentication/validate', { params: { Username, Password, isAdminAccess, isValidate } });
             response =  response.data;  

       } catch (err) {
            
             console.log(`fetchProfile thunk: error: ${err}`);
       } 

      
      return response;
   
   });


  export const authenticateUser_OLD1116_2025 = createAsyncThunk( "userAuthentication/validate", async ({ Username, Password, isAdminAccess, isValidate }, { rejectWithValue }) => {
          
         try {
              // API call with params
              const response = await Axios.get('/api-eportal/userAuthentication/validate', {
                  params: { Username, Password, isAdminAccess, isValidate },
              });
              
              
              // Ensure valid data before returning
              if (response?.data) {
                  // alert (`authenticateUser::response?.data: ${JSON.stringify(response?.data)}`)
                  return response.data;
              } else {
                  // Handle unexpected response structure
                  console.error("Unexpected response structure:", response);
                  return rejectWithValue({ isValidate: false, message: "Invalid response structure." });
              }

         } catch (error) {
              // Log the error and reject
              console.error("Error in authenticateUser:", error.message);
  
              // Optionally, extract useful information from the error
              const errorMessage = error.response?.data?.message || "Failed to authenticate user.";
              return rejectWithValue({ isValidate: false, message: errorMessage });
         }
      }

  );

/**
 * Async thunk for authenticating a user securely
 * @param {Object} payload
 * @param {string} payload.Username - The user's username
 * @param {string} payload.Password - The user's password
 * @param {boolean} payload.isAdminAccess - Whether admin access is required
 * @returns {Promise<Object>}
 */
export const authenticateUser_OLD1128_2025 = createAsyncThunk("userAuthentication/validate", async ({ Username, Password, DeviceID, isAdminAccess }, { dispatch, rejectWithValue }) => {

      try {

          // 1️⃣ Validate input before sending request
          if (!Username?.trim() || !Password) {
                  return rejectWithValue({
                  isValidate: false,
                  message: "Username and password are required.",
                  });
          }
    
          console.log("Authenticating user:", { Username, isAdminAccess });


          // 2️⃣ API call (POST for security)
          const response = await Axios.post("/api-eportal/userAuthentication/validate",
                  {  Username: Username.trim(), Password, DeviceID, isAdminAccess },
                  {  timeout: 20000, // ⬅️ match backend safeguard
                     headers: { "Content-Type": "application/json" },
                     withCredentials: true     
                  } 
          );
          
         
          console.log('response ***', response)
          const data = response?.data;

          
    
          // 3️⃣ Validate backend response structure
          if (data && typeof data.isValidate === "boolean") {
            
                  if (data.isValidate) {
                        // 🔑 Sync with session slice
                        dispatch(setSession(data));
                        dispatch(setUser(data))
                        dispatch(setEmployee(data))
                  }    
                  
                  return data;
         
           } else {
                  console.error("Unexpected response structure:", data);
                  return rejectWithValue({
                              isValidate: false,
                              message: "Invalid server response.",
                        });
           }

        } catch (error) {
            // 4️⃣ Log for debugging but avoid showing sensitive info
            console.error("Error in authenticateUser:", error.message);
      
            // Extract safe error message
            const errorMessage =
                  error.response?.data?.message ||
                  error.message ||
                  "Failed to authenticate user.";
      
            return rejectWithValue({
                        isValidate: false,
                        message: errorMessage,
                  });
        }

      }
);

export const authenticateUser = createAsyncThunk("userAuthentication/validate", async ({ Username, Password, DeviceID, isAdminAccess }, { dispatch, rejectWithValue }) => {

        try {
            // 1️⃣ Validate input before sending request
            if (!Username?.trim() || !Password) {
                return rejectWithValue({
                    isValidate: false,
                    message: "Username and password are required.",
                });
            }
    
            console.log("Authenticating user:", { Username, isAdminAccess });
    
            // 2️⃣ API call (POST for security)
            const response = await Axios.post("/api-eportal/userAuthentication/validate",
                { Username: Username.trim(), Password, DeviceID, isAdminAccess },
                { 
                    timeout: 20000, 
                    headers: { "Content-Type": "application/json" },
                    withCredentials: true     
                } 
            );
            
            const data = response?.data;

            // alert ('data ***' + JSON.stringify(data))
    
            // 3️⃣ Validate backend response structure
            if (data && typeof data.isValidate === "boolean") {
                
                if (data.isValidate) {
                    // 🔑 Sync with session slice (Basic auth status)
                    dispatch(setSession({ user: data })); 

                    // 🔑 Sync with global slices (Detailed profile data)
                    // The payload 'data' must contain all keys required by setEmployee/setUser
                    dispatch(setUser(data));
                    dispatch(setEmployee(data));
                }     
                
                return data;
            
            } else {
                console.error("Unexpected response structure:", data);
                return rejectWithValue({
                    isValidate: false,
                    message: "Invalid server response.",
                });
            }

        } catch (error) {
            console.error("Error in authenticateUser:", error.message);
        
            const errorMessage =
                error.response?.data?.message ||
                error.message ||
                "Failed to authenticate user.";
        
            return rejectWithValue({
                isValidate: false,
                message: errorMessage,
            });
        }
    }
);
//   export const authenticatePassword_HOLD = createAsyncThunk( "userAuthentication/validatePwd", async ({Username, Password, isValidate }, { rejectWithValue }) => {
//           try {
//               // API call with params
//               const response = await Axios.get('/api-eportal/userAuthentication/validatePwd', {
//                   params: { Username, Password, isAdminAccess, isValidate },
//               });
  
//               // Ensure valid data before returning
//               if (response?.data) {
//                   return response.data;
//               } else {
//                   // Handle unexpected response structure
//                   console.error("Unexpected response structure:", response);
//                   return rejectWithValue({ isValidate: false, message: "Invalid response structure." });
//               }
//           } catch (error) {
//               // Log the error and reject
//               console.error("Error in authenticateUser:", error.message);
  
//               // Optionally, extract useful information from the error
//               const errorMessage = error.response?.data?.message || "Failed to authenticate user.";
//               return rejectWithValue({ isValidate: false, message: errorMessage });
//           }
//       }
//   );

// const getValidate =  async (data) =>  {
     
//      const response = await Axios.post(`/api-eportal/users`, data);
   
//      alert (`response.data.isValidate : ${response.data.isValidate } `)
//      return response.data.isValidate      
// }
   

// .then ( res => (
//    // console.log (`getValidate: res.data.isValidate() ${ JSON.stringify(res.data)}`)
//     true //  res.data.isValidate
// )).catch (err => ( 
// //  alert(`login error > ${err}`)
//   false
// ))



   // let result = false;
   
   // try {
   //      const res = Axios.post(`/api-eportal/users`, data);
        
   //       if (res)  {
   //            console.log (`getValidate: res.data.isValidate() ${res.data.isValidate}`)
   //            result =  res.data.isValidate;
   //        }
   //        alert(`promise aaa: ${ result }`);
    
   // } catch (err) { 
   //       alert(`login error > ${err}`)
   //       result = false;
   // }

  // alert (`JSON.stringify(promise) ${JSON.stringify(result)}`)

export const getValidate =  createAsyncThunk("users/getValidate",  async (data) => {
      
     alert (JSON.stringify(data))

     let response = {};

      try {
            response = await Axios.post(`/api-eportal/users`, data)
                                  .then ((res) => res.data);
            // return response.data.isValidate;
      } catch (error) {
            console.error(error);
      }

     // alert (`nice thunkc`)
      return response.data;

});



const initialState = {
      USRCode:                            '',
      Username:                           '',
      Password:                           '',
      ConfirmedPassword:                  '',
      Photo:                              '',
      isValidate:                         false,

      isAdminAccess:                      0,  
      isLimitedAccess:                    0,
      isRecordLevelRightsAccess:          0,
      
      fetchProfileStatus:                 'Idle',     // 'Init || Idle' || 'Loading' || 'Succeeded' || 'Failed' ===> fetch records !!!
      fetchStatus:                        'Idle',     // 'Idle' || 'Loading' || 'Succeeded' || 'Failed' ===> fetch records !!!
      fetchSystemPrivilegesStatus:         'Idle',     // 'Idle' || 'Loading' || 'Succeeded' || 'Failed' ===> fetch records !!!
      fetchProgress:                      0,
      
      GrpCode:                            '',        // Admin (Super User), Coordinator
      GrpName:                            '',
      Privileges:                         [],        // Source: tblprivileges
      UserRecordLevelRights:              [],        // Source: tbluserrecordlevel_rights
      SystemPrivileges:                   [],        // Source: tblsystemprivileges
}


const userAuthentication = createSlice (
      {
            name: 'userAuthentication',
            initialState,
            reducers:  {
                  
                        validateUser:    (state, action) => {
                                                
                                                // state = {...state, Username: action.payload.Username, Password: action.payload.Password,  isValidate: getValidate(action.payload)}; 
                                                state = {...state, isValidate: action.payload.isValidate}
                                                return state;
                                          },
            },
      
            extraReducers: (builder) => {
                 
                        builder
                              //1
                              .addCase(fetchUserPrivileges.pending, (state, action) => {
                                         state = {...state, fetchStatus: 'Loading',  Privileges: [] };    
                                         return state;       
                                      })
                              .addCase(fetchUserPrivileges.fulfilled, (state, action) => {
                                         console.log('fetchUserPrivileges.fulfilled: Promise has been fulfilled !!!')  
                                         state = {...state, fetchStatus: 'Succeeded', Privileges: action.payload };
                                         return state;       
                                      })
                              .addCase(fetchUserPrivileges.rejected, (state, action) => {
                                         state = {...state, fetchStatus: 'Rejected', Privileges: [] };    
                                         return state;       
                                      })
                              
                              //2
                              .addCase(fetchUserRecordLevelRights.pending, (state, action) => {
                                         state = {...state, fetchStatus: 'Idle',  UserRecordLevelRights: [] };    
                                         return state;       
                                    })
                              .addCase(fetchUserRecordLevelRights.fulfilled, (state, action) => {
                                         console.log('Promise has been fulfilled !!!')  
                                         // console.log(`fetchUserRecordLevelRights/action.payload ${JSON.stringify(action.payload)}`)
                                         state = {...state, fetchStatus: 'Succeeded', UserRecordLevelRights: action.payload };
                                    
                                         // alert(`state.Profile ${ JSON.stringify(state.Profile)}`)
                                         return state;       
                                    })
                              .addCase(fetchUserRecordLevelRights.rejected, (state, action) => {
                                         state = {...state, fetchStatus: 'Rejected',  UserRecordLevelRights: [] };    
                                         return state;       
                                    })
                              
                              //3
                              .addCase(fetchSystemPrivileges.pending, (state, action) => {
                                          state = {...state, fetchSystemPrivilegesStatus: 'Idle',  SystemPrivileges: [] };    
                                          return state;       
                                     })
                              .addCase(fetchSystemPrivileges.fulfilled, (state, action) => {
                                          
                                          console.log('Promise has been fulfilled !!!')  
                                          // console.log(`fetchSystemPrivileges/action.payload ${JSON.stringify(action.payload)}`)

                                          state = {...state, fetchSystemPrivilegesStatus: 'Succeeded', SystemPrivileges: action.payload };
                                     
                                          // alert(`state.Profile ${ JSON.stringify(state.Profile)}`)
                                          return state;       
                                     })
                              .addCase(fetchSystemPrivileges.rejected, (state, action) => {
                                          state = {...state, fetchSystemPrivilegesStatus: 'Rejected',  SystemPrivileges: [] };    
                                          return state;       
                                     })
                              
                              //4
                              .addCase(authenticateUser.pending, (state, action) => {
                                          state = {...state, fetchProfileStatus: 'Idle', Username: '', GrpCode: '', isRecordLevelRightsAccess: 0, isValidate: false}; 
                                          return state;       
                                    })
                              .addCase(authenticateUser.fulfilled, (state, action) => {
                                          console.log('Promise has been fulfilled !!!')  
                                          // console.log(`authenticateUser ${JSON.stringify(action)}`)

                                          state = {...state, fetchProfileStatus: 'Succeeded', USRCode: action.payload.USRCode, Username: action.payload.Username, Password: action.payload.Password, ConfirmedPassword: action.payload.ConfirmedPassword, GrpCode: action.payload.GrpCode, GrpName: action.payload.GrpName,  isRecordLevelRightsAccess: action.payload.isRecordLevelRightsAccess, isLimitedAccess: action.payload.isLimitedAccess, isAdminAccess: action.payload.isAdminAccess, isValidate: action.payload.isValidate }; 
                                          return state;       
                                    })
                              .addCase(authenticateUser.rejected, (state, payload) => {
                                          state = {...state, fetchProfileStatus: 'Rejected', Username:'', Password: '', GrpCode: '', isRecordLevelRightsAccess: 0, isValidate: false};    
                                          return state;       
                                    })      
                              
                              //5                  
                              .addCase(getValidate.pending, (state, action) => {
                                    //    state.Username = action.payload.Username;
                                    //    state.Password = action.payload.Password;
                                    //    state.isValidate = 'idle';
                                    // state = {...state,   isValidate: 'idle' };    
                                     })
                              .addCase(getValidate.fulfilled, (state, action) => {
                                    // state.Username = action.payload.Username;
                                    // state.Password = action.payload.Password;
                                    // state.isValidate = true;
                                    // state = {...state,  isValidate: true};    
                                      })
                              .addCase(getValidate.rejected, (state, action) => {
                                    // state.Username = action.payload.Username;
                                    // state.Password = action.payload.Password;
                                    // state.isValidate = false;
                                    //  state = {...state,  isValidate: false }; 
                                      })


            } // extraReducers: (builder) => {      
      }

)





export const  userAuthData = (state) => state.userAuthentication;
export const  fetchProfileStatus = (state) => state.userAuthentication.fetchProfileStatus;

export const  AllSystemPrivileges = (state) => state.userAuthentication.SystemPrivileges;

export const { validateUser } = userAuthentication.actions;


export default userAuthentication.reducer;
