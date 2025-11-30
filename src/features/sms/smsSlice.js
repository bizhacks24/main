
// use for user authentication purposes ...
import {createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import Axios from 'axios';

import moment from 'moment';


import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';

import {userAuthData} from '../users/authsSlice';

import {setXAuthData, getXAuthData} from '../../api/global';




// const chrome = null;

export const fetchSms_Old12202024 =  createAsyncThunk("sms/fetchSms",  async ({Status, QryMode, authData, UserRecordLevelRights, setfetchProgressValue}) => {
            
      // console.log (`createAsyncThunk("sms/fetchSms" ${JSON.stringify(UserRecordLevelRights)}`)
  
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
      
      let response = null;


     // alert (`Status : ${JSON.stringify(Status)}`)

      try {
                  // Make the GET request with Axios, including params and config
                  Status === 'Inbox'?
                                   response = await Axios.get(`/api-bernales-sms/qry_incoming_sms`, { params: { Status, QryMode, UserRecordLevelRights }, timeout: 60000  }, setfetchProgressValue, )
                                 : response = await Axios.get(`/api-bernales-sms/qry_outgoing_sms`, { params: { Status, QryMode, UserRecordLevelRights }, timeout: 60000  }, setfetchProgressValue, )
                  
                  // return response.data // Authenticated Response: {"error_code":200,"sn":"dd44-0724-6045-0119","sms":[{"incoming_sms_id"
                  // alert (`response ${Status}: ${JSON.stringify(response.data.sms)}`)
                  // return Status === 'Inbox'? response.data.sms:  response.data.result
                 //  alert (`Status === 'Inbox'? {List: response.data.sms, Status}: ${JSON.stringify(Status === 'Inbox'? {List: response.data.sms, Status}:  {List: response.data.result, Status})}`)
                   return Status === 'Inbox'? {List: response.data.sms, Status}:  {List: response.data.result, Status}
                  
          
          } catch (err) {
                
                 alert (`console.error(fetchSms thunk: error); ${err}`)
                 // console.error(`fetchSms thunk: error: ${err}`);
                 if (err.code === 'ECONNABORTED') {
                  console.error(`fetchSms::Request timed out!, Err: ${err}`);
                } else {
                  console.error('fetchSms::An error occurred:', err.message);
                }

                return {List: [], Status};
          }
          

          // Log the final response outside the try-catch
          // alert(`fetchSms thunk: ${JSON.stringify(response.dataInbox)}`);
         
          
  
});

export const fetchSms = createAsyncThunk("sms/fetchSms", async ( { Status, QryMode, authData, UserRecordLevelRights, setfetchProgressValue }, { rejectWithValue } ) => {
       
      
       const MAX_RETRIES = 3;
       const INITIAL_TIMEOUT = 60000; // Adjust timeout duration if necessary
    
       const configProgress = {
                                    onDownloadProgress: (progressEvent) => {
                                          const total = progressEvent?.total || parseFloat(progressEvent?.currentTarget?.getResponseHeader('Content-Length'));
                                          const loaded = progressEvent?.loaded;
                                          if (total && !isNaN(total)) {
                                                const percentCompleted = Math.round((loaded / total) * 100);
                                                setfetchProgressValue(percentCompleted);
                                          } else {
                                                // setfetchProgressValue(-1); // Indeterminate progress
                                                console.warn("Unable to calculate progress: Content-Length header missing.");
                                          }
                                    },
       };
    
       const fetchWithRetries = async (url, params, retries = MAX_RETRIES, timeout = INITIAL_TIMEOUT) => {
                                    
                                    for (let attempt = 1; attempt <= retries; attempt++) {
                                          try {
                                                 
                                                return await Axios.get(url, { params, timeout, ...configProgress });

                                          } catch (err) {
                                                
                                                console.error(`fetchWithRetries::Attempt ${attempt} failed: ${err.message}`);

                                                if (err.code === 'ECONNABORTED') {
                                                      console.warn("fetchSms::Request timed out. Retrying...");
                                                } else {
                                                      throw err; // Rethrow non-timeout errors
                                                }

                                                if (attempt < retries) {
                                                      await new Promise((resolve) => setTimeout(resolve, 2000 * attempt)); // Exponential backoff
                                                }
                                          }
                                    }
                                    // When All Retries are Exhausted:
                                    throw new Error(`fetchSms::Failed to fetch data after ${retries} attempts.`);
        };
    
        let url = '';
        let params = { Status, QryMode, authData : {USRCode: authData?.USRCode || '', Gateway: authData.Gateway || ''}, UserRecordLevelRights };
    
       
        // Choose API endpoint based on Status
        if (Status === 'Inbox') {
              url = '/api-bernales-sms/qry_incoming_sms';
        } else if (Status === 'Outbox') {
              url = '/api-bernales-sms/qry_outgoing_sms';
        } else {
              // return rejectWithValue({List: {USRCode: '', Gateway: '', Inbox: [], InboxStats: {} }, Status, error: "Invalid Status"});
              return Status === 'Inbox' ? rejectWithValue({UserTrans: {USRCode: '', Gateway: '',  Inbox: [],  InboxStats: {} },   Status, error: "Invalid Status"} )
                                        : rejectWithValue({UserTrans: {USRCode: '', Gateway: '',  Outbox: [], OutboxStats: {} },  Status, error: "Invalid Status"} ); 
        }
    
        // alert(`smsSlice:::fetchSms::params ${JSON.stringify(params)}`)

        try {
                  
                  const responseData = await fetchWithRetries(url, params);
                  
                  const sanitizedData = typeof responseData.data === "string" ? responseData.data.replace(/[\x00-\x1F\x7F]/g, '') : responseData.data ;  // Remove control characters, for "error: 'Bad control character in string literal'", just sanitized for JSON Formated Object! Here, /[\x00-\x1F\x7F]/g is a regular expression that matches control characters (from \x00 to \x1F and the delete character \x7F), and these characters are replaced with an empty string.
                  const response =  typeof responseData.data === "string" ? await JSON.parse(sanitizedData): sanitizedData ;                        // Automatically parses JSON response to object
                  const responseParams =  responseData.config.params
                   

                  console.log("smsSlice::responseData: obj :", responseData);
                  console.log("smsSlice::responseParams: obj :", responseParams);
                  console.log(`smsSlice::responseData: Stringify: ${JSON.stringify(responseData)}`)
                   
                  // return Status === 'Inbox'? {List: response.data.sms, Status}:  {List: response.data.result, Status}
                  
                  console.log (`response.sms :${response?.sms || "data.sms not extracted"}`)
                  console.log (`response.result :${response?.result || "data.result not extracted"}`)

                  const data = response;    // typeof response.data === "string" ? JSON.parse(response.data) : response.data;
                  const isInbox = Status === "Inbox";

                  if (isInbox && data?.sms ) {
                        return  {
                                          UserTrans: {
                                                            USRCode: responseParams?.authData?.USRCode || null,
                                                            Gateway: data?.Gateway || responseParams?.authData?.Gateway || null,
                                                            Inbox: data?.sms || [], // Safely parse and access sms
                                                            InboxStats: { TotalInbox: data?.sms?.length || 0 },
                                          },
                                          Status,
                                }
                  } else if (!isInbox && data?.result ) {
                        return  {
                                          UserTrans: {
                                                            USRCode: responseParams?.authData?.USRCode || null,
                                                            Gateway: data?.Gateway || responseParams?.authData?.Gateway || null,
                                                            Outbox: data?.result || [],
                                                            OutboxStats: { TotalOutbox: data?.result?.length || 0 },
                                          },
                                          Status,
                        };
                  } else {
                        
                        return isInbox ? {UserTrans: {USRCode: '', Gateway: '',  Inbox: [],  InboxStats: {} },   Status, error: "Invalid Status"}
                                       : {UserTrans: {USRCode: '', Gateway: '',  Outbox: [], OutboxStats: {} },  Status, error: "Invalid Status"};
                  }                 
                  
                        
        } catch (err) {
                  console.error('fetchSms::Final Error:', err.message);
                  // return rejectWithValue({ List: [], Status, error: err.message });
                  return Status === 'Inbox' ? rejectWithValue({UserTrans: {USRCode: '', Gateway: '',  Inbox: [],  InboxStats: {} },   Status, error: err.message})
                                            : rejectWithValue({UserTrans: {USRCode: '', Gateway: '',  Outbox: [], OutboxStats: {} },  Status, error: err.message});
        }
      }

 );



  
  export const getSMSinQueue = createAsyncThunk("sms/inqueue",  async ({DateCovered}) => {
                                          
      // const areacode = action.payload.areacode;
      
       const res =  await Axios.get(`/api-bernales-sms/sms-inqueue`, {params: {DateCovered} })
                         .then ((res) =>  {
                             // console.log(`res.dataInbox ${ JSON.stringify(res.dataInbox[0])}`)
                              // alert (`/api-bernales-sms/sms-inqueue: ${JSON.stringify(res)}`)
                              return res 
             
                         })
                         .catch((err) => {
                              console.log (err);
                              return {error_code: err.number, sn: "", in_queue : 0}
                         })
                   
              //  alert(`getSMSinQueue.res  : ${ JSON.stringify(res)}`)
              // const newID = `${AreaCode}-${zeroPad (res.NewID, 4)}`
                // console.log (`res.data  : ${JSON.stringify(res.data)}`)

             // state = {...state,  fetchProfileStatus: 'Idle', Profile: {...dataInbox, EmployeeID: newID } };
             
       return res.data; 
});


// Note: no extraReducers for retrieveInboxRecords, as it's a simple thunk with no additional logic such as loading or updating the redux states! 
export const retrieveInboxRecords = createAsyncThunk(
      'sms/retrieveInboxRecords',
      async ({payload}) => {
            try {
                  const response = await Axios.get('/api-bernales/sms/dbase/inboxrecords', { params: { reportProfile: payload }});
                  console.log('✅ Records successfully retrieved from the database.');
                  return response.data; // Return data directly, no state update here

            } catch (error) {
                  console.error('❌ API Error:', error);
                  throw error; // Let the error be handled by the component or other parts of your app
            }
      }
);

// Note: no extraReducers for retrieveInboxRecords, as it's a simple thunk with no additional logic such as loading or updating the redux states! 
export const retrieveOutboxRecords = createAsyncThunk(
      'sms/retrieveOutboxRecords',
      async ({payload}) => {
            try {
                  const response = await Axios.get('/api-bernales/sms/dbase/outboxrecords', { params: { reportProfile: payload }});
                  console.log('✅ Records successfully retrieved from the database.');
                  return response.data; // Return data directly, no state update here

            } catch (error) {
                  console.error('❌ API Error:', error);
                  throw error; // Let the error be handled by the component or other parts of your app
            }
      }
);


export const getNewID = createAsyncThunk("sms/getNewID",  async ({AreaCode}) => {
                                          
      // const areacode = action.payload.areacode;
      const zeroPad = (num, places) => String(num).padStart(places, '0');

       const res =  await Axios.get(`/api-bernales/sms/newid`, {params: {AreaCode} })
                         .then ((res) =>  {
                             // console.log(`res.dataInbox ${ JSON.stringify(res.dataInbox[0])}`)
                              console.log ('Record has successfuly been updated!!!')
                              return res.dataInbox[0]
             
                         })
                         .catch((err) => {
                              console.log (err);
                         })
                   
              // console.log (`getNewID.res  : ${ JSON.stringify(res)}`)
              const newID = `${AreaCode}-${zeroPad (res.NewID, 4)}`
              console.log (`getNewID.res, zeroPad  : ${newID}`)

             // state = {...state,  fetchProfileStatus: 'Idle', Profile: {...dataInbox, EmployeeID: newID } };
             
       return newID; // state;  
});


export const fetchProfile =  createAsyncThunk("sms/fetchprofile",  async (Id) => {
      
      // alert (`JSON.stringify(dataInbox) ${JSON.stringify()}`)
     // alert ('jeff now!')
   
      let response = {};
   
       try {
             
            // response = await Axios.get('/api-bernales/sms/dataInbox-entry/dataInbox', { params: { id: Id} }).then ( (result) => result.dataInbox[0]);

             response = await Axios.get('/api-bernales/sms/dataInbox-entry/dataInbox', { params: { id: Id} });
             response = response.dataInbox[0];                       

       
       } catch (err) {
            
            console.log(`fetchProfile thunk: error: ${err}`);
            // console.log(`err.response.dataInbox : ${err.response.dataInbox}`);
            // console.log(`err.response.status : ${err.response.status}`);
            // console.log(`err.response.headers : ${err.response.headers}`);

       } 


   
      // alert (`fetchProfile thunk ${ JSON.stringify(response)}`)
      
      // console.log (`fetchProfile: JSON.stringify(response)`) 
      // console.log (JSON.stringify(response))

      
      return response;
   
   });


  export const fetchStatistics  = createAsyncThunk( "sms/fetchStatistics", async (payload) => {
                              
      let result = ''; // state.Statistics;

      await Axios.get(`/api-bernales/sms/query-criteria`, {params: {criteria: payload} } )
           .then ((res) =>  {
                  // console.log(`res.dataInbox ${ JSON.stringify(res.dataInbox[0])}`)
                  console.log ('Record has successfuly been updated!!!')
                  result = res.dataInbox[0];
                  })
           .catch((err) => {
                  // result = {TotalEmps: 0, TotalEmps_Active: 0, TotalEmps_Inactive: 0 };
                  console.log (err);
                  })
      
      console.log('JSON.stringify(result)',JSON.stringify(result) )
      
      return result;

});



export const dataOutbox = {
                        // TRID:            '',
                        // Port:            '',
                        // IMSI:            '',
                        // SendDate:        moment(new Date()).format('MM/DD/YYYY'),
                        // Number:          '',
                        // SMSContent:      '',
                        // SendStatus:      '',
                        
                        port:          0,
                        user_id:       0,
                        number:        0,
                        time:          "",   // 2024-02-01 14:37:32
                        status:        "",   // SENT_OK
                        count:         0,    // 1
                        succ_count:    0,    // 1
                        ref_id:        0,    // 15
                        imsi:          "",   // "515039410963319",
                        slot:          0,    // 2

};

export const dataInbox = {
                        Incoming_Sms_ID:      '',
                        Port:                 '',
                        Number:               '',
                        Smsc:                 '',
                        TimeStamp:            '',
                        Text:                 '',
                        Imsi:                 '',
                        Slot:                  0,
};

export const lst = {URSCode: '', Gateway: '', Inbox: [], Outbox: [], Quebox: [], InboxStats: {TotalInbox: 0, }, OutboxStats: {TotalOutbox: 0, }, QueboxStats: {TotalQuebox: 0, }}

const initialState = {
                        List:                [],
                        ProfileInbox:        {...dataInbox},
                        ProfileOutbox:       {...dataOutbox},
                        Statistics:          {TotalInbox: 0, TotalOutbox: 0, TotalSMSInQueue: 0 },
 
                        dbList:              [],
                        isValidate:          false,              // Validate for saving records.
                        fetchProfileStatus:  'Idle',             // 'Init || Idle' || 'Loading' || 'Succeeded' || 'Failed' ===> fetch records !!!
                        fetchStatus:         'Idle',             // 'Idle' || 'Loading' || 'Succeeded' || 'Failed' ===> fetch records !!!
                        fetchProgress:        0,
                     }



const smsSlice = createSlice (
   {
      name: 'sms',
      initialState,
      reducers:  {
                  
                        setEmployee:    (state, action) => {
                                             
                                             // state = {...state, Username: action.payload.Username, Password: action.payload.Password,  isValidate: getValidate(action.payload)}; 
                                             // state = {...state, isValidate: action.payload.isValidate}

                                             // console.log(`action.payload ${Object.keys(action.payload)}`)

                                            //  console.log(`action.payload ${Object.values(action.payload)}`)
                                             
                                             // state = {...state, ...action.payload};
                                             state.Profile = {...state.Profile, ...action.payload};
                                             // console.log(`state ${state.Profile.EmployeeID}`)
                                             return state;
                                    },

                        setCurrentID:    (state, action) => {
                                    
                              // console.log(`action.payload ${Object.keys(action.payload)}`)
                              //  console.log(`action.payload ${Object.values(action.payload)}`)
                              
                              // state = {...state, ...action.payload};
                              // state = {...state, {...Profile, EmployeeID: action.payload.EmployeeID} };
                              state.Profile = {...state.Profile, EmployeeID: action.payload.EmployeeID };
                              // console.log(`state currentID ${state.EmployeeID}`)
                              return state;
                        },
                        
                        isValidate: (state, action) => {
                              // validate the state.Profile if applicable for saving...
                              
                              // Form level validation or Field Level Validation (ref=useReference)
                              // const isCanSave = [state.Profile.EmployeeID, state.Profile.Lastname, state.Profile.Firstname, state.Profile.Middlename, state.Profile.StatusID, state.Profile.DeptID].every(Boolean) && addRequestStatus === 'Idle' ;
                              const isCanSave = [state.Profile.EmployeeID, state.Profile.Lastname, state.Profile.Firstname, state.Profile.Middlename].every(Boolean) ;


                              state = {...state, isValidate: isCanSave };
                              return state;

                        },

                        setDefaultValues: (state, action) => {
                              
                              state.Profile = {...state.Profile, EmployeeID: '', Lastname: '', Firstname: '', Middlename: '' };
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

                              // state = {...state, fetchProfileStatus: 'Idle' };
                              state = {...state, Profile: action.payload === 'Init'? {...dataInbox} : {...state.Profile},  fetchProfileStatus: action.payload };
                              
                              return state;

                        },

                        // getCurrentStats: state  => ({...state}), 

                        doStatistics:   (state, {payload}) => {
                              
                              let result = state.Statistics;

                              Axios.get(`/api-bernales/sms/query-criteria`, {params: {criteria: payload} } )
                                   .then ((res) =>  {
                                          // console.log(`res.dataInbox ${ JSON.stringify(res.dataInbox[0])}`)
                                          console.log ('Record has successfuly been updated!!!')
                                          result = res.dataInbox[0];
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
                                                console.log (`addnewrecord-state: ${ JSON.stringify(state.Profile)}`)
                                                // console.log (`addnewrecord-state ...`)
                                                
                                                Axios.post(`/api-bernales/sms/:mode='AddNewRecord'/:id='${state.Profile.EmployeeID}'`, state.Profile)
                                                .then ((res) =>  {
                                                      // console.log(`res.dataInbox ${ JSON.stringify(res.dataInbox[0])}`)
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

                                                // alert(`dispatch app.post ('/api-bernales/sms/:mode/:id/:dataInbox', (req, res) => {`)
                                                // Axios.post(`/api-bernales/sms/:mode='EditRecord'/:id='${state.Profile.EmployeeID}'/:dataInbox=${state.Profile}`)
                                                Axios.post(`/api-bernales/sms/:mode='EditRecord'/:id='${state.Profile.EmployeeID}'`, state.Profile)
                                                .then ((res) =>  {
                                                      // console.log(`res.dataInbox ${ JSON.stringify(res.dataInbox[0])}`)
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
                                                
                                                // reserved code: axios.delete("/<your endpoint>", { dataInbox:<"payload object">})
                                                
                                                Axios.delete(`/api-bernales/sms/delete`, {headers: {type: 'Array'}, dataInbox: payload} )
                                                .then ((res) =>  {
                                                
                                                console.log ('Record has successfuly been deleted!!!')
                                                
                                                })
                                                .catch((err) => {
                                                      console.log (err);
                                                })
                                                
                                          
                                                return state;   

                                          },

                              
                        sendInboxRecordsToDbase: async (state, {payload}) => {
                                          // alert (`payload : ${JSON.stringify(payload)}`)

                                                try{
                                                      const response = await Axios.post(`/api-bernales/sms/sendinbox`,  {inboxes: payload } )
                                                      console.log ('Records have been successfully sent to the database.')
                                                      return "Save Complete"
                                                } catch (err) {
                                                      console.log (err);
                                                      return "Save Failed"
                                                }
                                          
                                          },

                        sendOutboxRecordsToDbase: async (state, {payload}) => {
                                                // alert (`payload : ${JSON.stringify(payload)}`)
      
                                                      try{
                                                            const response = await Axios.post(`/api-bernales/sms/sendoutbox`,  {outboxes: payload } )
                                                            console.log ('Records have been successfully sent to the database.')
                                                            return "Save Complete"
                                                      } catch (err) {
                                                            console.log (err);
                                                            return "Save Failed"
                                                      }
                                                
                                          },                  

                              
                        
                        // retrieveInboxRecords: async ({ payload }) => {
                        //             console.log(`📦 Payload: ${JSON.stringify(payload)}`);
                                
                        //             try {
                        //                 const response = await Axios.get(`/api-bernales/sms/dbase/inboxrecords`, {
                        //                     params: { reportProfile: payload }
                        //                 });
                                
                        //                 console.log('✅ Records successfully retrieved from the database.');
                        //                 console.log('📊 Response Data:', response.data);
                                
                        //                 return response.data; // Return the response data
                        //             } catch (err) {
                        //                 console.error('❌ ERROR while retrieving inbox records:', err);
                                
                        //                 // Check if it's a server error or network issue
                        //                 if (err.response) {
                        //                     console.error('🔴 Server Error:', err.response.data);
                        //                 } else if (err.request) {
                        //                     console.error('🟠 No Response from Server:', err.request);
                        //                 } else {
                        //                     console.error('⚠️ Error:', err.message);
                        //                 }
                                
                        //                 return []; // Return an empty array or handle the error as needed
                        //             }
                        //         },

                    
      extraReducers: (builder) => {
                      
                      builder
                        
                             .addCase(getNewID.pending, (state, action) => {
                                  state = {...state, fetchProfileStatus: 'Idle',  Profile: {...dataInbox} };    
                                  return state;       
                              })
                             .addCase(getNewID.fulfilled, (state, action) => {
                                   // console.log('Promise has been fulfilled !!!')  
                                   // console.log(`getNewID/action.payload ${JSON.stringify(action.payload)}`)
                                   state = {...state,  fetchProfileStatus: 'Succeeded', Profile: {...state.Profile, EmployeeID: action.payload, EnrollNo: action.payload } };
                              
                                    // console.log(`state.Profile : ${JSON.stringify(state.Profile)}`)
                                    return state;       
                              })
                             .addCase(getNewID.rejected, (state, action) => {
                                    state = {...state, fetchProfileStatus: 'Rejected',  Profile: {...dataInbox} };    
                                    return state;       
                              })
                             
                             
                              // ===================================================================================================================
                              
                              // .addCase(fetchSms.pending, (state, {payload}) => {
                              //       state = {...state, fetchStatus: 'Loading',  List: [], Statistics: {...state.Statistics, TotalInbox:  payload?.Status && payload.Status==='Inbox' ? 0 : state.Statistics.TotalInbox , TotalOutbox:  payload?.Status && payload.Status==='Outbox' ? 0 : state.Statistics.TotalOutbox }   };    
                              //       return state;       
                              // })
                              // .addCase(fetchSms.fulfilled, (state, {payload}) => {
                              //       state = {...state, fetchStatus: 'Succeeded', List: payload.List, Statistics: {...state.Statistics, TotalInbox: payload.Status === 'Inbox' && payload.List ? payload.List.length : state.Statistics.TotalInbox, TotalOutbox: payload.Status === 'Outbox' && payload.List ? payload.List.length : state.Statistics.TotalOutbox  } };
                              //       return state;      

                              // })
                              // .addCase(fetchSms.rejected, (state, {payload}) => {
                              //       state = {...state, fetchStatus: 'Rejected', List: [] , Statistics: {...state.Statistics, TotalInbox:  payload?.Status && payload.Status==='Inbox' ? 0 : state.Statistics.TotalInbox, TotalOutbox:  payload?.Status && payload.Status==='Outbox' ? 0 : state.Statistics.TotalOutbox  }  };    
                              //       return state;       
                              // })
                              .addCase(fetchSms.pending, (state, {payload}) => {
                                    state = {...state, fetchStatus: 'Loading',  List: [...state.List, ], Statistics: {...state.Statistics, TotalInbox:  payload?.Status && payload.Status==='Inbox' ? 0 : state.Statistics.TotalInbox , TotalOutbox:  payload?.Status && payload.Status==='Outbox' ? 0 : state.Statistics.TotalOutbox }   };    
                                    return state;       
                              })
                              .addCase(fetchSms.fulfilled, (state, {payload}) => {
                                    
                                    console.log(`fetchSms.fulfilled::payload ${JSON.stringify(payload)}`)
                                    
                                    state = {...state, 
                                          fetchStatus: 'Succeeded', 

                                          List: Array.isArray(state.List) && state.List.length > 0
                                                      ? state.List.some(
                                                            SMSBlstTrans =>
                                                                  SMSBlstTrans?.USRCode === payload?.UserTrans?.USRCode &&
                                                                  SMSBlstTrans?.Gateway === payload?.UserTrans?.Gateway
                                                            )
                                                            ? state.List.map(SMSBlstTrans =>
                                                                  SMSBlstTrans?.USRCode === payload?.UserTrans?.USRCode &&
                                                                  SMSBlstTrans?.Gateway === payload?.UserTrans?.Gateway
                                                                        ? { ...SMSBlstTrans, ...payload.UserTrans }
                                                                        : SMSBlstTrans
                                                            )
                                                            : [...state.List, payload.UserTrans] // Add the new item if USRCode doesn't exist
                                                      : Array.isArray(state.List)
                                                            ? [...state.List, payload.UserTrans] // Add the new item if the array is empty
                                                            : [payload.UserTrans] ,              // Initialize with the new item if `state.List` is not an array


                                          Statistics: { ...state.Statistics, 
                                                        TotalInbox: payload.Status === 'Inbox' && payload.List ? payload.List.length : state.Statistics.TotalInbox, 
                                                        TotalOutbox: payload.Status === 'Outbox' && payload.List ? payload.List.length : state.Statistics.TotalOutbox  } 
                                       };
                               
                                    console.log (`fetchSms.fulfilled::List: ${JSON.stringify(state.List)}`)
                                    return state;      

                              })
                              .addCase(fetchSms.rejected, (state, {payload}) => {
                                    state = {...state, fetchStatus: 'Rejected', List: [...state.List, ] , Statistics: {...state.Statistics, TotalInbox:  payload?.Status && payload.Status==='Inbox' ? 0 : state.Statistics.TotalInbox, TotalOutbox:  payload?.Status && payload.Status==='Outbox' ? 0 : state.Statistics.TotalOutbox  }  };    
                                    return state;       
                              })
                        
                              // ===================================================================================================================
                        
                              .addCase(fetchProfile.pending, (state, action) => {
                                    state = {...state, fetchProfileStatus: 'Idle',  Profile: {...dataInbox} };    
                                    return state;       
                                    })
                              .addCase(fetchProfile.fulfilled, (state, action) => {
                                    // console.log('Promise has been fulfilled !!!')  
                                    // console.log(`fetchProfile/action.payload ${JSON.stringify(action.payload)}`)
                                    state = {...state, fetchProfileStatus: 'Succeeded', Profile: action.payload !== 'undefined'? action.payload: {...dataInbox}  };
                                    
                                    // alert(`state.Profile ${ JSON.stringify(state.Profile)}`)
                                    return state;       
                                    })
                              .addCase(fetchProfile.rejected, (state, action) => {
                                    state = {...state, fetchProfileStatus: 'Rejected',  Profile: {...dataInbox} };    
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

                              .addCase(getSMSinQueue.pending, (state, action) => {
                                    state = {...state, Statistics: state.Statistics };    
                                    return state;       
                                    })
                              .addCase(getSMSinQueue.fulfilled, (state, action) => {
                                    // console.log('Promise has been fulfilled !!!')  
                                    // console.log(`fetchProfile/action.payload ${JSON.stringify(action.payload)}`)
                                    state = {...state, Statistics: {...state.Statistics, TotalSMSInQueue : action.payload !== 'undefined'? (action.payload?.in_queue && action.payload.in_queue) || 0     : state.Statistics.TotalSMSInQueue } };
                                    
                                    // alert(`state.Profile ${ JSON.stringify(state.Profile)}`)
                                    return state;       
                                    })
                              .addCase(getSMSinQueue.rejected, (state, action) => {
                                    state = {...state,  Statistics: state.Statistics };    
                                    return state;       
                                    })      
                              }        
                                    
      }                             
            
   

});


export const  InboxData = (state) => state.sms.ProfileInbox;
export const  OutboxData = (state) => state.sms.ProfileOutbox;

export const  allSms = (state) => state.sms.List;

export const UserTrans = (state, smsKeys = {}) => 
                        Array.isArray(state.sms.List) && state.sms.List.length > 0
                             ? state.sms.List.find(sms => sms?.USRCode === smsKeys?.USRCode && sms?.Gateway === smsKeys?.Gateway) || {}
                             : {};  // Default to an empty object if sms.List is not a valid array or if no match is found


export const InboxSms = (state, smsKeys) => {
                        
                        console.log("smsSlice:::InboxSms::smsKeys:", smsKeys)

                        return Array.isArray(state.sms.List) && state.sms.List.length > 0
                                    ? state.sms.List
                                          .filter(sms => sms?.USRCode === smsKeys?.USRCode && sms?.Gateway === smsKeys?.Gateway)
                                          .map(sms => sms.Inbox ?? [])  // Ensure fallback if Inbox is undefined
                                          [0] // Get the first matched element's Inbox or return undefined if no match
                                    : [];
}

export const OutboxSms = (state, smsKeys) => {
      
                       console.log("smsSlice:::OutboxSms::smsKeys:", smsKeys)
                       
                       return Array.isArray(state.sms.List) && state.sms.List.length > 0
                                    ? state.sms.List
                                                .filter(sms => sms?.USRCode === smsKeys?.USRCode && sms?.Gateway === smsKeys?.Gateway)
                                                .map(sms => sms.Outbox ?? [])   
                                          [0] 
                                    : [];
}           

export const SmsStats =  (state, smsKeys) => {
            
      console.log("smsSlice:::SmsStats::smsKeys:", smsKeys)

      // const TotalInbox =  Array.isArray(state.sms.List) && state.sms.List.length > 0
      //                         ? state.sms.List
      //                               .filter(sms => sms?.USRCode === smsKeys?.USRCode && sms?.Gateway === smsKeys?.Gateway)
      //                               .map(sms => sms.InboxStats?.TotalInbox ?? 0)  // Ensure fallback if Inbox is undefined
      //                               [0] // Get the first matched element's Inbox or return undefined if no match
      //                         : 0

      const InboxStats =  Array.isArray(state.sms.List) && state.sms.List.length > 0
                              ? state.sms.List
                                    .find(sms => sms?.USRCode === smsKeys?.USRCode && ((sms?.Gateway !==null && sms?.Gateway === smsKeys?.Gateway) || true) )?.InboxStats || {InboxStats: {TotalInbox: 0}}
                              : {InboxStats: {TotalInbox: 0}}

      // const TotalOutbox =  Array.isArray(state.sms.List) && state.sms.List.length > 0
      //                   ? state.sms.List
      //                         .filter(sms => sms?.USRCode === smsKeys?.USRCode && sms?.Gateway === smsKeys?.Gateway)
      //                         .map(sms => sms.OutboxStats?.TotalOutbox ?? 0)  // Ensure fallback if Inbox is undefined
      //                         [0] // Get the first matched element's Inbox or return undefined if no match
      //                   : 0;
      const OutboxStats =  Array.isArray(state.sms.List) && state.sms.List.length > 0
                        ? state.sms.List
                              .find(sms => sms?.USRCode === smsKeys?.USRCode && ((sms?.Gateway !== null && sms?.Gateway === smsKeys?.Gateway) || true) )?.OutboxStats || {OutboxStats: {TotalOutbox: 0}} 
                        : {OutboxStats: {TotalOutbox: 0}}

      const QueboxStats = {QueboxStats: {TotalQuebox: 0}}; // Pending !!!

      return {InboxStats, OutboxStats, QueboxStats} ;                                     
}

// export const OutboxStats = (state, smsKeys) => {

//       console.log("smsSlice:::OutboxStats::smsKeys:", smsKeys)
      
//       return Array.isArray(state.sms.List) && state.sms.List.length > 0
//                   ? state.sms.List
//                               .filter(sms => sms?.USRCode === smsKeys?.USRCode && sms?.Gateway === smsKeys?.Gateway)
//                               .map(sms => sms.OutboxStats.TotalOutbox ?? [])   
//                         [0] 
//                   : [];



export const  statistics = (state) => state.sms.Statistics;
export const  fetchStatus = (state) => state.sms.fetchStatus;
export const  fetchProgress = (state) => state.sms.fetchProgress;
export const  fetchProfStatus = (state) => state.sms.fetchProfileStatus;

export const  dbList = (state) => state.sms.dbList;

export const { setEmployee, setCurrentID, addNewRecord, editRecord, deleteRecord, sendInboxRecordsToDbase, sendOutboxRecordsToDbase,  doFetch, doFetchProgress, doProfileFetch, doStatistics} = smsSlice.actions;
export default smsSlice.reducer;



