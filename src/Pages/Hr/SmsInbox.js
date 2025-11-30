// Ref: https://icon-sets.iconify.design/material-symbols/save-outline/

import { Helmet } from 'react-helmet-async';
import { filter } from 'lodash';
import { sentenceCase } from 'change-case';
import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useDispatch, useSelector, shallowEqual } from 'react-redux';

import moment from 'moment';
// import Axios from 'axios';

import {getXAuthData, getOnlineUser, getOnlineUserData} from '../../api/global';

import swAlert from 'sweetalert2';

// @mui
import { Card, Stack, Paper, Avatar, Button, Popover, Checkbox, 
         TableContainer, Table, TableHead, TableBody, TableRow, TableCell, TablePagination, Container, MenuItem, Typography, 
         IconButton, 

         Grid

       } from '@mui/material';


// components
import Label from '../../components/label';
import Iconify from '../../components/iconify';
import Scrollbar from '../../components/scrollbar';

// sections
import { ListHeaders, MasterListToolbar } from '../../sections/@dashboard/Hr';

// import  { getAllStorageSyncData } from '../../api-uprising/functions';

import SendSms from './sendSMS';
import { dataInbox, allSms, InboxSms, fetchSms, fetchStatus, doFetch, deleteRecord, sendInboxRecordsToDbase} from '../../features/sms/smsSlice';
import { data as dataSmsSyncProfile, SmsSyncData, doProfileFetch as doSmsSyncProfileFetch, fetchSmsSyncProfile, fetchProfStatus as fetchSmsSyncProfStatus,  } from '../../features/sms/smsSyncSlice';

// import { userAuthData } from '../../features/users/authsSlice';
import {exportExcel} from '../../api/functions';
import {Slidex} from '../../api/functions_aux';
// import SideBar from '../../inc/vertical-nav-bar'


import { useForm, Form,
   TxtField, 
   CheckBox as CheckBox1,
   DatePicker, 
   DateTimePicker, DateTimePickerStaticLandscape,
   Select, 
   RadioGroup
 } from '../../components/controls' 




let eventSource; 

// Function to listen to server-sent events and update the progress bar
function startProgress() {

  const progressBar = document.getElementById('progbar');
  const progressText = document.getElementById('lblProgbarText');
  
  // Close any existing connection if open
  if (eventSource) {
       eventSource.close();
       eventSource = null;
  }
  
  eventSource = new EventSource('/api-bernales-sms/progress');

  eventSource.onmessage = function(event) {
        if (event.data === 'complete') {
              
              progressBar.value = 100;
              progressText.textContent = '100% complete';
              
              document.body.style.cursor = 'default'; // Revert cursor back to default

              swAlert.fire({
                    title: 'Send SMS',
                    text: 'Send Complete !!!',
                    icon: 'info',
                    confirmButtonText: 'OK', // Text for the "OK" button
                    // Applying inline style to set z-index higher than Material-UI Dialog
                    customClass: {
                                    container: 'my-swal'
                                 },
                    }).then((result) => {
                    if (result.isConfirmed) {
                          console.log('OK button clicked');
                    }
                    });

              eventSource.close(); // Close the connection when done

        } else if (event.data === 'error') {
              
              progressText.textContent = 'An error occurred during message sending';
              eventSource.close(); // Close the connection on error
        
        } else {
              
              // Change cursor to hourglass
              document.body.style.cursor = 'wait'; // Set cursor to hourglass

              const progress = parseFloat(event.data);
              progressBar.value = progress;
              progressText.textContent = `${Math.round(progress)}% complete`;

        }
  };

  
  eventSource.onerror = function(event) {
        console.error('EventSource failed:', event);
        progressText.textContent = 'Error connecting to server for progress updates';
        eventSource.close(); // Close on error
  };


}



const styles = {
    button: {
              width:    30, 
              height:   30,
              padding:  3,
            },
    icon:   {
              width:   5, 
              height:  5,
            },
};



const TABLE_HEAD = [
                      { id: '',                label: 'No.s',             alignCenter: true },
                      { id: 'incoming_sms_id', label: 'Incoming Sms ID',  alignRight: false },
                      { id: 'port',            label: 'Port',             alignRight: false },
                      { id: 'number',          label: 'Number',           alignRight: false },
                      { id: 'smsc,',           label: 'Smsc',             alignRight: false },
                      { id: 'timestamp, ',     label: 'TimeStamp',        alignRight: false },
                      { id: 'text',            label: 'Text',             alignRight: false },
                      { id: 'imsi',            label: 'Imsi',             alignRight: false },
                      { id: 'slot',            label: 'Slot',             alignRight: false },
                      { id: ''},
];


function descendingComparator(a, b, orderBy) {
  if (b[orderBy] < a[orderBy]) {
    return -1;
  }
  if (b[orderBy] > a[orderBy]) {
    return 1;
  }
  return 0;
}


function getComparator(order, orderBy) {
  
      return order === 'desc' ? (a, b) => descendingComparator(a, b, orderBy) : (a, b) => -descendingComparator(a, b, orderBy);

}


function applySortFilter(array, comparator, query) {
  
     
      // if (Array.isArray(array) === true) {

          const stabilizedThis = array.map((el, index) => [el, index]);
        
          stabilizedThis.sort((a, b) => {
                      const order = comparator(a[0], b[0]);
                      if (order !== 0) return order;
                          return a[1] - b[1];
                  });
          if (query) {
                  return filter(array, (_user) => _user.Fullname.toLowerCase().indexOf(query.toLowerCase()) !== -1);
          }

          return stabilizedThis.map((el) => el[0]);
    
      //  } 
    
    
   // return []
    
}

 
const SMSInbox = ({Status = 'Inbox'}) =>  {
      
      const dispatch = useDispatch();
      const hprogress = useRef();
      // 

      // const dataProfile =  { ...dataInbox };
      // const [Profile, setProfile] = useState( {Mode: '', dataProfile, } );


      // const [open, setOpen] = useState(null);
      const [open, setOpen] = useState({selected: null, id: ''});

      const [page, setPage] = useState(0);

      const [order, setOrder] = useState('asc');

      const [selected, setSelected] = useState([]);

      const [orderBy, setOrderBy] = useState('incoming_sms_id');

      const [filterName, setFilterName] = useState('');

      const [rowsPerPage, setRowsPerPage] = useState(25);
     
      const [SMSSend, setSMSSend] = useState(false);
      
      const [fetchProgressValue, setfetchProgressValue] = useState (0);

      

      // To avoid repetitive executions of the code inside the SMSInbox React component
      const gAuthData = useMemo(() => {
            const xAuthData = getXAuthData();
            return xAuthData.USRCode ? getOnlineUser(xAuthData) : null;
        }, [getXAuthData().USRCode]);
      
      console.log(`SmsInbox::gAuthData :${JSON.stringify(gAuthData)}`)

      // Combine read/unread states into a single object to minimize state updates
      const isInitialMounted = useRef(false);
      const [isFetching, setIsFetching] = useState(false);
      const [allFetched, setAllFetched] = useState(false);
      const [filters, setFilters] = useState({ filterName: '', queryMode: { read: true, unread: true } });
      const [DateRange, setDateRange] = useState( {DFrom: new Date(), DTo: new Date()} );
      const [validatedMemoList, setValidatedMemoList] = useState([]);
      
      const [SyncInterval, setSyncInterval] = useState({SyncInboxTime: 1, SyncInboxFreq: 'minutes', IsSyncInbox: true});
      

      const updateProgressValue = useCallback((value) => {
            setfetchProgressValue(value);
      }, []);


      const fStatus = useSelector(fetchStatus);  // Get the fetch status from the Redux store

      // Select a part of the Redux state and compare it shallowly
      // const memoList = useSelector((state) => allSms(state), shallowEqual);
       const memoList = useSelector((state) => InboxSms(state, gAuthData), shallowEqual);
      
      
      console.warn (`SmsInbox.js::gAuthData: ${ JSON.stringify(gAuthData)} `)
      console.warn (`SmsInbox.js::memoList: ${ JSON.stringify(memoList)} `)

      console.warn(`SmsInbox.js::fStatus: ${fStatus}`)

      // Ensure fStatus is reset on every load
      useEffect( () => {
            // if (!isInitialMounted.current) {
            //     isInitialMounted.current = true;
                 dispatch(doFetch('Idle'))
            // }
      
            return () => {
                  // Cleanup logic if necessar`y
                  if (fStatus !== 'Idle') {
                        dispatch(doFetch('Idle'));
                  }
            };
       } ,[]) // }, [dispatch, fStatus]);


      // if (fStatus === 'Succeeded' && isInitialMounted.current === true) { dispatch(doFetch('Idle'));}
      // Consolidate the fetching logic into a single effect that runs only when needed
      // useEffect(() => {
            
      //       const handleFetch = async () => {
      //             try {
      //                   // Ensure we're in the correct state before proceeding
      //                   if ( (fStatus === 'Idle' || fStatus === 'Init') && !isFetching && !allFetched ) { // if (fStatus === 'Idle' && !isFetching) {
      //                         setIsFetching(true); // Set fetching flag to prevent duplicate calls
      //                         // Dispatch initial fetch status
      //                         // await dispatch(doFetch('Idle'));
                        
      //                         // Fetch SMS data
      //                         await dispatch(fetchSms({
      //                               Status,
      //                               QryMode: filters.queryMode,
      //                               authData: gAuthData,
      //                               UserRecordLevelRights: [],
      //                               setfetchProgressValue,               // setfetchProgressValue: setfetchProgressValue, // Pass function reference directly
      //                         }));

      //                         setAllFetched(true); // Mark fetching as completed
      //                   }
      //             } catch (error) {
      //                   console.error('Error while fetching SMS data:', error);
      //             } finally {
      //                   setIsFetching(false); // Ensure the fetching flag is reset
      //             }
      //       };
          
      //       handleFetch(); // Invoke the async function

      // }, [filters.queryMode, fStatus, isFetching, allFetched, dispatch, Status]); // Dependencies ensure the effect re-runs when necessary

      const handleFetch = useCallback(async () => {
            try {
                  if ((fStatus === 'Idle' || fStatus === 'Init') && !isFetching && !allFetched) {
                        setIsFetching(true);

                        await dispatch(fetchSms({
                              Status,
                              QryMode: filters.queryMode,
                              authData: gAuthData,
                              UserRecordLevelRights: [],
                              setfetchProgressValue,
                        }));

                        setAllFetched(true);
                  }
            } catch (error) {
                  console.error('Error while fetching SMS data:', error);
            } finally {
                  setIsFetching(false);
            }
      }, [fStatus, isFetching, allFetched, dispatch, Status, filters.queryMode, gAuthData]);


      // Trigger fetch when time is up
      useEffect(() => { 
            // if (!SyncInterval) return; // Don't schedule if sync time is undefined
            
            handleFetch(); // Run immediately on mount
            
            const timer = setInterval(() => {
                  console.log ('// Trigger fetch on schedule: handleFetch, SyncInterval: ', SyncInterval)
                  dispatch(doFetch('Idle'))
                  handleFetch(); // Trigger fetch on schedule
            }, SyncInterval.SyncInboxTime);

            return () => clearTimeout(timer); // Cleanup previous timer
      }, [SyncInterval, handleFetch]);


      useEffect(() => {
            if (Array.isArray(memoList)) {
                  console.warn(`validatedMemoList 200: ${JSON.stringify(memoList)}`);
                  memoList.length > 0 && setValidatedMemoList(memoList);
            } else {
              console.warn("Initial memoList value is not an array");
              console.warn(`validatedMemoList 500: ${JSON.stringify(validatedMemoList)}`);
              // alert (`validatedMemoList :${JSON.stringify(validatedMemoList)}`)
              if (!Array.isArray(validatedMemoList))  { setValidatedMemoList([]); } // Set fallback if not an array
            }
          }, [memoList]);
      
          
      const List = useMemo(() => {
            return  validatedMemoList;
      }, [validatedMemoList]);



      const updateQueryMode = (read, unread) => {
            setFilters((prev) => ({
            ...prev,
            queryMode: { read, unread },
            }));
      };


       // Reset fStatus and allFetched once everything is complete
      useEffect(() => {
            if (allFetched && fStatus === 'Succeeded') {
                //  alert(`allFetched::fStatus ${fStatus}`)
                  setAllFetched(false);       // Ready for the next round
                  // dispatch(doFetch('Idle'));  // Reset after successful completion
            }

      }, [allFetched, fStatus, dispatch]);
  
      
      
      const curSmsSyncData = useSelector(SmsSyncData, shallowEqual) 
      const [smsSyncProfile, setSmsSyncProfile] = useState({...dataSmsSyncProfile});
      
      let fetchSmsSyncProfStat = useSelector(fetchSmsSyncProfStatus, shallowEqual);    
    
      useEffect(() => {
       
            dispatch(doSmsSyncProfileFetch("Idle"));
            
            return () => {
                  // Cleanup logic if necessar`y
                  if (fetchSmsSyncProfStat !== 'Idle') {
                      dispatch(doSmsSyncProfileFetch("Idle"));
                  }
            };
      }, [])    
    
      
      // Fetch the sync schedule and update state
      useEffect(() => {
      
            const fetchSSyncProfile = async () => {
                  try {
                      const syncProfile = await dispatch(fetchSmsSyncProfile(""));  
                      console.log('syncProfile as promise', syncProfile);
                      
                      if (syncProfile?.payload?.IsSyncInbox) {
                      console.log('syncProfile?.payload?.IsSyncInbox', syncProfile.payload.IsSyncInbox)
                      console.log('syncProfile?.payload?.SyncInboxFreq', syncProfile.payload.SyncInboxFreq)
                          
                          const syncFreq = syncProfile.payload.SyncInboxFreq || 'minutes'; // Default to 'minute'
                          
                          const syncTimeMap = {
                              minutes: (60 * 1000) * syncProfile.payload.SyncInboxTime,
                              hours: (60 * 60 * 1000) * syncProfile.payload.SyncInboxTime,
                              daily: (24 * 60 * 60 * 1000) * syncProfile.payload.SyncInboxTime,
                              weekly: (7 * 24 * 60 * 60 * 1000) * syncProfile.payload.SyncInboxTime,
                              monthly: (30 * 24 * 60 * 60 * 1000) * syncProfile.payload.SyncInboxTime // Fixed month calculation
                          };
             
                          setSyncInterval({ 
                              SyncInboxTime: syncTimeMap[syncFreq],  // Lookup correct interval
                              SyncInboxFreq: syncFreq,  
                              IsSyncInbox: syncProfile.payload.IsSyncInbox ?? true 
                          }); 
                      }
                  } catch (error) {
                      console.error("Error fetching profile:", error.message || error);
                  }
            };
            
      
            if (fetchSmsSyncProfStat === "Idle") {
                  fetchSSyncProfile(); // Fetch only when status is 'idle'
            } else if (fetchSmsSyncProfStat === "Succeeded" && curSmsSyncData) {
                  setSmsSyncProfile(curSmsSyncData); // Set only when Profile is available
            }

      }, [fetchSmsSyncProfStat, curSmsSyncData, dispatch]); // [fetchSmsSyncProfStat, dispatch]); 


      console.log('SyncInterval: ', SyncInterval)






      
      const handleOpenMenu = (evt, ID) => setOpen({selected: evt.currentTarget, id: ID});
      const handleCloseMenu = () => setOpen({selected: null, id: ''});
    

      const handleRequestSort = (event, property) => {
            
            const isAsc = orderBy === property && order === 'asc';
            
            setOrder(isAsc ? 'desc' : 'asc');
            setOrderBy(property);

      };

      const handleSelectAllClick = (event) => {
         
            if (event.target.checked) {
                const newSelecteds = List.map((n) => n.incoming_sms_id);
                setSelected(newSelecteds);
                return;
            }

         setSelected([]);
         
      };

      

      const handleClick = (event, incoming_sms_id) => {
            
            const selectedIndex = selected.indexOf(incoming_sms_id);
           
            let newSelected = [];
      
            if (selectedIndex === -1) {
                newSelected = newSelected.concat(selected, incoming_sms_id);
            } else if (selectedIndex === 0) {
                newSelected = newSelected.concat(selected.slice(1));
            } else if (selectedIndex === selected.length - 1) {
                newSelected = newSelected.concat(selected.slice(0, -1));
            } else if (selectedIndex > 0) {
                newSelected = newSelected.concat(selected.slice(0, selectedIndex), selected.slice(selectedIndex + 1));
            }
      
            setSelected(newSelected);
          
      };


      const handleChangePage = (event, newPage) => {
            setPage(newPage);
      };

      const handleChangeRowsPerPage = (event) => {
            setPage(0);
            setRowsPerPage(parseInt(event.target.value, 10));
      };

      const handleFilterByName = (event) => {
            setPage(0);
            setFilterName(event.target.value);
            // alert(event.target.value)
      };


      

      
      const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - List.length) : 0;

      const filteredList =  applySortFilter(List, getComparator(order, orderBy), filterName);   

      const isNotFound = !filteredList.length && !!filterName; 
  

    
  


  return (

          
    <main>
      
         {/* <SideBar AuthData={tmpAuthData} /> */}



         {/* <section> */}

               <Grid container direction="row" xs={12} sx={{  width: '130vw', marginTop: 0,  overflowX: 'hidden', paddingTop: 0, paddingBottom: 0, border: 0 }} >
                  <Grid container direction="column" alignItems="flex-start" paddingTop={.5} item xs={7.5} marginTop={0}  >
                     <header>
                     <i className="fas fa-bars" onClick={  () => Slidex() }> </i>
                     {/* <i id="fa-bars" className="fas fa-bars"></i> */}
                     {/* <Grid container direction="column" alignItems="flex-start" paddingTop={.5} item xs={3.5} marginTop={0} sx={{ paddingBottom: 1 }} > */}
                     <h2 className="text">Sms (Inbox) </h2>
                     </header>
                           
                  </Grid>
               </Grid>  


               
               {/* <div id="divEms" style={{ width: '100%', height: '80vh', border: 10, overflow: 'hidden'  }} >  */}
               <div id="divEms" style={{ width: '100%', height: '100%', border: 10, overflow: 'hidden'  }} > 
         

                  {
                      SMSSend  &&  <SendSms setSMSSend={setSMSSend} /> 
                  }

                  

                  <Helmet>
                     <title> Sms (Inbox) </title>
                  </Helmet>

                  {/* <Container sx={{ minWidth: '95%', minHeight: '55%', overflow: 'hidden', border: 2, borderColor: 'red'}}  > */}
                  <Container sx={{ minWidth: '95%', minHeight: '95%', overflow: 'hidden', border: 0, borderColor: 'red'}}  >
                        {/* <Container sx={{ minWidth: '95%', height: '55vh', border: 0, borderColor: 'red'}}  > */}
                           
                        <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1}>
                  
                              <Grid container spacing={1} item xs={12} alignItems="flex-start" justifyContent="space-between" padding={1} marginBottom={1}>

                                   
                                    {/* Button and Outbox Count Section */}
                                    <Grid container item xs={12} alignItems="flex-start" justifyContent="space-between" paddingLeft={0} marginBottom={0}>
                                    
                                          {/* Export Button */}
                                          <Grid border={0} item xs={1} sm={2} display="flex" justifyContent="flex-start" paddingRight={1}>
                                                <Button
                                                      id='btnExport'
                                                      variant="outlined"
                                                      sx={{ border: 'none', color: 'darkblue' }}
                                                      startIcon={<Iconify icon="vscode-icons:file-type-excel2" />}
                                                      color="secondary"
                                                      onClick={() => exportExcel(filteredList, `SmsInbox-Exported${moment(new Date).format('MMDDYYYYHHMM')}`) }
                                                >
                                                      <font size="3"><b> Export </b></font>
                                                </Button>
                                                {/* Save Button */}
                                               {/* Save Button */}
                                               <Button
                                                      variant="outlined"
                                                      sx={{ border: 'none', color: 'darkblue' }}
                                                      startIcon={<Iconify icon="material-symbols:save-outline" />}
                                                      color="secondary"
                                                      onClick={ () =>  swAlert.fire({
                                                                              title: 'Save Inbox Records',
                                                                              text: "Do you want to save inbox records to database?",
                                                                              icon: 'info',
                                                                              showCancelButton: true,
                                                                              confirmButtonColor: '#3085d6',
                                                                              cancelButtonColor: '#d33',
                                                                              confirmButtonText: `Yes`
                                                                              })
                                                                        .then((result) => {
                                                                                          if (result.isConfirmed) {
                                                                                                
                                                                                                const handleSendRecords = async (filteredList) => {
                                                                                                      const status = await dispatch(sendInboxRecordsToDbase(filteredList));
                                                                                                      console.log(status); // 👉 This will log "Save complete" after success
                                                                                                };

                                                                                                if(filteredList?.length > 0 || false) { 
                                                                                                      handleSendRecords(filteredList)
                                                                                                      swAlert.fire(
                                                                                                            'Save Complete!',
                                                                                                            `Record${selected.length>1? 's':''} has been saved.`,
                                                                                                            'success'
                                                                                                )
                                                                                                
                                                                                                } else {
                                                                                                      
                                                                                                      swAlert.fire(
                                                                                                            'No records.',
                                                                                                            `No records to save!`,
                                                                                                            'Try Again'
                                                                                                )
                                                                                                }

                                                                                                

                                                                                          }
                                                                        })



                                                      }
                                                      >
                                                      <font size="3"><b> Save </b></font>
                                                      {/* <iconify-icon icon="material-symbols:save-outline"></iconify-icon> */}
                                               </Button>

                                          </Grid>
                                          
                                          {/* <Grid border={1} item xs={6} sm={2} display="flex" justifyContent="flex-start" paddingRight={1}>
                                                <Button
                                                      variant="outlined"
                                                      sx={{ border: 'none', color: 'darkblue' }}
                                                      startIcon={<Iconify icon="vscode-icons:file-type-excel2" />}
                                                      color="secondary"
                                                      onClick={() => alert('No action yet!')}
                                                      >
                                                      <font size="3"><b> Save </b></font>
                                                </Button>
                                          </Grid> */}

                                          {/* Outbox Count */}
                                          <Grid item xs={12} sm={4} display="flex" justifyContent="flex-end" sx={{ paddingTop: 1, paddingBottom: 1 }}>
                                                <span align="right">
                                                <font size={4} color="darkblue"><b>Inbox: ({List?.length || 0})</b></font>
                                                </span>
                                          </Grid>

                                    </Grid>
                                    

                                    <Grid container spacing={1} item xs={11} alignItems="flex-start" justifyContent="space-between" padding={1} marginBottom={1}>
                                          
                                          {/* Select Date Label */}
                                          <Grid container direction="row" item xs={12} sm={3} alignItems="flex-start" justifyContent="space-between" paddingLeft={{ xs: 0, sm: 2 }} paddingBottom={1}>
                                                <label style={{ cursor: 'pointer' }}>
                                                <font size={3}> <b>Select Date: </b></font>
                                                </label>
                                          </Grid>
                                          
                                          {/* Date Selection Section */}
                                          <Grid
                                                id="grdDateSelection"
                                                container
                                                direction="row"
                                                alignItems="flex-start"
                                                justifyContent="flex-start"
                                                paddingLeft={{ xs: 0, sm: 2 }}
                                                spacing={2} // Adds space between grids
                                          >
                                          
                                          {/* Date From Section */}
                                          <Grid container item xs={12} alignItems="center" sx={{ padding: 0.5 }}>
                                          
                                                {/* From Date Label */}
                                                <Grid
                                                      item
                                                      xs={2}
                                                      sm={0.5}
                                                      sx={{
                                                      display: 'flex',
                                                      justifyContent: 'flex-end',
                                                      alignItems: 'center',
                                                      }}
                                                >
                                                      <label style={{ cursor: 'pointer' }}>
                                                            <font size={3}>From</font>
                                                      </label>
                                                </Grid>

                                                {/* From Date Picker */}
                                                <Grid item xs={9} sm={2} paddingLeft = {1}>
                                                      <DatePicker
                                                            name="dtpDateFrom"
                                                            label=""
                                                            value={DateRange.DFrom}
                                                            onChange={(e) =>
                                                            setDateRange((prev) => ({ ...prev, DFrom: e.target.value }))
                                                            }
                                                            fullWidth
                                                            sx={{ width: '100%' }} // Ensures full width
                                                      />
                                                </Grid>

                                          </Grid>

                                          {/* Date To Section */}
                                          <Grid container item xs={12} alignItems="center" sx={{ padding: 0.5 }}>
                                                {/* To Date Label */}
                                                <Grid
                                                      item
                                                      xs={2}
                                                      sm={0.5}
                                                      sx={{
                                                      display: 'flex',
                                                      justifyContent: 'flex-end',
                                                      alignItems: 'center',
                                                      }}
                                                >
                                                      <label style={{ cursor: 'pointer' }}>
                                                          <font size={3}>To</font>
                                                      </label>
                                                </Grid>

                                                {/* To Date Picker */}
                                                <Grid item xs={9} sm={2} paddingLeft = {1}>
                                                      <DatePicker
                                                            name="dtpDateTo"
                                                            label=""
                                                            value={DateRange.DTo}
                                                            onChange={(e) =>
                                                            setDateRange((prev) => ({ ...prev, DTo: e.target.value }))
                                                            }
                                                            fullWidth
                                                            sx={{ width: '100%' }} // Ensures full width
                                                      />
                                                </Grid>
                                    
                                          </Grid>
                                    
                                    </Grid>



                                    </Grid>
                                    {/* <Grid container border={0} spacing={1} item xs={1} alignItems="flex-end" justifyContent="flex-end">
                                                <Button variant="contained" color='secondary' align="alignRight"
                                                      //   style={{maxWidth: '96px', maxHeight: '30px', minWidth: '96px', minHeight: '30px'}} 
                                                      sx={{
                                                            whiteSpace: 'normal',    // Allows text to wrap
                                                            wordWrap: 'break-word',  // Breaks long words
                                                            textAlign: 'center',     // Centers the text
                                                            width: '110px',          // Optional: Set a max width for the button
                                                      }}
                                                      onClick={ 
                                                                  () => {
                                                                        
                                                                        alert ('not yet available !!!')

                                                                  } 
                                                            }  
                                                 >
                                          
                                                    Save

                                                </Button>
                                    </Grid> */}

                              </Grid>

                        </Stack>
                           

                           
                        <Card>

                                 {/* Search name ... and filter box */}
                                 <MasterListToolbar list={selected} numSelected = {selected.length} filterName = {filterName} onFilterName = { handleFilterByName } />


                                 <Scrollbar>
                                          
                                          {/* <TableContainer component = {Paper} style={{ height: '55vh', maxBodyHeight: '600px',   }} sx={{ border: 0,  maxWidth: '100%', overflow: 'scroll', 'flex-grow': 0, }} > */}
                                          {/* <TableContainer component = {Paper} style={{ height: '55vh'   }} sx={{ border: 0,  maxWidth: '100%', overflow: 'scroll', 'flex-grow': 0, }} > */}
                                          <TableContainer component = {Paper} style={{ height: '55vh', maxBodyHeight: '600px',   }} sx={{ border: 0,  maxWidth: '100%', overflow: 'vscroll', }} >
                                          {/* <TableContainer component = {Paper} style={{ height: '10%' , maxBodyHeight: '600px', }} sx={{ border: 0,  maxWidth: '100%', maxBodyHeight: 55, overflow: 'vscroll' }} > */}
                                          

                                             {/* <Table stickyHeader aria-label="sticky table" style={{ height: '100%', maxBodyHeight: 100,  }} sx={{ border: 10,  maxWidth: '100%',  }} > */}
                                             <Table stickyHeader aria-label="sticky table"  sx={{ maxWidth: '100%', maxHeight: '80%',  border: 0,  }} >
                                             {/* <Table stickyHeader aria-label="sticky table"  > */}
                                                
                                                   <ListHeaders 
                                                         order=             {order}
                                                         orderBy=           {orderBy}
                                                         headLabel=         {TABLE_HEAD}
                                                         rowCount=          {List.length}
                                                         numSelected=       {selected.length}
                                                         onRequestSort=     {handleRequestSort}
                                                         onSelectAllClick=  {handleSelectAllClick}
                                                   />
                                                   

                                                   <TableBody>
                                                   
                                                   {
                                                     fStatus === 'Succeeded'?
                                                   
                                                   
                                                      (    filteredList.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((row, idx) => {
                                                         

                                                                  const { incoming_sms_id, port, number, smsc, timestamp, text, imsi, slot } = row;
                                                                  const selectedRecord = selected.indexOf(incoming_sms_id) !== -1;


                                                                  return (
                                                                  
                                                                        <TableRow hover key={incoming_sms_id} tabIndex={-1} role="checkbox" selected={selectedRecord} style={{cursor: 'pointer'}} onDoubleClick  = { 
                                                                                 () =>  { 
                                                                                            // setProfile( (prev) => ({...prev, Mode: 'EditRecord',  dataProfile: {...prev.dataProfile, incoming_sms_id}  }) );
                                                                                             setSMSSend (true)
                                                                                          } }
                                                                           
                                                                        >
                                                                     
                                                                           <TableCell padding="checkbox" size='small'>
                                                                                 <Checkbox checked={selectedRecord} onChange={(event) => handleClick(event, incoming_sms_id)} />
                                                                           </TableCell>

                                                                           <TableCell align="left"  size='small'  padding="none"> { idx+1 } </TableCell>


                                                                           <TableCell component="th" scope="row" padding="none"  size='small' >
                                                                                 <Stack direction="row" alignItems="center" spacing={1}>
                                                                                    {/* <Avatar alt={incoming_sms_id} src={avatarUrl} /> */}
                                                                                    <Typography variant="subtitle2" noWrap>
                                                                                       {incoming_sms_id}
                                                                                    </Typography>
                                                                                 </Stack>
                                                                           </TableCell>

                                                                           <TableCell align="left"  size='small' padding="none">{port}</TableCell>

                                                              
                                                                           <TableCell align="left"  width={"100px"}   padding="none" sx={{ minWidth: 120, maxWidth: 130 }}> {number} </TableCell>
                                                                        {/* <TableCell align="left"  size='small'  padding="none"> { moment(SendDate).format('MM/DD/YYYY') } </TableCell> */}
                                                                        <TableCell align="left"  size='small'  padding="none" sx={{ minWidth: 120, maxWidth: 130 }} > {smsc} </TableCell>
                                                                        <TableCell align="left"  size='small'  padding="none" sx={{ minWidth: 120, maxWidth: 130 }} > {timestamp} </TableCell>
                                                                        <TableCell align="left"  size='small'  padding="none" sx={{ minWidth: 120, maxWidth: 500 }}> {text} </TableCell>
                                                                        <TableCell align="left"  size='small'  padding="none">{imsi}</TableCell>
                                                                        <TableCell align="left"  size='small'  padding="none">{slot}</TableCell>

                                                                           
                                                                           {/* <TableCell align="left" size='small' padding="none">
                                                                                 <Label color={ (SendStatus === 'Sent' && 'success') || 'error'} > {sentenceCase(SendStatus)} </Label>
                                                                           </TableCell>     */}

                                                                           
                                                                           
                                                                           <TableCell align="right" size='small' padding="none">
                                                                                 <IconButton style={styles.button } iconStyle={styles.icon} color="inherit" onClick = { (evt) => handleOpenMenu (evt, incoming_sms_id) }>
                                                                                    <Iconify icon={'eva:more-vertical-fill'}  />
                                                                                 </IconButton>
                                                                           </TableCell>
                                                                        
                                                                        </TableRow>
                                                                     

                                                                  ); // return (
                                                         }) // filteredList.slice(page

                                                      )  // (    filteredList.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((row, idx) => {

                                                   : 
                                                      
                                                       fStatus === 'Loading'? <div>  <h1 id='hprogress' ref={hprogress}> {`Waiting ... ${fetchProgressValue}%`} </h1>  <progress value={ fetchProgressValue } max="100" >  </progress>  </div> 
                                                                            : <h1> {`Status: ${fStatus}` } </h1> 
                                                      
                                                   }  

                                             

                                                   {
                                                      emptyRows > 0 && (
                                                         <TableRow style={{ height: 53 * emptyRows }}> 
                                                            <TableCell colSpan={12} />
                                                         </TableRow>
                                                         )
                                                   }
                                                   

                                                   </TableBody>


                                                   { isNotFound && (
                                                   
                                                         <TableBody>
                                                               
                                                            <TableRow>
                                                               
                                                               <TableCell align="center" colSpan={24} sx={{ py: 3 }}>
                                                                     <Paper
                                                                        sx={{
                                                                           textAlign: 'center',
                                                                        }}
                                                                     >
                                                                           <Typography variant="h6" paragraph>
                                                                              Not found !!!
                                                                           </Typography>

                                                                           <Typography variant="body2">
                                                                              No results found for &nbsp;
                                                                              <strong>&quot;{filterName}&quot;</strong>.
                                                                              <br /> Try checking for typos or using complete words.
                                                                           </Typography>
                                                                     </Paper>
                                                               </TableCell>
                                                               
                                                            </TableRow>

                                                         </TableBody>

                                                   )}

                                             </Table>

                                          </TableContainer>

                                 </Scrollbar>

                                 <TablePagination
                                    rowsPerPageOptions = {[5, 10, 25, 50, 75, 100]}
                                    component=           "div"
                                    count=               {List.length}
                                    rowsPerPage=         {rowsPerPage}
                                    page=                {page}
                                    onPageChange=        {handleChangePage}
                                    onRowsPerPageChange= {handleChangeRowsPerPage}
                                 />

                        </Card>

                  </Container>
                  
                  

                  {/* <Popover
                     open =            {Boolean(open)}
                     anchorEl =        {open}
                     onClose =         {handleCloseMenu} */}
               
                  <Popover
                     open =            {Boolean(open.selected)}
                     anchorEl =        {open.selected}
                     onClose =         {handleCloseMenu}
                     anchorOrigin =    {{ vertical: 'top', horizontal: 'left' }}
                     transformOrigin = {{ vertical: 'top', horizontal: 'right' }}
                     PaperProps = {{
                                       sx: {
                                       p: 1,
                                       width: 140,
                                       '& .MuiMenuItem-root': {
                                          px: 1,
                                          typography: 'body2',
                                          borderRadius: 0.75,
                                       },
                                       },
                                 }}
                  >
                        {/* Mode: 'AddNewRecord' */}
                        
                        { // alternate code:
                        /* <MenuItem  onClick={ () =>  (function (){ 
                                                      setProfile( {Mode: 'EditRecord', Id: open.id} );
                                                      setOpen ({selected: null, id: ''})
                                                   })() */}

                        <MenuItem  onClick={ () =>  { 
                                                      // setProfile( (prev) => ({...prev, Mode: 'EditRecord',  Id: open.id}) );
                                                     //  setProfile( (prev) => ({...prev, Mode: 'EditRecord',  dataProfile: {...prev.dataProfile, incoming_sms_id: open.id}  }) );
                                                      
                                                     //  setOpen ({selected: null, id: ''});
                                                   }
                                          } 
                        >
                           <Iconify icon={'eva:edit-fill'} sx={{ mr: 2 }} /> { `Edit ${open.id}` }
                        </MenuItem>

                        <MenuItem sx={{ color: 'error.main' }}  
                                 onClick={ () => { 
                                                // setProfile( (prev) => ({...prev, Mode: 'DeleteRecord',  dataProfile: {...prev.dataProfile, incoming_sms_id: open.id}  }) ) 
                                                
                                                // Ref: https://bobbyhadz.com/blog/javascript-edit-alert-title#:~:text=It%20is%20not%20possible%20to,module%20using%20NPM%20or%20YARN.

                                                if (selected.length === 0) {
                                                   // alert ("Record is not yet selected!, Just select the record and try again", "Record is not yet selected")
                                                   swAlert.fire({
                                                   title: 'Record Status',
                                                   text: 'Record is not yet selected! Just select the record and try again',
                                                   icon: 'info',
                                                   confirmButtonText: 'OK',
                                                   });
                                             }  
                                                
                                                // if (selected.length > 0 && window.confirm(`Are you sure you want to delete this record?`, `Delete Record (${selected.length})`) === true ) {
                                                //     dispatch (deleteRecord(selected) )
                                                // }

                                                if (selected.length > 0 ) {
                                                
                                                         swAlert.fire({
                                                                        title: 'Are you sure?',
                                                                        text: "You won't be able to revert this!",
                                                                        icon: 'warning',
                                                                        showCancelButton: true,
                                                                        confirmButtonColor: '#3085d6',
                                                                        cancelButtonColor: '#d33',
                                                                        confirmButtonText: `Yes, delete (${selected.length}) it!`
                                                                        })
                                                                  .then((result) => {
                                                                                       if (result.isConfirmed) {
                                                                                             dispatch (deleteRecord(selected) )    
                                                                                             swAlert.fire(
                                                                                                         'Deleted!',
                                                                                                         `Record${selected.length>1? 's':''} has been deleted.`,
                                                                                                         'success'
                                                                                             )
                                                                                       }
                                                                  })

                                                }
                                    }} 
                        >

                           <Iconify icon={'eva:trash-2-outline'} sx={{ mr: 2 }} /> { `Delete ${open.id}` }
                        </MenuItem>

                  </Popover>
            
                  

               </div>
            
         {/* </section>    */}


     </main>

     


  );
}





export default SMSInbox;


