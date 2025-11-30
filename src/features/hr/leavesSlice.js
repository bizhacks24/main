
// use for user authentication purposes ...
import {createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import moment from 'moment';
import Axios from 'axios';


// *** IMPORTANT - DATE MANIPULATIONS *** 
//     To make sure your 'YYYY-MM-DD' string is parsed as a true local date (without UTC drift), use customParseFormat.
//     parsed as local date without time zone shift

import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';

dayjs.extend(customParseFormat); // 🔁 EXTEND
dayjs.extend(isSameOrBefore); // 🔁 EXTEND

 
export const fetchLeaves =  createAsyncThunk("leaves/getAll",  async ({EmployeeID, DateRange, UserRecordLevelRights, setfetchProgressValue}) => {
    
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
            
            
            response = await Axios.get(`/api-eportal/leaves/applied`, {params: {EmployeeID, DateRange, UserRecordLevelRights }}, configProgress)
                                  .then ((res) => res.data);


            
      } catch (error) {
            console.error(error);
      }

     // alert (`nice thunkc ${Object.keys(response)}`)
     // alert (`JSON.stringify(data) ${JSON.stringify(response)}`)

      return response;

 });


 export const generateNewID = createAsyncThunk("leaves/generateNewID",  async ({IDCode}) => {
                                          
      // const areacode = action.payload.areacode;
      const zeroPad = (num, places) => String(num).padStart(places, '0');

       const res =  await Axios.get(`/api-eportal/leaves/generateNewID`, {params: {IDCode} })
                         .then ((res) =>  {
                             // console.log(`res.data ${ JSON.stringify(res.data[0])}`)
                              console.log ('Record has successfuly been updated!!!')
                              return res.data[0]
             
                         })
                         .catch((err) => {
                              console.log (err);
                         })
                   
            console.log (`getNewID.res  : ${ JSON.stringify(res)}`)
            // const newID = `${IDCode}-${zeroPad (res.NewID, 4)}`
            // console.log (`generateNewID.res, zeroPad  : ${newID}`)

            // state = {...state,  fetchProfileStatus: 'Idle', Profile: {...data, EmployeeID: newID } };
            const newID = res.NewID;
             
       return newID; // state;  
});

export const fetchProfile =  createAsyncThunk("leaves/fetchprofile",  async (Id) => {
      
      // alert (`JSON.stringify(data) ${JSON.stringify()}`)
     // alert ('jeff now!')
   
      let response = {};
   
       try {
             
            // response = await Axios.get('/api-eportal/employees/data-entry/data', { params: { id: Id} }).then ( (result) => result.data[0]);

             response = await Axios.get('/api-eportal/leaves/data-entry/data', { params: { id: Id} } );
             // alert (`response: ${JSON.stringify(response)}`)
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


export const fetchLeaveCredits =  createAsyncThunk("leaves/leavecredits",  async ({EmployeeID, LVType='', UserRecordLevelRights, setfetchProgressValue}) => {
    
      // const configProgress = {
      //       onDownloadProgress: progressEvent => {
      //                                                 const total = parseFloat(progressEvent.event.target.getResponseHeader('Content-Length'));
      //                                                 const current = progressEvent.event.target.response.length
                                                
      //                                                 const percentCompleted = Math.round((current / total) * 100)
      //                                                 // dispatch(doFetchProgress(percentCompleted))
                                                    
      //                                                 setfetchProgressValue(percentCompleted) 

      //                                                // localStorage.setItem("fetchProgress", percentCompleted);
      //                                                // console.log(`Completed: percentCompleted: ${percentCompleted}`)
      //                                                // console.log('Completed: ', percentCompleted)
                                                    
      //                                            }
      
      // };                                           


      try {
            // const response = await Axios.get(`/api-eportal/leavecredits`, {params: {EmployeeID, LVType, UserRecordLevelRights }}, configProgress)
            const response = await Axios.get(`/api-eportal/leavecredits`, {params: {EmployeeID, LVType, UserRecordLevelRights }})
            return response.data[0] || {};
            
      } catch (error) {
            console.error('Leave credits', error);
            throw error;
      }

 });

 export const fetchWithProgress = async (url, params, onProgress) => {
  return Axios.get(url, {
    params,
    onDownloadProgress: (e) => {
      const total = parseFloat(e.event?.target?.getResponseHeader?.('Content-Length') || 0);
      if (total) {
        const current = e.event?.target?.response?.length || 0;
        const percent = Math.round((current / total) * 100);
        onProgress?.(percent);
      }
    },
  });
};


export const getLeaveApplicationStatus =  createAsyncThunk("leaves/leaveApplications",  async ({EmployeeID, UserRecordLevelRights, setfetchProgressValue}) => {
    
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
            // const response = await Axios.get(`/api-eportal/leaveApplications/status`, {params: {EmployeeID, UserRecordLevelRights }}, configProgress)
            const response = await fetchWithProgress(
                                                      '/api-eportal/leaveApplications/status',
                                                      { EmployeeID, UserRecordLevelRights },
                                                      setfetchProgressValue
                                                      );


            console.log("*** response.data[0] *** ", response.data[0])                      
            return response.data[0] || {};
            
      } catch (error) {
            console.error("Failed to fetch leave application status:", error);
            throw error;
      }
  

 });
 
 
export const data = {
                        EntryDate:           dayjs(),
                        LeaveID:             '',
                        EmployeeNo:          '', 
                        EmployeeID:          '', 
                        FirstName:           '', 
                        MI:                  '',
                        LastName:            '', 
                        LDFrom:              dayjs(), 
                        LDTo:                dayjs(), 
                        TimeIn:              dayjs(), 
                        TimeOut:             dayjs(), 
                        CntLVas:             'Whole Day', 
                        LvWPay:              true,
                        LvWoPay:             false,
                        CntLVDesc:           '', 
                        LVType:              '', 
                        Reason:              '', 
                        LperYr:              0,
                        DeptID:              '', 
                        VerifyMode:          '', 
                        IsApprovedLeave:     true, 
                        PreparedBy:          '', 
                        CheckedBy:           '', 
                        ApprovedBy:          '', 
                        isAppliedLeave_autoGenerated: false,
                        StatusID:            '',
                        lvTotalCredits:       0,
};


const initialState = {
                        List:                [],
                        Profile:             {...data},

                        LVCredits:           {}, // Leave Credits 

                        isValidate:          false,              //  Validate for saving records.
                        fetchProfileStatus:  'Idle',             // 'Init || Idle' || 'Loading' || 'Succeeded' || 'Failed' ===> fetch records !!!
                        fetchStatus:         'Idle',             // 'Idle' || 'Loading' || 'Succeeded' || 'Failed' ===> fetch records !!!
                        fetchLeaveCreditStatus: 'Idle',          // 'Idle' || 'Loading' || 'Succeeded' || 'Failed' ===> fetch leave credits !!!
                        fetchProgress:       0,
} ;    


const leavesSlice = createSlice (
   {
      name: 'leaves',
      initialState,
      reducers:  {
            
                     setLeave:    (state, action) => {
                                             
                                             // state = {...state, Username: action.payload.Username, Password: action.payload.Password,  isValidate: getValidate(action.payload)}; 
                                             // state = {...state, isValidate: action.payload.isValidate}

                                             console.log(`action.payload ${Object.keys(action.payload)}`)

                                            //  console.log(`action.payload ${Object.values(action.payload)}`)
                                             
                                             // state = {...state, ...action.payload};
                                             state = {...state, ...action.payload};
                                             console.log(`state ${state.DeptID}`)
                                             return state;
                                    },

                        setCurrentID:    (state, action) => {
                              state.Profile = {...state.Profile, DeptID: action.payload.DeptID};
                              console.log(`state currentID ${state.Profile.DeptID}`)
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

                        
                        doProfileFetch: (state, action) => {
                              console.log (`doProfileFetch - payload ${action.payload}`)

                              // state = {...state, fetchProfileStatus: 'Idle' };
                              state = {...state, Profile: action.payload === 'Init'? {...data} : {...state.Profile},  fetchProfileStatus: action.payload };
                              
                              return state;

                        },

                                               

                        addNewRecord:     (state, {payload})  => {
                              
                                                // state = {...state, fetchStatus: 'Idle', Profile: payload  };
                                                state = {...state, fetchStatus: 'Idle', fetchProfileStatus: 'Init', Profile: payload  };
                                                console.log (`addnewrecord-state: ${ JSON.stringify(state.Profile)}`)
                                                // console.log (`addnewrecord-state ...`)
                                                // alert (`state.Profile.LeaveID: ${state.Profile.LeaveID}`)
                                                // Axios.post(`/api-eportal/leaves/:mode='AddNewRecord'/:id='${state.Profile.DeptID}'`, state.Profile)
                                                Axios.post(`/api-eportal/leaves/AddNewRecord/${state.Profile.LeaveID}`, state.Profile)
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
                                                Axios.post(`/api-eportal/leaves/EditRecord/${state.Profile.LeaveID}`, state.Profile)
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

                                                // const selected =  payload;
                                                // const s =  selected.map ( (item, idx) => {
                                                //       return console.log(`selected: ${idx +1} : ${item}`)      
                                                // } )
                                                
                                                // reserved code: axios.delete("/<your endpoint>", { data:<"payload object">})
                                                
                                                Axios.delete(`/api-eportal/leaves/delete`, {headers: {type: 'Array'}, data: payload} )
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
               
                // fetchLeaves  
               .addCase(fetchLeaves.pending, (state, action) => {
                       state = {...state, fetchStatus: 'Loading',  List: [] };    
                       return state;       
                 })
                 .addCase(fetchLeaves.fulfilled, (state, action) => {
                       // console.log(`fetchLeaves's Promise has been fulfilled !!!`)  
                       state = {...state, fetchStatus: 'Succeeded',  List: action.payload };
                       return state;       
                 })
                 .addCase(fetchLeaves.rejected, (state, action) => {
                       state = {...state, fetchStatus: 'Rejected',  List: [] };    
                       return state;       
                 })
                
                 // fetchLeaveCredits
                 .addCase(fetchLeaveCredits.pending, (state, action) => {
                        //      state = {...state, fetchLeaveCreditStatus: 'Idle',  LVCredits: {} };    
                        state = {...state, fetchLeaveCreditStatus: 'Loading', };    
                       return state;       
                 })
                 .addCase(fetchLeaveCredits.fulfilled, (state, action) => {
                       console.log(`fetchLeaves's Promise has been fulfilled !!!`, action.payload)  
                       // alert (`fetchLeaveCredits.fulfilled: ${JSON.stringify(action.payload)}`)
                       state = {...state, fetchLeaveCreditStatus: 'Succeeded',  LVCredits: action.payload };
                       return state;       
                 })
                 .addCase(fetchLeaveCredits.rejected, (state, action) => {
                       state = {...state, fetchLeaveCreditStatus: 'Rejected',  LVCredits: {} };    
                       return state;       
                 })
                 

                 // fetchProfile
                 .addCase(fetchProfile.pending, (state, action) => {
                        state = {...state, fetchProfileStatus: 'Loading',  Profile: {...data} };    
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


export const  allLeaves = (state) => state.leaves.List;
export const  leaveData = (state) => state.leaves.Profile;

export const leaveCredits = (state) => state.leaves.LVCredits;
                                     


export const  fetchStatus = (state) => state.leaves.fetchStatus;
export const  fetchLeaveCreditsStatus = state => state.leaves.fetchLeaveCreditStatus;

export const { setLeave, setCurrentID, addNewRecord, editRecord, deleteRecord, doFetch, doFetchProgress, doProfileFetch } = leavesSlice.actions;


export default leavesSlice.reducer;
