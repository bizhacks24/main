// use for user authentication purposes ...
import {createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import Axios from 'axios';
import Status from 'src/Pages/Hr/Status';

 
export const fetchUsers =  createAsyncThunk("Users/getAll",  async ({UserRecordLevelRights, setfetchProgressValue}) => {
    
      let response = [];

      const configProgress = {
            onDownloadProgress: progressEvent => {
                                                      const total = parseFloat(progressEvent.event.target.getResponseHeader('Content-Length'));
                                                      const current = progressEvent.event.target.response.length
                                                
                                                      const percentCompleted = Math.round((current / total) * 100)
                                                      // dispatch(doFetchProgress(percentCompleted))
                                                    
                                                      setfetchProgressValue(percentCompleted) 

                                                     // localStorage.setItem("fetchProgress", percentCompleted);
                                                     // console.log(`Completed: percentCompleted: ${percentCompleted}`)
                                                     // console.log('Completed: ', percentCompleted)
                                                    
                                                 }
      
      };                                           


      try {
            response = await Axios.get(`/api-eportal/users`, {params: {UserRecordLevelRights }}, configProgress)
                                  .then ((res) => res.data);
            
      } catch (error) {
            console.error(error);
      }

     // alert (`nice thunkc ${Object.keys(response)}`)
     // alert (`JSON.stringify(data) ${JSON.stringify(response)}`)

      return response;

 });

//  export const fetchNewGeneratedID = createAsyncThunk("Users/fetchNewGeneratedID",  async () => {
                                          
//        // const areacode = action.payload.areacode;
//        // const zeroPad = (num, places) => String(num).padStart(places, '0');
//        // const res =  await Axios.get(`/api-eportal/users/newid`, {params: {AreaCode} })
//        const res =  await Axios.get(`/api-eportal/users/newid`)
//                          .then ((res) =>  {
//                               console.log(`res.data ${ JSON.stringify(res.data[0])}`)
//                               console.log ('Record has successfuly been updated!!!')
//                               return res.data[0]
             
//                          })
//                          .catch((err) => {
//                               console.log (err);
//                          })
                   
//                console.log (`fetchNewGeneratedID.res  : ${ JSON.stringify(res)}`)
//               // const newID = `${AreaCode}-${zeroPad (res.NewID, 4)}`
//               // console.log (`fetchNewGeneratedID.res, zeroPad  : ${newID}`)
              

//              // state = {...state,  fetchProfileStatus: 'Idle', Profile: {...data, EmployeeID: newID } };
//              const newID = res.NewID
//              console.log (`fetchNewGeneratedID.res,    : ${newID}`)
             
//        return newID; // state;  
// });

// export const fetchNewGeneratedID = createAsyncThunk("Users/fetchNewGeneratedID", async () => {
      
//       console.log(`*** fetchNewGeneratedID ***`); 

//       try {
//           // Fetch new user ID from the server
//           const res = await Axios.get('/api-eportal/users/newid');
  
//           // Ensure response exists and has expected data
//           if (!res?.data?.[0]?.NewID) {
            
//             alert(`Error: ${JSON.stringify(res)}`);

//               throw new Error("Failed to generate new ID: No valid data received.");
//           }
  
//           // Extract and return the new ID
//           const newID = res.data[0].NewID;
//           console.log(`Fetched new ID: ${newID}`);
  
//           return { newID, status: "success" }; // Returning structured data for better Redux handling
     
//       } catch (err) {
//           console.error("Error fetching new ID:", err);
         
//           // Ensure Redux knows about the failure
//           throw new Error("Server error: Could not fetch new ID. Please try again.");
//       }

//   });
export const fetchNewGeneratedID = createAsyncThunk(
      "Users/fetchNewGeneratedID",
      async (_, { rejectWithValue }) => {
         console.log("*** fetchNewGeneratedID ***");
   
         try {
            const res = await Axios.get("/api-eportal/users/newid");
   
            if (!res?.data?.[0]?.NewID) {
               console.error(`Error: ${JSON.stringify(res)}`);
               return rejectWithValue("Failed to generate new ID: No valid data received.");
            }
   
            const NewID = res.data[0].NewID;
            console.log(`Fetched new ID: ${NewID}`);
   
            return { NewID, status: "success" };
         } catch (err) {
            console.error("Error fetching new ID:", err);
            return rejectWithValue("Server error: Could not fetch new ID. Please try again.");
         }
      }
   );
   
   
export const checkUserPassword = createAsyncThunk('Users/checkPassword', async (userId, { rejectWithValue }) => {
  
      try {
            const response = await Axios.get(`/api-eportal/users/${userId}/hasPassword`);
            console.log(`checkUserPassword response: ${JSON.stringify(response.data)}`);
            
            return response.data.hasPassword; // Assume API returns { hasPassword: true/false }
      } catch (error) {
            console.error('Error checking password:', error);
            return rejectWithValue(error.response?.data || 'Error checking password');
      }
  }

);

export const checkPasswordExistStatus = createAsyncThunk('Users/checkPasswordExistStatus', async (profile, { rejectWithValue }) => {
      
      const { userName, password } = profile; // Destructure the profile object to get userName and password
      
      try {
            const response = await Axios.get(`/api-eportal/users/${userName}/${password}/existPassword`);
            console.log(`checkPasswordExistStatus response: ${JSON.stringify(response.data)}`);
            
            return response.data.existPassword; // Assume API returns { hasPassword: true/false }
            
      } catch (error) {
            console.error('Error checking password-exist-status:', error);
            return rejectWithValue(error.response?.data || 'Error checking password-exist-status');
      }
  }

);

export const checkUsernameExistsStatus = createAsyncThunk('Users/checkUsernameExistStatus', async (profile, { rejectWithValue }) => {
       
      const { userId, userName } = profile; // Destructure the profile object to get userId and userName

      try {
            const response = await Axios.get(`/api-eportal/users/${userId}/${userName}/existUsername`);
            console.log(`check Username-Exist-Status response: ${JSON.stringify(response.data)}`);
            
            return response.data.isUsernameExist; 

      } catch (error) {
            console.error('Error checking username-exist-status:', error);
            // return rejectWithValue(error.response?.data || 'Error checking username-exist-status');
            return rejectWithValue(error?.response?.data || 'Error checking username-exist-status');
      }
  }

);
    

export const fetchProfile =  createAsyncThunk("Users/fetchprofile",  async (Id) => {
      
      // alert (`JSON.stringify(data) ${JSON.stringify()}`)
     // alert ('jeff now!')
   
      let response = {};
   
       try {
             
            // response = await Axios.get('/api-eportal/employees/data-entry/data', { params: { id: Id} }).then ( (result) => result.data[0]);

             response = await Axios.get('/api-eportal/users/data-entry/data', { params: { id: Id} } );
             response = response.data[0];                       

       
       } catch (err) {
            
            console.log(`fetchProfile thunk: error: ${err}`);
            // console.log(`err.response.data : ${err.response.data}`);
            // console.log(`err.response.status : ${err.response.status}`);
            // console.log(`err.response.headers : ${err.response.headers}`);

       } 


   
     // alert (`fetchProfile thunk ${ JSON.stringify(response)}`)
      
      // console.log (`fetchProfile: JSON.stringify(response)`) 
      // console.log (JSON.stringify(response))

      
      return response;
   
   });



export const fetchGateways =  createAsyncThunk("Users/gateways",  async (Profile) => {
    
      let response = [];

      // alert (`Profile : ${JSON.stringify(Profile)}`)
      // response = await Axios.get(`/api-eportal/users/gateways`, {params: {...Profile} })

      try {
            response = await Axios.get(`/api-eportal/users/gateways`, { params: {...Profile} } )
                                  .then ((res) => res.data);
            
      } catch (error) {
            console.error(error);
      }

     // alert (`nice thunkc ${Object.keys(response)}`)
      // alert (`JSON.stringify(data) ${JSON.stringify(response)}`)

      return response;

});



export const data = {
                        USRCode:                     '',
                        Username:                    '',
                        Password:                    '',
                        ConfirmedPassword:           '',
                        Photo:                       '',
                        isRecordLevelRightsAccess:   false,
                        isLimitedAccess:             false,
                        isAdminAccess:               false,

                        GrpCode:                     '',        // Admin (Super User), Coordinator
                        Privileges:                  [],        // Source: tblprivileges (Modular Rights)
                        UserRecordLevelRights:       [],        // Source: tbluserrecordlevel_rights (Records level Rights)
};

export const gateway = {
                        USRCode:                     '',
                        Gateway:                     '',
                        IsAssign:                   false,
                        IsDefault:                   false,
                        ID:                          ''
  
};

const initialState = {
                        List:                      [],
                        Profile:                   {...data},
                        Gateways:                  [],
                        Gateway:                   {...gateway},

                        isValidate:                false,              //  Validate for saving records.
                        fetchProfileStatus:       'Idle',             // 'Init || Idle' || 'Loading' || 'Succeeded' || 'Failed' ===> fetch records !!!
                        fetchStatus:              'Idle',             // 'Idle' || 'Loading' || 'Succeeded' || 'Failed' ===> fetch records !!!
                        fetchGatewayStatus:       'Idle',             // 'Idle' || 'Loading' || 'Succeeded' || 'Failed' ===> fetch records !!!
                        fetchProgress:             0,
} ;    


const UsersSlice = createSlice (
   {
      name: 'users',
      initialState,
      reducers:  {
            
                     setUser:    (state, action) => {
                                             
                                             // state = {...state, Username: action.payload.Username, Password: action.payload.Password,  isValidate: getValidate(action.payload)}; 
                                             // state = {...state, isValidate: action.payload.isValidate}

                                             // console.log(`action.payload ${Object.keys(action.payload)}`)

                                             //  console.log(`action.payload ${Object.values(action.payload)}`)
                                             
                                             // state = {...state, ...action.payload};
                                             state = {...state, ...action.payload};
                                             return state;
                                    },

                        setCurrentID:    (state, action) => {
                              state.Profile = {...state.Profile, USRCode: action.payload.USRCode};
                              // console.log(`state currentID ${state.Profile.USRCode}`)
                              return state;
                        },
                        
                        // generateNewID:    (state, action) => {
                              
                        //       // console.log(`state currentID ${state.Profile.USRCode}`)
                        //       const res =   Axios.get(`/api-eportal/users/newid`)
                        //                               .then ((res) =>  {
                        //                                  // console.log(`res.data ${ JSON.stringify(res.data[0])}`)
                        //                                  console.log ('New id generated successfully!')
                        //                                 // return res.data[0]
                        //                                 state = {...state, Profile: {...data, USRCode: res.data[0].NewID}};
                        //                                return state
                                          
                        //                               })
                        //                               .catch((err) => {
                        //                               console.log (err);
                        //                               })
                                                
                                    
                        //                               // state = {...state,  fetchProfileStatus: 'Idle', Profile: {...data, EmployeeID: newID } };
                        //                              // const newID = res.NewID
                        //                              // console.log (`fetchNewGeneratedID.res,    : ${newID}`)
                                    
                              
                        //        // alert (`state: ${JSON.stringify(state)}`)
                        //       // return state;
                        // },
                        
                        doFetch: (state) => {
                              
                              state = {...state, fetchStatus: 'Idle' };
                              return state;

                        },

                        doFetchProgress: (state, {percentCompleted}) => {
                              
                              state = {...state, fetchProgress: percentCompleted };
                              return state;

                        },

                        
                        doProfileFetch: (state, action) => {
                              // console.log (`doProfileFetch - payload ${action.payload}`)

                              // state = {...state, fetchProfileStatus: 'Idle' };
                              state = {...state, Profile: action.payload === 'Init'? {...data} : {...state.Profile},  fetchProfileStatus: action.payload };
                              return state;

                        },

                        
                        doGatewaysFetch: (state, action) => {
                              
                              state = {...state, fetchGatewayStatus: action.payload ? action.payload : 'Idle' };
                              return state;

                        },

                        
                        
                        

                        
                        changePassword:     (state, {payload})  => {
                              
                             // alert (`payload ${JSON.stringify(payload)}`)

                              // state = {...state, Profile:  {...state.Profile, USRCode: payload.USRCode, Password: payload.Password, Photo: payload.Photo}  };
                              state = {...state,  fetchStatus: 'Idle',  Profile: payload };
                              // Axios.post(`/api-eportal/users/changepassword/:id='${state.Profile.USRCode}'`, state.Profile)
                              Axios.post(`/api-eportal/users/changepassword/${state.Profile.USRCode}`, state.Profile)
                              .then ((res) =>  {
                                    console.log ('Record has successfuly been updated!!!', res.data)
                              })
                              .catch((err) => {
                                    console.log (err);
                              })
                                    
                              return state;   

                        },


                        assignGateways:     (state, {payload})  => {
                              
                              // alert (`payload ${JSON.stringify(payload)}`)
 
                              // state = {...state, Profile:  {...state.Profile, USRCode: payload.USRCode, Password: payload.Password, Photo: payload.Photo}  };
                              // state = {...state,  fetchStatus: 'Idle',  Gateways: Gateways.filter( gateway => gateway.USRCode===payload.USRCode && gateway.ID===payload.ID )   };
                              // Axios.post(`/api-eportal/users/assign-gateways/:id='${payload.USRCode}'`, payload)
                              
                              console.log (`state : ${JSON.stringify(state)}`)

                              state = {...state, Gateway: payload, fetchGatewayStatus: 'Idle'}

                              Axios.put(`/api-eportal/users/assign-gateways`, state.Gateway)
                                   .then ((res) =>  {
                                           console.log ('Record has successfuly been updated!!!')
                                           })
                                    .catch((err) => {
                                           console.log (err);
                                           alert (`state : ${err}`)
                                           })
                                     
                              console.log (`state : ${JSON.stringify(state)}`)
                              return state
 
                         },



                        reloadGateways:     (state, {payload})  => {
                              
                             //   alert (`reloadGateways::payload ${JSON.stringify(payload)}`)
 
                              // state = {...state, Profile:  {...state.Profile, USRCode: payload.USRCode, Password: payload.Password, Photo: payload.Photo}  };
                              // state = {...state,  fetchStatus: 'Idle',  Gateways: Gateways.filter( gateway => gateway.USRCode===payload.USRCode && gateway.ID===payload.ID )   };
                              // Axios.post(`/api-eportal/users/assign-gateways/:id='${payload.USRCode}'`, payload)
                              
                              console.log (`state : ${JSON.stringify(state)}`)

                              state = {...state, Gateway: payload, fetchGatewayStatus: 'Idle'}

                              Axios.post(`/api-eportal/users/reload-gateways`, payload)
                                   .then ((res) =>  {
                                           console.log ('Record has successfuly been updated!!!')
                                           // alert (`SUCCES: ${res}`) 
                                          })
                                    .catch((err) => {
                                           console.log (err);
                                           // alert (`state : ${err}`)
                                           })
                                     
                              console.log (`state : ${JSON.stringify(state)}`)
                              return state
 
                         },



                        addNewRecord:     (state, {payload})  => {
                              
                                                // state = {...state, fetchStatus: 'Idle', Profile: payload  };
                                                state = {...state, fetchStatus: 'Idle', fetchProfileStatus: 'Init', Profile: payload  };
                                                // console.log (`addnewrecord-state: ${ JSON.stringify(state.Profile)}`)
                                                // console.log (`addnewrecord-state ...`)

                                               // alert (`addnewrecord-state: ${ JSON.stringify(state.Profile)}`)
                                                
                                                // Axios.post(`/api-eportal/users/:mode='AddNewRecord'/:id='${state.Profile.USRCode}'`, state.Profile)
                                                Axios.post(`/api-eportal/users/AddNewRecord/${state.Profile.USRCode}`, state.Profile)
                                                     .then ((res) =>  {
                                                            // console.log(`res.data ${ JSON.stringify(res.data[0])}`)
                                                            console.log ('Record has successfuly been updated!!!')
                                                      
                                                            })
                                                     .catch((err) => {
                                                            console.log (err);
                                                            })
                                                            
                                                
                                                return state;  


                                          },

                        
                        editRecord:     (state, {payload})  => {
                              
                                                state = {...state,  fetchStatus: 'Idle',  Profile: payload  };
                                                // console.log (`editrecord-state: ${ JSON.stringify(state.Profile)}`)

                                                // alert(`dispatch app.post ('/api-eportal/employees/:mode/:id/:data', (req, res) => {`)
                                                // Axios.post(`/api-eportal/employees/:mode='EditRecord'/:id='${state.Profile.EmployeeID}'/:data=${state.Profile}`)
                                                Axios.post(`/api-eportal/users/:mode='EditRecord'/:id='${state.Profile.USRCode}'`, state.Profile)
                                                     .then ((res) =>  {
                                                            // console.log(`res.data ${ JSON.stringify(res.data[0])}`)
                                                            console.log ('Record has successfuly been updated!!!')
                                                      
                                                            })
                                                     .catch((err) => {
                                                            console.log (err);
                                                            })
                                                      
                                                return state;   

                                          },
                        
                        deleteRecord:     (state, {payload})  => {
                              // *** TEST ***
                                                // console.log(`payload ${ JSON.stringify(payload)}`)
                                                
                                                // console.log(`deleteRecord {payload} ${payload}`)
                                                
                                                state = {...state,  fetchStatus: 'Idle' };

                                                // const selected =  payload;
                                                // const s =  selected.map ( (item, idx) => {
                                                //       return console.log(`selected: ${idx +1} : ${item}`)      
                                                // } )
                                                
                                                // reserved code: axios.delete("/<your endpoint>", { data:<"payload object">})
                                                
                                                Axios.delete(`/api-eportal/users/delete`, {headers: {type: 'Array'}, data: payload} )
                                                     .then ((res) =>  {
                                                      
                                                    //  console.log ('Record has successfuly been deleted!!!')
                                                      
                                                      })
                                                     .catch((err) => {
                                                            console.log (err);
                                                      })
                                          
                                                return state;   

                                          } 
                        
                       
      },

      
      extraReducers: (builder) => {
               
               builder
               
                  .addCase(fetchUsers.pending, (state, action) => {
                       state = {...state, fetchStatus: 'Idle',  List: [] };    
                       return state;       
                 })
                  .addCase(fetchUsers.fulfilled, (state, action) => {
                       // console.log(`fetchUsers's Promise has been fulfilled !!!`)  
                       state = {...state, fetchStatus: 'Succeeded',  List: action.payload };
                       return state;       
                 })
                  .addCase(fetchUsers.rejected, (state, action) => {
                       state = {...state, fetchStatus: 'Rejected',  List: [] };    
                       return state;       
                 })

                 // ===================================================================================================================
                 .addCase(fetchNewGeneratedID.pending, (state, action) => {
                        state = {...state,  Profile: {...data} };    
                        return state;       
                  })
                  .addCase(fetchNewGeneratedID.fulfilled, (state, action) => {
                        // console.log('Promise has been fulfilled !!!')  
                        console.log(`fetchNewGeneratedID/action.payload ${JSON.stringify(action.payload)}`)
                        state = {...state, Profile: action.payload !== 'undefined'? {...data, USRCode: action.payload} : {...data}  };
                        
                         // alert(`state.Profile ${ JSON.stringify(state.Profile)}`)
                        return state;       
                  })
                  .addCase(fetchNewGeneratedID.rejected, (state, action) => {
                        state = {...state, Profile: {...data} };    
                        return state;       
                  })

                  // ===================================================================================================================
                  .addCase(fetchProfile.pending, (state, action) => {
                        state = {...state, fetchProfileStatus: 'Idle',  Profile: {...data} };    
                        return state;       
                  })
                  .addCase(fetchProfile.fulfilled, (state, action) => {
                        // console.log('Promise has been fulfilled !!!')  
                        // console.log(`fetchProfile/action.payload ${JSON.stringify(action.payload)}`)
                        state = {...state, fetchProfileStatus: 'Succeeded', Profile: action.payload !== 'undefined'? action.payload: {...data}  };
                        
                        // alert(`state.Profile ${ JSON.stringify(state.Profile)}`)
                        return state;       
                  })
                  .addCase(fetchProfile.rejected, (state, action) => {
                              state = {...state, fetchProfileStatus: 'Rejected',  Profile: {...data} };    
                              return state;       
                  })

                  // ===================================================================================================================
                  .addCase(fetchGateways.pending, (state, action) => {
                        state = {...state, fetchGatewayStatus: 'Idle',  Gateways: [] };    
                        return state;       
                  })
                   .addCase(fetchGateways.fulfilled, (state, action) => {
                        // console.log(`fetchUsers's Promise has been fulfilled !!!`)  
                        state = {...state, fetchGatewayStatus: 'Succeeded',  Gateways: action.payload };
                        // alert(`state.Gateways ${ JSON.stringify(state.Gateways)}`)
                        return state;       
                  })
                   .addCase(fetchGateways.rejected, (state, action) => {
                        state = {...state, fetchGatewayStatus: 'Rejected',  Gateways: [] };    
                        return state;       
                  })

                  
            

      }      
            
   }
)


export const  allUsers = (state) => state.users.List;
export const  userData = (state) => state.users.Profile;
export const  fetchStatus = (state) => state.users.fetchStatus;
export const  fetchProfileStatus = (state) => state.users.fetchProfileStatus;

export const  allGateways = (state) => state.users.Gateways;
export const  fetchGatewayStatus = (state) => state.users.fetchGatewayStatus;


export const { setUser, setCurrentID, changePassword, addNewRecord, editRecord, deleteRecord, doFetch, doFetchProgress, doProfileFetch, doGatewaysFetch, assignGateways, reloadGateways } = UsersSlice.actions;

export default UsersSlice.reducer;
