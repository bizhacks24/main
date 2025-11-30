import {createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import Axios from 'axios';
import moment from 'moment';

 
export const fetchOTAuthorizations =  createAsyncThunk("otAuthorizations/getAll",  async ({EmployeeID, DateRange, UserRecordLevelRights, Type, setfetchProgressValue}) => {
    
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
            response = await Axios.get(`/api-eportal/ot-authorizations/type`, {params: {EmployeeID, DateRange, UserRecordLevelRights, Type }}, configProgress)
                                  .then ((res) => res.data);
            
      } catch (error) {
            console.error(error);
      }

     // alert (`nice thunkc ${Object.keys(response)}`)
     // alert (`JSON.stringify(data) ${JSON.stringify(response)}`)

      return response;

});

export const fetchOTAuthorizationByProfile =  createAsyncThunk("otAuthorizations/ByProfile",  async ({EmployeeID, DateRange, UserRecordLevelRights, Type, setfetchProgressValue}) => {
    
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
            response = await Axios.get(`/api-eportal/ot-authorizations/byProfileAndDatesq q`, {params: {EmployeeID, DateRange, UserRecordLevelRights, Type }}, configProgress)
                                  .then ((res) => res.data);
            
      } catch (error) {
            console.error(error);
      }

     // alert (`nice thunkc ${Object.keys(response)}`)
     // alert (`JSON.stringify(data) ${JSON.stringify(response)}`)

      return response;

 });


// serve as Details
export const fetchOTs =  createAsyncThunk("otAuthorizations/OTs",  async ({UserRecordLevelRights, Details, setfetchProgressValue}) => {
    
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
            response = await Axios.get(`/api-eportal/ot-authorizations/ots`, {params: {UserRecordLevelRights, Details }}, configProgress)
                                  .then ((res) => res.data);
      } catch (error) {
            console.error(error);
      }

     // alert (`nice thunkc ${Object.keys(response)}`)
     // alert (`JSON.stringify(data) ${JSON.stringify(response)}`)

       return response;

 });


 export const getNewID = createAsyncThunk("otAuthorizations/getNewID",  async ({AreaCode}) => {
                                          
      // const areacode = action.payload.areacode;
      const zeroPad = (num, places) => String(num).padStart(places, '0');

       const res =  await Axios.get(`/api-eportal/ot-authorizations/newid`, {params: {AreaCode} })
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

export const fetchProfile =  createAsyncThunk("otAuthorizations/fetchprofile",  async (Id) => {
      
      // alert (`JSON.stringify(data) ${JSON.stringify()}`)
     // alert ('jeff now!')
   
      let response = {};
   
       try {
             
            // response = await Axios.get('/api-eportal/employees/data-entry/data', { params: { id: Id} }).then ( (result) => result.data[0]);

             response = await Axios.get('/api-eportal/ot-authorizations/data-entry/data', { params: { id: Id} } );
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


export const fetchOTApplicationStatus =  createAsyncThunk("otAuthorizations/OTApplicationStatus",  async ({EmployeeID, DateRange, UserRecordLevelRights, setfetchProgressValue}) => {
    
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
            const response = await Axios.get(`/api-eportal/ot-authorizations/otapplications/status`, {params: {EmployeeID, DateRange}}, configProgress)
            return response.data[0] || {};

      } catch (error) {
            console.error(error);
            throw error;
      }


 });



export const data = {

       OTCode:                                           '',
       EmployeeNo:                                       '',
       EmployeeID:                                       '',
       OTDate:                                           moment(new Date()).format('MM/DD/YYYY'),
       OTDateT:                                          moment(new Date()).format('MM/DD/YYYY'),
       TFROM:                                            moment(new Date()).format('MM/DD/YYYY HH:NN AMPM'),
       TTO:                                              moment(new Date()).format('MM/DD/YYYY HH:NN AMPM'),
       BRKTimeset:                                    moment(new Date()).format('MM/DD/YYYY HH:NN AMPM'),
       BRKTIMEF:                                         moment(new Date()).format('MM/DD/YYYY HH:NN AMPM'),
       BRKTIMET:                                         moment(new Date()).format('MM/DD/YYYY HH:NN AMPM'),
       BRKTotalMinset:                                false,
       BRKTotalMins:                                  0, 
       
       OTHrsMax:                                         0,   // DUMMY: (TotalOTHrsMax_Standard, TotalOTHrsMax_Advanced)
       TotalOTHrsMax_Standard:                           0, 
       TotalOTHrsMax_Advanced:                           0,

       OTInterval:                                       0 ,
       isOTStraight:                                     false,
       Reason:                                           '',
       Type:                                             '',
       RequiredMinAllowedBeforeNextShifttoStartEnabled:  false,
       RequiredMinAllowedBeforeNextShifttoStart:         0,
       EarlyOTComp:                                      false,
       StartEarlyOT_Before_mins:                         0,
       EarlyOTMinIN:                                     moment(new Date()).format('MM/DD/YYYY HH:NN AMPM'),
       OTComp:                                           0,
       StartOT_After_mins:                               0,
       OTMaxOut:                                         moment(new Date()).format('MM/DD/YYYY HH:NN AMPM'),
       isCompute_OT2:                                    false,
       isCompute_OT3:                                    false,
       AutoGen_OT_ManualAuthorization:                   false,
       AutoGen_OT:                                       false,
       IsApprovedOT:                                     false,
       IsHoldOT:                                         false,
       OTPreparedBy:                                     '',
       OTCheckedBy:                                      '',
       OTApprovedBy:                                     '',
       IsSaveAsLogTimeRecord:                            moment(new Date()).format('MM/DD/YYYY HH:NN AMPM'),
       VerifyMode:                                       ''
};

const initialState = {
                        List:                           [],   // Masterlist
                        Details:                        [],   // Detail (Individual) Record per OTCode
                        Profile:                        {...data},

                        isValidate:                     false,              //  Validate for saving records.
                        fetchProfileStatus:             'Idle',             // 'Init || Idle' || 'Loading' || 'Succeeded' || 'Failed' ===> fetch records !!!
                        fetchStatus:                    'Idle',             // 'Idle' || 'Loading' || 'Succeeded' || 'Failed' ===> fetch records !!!
                        fetchDetailStatus:              'Idle',             // 'Idle' || 'Loading' || 'Succeeded' || 'Failed' ===> fetch records !!!
                        fetchProgress:                  0,
} ;    


const otAuthorizationsSlice = createSlice (
   { 
      name: 'otAuthorizations',
      initialState,
      reducers:  {
            
                     setOTAuthorization:    (state, action) => {
                                             
                                             // state = {...state, Username: action.payload.Username, Password: action.payload.Password,  isValidate: getValidate(action.payload)}; 
                                             // state = {...state, isValidate: action.payload.isValidate}

                                             console.log(`action.payload ${Object.keys(action.payload)}`)

                                            //  console.log(`action.payload ${Object.values(action.payload)}`)
                                             
                                             // state = {...state, ...action.payload};
                                             state = {...state, ...action.payload};
                                             console.log(`state ${state.OTCode}`)
                                             return state;
                                    },

                        setCurrentID:    (state, action) => {
                              state.Profile = {...state.Profile, OTCode: action.payload.OTCode};
                              console.log(`state currentID ${state.Profile.OTCode}`)
                              return state;
                        },
                        
                        doFetch: (state, {payload}) => {
                              console.log (`doFetch: (state, {payload}) => ${payload} `)
                              state = {...state, fetchStatus: payload }; // payload is either Init or Idle.
                              return state;
                        },

                        doFetchDetails: (state, {payload}) => {
                              console.log (`doFetch: (state, {payload}) => ${payload} `)
                              state = {...state, fetchDetailStatus: payload }; // payload is either Init or Idle.
                              return state;
                        },

                        doFetchProgress: (state, {percentCompleted}) => {
                              
                              state = {...state, fetchProgress: percentCompleted };
                              return state;

                        },

                        
                        doProfileFetch: (state, action) => {
                              // state = {...state, fetchProfileStatus: 'Idle' };
                              state = {...state, Profile: action.payload === 'Init'? {...data} : {...state.Profile},  fetchProfileStatus: action.payload };
                              
                              return state;

                        },

                        
                        addNewRecord:     (state, {payload})  => {
                              
                                                // state = {...state, fetchStatus: 'Idle', Profile: payload  };
                                                state = {...state, fetchStatus: 'Idle', fetchProfileStatus: 'Init', Profile: payload  };
                                                console.log (`addnewrecord-state: ${ JSON.stringify(state.Profile)}`)
                                                // console.log (`addnewrecord-state ...`)
                                                
                                                alert (`state.Profile.OTCode: ${JSON.stringify(payload)}`)
                                                
                                                Axios.post(`/api-eportal/ot-authorizations/AddNewRecord/${state.Profile.OTCode}`, state.Profile)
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

                                                // alert(`dispatch app.post ('/api-eportal/employees/:mode/:id/:data', (req, res) => {`)
                                                // Axios.post(`/api-eportal/employees/:mode='EditRecord'/:id='${state.Profile.EmployeeID}'/:data=${state.Profile}`)
                                                Axios.post(`/api-eportal/ot-authorizations/:mode='EditRecord'/:id='${state.Profile.OTCode}'`, state.Profile)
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
                                                // const s =  selected.map ( (item, idx) => {
                                                //       return console.log(`selected: ${idx +1} : ${item}`)      
                                                // } )
                                                
                                                // reserved code: axios.delete("/<your endpoint>", { data:<"payload object">})
                                                
                                                Axios.delete(`/api-eportal/ot-authorizations/delete`, {headers: {type: 'Array'}, data: payload} )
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
                  
                 // #1
                  .addCase(fetchOTAuthorizations.pending, (state, action) => {
                       state = {...state, fetchStatus: 'Idle',  List: [] };    
                       return state;       
                  })
                  .addCase(fetchOTAuthorizations.fulfilled, (state, action) => {
                       // console.log(`fetchOTAuthorizations's Promise has been fulfilled !!!`)  
                       state = {...state, fetchStatus: 'Succeeded',  List: action.payload };
                       return state;       
                  })
                  .addCase(fetchOTAuthorizations.rejected, (state, action) => {
                       state = {...state, fetchStatus: 'Rejected',  List: [] };    
                       return state;       
                  })

                 // #2
                  .addCase(fetchOTs.pending, (state, action) => {
                        state = {...state, fetchDetailStatus: 'Idle',  Details: [] };    
                        return state;       
                  })
                  .addCase(fetchOTs.fulfilled, (state, action) => {
                        state = {...state, fetchDetailStatus: 'Succeeded',  Details: action.payload };
                        console.log(`action.payload : ${JSON.stringify(action.payload)}`)
                        return state;       
                  })
                  .addCase(fetchOTs.rejected, (state, action) => {
                        state = {...state, fetchDetailStatus: 'Rejected',  Details: [] };    
                        return state;       
                  })

                  // #3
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
            

      }      
            
   }
)


export const  allOTAuthorizations = (state) => state.otAuthorizations.List;
export const  details = (state) => state.otAuthorizations.Details;
export const  otAuthorizationData = (state) => state.otAuthorizations.Profile;
export const  fetchStatus = (state) => state.otAuthorizations.fetchStatus;
export const  fetchDetailStatus = (state) => state.otAuthorizations.fetchDetailStatus;
export const { setOTAuthorization, setCurrentID, addNewRecord, editRecord, deleteRecord, doFetch, doFetchDetails,  doFetchProgress, doProfileFetch } = otAuthorizationsSlice.actions;

export default otAuthorizationsSlice.reducer;
