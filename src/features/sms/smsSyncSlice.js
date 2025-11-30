
// use for user authentication purposes ...
import {createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import Axios from 'axios';


export const fetchSmsSyncProfile =  createAsyncThunk("sms/fetchSmsSyncProfile",  async (Id) => {
      
      let response = {};
   
       try {
             
             response = await Axios.get('/api-bernales/smssync/data-entry/data', { params: { id: Id} });
             response = response.data[0];                       
       
       } catch (err) {
            
            console.log(`fetchSmsSyncProfile thunk: error: ${err}`);

       } 
      
      return response;
   
});


export const data = {
                        SyncInboxTime:      '',
                        SyncInboxFreq:      'Daily',
                        IsSyncInbox:        false,
                        IsSyncInboxStats:   false,
                        
                        SyncOutboxTime:     '',
                        SyncOutboxFreq:     'Daily',
                        IsSyncOutbox:       false,
                        IsSyncOutboxStats:  false,
                        
                        SyncDbaseTime:      '',
                        SyncDbaseFreq:      'Daily',
                        IsSyncDbase:        false,
                        
};


const initialState = {
                        List:                [],
                        Profile:             {...data},
                        
                        isValidate:          false,              // Validate for saving records.
                        fetchSmsSyncProfileStatus:  'Idle',             // 'Init || Idle' || 'Loading' || 'Succeeded' || 'Failed' ===> fetch records !!!
                        fetchStatus:         'Idle',             // 'Idle' || 'Loading' || 'Succeeded' || 'Failed' ===> fetch records !!!
                        fetchProgress:        0,
                     }



const smsSyncSlice = createSlice (
   {
      name: 'smsSync',
      initialState,
      reducers:  {
            
                        setData:    (state, action) => {
                                             
                                            state.Profile = {...state.Profile, ...action.payload};
                                            return state;
                                    },

                        isValidate: (state, action) => {
                                       
                                          const isCanSave = [state.Profile.EmployeeID, state.Profile.Lastname, state.Profile.Firstname, state.Profile.Middlename].every(Boolean) ;
                                          state = {...state, isValidate: isCanSave };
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
                              console.log (`doProfileFetch - payload ${action.payload}`)

                              state = {...state, Profile: action.payload === 'Init'? {...data} : {...state.Profile},  fetchSmsSyncProfileStatus: action.payload };
                              
                              return state;

                        },

                        
                        addNewRecord:     (state, {payload})  => {
                              
                                                // state = {...state, fetchStatus: 'Idle', Profile: payload  };
                                                state = {...state, fetchStatus: 'Idle', fetchSmsSyncProfileStatus: 'Init', Profile: payload  };
                                                console.log (`addnewrecord-state: ${ JSON.stringify(state.Profile)}`)
                                                // console.log (`addnewrecord-state ...`)
                                                
                                                Axios.post(`/api-bernales/smssync/:mode='AddNewRecord'/:id='${state.Profile.EmployeeID}'`, state.Profile)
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
                                                console.log (`editrecord-state: ${ JSON.stringify(state.Profile)}`)

                                                Axios.post(`/api-bernales/smssync/:mode='EditRecord'/:id='${state.Profile.EmployeeID}'`, state.Profile)
                                                .then ((res) =>  {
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
                                                
                                                Axios.delete(`/api-bernales/smssync/delete`, {headers: {type: 'Array'}, data: payload} )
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
                        
                        //      .addCase(getNewID.pending, (state, action) => {
                        //           state = {...state, fetchSmsSyncProfileStatus: 'Idle',  Profile: {...data} };    
                        //           return state;       
                        //       })
                        //      .addCase(getNewID.fulfilled, (state, action) => {
                        //            state = {...state,  fetchSmsSyncProfileStatus: 'Succeeded', Profile: {...state.Profile, EmployeeID: action.payload, EnrollNo: action.payload } };
                        //             return state;       
                        //       })
                        //      .addCase(getNewID.rejected, (state, action) => {
                        //             state = {...state, fetchSmsSyncProfileStatus: 'Rejected',  Profile: {...data} };    
                        //             return state;       
                        //       })
                             
                             
                              .addCase(fetchSmsSyncProfile.pending, (state, action) => {
                                    state = {...state, fetchSmsSyncProfileStatus: 'Idle',  Profile: {...data} };    
                                    return state;       
                                    })
                              .addCase(fetchSmsSyncProfile.fulfilled, (state, action) => {
                                    console.log(`action.payload`,action.payload)
                                    state = {...state, fetchSmsSyncProfileStatus: 'Succeeded', Profile: action.payload !== 'undefined'? action.payload: {...data}  };
                                    console.log(`state`, state)
                                    return state;       
                                    })
                              .addCase(fetchSmsSyncProfile.rejected, (state, action) => {
                                    state = {...state, fetchSmsSyncProfileStatus: 'Rejected',  Profile: {...data} };    
                                    return state;       
                                    })

                             
                                    
                              }      
            
   }

)



export const  SmsSyncData = (state) => state.smsSync.Profile;
export const  allSmsSync = (state) => state.smsSync.List;

export const  fetchStatus = (state) => state.smsSync.fetchStatus;
export const  fetchProgress = (state) => state.smsSync.fetchProgress;
export const  fetchProfStatus = (state) => state.smsSync.fetchSmsSyncProfileStatus;


export const { setData, setCurrentID, addNewRecord, editRecord, deleteRecord, doFetch, doFetchProgress, doProfileFetch } = smsSyncSlice.actions;
export default smsSyncSlice.reducer;



