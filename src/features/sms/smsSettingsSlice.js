
// use for user authentication purposes ...
import {createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import Axios from 'axios';
import {format as formatDt} from 'date-fns';


import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';

import {userAuthData} from '../users/authsSlice';


export const fetchSmsSettings =  createAsyncThunk("smsSettings/fetchSmsSettings",  async ({Status, QryMode, UserRecordLevelRights, setfetchProgressValue}) => {
            
      // console.log (`createAsyncThunk("smsSettings/fetchSmsSettings" ${JSON.stringify(UserRecordLevelRights)}`)
  
      // const configProgress = {
      //       onDownloadProgress: progressEvent => {
      //                                                 const total = parseFloat(progressEvent.currentTarget.responseHeaders['Content-Length'])
      //                                                 const current = progressEvent.currentTarget.response.length
                                                
      //                                                 const percentCompleted = Math.floor((current / total) * 100)
      //                                                 console.log('Completed: ', percentCompleted)
      //                                            }
      // };
      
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

      // const configProgress = { 
      //         onDownloadProgress: (progressEvent) => {
      //                                                       const progress = progressEvent.loaded / progressEvent.event.target.getResponseHeader('x-file-size');
      //                                                       const percent = Math.round(progress * 100);
      //                                                       console.log(`Percent Complete  ${percent}%`)
      //                                                }
      // }

      try {
                  // Make the GET request with Axios, including params and config
                  const response = await Axios.get(`/api-bernales/smssettings`, { params: { Status, QryMode, UserRecordLevelRights }, timeout: 60000  }, setfetchProgressValue, );
            
                  // Log the response data
                  // alert(`fetchSmsSettings thunk response: ${JSON.stringify(response.data)}`);
                  
                  // Return the data directly
                  
                  // return response.data // Authenticated Response: {"error_code":200,"sn":"dd44-0724-6045-0119","smsSettings":[{"incoming_smsCampaign_id"
                  // alert (`response : ${JSON.stringify(response)}`)
                  return response.data;

          
          } catch (err) {
                
                 // alert (`console.error(fetchSmsSettings thunk: error); ${err}`)
                 console.error(`fetchSmsSettings thunk: error: ${err}`);
          }
          

          // Log the final response outside the try-catch
          // alert(`fetchSmsSettings thunk: ${JSON.stringify(response.data)}`);
          return [];
          
  
  });


  export const fetchNewGeneratedID = createAsyncThunk("smsSettings/fetchNewGeneratedID",  async () => {
                                          
      // const areacode = action.payload.areacode;
      // const zeroPad = (num, places) => String(num).padStart(places, '0');
      // const res =  await Axios.get(`/api-bernales/users/newid`, {params: {AreaCode} })
      const res =  await Axios.get(`/api-bernales/smssettings/newid`)
                        .then ((res) =>  {
                            // console.log(`res.data ${ JSON.stringify(res.data[0])}`)
                             console.log ('Record has successfuly been updated!!!')
                             return res.data[0]
            
                        })
                        .catch((err) => {
                             console.log (err);
                        })
                  
             // console.log (`fetchNewGeneratedID.res  : ${ JSON.stringify(res)}`)
             // const newID = `${AreaCode}-${zeroPad (res.NewID, 4)}`
             // console.log (`fetchNewGeneratedID.res, zeroPad  : ${newID}`)
             

            // state = {...state,  fetchProfileStatus: 'Idle', Profile: {...data, ID: newID } };
            const newID = res.NewID
            console.log (`fetchNewGeneratedID.res,    : ${newID}`)
            
      return newID; // state;  
});

 
export const getNewID = createAsyncThunk("smsSettings/getNewID",  async ({AreaCode}) => {
                                          
      // const areacode = action.payload.areacode;
      const zeroPad = (num, places) => String(num).padStart(places, '0');

       const res =  await Axios.get(`/api-bernales/smssettings/newid`, {params: {AreaCode} })
                         .then ((res) =>  {
                             // console.log(`res.data ${ JSON.stringify(res.data[0])}`)
                              console.log ('Record has successfuly been updated!!!')
                              return res.data[0]
             
                         })
                         .catch((err) => {
                              console.log (err);
                         })
                   
              // console.log (`getNewID.res  : ${ JSON.stringify(res)}`)
              const newID = `${AreaCode}-${zeroPad (res.NewID, 4)}`
              console.log (`getNewID.res, zeroPad  : ${newID}`)

             // state = {...state,  fetchProfileStatus: 'Idle', Profile: {...data, ID: newID } };
             
       return newID; // state;  
});


export const isRecordExist = createAsyncThunk("smsSettings/isRecordExist",  async ({Gateway}) => {
       
       let isFound = false;

       const res =  await Axios.get(`/api-bernales/smssettings/isrecordexist`, {params: {Gateway} })
                   .then ((res) =>  {
                        console.log ('Record status, res.data[0]: ', res.data[0]?.Gateway )
                        return res.data[0]
                  })
                  .catch((err) => {
                       console.log (err);
                  })
                   
                  console.log ('Record status, res.data[0]: ', res )
                  isFound = res?.Gateway || false 
      
      return isFound; 
      
});



export const fetchProfile =  createAsyncThunk("smsSettings/fetchprofile",  async (Id) => {
      
      // alert (`JSON.stringify(data) ${JSON.stringify()}`)
     // alert ('jeff now!')
   
      let response = {};
   
       try {
             
            // response = await Axios.get('/api-bernales/smssettings/data-entry/data', { params: { id: Id} }).then ( (result) => result.data[0]);

             response = await Axios.get('/api-bernales/smssettings/data-entry/data', { params: { id: Id} });
             response = response.data[0];                       

       
       } catch (err) {
            
            console.log(`fetchProfile thunk: error: ${err}`);
            // console.log(`err.response.data : ${err.response.data}`);
            // console.log(`err.response.status : ${err.response.status}`);
            // console.log(`err.response.headers : ${err.response.headers}`);

       } 


   
      // alert (`fetchProfile thunk s ${ JSON.stringify(response)}`)
      
      // console.log (`fetchProfile: JSON.stringify(response)`) 
      // console.log (JSON.stringify(response))

      
      return response;
   
   });


  export const fetchStatistics  = createAsyncThunk( "smsSettings/fetchStatistics", async (payload) => {
                              
      let result = ''; // state.Statistics;

      await Axios.get(`/api-bernales/smssettings/query-criteria`, {params: {criteria: payload} } )
           .then ((res) =>  {
                  // console.log(`res.data ${ JSON.stringify(res.data[0])}`)
                  console.log ('Record has successfuly been updated!!!')
                  result = res.data[0];
                  })
           .catch((err) => {
                  // result = {TotalEmps: 0, TotalEmps_Active: 0, TotalEmps_Inactive: 0 };
                  console.log (err);
                  })
      
      console.log('JSON.stringify(result)',JSON.stringify(result) )
      
      return result;

});



export const data = {
                        ID:                  0,
                        Gateway:             'https://172.20.21.100', // default only
                        Notes:               '',
};


const initialState = {
                        List:                [],
                        Profile:             {...data},
                        Statistics:          {TotalEmps: 0, TotalEmps_Active: 0, TotalEmps_Inactive: 0, TotalEmps_newlyhired: 0 },
 
                        isValidate:          false,              // Validate for saving records.
                        fetchProfileStatus:  'Idle',             // 'Init || Idle' || 'Loading' || 'Succeeded' || 'Failed' ===> fetch records !!!
                        fetchStatus:         'Idle',             // 'Idle' || 'Loading' || 'Succeeded' || 'Failed' ===> fetch records !!!
                        fetchProgress:        0,
                     }



const smsSettingsSlice = createSlice (
   {
      name: 'smsSettings',
      initialState,
      reducers:  {
            
                        setEmployee:    (state, action) => {
                                             
                                             // state = {...state, Username: action.payload.Username, Password: action.payload.Password,  isValidate: getValidate(action.payload)}; 
                                             // state = {...state, isValidate: action.payload.isValidate}

                                             // console.log(`action.payload ${Object.keys(action.payload)}`)

                                            //  console.log(`action.payload ${Object.values(action.payload)}`)
                                             
                                             // state = {...state, ...action.payload};
                                             state.Profile = {...state.Profile, ...action.payload};
                                             // console.log(`state ${state.Profile.ID}`)
                                             return state;
                                    },

                        setCurrentID:    (state, action) => {
                                    
                              // console.log(`action.payload ${Object.keys(action.payload)}`)
                              //  console.log(`action.payload ${Object.values(action.payload)}`)
                              
                              // state = {...state, ...action.payload};
                              // state = {...state, {...Profile, ID: action.payload.ID} };
                              state.Profile = {...state.Profile, ID: action.payload.ID };
                              // console.log(`state currentID ${state.ID}`)
                              return state;
                        },
                        
                        isValidate: (state, action) => {
                              // validate the state.Profile if applicable for saving...
                              
                              // Form level validation or Field Level Validation (ref=useReference)
                              // const isCanSave = [state.Profile.ID, state.Profile.Lastname, state.Profile.Firstname, state.Profile.Middlename, state.Profile.StatusID, state.Profile.DeptID].every(Boolean) && addRequestStatus === 'Idle' ;
                              const isCanSave = [state.Profile.ID, state.Profile.Lastname, state.Profile.Firstname, state.Profile.Middlename].every(Boolean) ;


                              state = {...state, isValidate: isCanSave };
                              return state;

                        },

                        setDefaultValues: (state, action) => {
                              
                              state.Profile = {...state.Profile, ID: '', Lastname: '', Firstname: '', Middlename: '' };
                              return state;


                        },
                        
                        doFetch: (state, {payload}) => {
                              
                              state = {...state, fetchStatus: payload? payload: 'Idle' };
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

                        doStatistics:   (state, {payload}) => {
                              
                              let result = state.Statistics;

                              Axios.get(`/api-bernales/smssettings/query-criteria`, {params: {criteria: payload} } )
                                   .then ((res) =>  {
                                          // console.log(`res.data ${ JSON.stringify(res.data[0])}`)
                                          console.log ('Record has successfuly been updated!!!')
                                          result = res.data[0];
                                          })
                                   .catch((err) => {
                                          // result = {TotalEmps: 0, TotalEmps_Active: 0, TotalEmps_Inactive: 0 };
                                          console.log (err);
                                          })
                              
                              console.log('JSON.stringify(result)',JSON.stringify(result) )
                              state = {...state, Statistics:  result };  
                              return state;

                        },
                        

                        addNewRecord:     (state, {payload})  => {
                              
                                                // state = {...state, fetchStatus: 'Idle', Profile: payload  };
                                                state = {...state, fetchStatus: 'Idle', fetchProfileStatus: 'Init', Profile: payload  };
                                                // console.log (`addnewrecord-state: ${ JSON.stringify(state.Profile)}`)
                                                // console.log (`addnewrecord-state ...`)
                                                
                                                Axios.post(`/api-bernales/smssettings/:mode='AddNewRecord'/:id='${state.Profile.ID}'`, state.Profile)
                                                .then ((res) =>  {
                                                      // console.log(`res.data ${ JSON.stringify(res.data[0])}`)
                                                      console.log ('Record has successfuly been updated!!!')
                                                
                                                      })
                                                .catch((err) => {
                                                      console.log (err);
                                                      })
                                                      
                                                
                                                return state;  


                                          } ,

                        editRecord:     (state, {payload})  => {
                              
                                                state = {...state,  fetchStatus: 'Idle',  Profile: payload  };
                                                console.log (`editrecord-state, smssettings: ${ JSON.stringify(state.Profile)}`)

                                                // alert(`dispatch app.post ('/api-bernales/smssettings/:mode/:id/:data', (req, res) => {`)
                                                // Axios.post(`/api-bernales/smssettings/:mode='EditRecord'/:id='${state.Profile.ID}'/:data=${state.Profile}`)
                                                Axios.post(`/api-bernales/smssettings/:mode='EditRecord'/:id=${state.Profile.ID}`, state.Profile)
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
                                                
                                                console.log(`deleteRecord {payload} ${payload}`)
                                                
                                                state = {...state,  fetchStatus: 'Idle' };

                                                const selected =  payload;
                                                const s =  selected.map ( (item, idx) => {
                                                      return console.log(`selected: ${idx +1} : ${item}`)      
                                                } )
                                                
                                                // reserved code: axios.delete("/<your endpoint>", { data:<"payload object">})
                                                
                                                Axios.delete(`/api-bernales/smssettings/delete`, {headers: {type: 'Array'}, data: payload} )
                                                .then ((res) =>  {
                                                
                                                console.log ('Record has successfuly been deleted!!!')
                                                
                                                })
                                                .catch((err) => {
                                                      console.log (err);
                                                })
                                                
                                          
                                                return state;   

                                          } 
      },


      extraReducers: (builder) => {
                      
                      builder
                        
                             .addCase(getNewID.pending, (state, action) => {
                                  state = {...state, fetchProfileStatus: 'Idle',  Profile: {...data} };    
                                  return state;       
                              })
                             .addCase(getNewID.fulfilled, (state, action) => {
                                   // console.log('Promise has been fulfilled !!!')  
                                   // console.log(`getNewID/action.payload ${JSON.stringify(action.payload)}`)
                                   state = {...state,  fetchProfileStatus: 'Succeeded', Profile: {...state.Profile, ID: action.payload, EnrollNo: action.payload } };
                              
                                    // console.log(`state.Profile : ${JSON.stringify(state.Profile)}`)
                                    return state;       
                              })
                             .addCase(getNewID.rejected, (state, action) => {
                                    state = {...state, fetchProfileStatus: 'Rejected',  Profile: {...data} };    
                                    return state;       
                              })
                             
                             
                              // ===================================================================================================================
                             
                              .addCase(fetchSmsSettings.pending, (state, action) => {
                                    state = {...state, fetchStatus: 'Loading',  List: [] };    
                                    return state;       
                              })
                              .addCase(fetchSmsSettings.fulfilled, (state, action) => {
                                    // console.log('Promise has been fulfilled !!!')  
                                    state = {...state, fetchStatus: 'Succeeded', List: action.payload };
                                    console.log (`fetchSmsSettings : ${JSON.stringify(state)}`)
                                    return state;       
                              })
                              .addCase(fetchSmsSettings.rejected, (state, action) => {
                                    state = {...state, fetchStatus: 'Rejected', List: [] };    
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
                        
                              .addCase(fetchStatistics.pending, (state, action) => {
                                    state = {...state, Statistics: state.Statistics };    
                                    return state;       
                                    })
                              .addCase(fetchStatistics.fulfilled, (state, action) => {
                                    // console.log('Promise has been fulfilled !!!')  
                                    // console.log(`fetchProfile/action.payload ${JSON.stringify(action.payload)}`)
                                    state = {...state, Statistics: action.payload !== 'undefined'? action.payload: state.Statistics  };
                                    
                                    // alert(`state.Profile ${ JSON.stringify(state.Profile)}`)
                                    return state;       
                                    })
                              .addCase(fetchStatistics.rejected, (state, action) => {
                                    state = {...state,  Statistics: state.Statistics };    
                                    return state;       
                                    })
                                    
                                    
                              }      
            
   }

)


export const  allSmsSettings = (state) => state.smsSettings.List;
export const  smsSettingData = (state) => state.smsSettings.Profile;

export const  statistics = (state) => state.smsSettings.Statistics;
export const  fetchStatus = (state) => state.smsSettings.fetchStatus;
export const  fetchProgress = (state) => state.smsSettings.fetchProgress;
export const  fetchProfileStatus = (state) => state.smsSettings.fetchProfileStatus;


export const { setEmployee, setCurrentID, addNewRecord, editRecord, deleteRecord, doFetch, doFetchProgress, doProfileFetch, doStatistics } = smsSettingsSlice.actions;
export default smsSettingsSlice.reducer;



