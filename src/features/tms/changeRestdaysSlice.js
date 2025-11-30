// use for user authentication purposes ...
import {createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import moment from 'moment';
import Axios from 'axios';

 
export const fetchChangeRestdays =  createAsyncThunk("changeRestdays/getAll",  async ({UserRecordLevelRights, setfetchProgressValue}) => {
    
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
            response = await Axios.get(`/api-eportal/change-restdays`, {params: {UserRecordLevelRights }}, configProgress)
                                  .then ((res) => res.data);
            
      } catch (error) {
            console.error(error);
      }

     // alert (`nice thunkc ${Object.keys(response)}`)
     // alert (`JSON.stringify(data) ${JSON.stringify(response)}`)

      return response;

 });


 export const fetchChangeRestdayDetails =  createAsyncThunk("changeRestdayDetails/getAll",  async ({Profile, UserRecordLevelRights, setfetchProgressValue}) => {
    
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
          response = await Axios.get(`/api-eportal/change-restdays/details`, {params: {Profile, UserRecordLevelRights }}, configProgress)
                                .then ((res) => res.data);
          
    } catch (error) {
          console.error(error);
    }

   // alert (`nice thunkc ${Object.keys(response)}`)
   // alert (`JSON.stringify(data) ${JSON.stringify(response)}`)

    return response;

});


export const fetchChangeRestdayDefault =  createAsyncThunk("ChangeRestdayDefault/getAll",  async ({Profile, UserRecordLevelRights, setfetchProgressValue}) => {
    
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
            response = await Axios.get(`/api-eportal/change-restdays/default`, {params: {Profile, UserRecordLevelRights }}, configProgress)
                                  .then ((res) => res.data);
            
      } catch (error) {
            console.error(error);
      }
  
      // alert (`nice thunkc ${Object.keys(response)}`)
     //  alert (`nice thunkc ${ JSON.stringify(response)}`)
     // alert (`JSON.stringify(data) ${JSON.stringify(response)}`)
  
      return response;
  
  });


export const getNewID = createAsyncThunk("changeRestdays/getNewID",  async ({AreaCode}) => {
                                          
      // const areacode = action.payload.areacode;
      const zeroPad = (num, places) => String(num).padStart(places, '0');

       const res =  await Axios.get(`/api-eportal/change-restdays/newid`, {params: {AreaCode} })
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

             // state = {...state,  fetchProfileStatus: 'Idle', Profile: {...data, EmployeeID: newID } };
             
       return newID; // state;  
});


export const fetchProfile =  createAsyncThunk("changeRestdays/fetchprofile",  async (Id) => {
      
      // alert (`JSON.stringify(data) ${JSON.stringify()}`)
     // alert ('jeff now!')
   
      let response = {};
   
       try {
             
            // response = await Axios.get('/api-eportal/employees/data-entry/data', { params: { id: Id} }).then ( (result) => result.data[0]);

             response = await Axios.get('/api-eportal/change-restdays/data-entry/data', { params: { id: Id} } );
             response = response.data[0];                       

       
       } catch (err) {
            
            console.log(`fetchProfile thunk: error: ${err}`);
            // console.log(`err.response.data : ${err.response.data}`);
            // console.log(`err.response.status : ${err.response.status}`);
            // console.log(`err.response.headers : ${err.response.headers}`);

       } 


   
     // alert (`fetchProfile thunk ${ JSON.stringify(response)}`)
      
     console.log (`fetchProfile: ${JSON.stringify(response)}`) 
   
      
      return response;
   
   });

 // ref: TimeIn:              moment(new Date()).format('MM/DD/YYYY hh:mm A'),
 //      EntryDate:           moment(new Date()).format('MM/DD/YYYY'),

export const data = {
                        
                        ShiftCode:             '',
                        ShiftID:               '',
                        EmployeeNo:            '', 
                        EmployeeID:            '', 
                        
                        Cdate:                 moment(new Date()).format('MM/DD/YYYY'), 
                        CdateTo:               moment(new Date()).format('MM/DD/YYYY'), 
                        ShiftStart:            moment(new Date()).format('hh:mm'), 
                        ShiftStop:             moment(new Date()).format('hh:mm'),
                        ShiftBreakS:           moment(new Date()).format('hh:mm'),  
                        ShiftBreakE:           moment(new Date()).format('hh:mm'), 
                        ShiftBreakAMStart:     moment(new Date()).format('hh:mm'), 
                        ShiftBreakAMStop:      moment(new Date()).format('hh:mm'), 
                        ShiftBreakPMStart:     moment(new Date()).format('hh:mm'), 
                        ShiftBreakPMStop:      moment(new Date()).format('hh:mm'), 
                        LunchEnable:           false, 
                        AMBrkEnabled:          false,
                        PMBrkEnabled:          false,
                        ShiftReference:        true,
                        ManualEntry:           false,
                        RequiredMinAllowedBeforeNextShifttoStartEnabled:          false, 
                        RequiredMinAllowedBeforeNextShifttoStart:                 false,
                        
                        
};


const initialState = {
                        List:                [],
                        Details:             [],
                        RestDefault:         [],
                        Profile:             {...data},

                        isValidate:          false,              //  Validate for saving records.
                        fetchDetailStatus:   'Idle',             // 'Init || Idle' || 'Loading' || 'Succeeded' || 'Failed' ===> fetch records !!!
                        fetchProfileStatus:  'Idle',             // 'Init || Idle' || 'Loading' || 'Succeeded' || 'Failed' ===> fetch records !!!
                        fetchStatus:         'Idle',             // 'Idle' || 'Loading' || 'Succeeded' || 'Failed' ===> fetch records !!!
                        fetchProgress:       0,
} ;    


const changeRestdaysSlice = createSlice (
   {
      name: 'changeRestdays',
      initialState,
      reducers:  {
            
                     setChangeRestday:    (state, action) => {
                                             
                                             // state = {...state, Username: action.payload.Username, Password: action.payload.Password,  isValidate: getValidate(action.payload)}; 
                                             // state = {...state, isValidate: action.payload.isValidate}

                                             console.log(`action.payload ${Object.keys(action.payload)}`)

                                            //  console.log(`action.payload ${Object.values(action.payload)}`)
                                             
                                             // state = {...state, ...action.payload};
                                             state = {...state, ...action.payload};
                                             console.log(`state ${state.ShiftID}`)
                                             return state;
                                    },

                        setCurrentID:    (state, action) => {
                              state.Profile = {...state.Profile, ShiftID: action.payload.ShiftID};
                              console.log(`state currentID ${state.Profile.ShiftID}`)
                              return state;
                        },
                        
                        doFetch: (state) => {
                              
                              state = {...state, fetchStatus: 'Idle' };
                              return state;

                        },

                       

                        doFetchProgress: (state, {percentCompleted}) => {
                              
                              state = {...state, fetchProgress: percentCompleted };
                              return state;

                        },

                        
                        doProfileFetch: (state, action) => {
                              console.log (`doProfileFetch - payload ${action.payload}`)

                              // state = {...state, fetchProfileStatus: 'Idle' };
                              state = {...state, Profile: action.payload === 'Init'? {...data} : {...state.Profile},  fetchProfileStatus: action.payload };
                              
                              return state;

                        },

                        addNewRecord: (state, {payload}) => {
                              state = {
                                    ...state,
                                    fetchStatus: 'Idle',
                                    fetchDetailStatus: 'Init',
                                    Profile: { ...state.Profile, EmployeeID: payload.EmployeeID },
                                    Details: payload.Dates
                              };
                              
                              console.log(`addnewrecord-state-Profile: ${JSON.stringify(state.Profile)}`);
                              console.log(`addnewrecord-state-Details: ${JSON.stringify(state.Details)}`);
                              
                              // ✅ Validate Details before proceeding
                              if (!state.Details || state.Details.length === 0) {
                                    console.error("Error: Details are missing or empty");
                                    return state; // Prevent sending empty requests
                              }
                              
                              const url = `/api-eportal/change-restdays/AddNewRecord/${state.Profile.EmployeeID}`;
                              
                              Axios.post(url, state.Details)
                                    .then((response) => {
                                          console.log("Record has successfully been updated!", response.data);
                                    })
                                    .catch((err) => {
                                          console.error("Error updating record:", err.message);
                                    });
                              
                              return state;

                              } ,
                                                

                        editRecord:     (state, {payload})  => {
                              
                                                state = {...state,  fetchStatus: 'Idle',  Profile: payload  };
                                                console.log (`editrecord-state: ${ JSON.stringify(state.Profile)}`)

                                                // alert(`dispatch app.post ('/api-eportal/employees/:mode/:id/:data', (req, res) => {`)
                                                // Axios.post(`/api-eportal/employees/:mode='EditRecord'/:id='${state.Profile.EmployeeID}'/:data=${state.Profile}`)
                                                Axios.post(`/api-eportal/change-restdays?mode='EditRecord'&id='${state.Profile.ShiftID}'`, state.Profile)
                                                .then (() =>  {
                                                      // console.log(`res.data ${ JSON.stringify(res.data[0])}`)
                                                      console.log ('Record has successfuly been updated!!!')
                                                })
                                                .catch((err) => {
                                                      console.error('Error updating record:', err.message);
                                                })
                                                
                                                return state;   


                                          },
                        
                        deleteRecord:     (state, {payload})  => {
                              // *** TEST ***
                                          // console.log(`payload ${ JSON.stringify(payload)}`)
                                          
                                          console.log(`deleteRecord {payload} JSON.Stringify(${payload})`)
                                          
                                          state = {...state,  fetchStatus: 'Idle' };

                                          // const selected =  payload;

                                          // const s =  selected.map ( (item, idx) => {
                                          //       return console.log(`selected: ${idx +1} : ${item}`)      
                                          // } )
                                          
                                          // reserved code: axios.delete("/<your endpoint>", { data:<"payload object">})
                                          
                                          Axios.delete(`/api-eportal/change-restdays/delete`, {headers: {type: 'Array'}, data: payload} )
                                          .then ( () =>  {
                                          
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
                 
                .addCase(fetchChangeRestdays.pending, (state, action) => {
                       state = {...state, fetchStatus: 'Idle',  List: [] };    
                       return state;       
                })
                .addCase(fetchChangeRestdays.fulfilled, (state, action) => {
                       // console.log(`fetchChangeRestdays's Promise has been fulfilled !!!`)  
                       state = {...state, fetchStatus: 'Succeeded',  List: action.payload };
                       return state;       
                })
                 .addCase(fetchChangeRestdays.rejected, (state, action) => {
                       state = {...state, fetchStatus: 'Rejected',  List: [] };    
                       return state;       
                })

                

                .addCase(fetchChangeRestdayDetails.pending, (state, action) => {
                        state = {...state, fetchStatusDetails: 'Idle',  Details: [] };    
                        return state;       
                })
                .addCase(fetchChangeRestdayDetails.fulfilled, (state, action) => {
                        // console.log(`fetchChangeRestdays's Promise has been fulfilled !!!`)  
                        state = {...state, fetchStatusDetails: 'Succeeded',  Details: action.payload };
                        return state;       
                })
                .addCase(fetchChangeRestdayDetails.rejected, (state, action) => {
                        state = {...state, fetchStatusDetails: 'Rejected',  Details: [] };    
                        return state;       
                })



                .addCase(fetchChangeRestdayDefault.pending, (state, action) => {
                        state = {...state, fetchStatusDetails: 'Idle',  Details: [] };    
                        return state;       
                })
                .addCase(fetchChangeRestdayDefault.fulfilled, (state, action) => {
                              // console.log(`fetchChangeRestdays's Promise has been fulfilled !!!`)  
                              state = {...state, fetchStatusDetails: 'Succeeded',  Details: action.payload };
                              return state;       
                })
                .addCase(fetchChangeRestdayDefault.rejected, (state, action) => {
                              state = {...state, fetchStatusDetails: 'Rejected',  Details: [] };    
                              return state;       
                })


                
                .addCase(fetchProfile.pending, (state, action) => {
                        state = {...state, fetchProfileStatus: 'Idle',  Profile: {...data} };    
                        return state;       
                  })
                .addCase(fetchProfile.fulfilled, (state, action) => {
                        // console.log('Promise has been fulfilled !!!')  
                        console.log(`fetchProfile/action.payload ${JSON.stringify(action.payload)}`)
                        state = {...state, fetchProfileStatus: 'Succeeded', Profile: action.payload !== 'undefined'? action.payload: {...data}  };
                        
                        // alert(`state.Profile ${ JSON.stringify(state.Profile)}`)
                        return state;       
                })
                .addCase(fetchProfile.rejected, (state, action) => {
                        state = {...state, fetchProfileStatus: 'Rejected',  Profile: {...data} };    
                        return state;       
                })
            

      }      
            
   }

)


export const  allChangeRestdays = (state) => state.changeRestdays.List;
export const  changeRestdays = (state) => state.changeRestdays.Details;
export const  changeRestdayData = (state) => state.changeRestdays.Profile;
export const  restdayDefault = (state) => state.changeRestdays.RestDefault;
export const  fetchStatus = (state) => state.changeRestdays.fetchStatus;
export const  fetchStatusDetails = (state) => state.changeRestdays.fetchStatusDetails;
export const { setChangeRestday, setCurrentID, addNewRecord, editRecord, deleteRecord, doFetch, doFetchProgress, doProfileFetch } = changeRestdaysSlice.actions;

export default changeRestdaysSlice.reducer;
