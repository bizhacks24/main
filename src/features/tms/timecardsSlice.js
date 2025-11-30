
import {createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import Axios from 'axios';
import moment from 'moment';

import { useDispatch } from 'react-redux';


// export const fetchTimecards =  createAsyncThunk("timecards/fetchTimecards",  async ({eProfile, setfetchProgressValue}, { rejectWithValue }) => {
export const fetchTimecards =  createAsyncThunk("timecards/fetchTimecards",  async (profileAndProgressStats, { rejectWithValue }) => {     
      // const dispatch  = useDispatch();

      // console.log (`fetchTimecards ${ Status }`)
  
      let response = [];
      // const configProgress = {
      //       onDownloadProgress: progressEvent => {
      //                                                 const total = parseFloat(progressEvent.currentTarget.responseHeaders['Content-Length'])
      //                                                 const current = progressEvent.currentTarget.response.length
                                                
      //                                                 const percentCompleted = Math.floor((current / total) * 100)
      //                                                 console.log('Completed: ', percentCompleted)
      //                                            }
      // };

      // OLD CODES: 0502-2025
      // const configProgress = {
      //       onDownloadProgress: progressEvent => {
      //                               const total = parseFloat(progressEvent.event.target.getResponseHeader('Content-Length'));
      //                               const current = progressEvent.event.target.response.length
                              
      //                               const percentCompleted = Math.round((current / total) * 100)
      //                               // dispatch(doFetchProgress(percentCompleted))
                                    
      //                               profileAndProgressStats.setfetchProgressValue(percentCompleted) 

      //                               // localStorage.setItem("fetchProgress", percentCompleted);
      //                               // console.log(`Completed: percentCompleted: ${percentCompleted}`)
      //                               // console.log('Completed: ', percentCompleted)
                                    
      //                         }
      // };
      
      const configProgress = {
            onDownloadProgress: (progressEvent) => {
                const total = progressEvent.total; // Axios automatically provides this
                const current = progressEvent.loaded; // Bytes downloaded so far
        
                if (total) {
                    const percentCompleted = Math.round((current / total) * 100);
                    
                    console.log(`Download Progress: ${percentCompleted}%`);
                    
                    // Make sure profileAndProgressStats.setfetchProgressValue is correctly passed
                    if (profileAndProgressStats?.setfetchProgressValue) {
                        profileAndProgressStats.setfetchProgressValue(percentCompleted);
                    }
                }
            }
        };

      // const configProgress = { 
      //         onDownloadProgress: (progressEvent) => {
      //                                                       const progress = progressEvent.loaded / progressEvent.event.target.getResponseHeader('x-file-size');
      //                                                       const percent = Math.round(progress * 100);
      //                                                       console.log(`Percent Complete  ${percent}%`)
      //                                                }
      // }
 
      try {
            const response = await Axios.get(`/api-eportal/timecards`, {
                params: profileAndProgressStats.eProfile,
                onDownloadProgress: configProgress.onDownloadProgress
            });
        
            return response.data; // No need for .then()
        } catch (error) {
            console.error(`fetchTimecards thunk: error:`, error);
        }

      // try {
      //       const response = await Axios.get(`/api-eportal/timecards`, {
      //             params: profileAndProgressStats.eProfile, // If eProfile contains query parameters
      //             headers: { ...configProgress } // Assuming configProgress contains necessary headers
      //       });
        
      //       return response.data;
      // } catch (error) {
      //       console.error(`fetchTimecards thunk: error:`, error);
      // }

      
            // alert (`fetchTimecards thunk ${Object.keys(response)}`)
            return response;
  
  });
 
// export const fetchTimecards = createAsyncThunk("timecards/fetchTimecards", async (eProfile, { rejectWithValue }) => {
     
//       try {
//             const response = await Axios.get(`/api-eportal/timecards`, {
//                   params: eProfile, 
//                   onDownloadProgress: (progressEvent) => {
//                                           const total = progressEvent.total;
//                                           const current = progressEvent.loaded;
//                                           if (total) {
//                                           const percentCompleted = Math.round((current / total) * 100);
//                                           console.log(`Download Progress: ${percentCompleted}%`);
//                                           // Update state inside your component, not here.
//                                           }
//                   }
//             });
      
//                   return response.data;

//             } catch (error) {
            
//                   console.error(`fetchTimecards thunk: error:`, error);
//                   return rejectWithValue(error.response?.data || "Something went wrong");

//             }

//       }

// );



// hold this fetchProfile , dont use !
// export const fetchProfile =  createAsyncThunk("timecards/fetchprofile",  async (TRID) => {
      
//       // alert (`JSON.stringify(data) ${JSON.stringify()}`)
//       // alert ('jeff now!')
   
//       let response = {};
   
//        try {
//              response = await Axios.get(`/api-eportal/timecards/dataentry/${TRID}`)
//                                    .then ((res) => res.data[0]);
                                   
//              // Id.OnInput ();  

//        } catch (error) {
//              console.error(error);
//        } 
   
//       // alert (`fetchProfile thunk ${ JSON.stringify(response)}`)
//       return response;
   
// });

export const fetchProfile = createAsyncThunk("timecards/fetchprofile", async (trid, { rejectWithValue }) => {
      try {
          const { data } = await Axios.get(`/api-eportal/timecards/dataentry/${trid}`);
  
          // Ensure response exists and has at least one item
          if (data && data.length > 0) {
              return data[0]; // Extracting the first item
          } else {
              return rejectWithValue("No profile data found");
          }
  
      } catch (error) {
          console.error("Error fetching profile:", error);
  
          // Return the error message so Redux can handle it properly
          return rejectWithValue(error.response?.data?.message || "Failed to fetch profile data");
      }

});


export const data = {
                        TRID:          '',
                        DeviceNo:      '',
                        EnrollNo:      '',
                        EmployeeID:    '',
                        VerifyMode:    '',
                        InOutMode:     '',
                        LogDate:       moment(new Date()).format('MM/DD/YYYY'),
                        LogTime:       moment(new Date()).format('MM/DD/YYYY HH:NN AMPM'),
                        Photo:         null,
                        Notes:         '',
                        UserName:      '',
                        DeptID:        '',


   };

const initialState = {
                        List:                [],
                        Profile:             data,
 
                        isValidate:          false,              // Validate for saving records.
                        addRequestStatus:    'Idle',             // 'Idle' || 'Pending' || 'Succeeded' || 'Failed'
                        fetchProfileStatus:  'Idle',             // 'Idle' || 'Loading' || 'Succeeded' || 'Failed' ===> fetch records !!!
                        fetchStatus:         '',                // 'Idle' || 'Loading' || 'Succeeded' || 'Failed' ===> fetch records !!!
                        fetchProgress:        0,
                     }


const timecardsSlice = createSlice (
   {
      name: 'timecards',
      initialState,
      reducers:  {
            
                        setTimecard:    (state, action) => {
                                             
                                             // state = {...state, Username: action.payload.Username, Password: action.payload.Password,  isValidate: getValidate(action.payload)}; 
                                             // state = {...state, isValidate: action.payload.isValidate}

                                             console.log(`action.payload ${Object.keys(action.payload)}`)

                                            //  console.log(`action.payload ${Object.values(action.payload)}`)
                                             
                                             // state = {...state, ...action.payload};
                                             state.Profile = {...state.Profile, ...action.payload};
                                             console.log(`state ${state.Profile.TRID}`)
                                             return state;
                                    },

                        setCurrentID:    (state, action) => {
                                    
                              // console.log(`action.payload ${Object.keys(action.payload)}`)
                              //  console.log(`action.payload ${Object.values(action.payload)}`)
                              
                              // state = {...state, ...action.payload};
                              // state = {...state, {...Profile, TRID: action.payload.TRID} };
                              state.Profile = {...state.Profile, TRID: action.payload.TRID };
                              console.log(`state currentID ${state.TRID}`)
                              return state;
                        },
                        
                        isValidate: (state, action) => {
                              // validate the state.Profile if applicable for saving...
                              
                              // Form level validation or Field Level Validation (ref=useReference)
                              // const isCanSave = [state.Profile.TRID, state.Profile.Lastname, state.Profile.Firstname, state.Profile.Middlename, state.Profile.StatusID, state.Profile.DeptID].every(Boolean) && addRequestStatus === 'Idle' ;
                              const isCanSave = [state.Profile.TRID, state.Profile.Lastname, state.Profile.Firstname, state.Profile.Middlename].every(Boolean) ;


                              state = {...state, isValidate: isCanSave };
                              return state;

                        },

                        
                        doFetch: (state, {payload}) => {
                              
                              state = {...state, fetchStatus: payload || 'Idle' };
                              return state;

                        },

                        doFetchProgress: (state, {percentCompleted}) => {
                              
                              state = {...state, fetchProgress: percentCompleted };
                              return state;

                        },



                        addNewRecord:     (state, payload)  => {
                              
                              state = {...state, fetchStatus: 'Idle', Profile: payload.payload  };
                              console.log (`addnewrecord-state: ${ JSON.stringify(state.Profile)}`)
                              // console.log (`addnewrecord-state ...`)
                              
                              // Axios.post(`/api-eportal/timecards/AddNewRecord/${state.Profile.TRID}`, state.Profile)
                              // ai === auto-increment
                              Axios.post(`/api-eportal/timecards/AddNewRecord/ai`, state.Profile)
                                   .then ((res) =>  {
                                        // console.log(`res.data ${ JSON.stringify(res.data[0])}`)
                                        console.log ('Record has successfuly been updated!!!')
                                   
                                    })
                                   .catch((err) => {
                                         console.log (err);
                                    })
                                    
                              
                              return state;  


                        } ,

                        editRecord:     (state, payload)  => {
                              
                              state = {...state,  fetchStatus: 'Idle',  Profile: payload.payload  };
                              console.log (`editrecord-state: ${ JSON.stringify(state.Profile)}`)

                              // alert(`dispatch app.post ('/api-eportal/timecards/:mode/:id/:data', (req, res) => {`)
                              // Axios.post(`/api-eportal/timecards/:mode='EditRecord'/:id='${state.Profile.TRID}'/:data=${state.Profile}`)
                              Axios.post(`/api-eportal/timecards/EditRecord/${state.Profile.TRID}`, state.Profile)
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
                              // console.log(`{payload} ${payload}`)
                              
                              state = {...state,  fetchStatus: 'Idle' };

                              const selected =  payload;
                              const s =  selected.map ( (item, idx) => {
                                    return console.log(`selected: ${idx +1} : ${item}`)      
                              } )
                              
                              // reserved code: axios.delete("/<your endpoint>", { data:<"payload object">})
                              
                              Axios.delete(`/api-eportal/timecards/delete`, {headers: {type: 'Array'}, data: payload} )
                              .then ((res) =>  {
                                   
                                   console.log ('Record has successfuly been updated!!!')
                              
                               })
                              .catch((err) => {
                                    console.log (err);
                               })
                               
                         
                              return state;   

                        } 
      },

      extraReducers: (builder) => {
         builder
           .addCase(fetchTimecards.pending, (state, action) => {
                 state = {...state, fetchStatus: 'Loading',  List: [] };    
                 return state;       
           })
           .addCase(fetchTimecards.fulfilled, (state, action) => {
                 console.log('Promise has been fulfilled !!!')  
                 
                 state = {...state, fetchStatus: 'Succeeded', List: action.payload };
                 console.log(`state`, state)  

                 return state;       
           })
           .addCase(fetchTimecards.rejected, (state, action) => {
                 state = {...state, fetchStatus: 'Rejected', List: [] };    
                 return state;       
           })
           
           
           // ===================================================================================================================
           
           .addCase(fetchProfile.pending, (state, action) => {
                 state = {...state, fetchProfileStatus: 'Idle',  Profile: {} };    
                 return state;       
            })
            .addCase(fetchProfile.fulfilled, (state, action) => {
                 console.log('Promise has been fulfilled !!!')  
                 console.log(`action.payload ${action.payload}`)
                 state = {...state, fetchProfileStatus: 'Succeeded', Profile: action.payload };
                 
                // alert(`state.Profile ${ JSON.stringify(state.Profile)}`)
                 return state;       
            })
            .addCase(fetchProfile.rejected, (state, action) => {
                 state = {...state, fetchProfileStatus: 'Rejected',  Profile: {} };    
                 return state;       
            })
      }      
            
   }
)


export const  timecardData = (state) => state.timecards.Profile;
export const  allTimecards = (state) => state.timecards.List;
export const  fetchStatus = (state) => state.timecards.fetchStatus;
export const  fetchProgress = (state) => state.timecards.fetchProgress;
export const  fetchProfileStatus = (state) => state.timecards.fetchProfileStatus;

export const { setTimecard, setCurrentID, addNewRecord, editRecord, deleteRecord, doFetch, doFetchProgress } = timecardsSlice.actions;
export default timecardsSlice.reducer;


