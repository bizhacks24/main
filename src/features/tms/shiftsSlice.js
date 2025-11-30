
// use for user authentication purposes ...
import {createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import moment from 'moment';
import Axios from 'axios';

 
export const fetchShifts =  createAsyncThunk("shifts/getAll",  async ({UserRecordLevelRights, setfetchProgressValue}) => {
    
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
            response = await Axios.get(`/api/shifts`, {params: {UserRecordLevelRights }}, configProgress)
                                  .then ((res) => res.data);
            
      } catch (error) {
            console.error(error);
      }

     // alert (`nice thunkc ${Object.keys(response)}`)
     // alert (`JSON.stringify(data) ${JSON.stringify(response)}`)

      return response;

 });

 export const getNewID = createAsyncThunk("shifts/getNewID",  async ({AreaCode}) => {
                                          
      // const areacode = action.payload.areacode;
      const zeroPad = (num, places) => String(num).padStart(places, '0');

       const res =  await Axios.get(`/api/shifts/newid`, {params: {AreaCode} })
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

export const fetchProfile =  createAsyncThunk("shifts/fetchprofile",  async (Id) => {
      
      // alert (`JSON.stringify(data) ${JSON.stringify()}`)
     // alert ('jeff now!')
   
      let response = {};
   
       try {
             
            // response = await Axios.get('/api/employees/data-entry/data', { params: { id: Id} }).then ( (result) => result.data[0]);

             response = await Axios.get('/api/shifts/data-entry/data', { params: { id: Id} } );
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

 // ref: TimeIn:              moment(new Date()).format('MM/DD/YYYY hh:mm A'),
 //      EntryDate:           moment(new Date()).format('MM/DD/YYYY'),

export const data = {
                        
                        ShiftID:             '',
                        Shiftname:           '',
                        ShiftEnabled:        false, 
                        
                        SStartMon:           moment(new Date()).format('hh:mm'), 
                        SStopMon:            moment(new Date()).format('hh:mm'), 
                        SStartTue:           moment(new Date()).format('hh:mm'),
                        SStopTue:            moment(new Date()).format('hh:mm'),  
                        SStartWed:           moment(new Date()).format('hh:mm'), 
                        SStopWed:            moment(new Date()).format('hh:mm'), 
                        SStartThu:           moment(new Date()).format('hh:mm'), 
                        SStopThu:            moment(new Date()).format('hh:mm'), 
                        SStartFri:           moment(new Date()).format('hh:mm'), 
                        SStopFri:            moment(new Date()).format('hh:mm'), 
                        SStartSat:           moment(new Date()).format('hh:mm'), 
                        SStopSat:            moment(new Date()).format('hh:mm'), 
                        SStartSun:           moment(new Date()).format('hh:mm'), 
                        SStopSun:            moment(new Date()).format('hh:mm'), 
                        StartGrace:          0, 
                        LunchEnabled:        true, 
                        LStartMon:           moment(new Date()).format('hh:mm'), 
                        LStopMon:            moment(new Date()).format('hh:mm'), 
                        LStartTue:           moment(new Date()).format('hh:mm'),
                        LStopTue:            moment(new Date()).format('hh:mm'),  
                        LStartWed:           moment(new Date()).format('hh:mm'), 
                        LStopWed:            moment(new Date()).format('hh:mm'), 
                        LStartThu:           moment(new Date()).format('hh:mm'), 
                        LStopThu:            moment(new Date()).format('hh:mm'), 
                        LStartFri:           moment(new Date()).format('hh:mm'), 
                        LStopFri:            moment(new Date()).format('hh:mm'), 
                        LStartSat:           moment(new Date()).format('hh:mm'), 
                        LStopSat:            moment(new Date()).format('hh:mm'), 
                        LStartSun:           moment(new Date()).format('hh:mm'), 
                        LStopSun:            moment(new Date()).format('hh:mm'), 

                        IsLunchBreakMon:     0,
                        IsLunchBreakTue:     0,
                        IsLunchBreakWed:     0,
                        IsLunchBreakThu:     0,
                        IsLunchBreakFri:     0,
                        IsLunchBreakSat:     0,
                        IsLunchBreakSun:     0,

                        StartBreak:          0,
                        AMBrkEnabled:        0,
                        AMBrkStartMon:       moment(new Date()).format('hh:mm'), 
                        AMBrkStopMon:        moment(new Date()).format('hh:mm'),
                        AMBrkStartTue:       moment(new Date()).format('hh:mm'),
                        AMBrkStopTue:        moment(new Date()).format('hh:mm'), 
                        AMBrkStartWed:       moment(new Date()).format('hh:mm'),
                        AMBrkStopWed:        moment(new Date()).format('hh:mm'), 
                        AMBrkStartThu:       moment(new Date()).format('hh:mm'),
                        AMBrkStopThu:        moment(new Date()).format('hh:mm'), 
                        AMBrkStartFri:       moment(new Date()).format('hh:mm'),
                        AMBrkStopFri:        moment(new Date()).format('hh:mm'), 
                        AMBrkStartSat:       moment(new Date()).format('hh:mm'), 
                        AMBrkStopSat:        moment(new Date()).format('hh:mm'),
                        AMBrkStartSun:       moment(new Date()).format('hh:mm'),
                        AMBrkStopSun:        moment(new Date()).format('hh:mm'), 
                        
                        PMBrkEnabled:        0,
                        PMBrkStartMon:       moment(new Date()).format('hh:mm'), 
                        PMBrkStopMon:        moment(new Date()).format('hh:mm'),
                        PMBrkStartTue:       moment(new Date()).format('hh:mm'),
                        PMBrkStopTue:        moment(new Date()).format('hh:mm'), 
                        PMBrkStartWed:       moment(new Date()).format('hh:mm'),
                        PMBrkStopWed:        moment(new Date()).format('hh:mm'), 
                        PMBrkStartThu:       moment(new Date()).format('hh:mm'),
                        PMBrkStopThu:        moment(new Date()).format('hh:mm'), 
                        PMBrkStartFri:       moment(new Date()).format('hh:mm'),
                        PMBrkStopFri:        moment(new Date()).format('hh:mm'), 
                        PMBrkStartSat:       moment(new Date()).format('hh:mm'), 
                        PMBrkStopSat:        moment(new Date()).format('hh:mm'),
                        PMBrkStartSun:       moment(new Date()).format('hh:mm'),
                        PMBrkStopSun:        moment(new Date()).format('hh:mm'), 

                        AMBrkWPay:           0,
                        AMBrkWOPay:          0,
                        PMBrkWPay:           0,
                        PMBrkWOPay:          0,

                        isNightShift:        0,

                        TotalHrsWrkMon:      0,
                        TotalHrsWrkTue:      0,
                        TotalHrsWrkWed:      0,
                        TotalHrsWrkThu:      0,
                        TotalHrsWrkFri:      0,
                        TotalHrsWrkSat:      0,
                        TotalHrsWrkSun:      0,

                        SlideTimeStart:      moment(new Date()).format('hh:mm'), 
                        SlideTimeStop:       moment(new Date()).format('hh:mm'), 

                        TotalHrsDay:         0,
                        TotalBreakMins:      0,
                      
                        OvertimeRuleEnabled: 0,
                        ComputeOTevery:      0,
                        TotalOTHrsMin:       0,
                        TotalOTHrsMax:       0,
                        SaturdayRuleEnabled: false,
                        SatRuleReadHrs:      0,
                        SatRuleWriteHrs:     0,
                        FlexiType:           '',
                        FlexiLogMode:        'Daily',
                        Flexi2TotalHrsDay:   0,
                        FlexiShiftStart:     moment(new Date()).format('hh:mm'), 
                        FlexiShiftStop:      moment(new Date()).format('hh:mm'), 
                        LogINStart:          moment(new Date()).format('hh:mm'), 
                        LogOUTStop:          moment(new Date()).format('hh:mm'), 
                        IsAnOpenShift:       false,
                        IsShiftRequired:     false,
                        IsAnOpenShift_ComputationStartsAt: false,
                        AnOpenShift_ComputationStartsAt: moment(new Date()).format('hh:mm'), 
                        isConversionTableApplied: false,
                        isLATEConversionApplied: false,
                        isUTConversionApplied: false,
                        isDAYConversionApplied: false,
                        ShiftName:           '',
                        ShiftType:           '',
                        ShiftMode: 0         ,
                        
};


const initialState = {
                        List:                [],
                        Profile:             {...data},

                        isValidate:          false,              //  Validate for saving records.
                        fetchProfileStatus:  'Idle',             // 'Init || Idle' || 'Loading' || 'Succeeded' || 'Failed' ===> fetch records !!!
                        fetchStatus:         'Idle',             // 'Idle' || 'Loading' || 'Succeeded' || 'Failed' ===> fetch records !!!
                        fetchProgress:       0,
} ;    


const shiftsSlice = createSlice (
   {
      name: 'shifts',
      initialState,
      reducers:  {
            
                     setShifts:    (state, action) => {
                                             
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

                        
                        addNewRecord:     (state, {payload})  => {
                              
                                                // state = {...state, fetchStatus: 'Idle', Profile: payload  };
                                                state = {...state, fetchStatus: 'Idle', fetchProfileStatus: 'Init', Profile: payload  };
                                                console.log (`addnewrecord-state: ${ JSON.stringify(state.Profile)}`)
                                                // console.log (`addnewrecord-state ...`)
                                                
                                                Axios.post(`/api/shifts/:mode='AddNewRecord'/:id='${state.Profile.ShiftID}'`, state.Profile)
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

                                                // alert(`dispatch app.post ('/api/employees/:mode/:id/:data', (req, res) => {`)
                                                // Axios.post(`/api/employees/:mode='EditRecord'/:id='${state.Profile.EmployeeID}'/:data=${state.Profile}`)
                                                Axios.post(`/api/shifts/:mode='EditRecord'/:id='${state.Profile.ShiftID}'`, state.Profile)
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
                                                
                                                Axios.delete(`/api/shifts/delete`, {headers: {type: 'Array'}, data: payload} )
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
               
                 .addCase(fetchShifts.pending, (state, action) => {
                       state = {...state, fetchStatus: 'Idle',  List: [] };    
                       return state;       
                 })
                 .addCase(fetchShifts.fulfilled, (state, action) => {
                       // console.log(`fetchShifts's Promise has been fulfilled !!!`)  
                       state = {...state, fetchStatus: 'Succeeded',  List: action.payload };
                       return state;       
                 })
                 .addCase(fetchShifts.rejected, (state, action) => {
                       state = {...state, fetchStatus: 'Rejected',  List: [] };    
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
            

      }      
            
   }
)


export const  allShifts = (state) => state.shifts.List;
export const  shiftData = (state) => state.shifts.Profile;
export const  fetchStatus = (state) => state.shifts.fetchStatus;
export const { setShifts, setCurrentID, addNewRecord, editRecord, deleteRecord, doFetch, doFetchProgress, doProfileFetch } = shiftsSlice.actions;

export default shiftsSlice.reducer;
