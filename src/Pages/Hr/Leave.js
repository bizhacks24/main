import React, {useState, useEffect, useRef, forwardRef, useImperativeHandle} from 'react';
import { useDispatch, useSelector } from 'react-redux';
 
import moment from 'moment';


import { Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, 
          Button, Box,  Tab, Paper, TextField, 
          MenuItem, InputLabel,
          Checkbox,
          Grid, 
          FormGroup, 
          FormControl, FormLabel, RadioGroup as MUIRadioGroup, FormControlLabel, Radio, 
          ThemeProvider, useTheme, createTheme,Typography,
          TableContainer, Table, TableBody, TableHead, TableRow, TableCell, TablePagination,
          Divider 
          
        } from '@mui/material';


import { styled as muiStyled } from '@mui/material/styles';



import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';

import {TabContext, TabList,TabPanel} from '@mui/lab';
import Stack from '@mui/material/Stack';


import FavoriteIcon from '@mui/icons-material/Favorite' 
 // import Typography from 'src/theme/overrides/Typography';
 
import styled from '@emotion/styled'
  
import { useForm, Form,
          TxtField, 
          CheckBox as CheckBox1,
          DatePicker, 
          DateTimePicker, DateTimePickerStaticLandscape,
          Select, 
          RadioGroup
        } from '../../components/controls' 


// import PhotoX from "./Photo/Laura.jpg";  // launch-101.png
import {ModalDisplay} from '../../api/functions';



import { data as dataProfile, generateNewID, fetchLeaves, fetchProfile, allLeaves, leaveData, fetchLeaveCredits, doFetch, fetchStatus, addNewRecord, editRecord  } from '../../features/hr/leavesSlice';
import { allEmployees, fetchEmployees, fetchStatus as fetchEmployeesStatus   } from '../../features/hr/employeesSlice';
import { fetchTypeofLeaves, allTypeofLeaves,fetchStatus as fetchLeaveTypeStatus  } from '../../features/hr/typeofLeavesSlice';
import dayjs from 'dayjs';


const Div = styled.div({
   color: 'red'
})


 // use this to apply your own customized theme.
 const theme = createTheme({
      palette:  {
         mode: 'light',
         primary: {
             main: "#D433FF",
         }
      },
      Typography: {
           h1:  {
              fontSize: "1000px",
           }
      }

})

const H1 = styled.h1(
      {
        fontSize: 14,
      },
      props => ({ color: props.color })
)    

function a11yProps (index) {
    
      return {
            id:              `full-width-tab-${index}`,
           'aria-controls':  `full-width-tabpanel-${index}`,
      };
    }
  


const FocusStyledButton = muiStyled(Button)(({ theme }) => ({
  backgroundColor: 'light',
  color: 'darkblue',
  borderColor: 'lightblue',
  '&.Mui-focused': {
    color: 'lightgreen',
  },
  '&:focus-visible': {
    color: 'lightgreen',
  },
  transition: 'color 0.2s ease-in-out',
}));


// ====================================================================================================================================================================================

const Leave = ({List, data, setData, UserRecordLevelRights}) => {
           
      const dispatch = useDispatch(); 
      
      // In order to gain access to the child component instance, you need to assign it to a `ref`, so we call `useRef()` to get one
      const refDataEntry = useRef();

      const [DialogActionsVisibility,setDialogActionsVisibility] = useState(true);

     // alert (`Leave::data; ${JSON.stringify(data)}`)

      const [Mode, setMode]  = useState(data.Mode);
      const [Open, setOpen] = useState(true);
      const [validatePdfReport, setValidatePdfReport] = useState({fields: [], validateReport: false});
      

      const curData = useSelector(leaveData) 
      const [Profile, setProfile] = useState(()=>({...data.dataProfile, lvTotalCredits: 0})); // useState({...dataProfile});
      
      const [isGenerateNewID, setGenerateNewID] =  useState(false);    

      
      const [fetchProgressValue, setfetchProgressValue]  = useState (0);
      
      
      const fStatus  = useSelector (fetchStatus);

      // Employees
      const fetchEListStatus  = useSelector (fetchEmployeesStatus);

      useEffect ( () => {
 
             if (fetchEListStatus === 'Idle') {
                   dispatch ( fetchEmployees ({Status: 'Active',  UserRecordLevelRights: [] }));

             }
             
      }, [fetchEListStatus, dispatch])
      
    
      // Type of Leaves
      // const fLvTypeStatus  = useSelector (fetchLeaveTypeStatus);
      useEffect ( () => {
         //   if (fLvTypeStatus === 'Idle') {
              dispatch ( fetchTypeofLeaves ({UserRecordLevelRights: [], fetchProgressValue}));
              
         //   }             
      }, [dispatch]) // }, [fLvTypeStatus, dispatch])
    
      useEffect ( () => {
            dispatch(doFetch(Mode === 'AddNewRecord'? 'Init': 'Idle'))
      }, [dispatch]);  
      
     
     //  alert(`Leave::Profile" ${JSON.stringify(Profile)}`)
      
      useEffect ( () => {
            
            const init = async () => {

                  if  (Mode === 'AddNewRecord') {

                        // Need a Dropdown List for multiple areacode accounts selections by the admin or coordinators based on record-level user rights.
                        // setGenerateNewID (true); 
                        try {
                        
                              dispatch(generateNewID({ IDCode: 'LV' }))
                                    .unwrap()
                                    .then((responseGenID)=>{
                                          console.log('res100', responseGenID)
                                          if (responseGenID) {
                                                setProfile({ ...dataProfile, ...Profile, LeaveID: responseGenID });
                                          } else {
                                                console.warn('Missing NewID in response:', responseGenID);
                                          }
                                    })
                                    .catch(err=>{
                                    console.warn ('Leaves.init::err', err)
                                    }); 

                        
                        } catch (error) {
                             console.error('Failed to generate new ID:', error);
                        }
                        
                  
                  } else {
                        
                        if (fStatus === 'Idle') {
                              // alert(`data.dataProfile.LeaveID ${data.dataProfile.LeaveID}`)
                               dispatch (fetchProfile( (typeof data.dataProfile.LeaveID !== 'undefined') ? data.dataProfile.LeaveID: curData.Profile.LeaveID   ) ) ;   
                        // setProfile ( curData );  
                        }
                        if (fStatus === 'Succeeded' && (typeof curData !== 'undefined' && curData !== '') ) {
                              // setProfile ( {...curData, 
                              //               EntryDate: dayjs(curData.EntryDate).format('YYYY-MM-DD'),
                              //               LDFrom: dayjs(curData.LDFrom).format('YYYY-MM-DD'),
                              //               LDTo: dayjs(curData.LDTo).format('YYYY-MM-DD')  
                              //            } );
                              setProfile ({...curData}) 
                              
                        }

                  }

            }

            init();

            console.log ('*** Profile *** : ', Profile)
    
      }, [Mode, fStatus, data.dataProfile.LeaveID,  dispatch ]) 
  
    
      
      useEffect(() => {

            const handleEsc = (event) => {
                  
                  if (event.key === 'Escape') {
                        OnXButton()
                  }
            };

            const handleEnterButton = (event) => {

                  if (event.keyCode === 13) {
                       // Note that this doesn't honour tab-indexes

                        event.preventDefault();

                        // Isolate the node that we're after
                        const currentNode = event.target;

                        // find all tab-able elements: 'audio, button, canvas, details, iframe, input, select, summary, textarea, video, [accesskey], [contenteditable], [href], [tabindex]'
                        const allElements = document.querySelectorAll('audio, canvas, iframe, input, button, a, area, object, select, details, summary, textarea, a[href], [accesskey], [contenteditable], [tabindex]');

                        // Find the current tab index.
                        const currentIndex = [...allElements].findIndex(el => currentNode.isEqualNode(el))

                        // focus the following element
                        const targetIndex = (currentIndex + 1) % allElements.length;
                        allElements[targetIndex].focus();  
                 }
           }

            document.addEventListener('keyup',  handleEsc, );
            document.addEventListener('keydown',  handleEnterButton, );
            

            return () => {
                 document.removeEventListener('keyup', handleEsc);
                 document.removeEventListener('keydown', handleEnterButton);
            };

      }, []);


      function OnXButton() {
            setOpen(false); 
            setData( {Mode: '', dataProfile })
      }  
      
      // function setFocusToTextBox(name) {
      //       const input = document.getElementsByName(name);
      //       if (input) {
      //          input.focus();
      //       }
      // }
      function setFocusToTextBox(name) {
            const inputs = document.getElementsByName(name);
            if (inputs.length > 0) {
                inputs[0].focus(); // focuses the first matching element
                console.log(`Focus set to element with name: ${name}`);
            }
      }


 
      function OnSaveRecord (evt = null, validatePdfReport, Mode = 'AddNewRecord', Btn = 'Save&New') {
            
            if (Btn === 'Save&New') {
                  // Save&New

                  if (Mode === 'AddNewRecord') { 
                  
                     dispatch ( addNewRecord (refDataEntry.current.getCurrent_Data()) )

                  }

                  if (Mode === 'EditRecord') { 
                   
                     dispatch ( editRecord (refDataEntry.current.getCurrent_Data()) )
                        
                  }

                  
                  setMode ('AddNewRecord')

                  setFocusToTextBox ('LeaveID');
                

            } else {
                  // Save&Close


                  if (Mode === 'AddNewRecord') { 
                  
                      dispatch ( addNewRecord (refDataEntry.current.getCurrent_Data()) )

                  }

                  if (Mode === 'EditRecord') { 
                      // alert(`refDataEntry.current.getCurrent_Data(): ${ JSON.stringify(refDataEntry.current.getCurrent_Data())}`)
                      dispatch ( editRecord (refDataEntry.current.getCurrent_Data()) )  

                  }
                  
                  
                  OnXButton();
              
            }      

      }


      // console.log(`Profile ${JSON.stringify(Profile)}`)


      return (
      //      <ThemeProvider theme = {theme} >
                  <Paper>
                        
                        <Dialog 
                              PaperProps={{ style: { borderRadius: 10 } }}
                              // PaperProps={{ style: { borderRadius: 10, maxHeight: "85vh", width: "auto" } }} 

                              open = {Open} 
                              onCLose = {false} 
                              fullwidth maxWidth = {'sm'}
                                    
                        >
                        <DialogTitle id='dialog-title' marginLeft='-10px' > {`Leave [ ${data.Mode} ]`} 
                        
                              <IconButton
                                    aria-label="Close"
                                    onClick={() => OnXButton(true) }
                                    sx={{
                                          position: 'absolute',
                                          right: 8,
                                          top: 8,
                                          color: (theme) => theme.palette.grey[500],
                                    }}
                                    >
                                    <CloseIcon />
                              </IconButton>
                                          
                        </ DialogTitle>
                        
                        {/* <DialogContent style={{ height: '100%', overflow: "hidden"  }}  > */}
                        <DialogContent 
                              style={{ height: '624px', width: '100%', overflow: "auto"  }}
                              sx={{
                                                // marginLeft: '-15px',
                                    width: '100%',
                                    // minHeight: '100vh',
                                    overflow: 'auto',
                                    padding: 2,

                                    /* ✅ Custom Scrollbar Styling */
                                    '&::-webkit-scrollbar': {
                                          width: '6px', // thin scrollbar
                                    },
                                    '&::-webkit-scrollbar-track': {
                                          background: '#e0f7fa', // light blue background (optional)
                                    },
                                    '&::-webkit-scrollbar-thumb': {
                                          backgroundColor: '#00cc99', // green-cyan thumb
                                          borderRadius: '10px',
                                          border: '1px solid #3399ff', // blue border for accent
                                    },
                                    '&::-webkit-scrollbar-thumb:hover': {
                                          backgroundColor: '#3399ff', // change to blue on hover
                                    },

                                    // Optional: Firefox support
                                    scrollbarWidth: 'thin',
                                    scrollbarColor: '#00cc99 #e0f7fa',
                              }}
                        >
                              <DialogContentText id='dialog-description'> 
                                    {/* Employee Profile [New] */}
                              </DialogContentText>
                              
                              <DataEntry ref={refDataEntry} List={List} Profile={Profile} setProfile={setProfile} setDialogActionsVisibility = {setDialogActionsVisibility} /> 
                              

                        </DialogContent>    

                        {/* {  DialogActionsVisibility?  */}
                                    
                                    <DialogActions 
                                    //   sx={{marginTop: '-25px', marginBottom: '5px', marginRight: '25px',}} 
                                          sx={{
                                          display: "flex", // Enables horizontal alignment
                                          justifyContent: "center", // Centers buttons horizontally
                                          gap: "2px", // Adds spacing between buttons
                                          padding: "10px",
                                          flexWrap: "nowrap", // Prevents buttons from stacking on smaller screens
                                          backgroundImage: `
                                                repeating-conic-gradient(
                                                #4caf50 0% 25%, 
                                                #2196f3 0% 50%,
                                                #4caf50 0% 75%, 
                                                #2196f3 0% 100%
                                                )
                                                `,
                                                backgroundSize: "20px 20px",
                                                backgroundRepeat: "repeat",
                                                backgroundColor: "#1b5e20", 
                                          }}

                                          
                                          >
                                    
                                          {/* Save&New */}
                                          <Button autoFocus onClick = { (evt) => OnSaveRecord(evt, validatePdfReport, Mode, 'Save&New')  }  sx={{backgroundColor: 'dark', color: 'lightblue', borderColor: Mode === 'AddNewRecord'? 'darkblue': 'lightblue', }} variant='contained' > Save & New </Button>    
                                          
                                          

                                          {/* Save&Close */}
                                          <Button onClick = {  (evt) => OnSaveRecord(evt, validatePdfReport,  Mode,  'Save&Close') }  sx={{backgroundColor: 'dark', color: 'lightblue', borderColor: Mode === 'EditRecord'? 'darkblue': 'lightblue',  }} variant='contained'> Save & Close </Button>    
                                          

                                          {/* Cancel */}
                                          <Button onClick = { () => OnXButton() } sx={{backgroundColor: 'dark', color: 'lightblue', borderColor: 'lightblue', }} variant='contained'> Cancel </Button>    
                                    
                                    </DialogActions>
                            
                        
                        </Dialog>

                  </Paper>        
            // </ThemeProvider>
      );
};



// ====================================================================================================================================================================================

const DataEntry = forwardRef( ({List, Profile, setProfile, setDialogActionsVisibility}, ref) => {
       
      const [value, setValue] = useState(0);
            
      const handleChange = (evt) => {
            setValue (evt.target.value);
      }
      

      


      useImperativeHandle(ref, () => ({
            
            initData() {
                  alert ('initData')
                  // setProfile(data.dataProfile)
                  setProfile({...dataProfile})
                  
                  // setAccountability([])

            },

            getCurrent_Data() {
                  // return {...Profile, 
                  //            EntryDate: dayjs(Profile.EntryDate, 'YYYY-MM-DD'),
                  //            LDFrom: dayjs(Profile.LDFrom, 'YYYY-MM-DD'),
                  //            LDTo: dayjs(Profile.LDTo, 'YYYY-MM-DD')
                  //       };
                  return {...Profile};
            },
            
            getCurrent_Id() {
                 // alert (`getCurrent_Id.Profile.EmployeeID; ${Profile.EmployeeID}`)
                 return Profile.LeaveID;
            },

      
            // getEInformation() {
            // // console.log(`childEPersonalInfo ${childEPersonalInfo.current()}`)
            // return childEInfo.current.getPhotoBlob()
            // }, 

            
      }) ) ;
    

  
      return (
        
           //   <Box sx={{ borderBottom: 1, borderBottomWidth: '4px', borderColor: 'divider',  bgcolor: 'background.paper', width: '460px', height: '320px', }}   >
            <Box 
                  sx={{ borderBottom: 0, borderBottomWidth: '0px', borderColor: 'divider', margin: '0px',  bgcolor: 'background.paper', width: '460px', height: '320px', padding: '0px' }}   
            >
                 
                  <TabContext value = { Number(value) } >
                       {/* borderColor: 'divider' */}
                      <Box
                        
                        //  sx={{borderBottom: 5, borderColor: 'divider', width: '481px', marginLeft: '-12px', marginTop: '0px', marginBottom: '-22px',  }} >
                        sx={{borderBottom: 5, borderColor: 'divider', width: '464px', marginLeft: '1px', marginTop: '0px', marginBottom: '-22px',  }} >
                           
                           {/* <TabList
                                aria-label='Leave'     
                                onClick={ handleChange }
                                indicatorColor="secondary"
                                TabIndicatorProps={{ sx: {backgroundColor: 'orange', height: 4} }}
                                textColor='inherit' 
                                variant='scrollable'
                                
                              //   sx={{  "& button": {borderTopLeftRadius: 30, borderTopRightRadius: 0, borderBottomRightRadius: 30, backgroundColor: 'darkblue'}, 
                              //          "& button:hover": {backgroundColor: 'blue'},
                              //          "& button:focus": {backgroundColor: 'darkblue'},
                              //          "& button:active": {backgroundColor: 'cyan'},
                              //          "& button:Mui-selected": {backgroundColor: 'darkblue'},
                                       
                              //          minHeight: "25px", height: "35px", 
                            
                              //       }}
                               sx={{  "& button": {borderTopLeftRadius: 18, borderTopRightRadius: 18, backgroundColor: 'darkblue' }, 
                                       "& button:hover": {backgroundColor: 'blue'},
                                       "& button:focus": {backgroundColor: 'darkblue'},
                                       "& button:active": {backgroundColor: 'cyan'},
                                       "& button:Mui-selected": {backgroundColor: 'darkblue'},

                                       minHeight: "40px", height: "40px", 
                                       
                                 }} */}
                                 <TabList
                                          aria-label="Leave"
                                          onClick={handleChange}
                                          indicatorColor="secondary"
                                          textColor="inherit"
                                          variant="scrollable"
                                          TabIndicatorProps={{
                                          sx: {
                                                backgroundColor: 'orange',
                                                height: 4,
                                          },
                                          }}
                                          sx={{
                                          "& .MuiTab-root": {
                                                borderTopLeftRadius: 18,
                                                borderTopRightRadius: 18,
                                                backgroundColor: 'darkblue',
                                                minHeight: 40,
                                                height: 40,
                                                color: 'white', // Optional: ensures good contrast on dark background
                                                textTransform: 'none', // Optional: keeps tab labels as-is
                                          },
                                          "& .MuiTab-root:hover": {
                                                backgroundColor: 'blue',
                                          },
                                          "& .MuiTab-root:focus": {
                                                backgroundColor: 'darkblue',
                                          },
                                          "& .MuiTab-root:active": {
                                                backgroundColor: 'cyan',
                                          },
                                          "& .Mui-selected": {
                                                backgroundColor: 'darkblue',
                                                fontWeight: 'bold', // Optional: highlight selected tab more
                                          },
                                          scrollBehavior: 'smooth', // Optional: smoother scrolling experience
                                          }}
  

                                          // style={{display:'flex',alignItems:'center'}}
                                          // style={{ display: "inline-block", marginBottom: "0px" }} 
                                          style={{ display: "flex", alignItems:'center',  marginBottom: "0px" }} 

                                          // title= 'Tooltiptext'
                            >

                               {/* <Tab label='Employee Information' {...a11yProps(0)}  Value='0' icon={<FavoriteIcon/> } iconPosition='start' /> */}
                               <Tab label = 'Details' {...a11yProps(0)}  Value='0' style={{color: 'orange', fontSize: '12px', padding: 0, margin: 1, }} onClick={()=> setDialogActionsVisibility(true)}/>
                               <Tab label = { `Lookup ( ${List.length} )` }  {...a11yProps(1)}  Value='1' style={{color: 'orange', fontSize: '12px', padding: 0, margin: 1, }} onClick = { ()=> setDialogActionsVisibility(false) } />
                               
                           </TabList>

                      </Box>

                      {/* DataEntry -> Details */}
                      <TabPanel value={0} >  
                         <Box border={2} color='divider' padding={1} sx={{ marginLeft: '-24px', width: '464px'}}  >
                             <Details Profile={Profile} setProfile={setProfile}/>  
                         </Box>
                      </TabPanel>
                      
                      {/* DataEntry -> Lookup */}
                      <TabPanel value={1}>  
                         <Box border={2} color='divider' padding={1} sx={{ marginLeft: '-24px', width: '464px'}}  >
                             <Lookup List={List} /> 
                         </Box>   
                      </TabPanel>
                    
                  </TabContext>   
              
            </Box>

      )

} );


// ====================================================================================================================================================================================

const Details = ({Profile, setProfile}) => {
    
   const dispatch = useDispatch();

  // alert (`Details::Profile: ${JSON.stringify(Profile)}`)
   const [LeaveCredits, setLeaveCredits] =  useState([]);    

   const allEmpList  =  useSelector (allEmployees); 

//    const allEmpList = useSelector(allEmployees)?.filter(profile => 
//                         profile.EmployeeID === Profile?.dataProfile?.EmployeeID
//                         ) || [];

   const typeofLeaves  = useSelector (allTypeofLeaves);
   const [isDisabled, setIsDisabled] = useState(true); // configurable pwedeng mangaling sa User-Privileges.


   useEffect ( () => {
         // console.log(`typeofLeaves ${JSON.stringify(typeofLeaves)}`) 
         dispatch(fetchEmployees({Status: 'Active', UserRecordLevelRights: []}));
   }, [dispatch])   

   useEffect ( () => {
       
       console.log ('Profile?.LVType', Profile?.LVType)
       console.log ('Profile?.EmployeeID', Profile?.EmployeeID)
       
       if (Profile.EmployeeID && Profile.LVType) {
             
            dispatch ( fetchLeaveCredits ({EmployeeID: Profile?.EmployeeID || '',  LVType: Profile?.LVType || '', UserRecordLevelRights: [] }))
                  .unwrap()
                  .then (result => { // alert (`result ${JSON.stringify(result)}`)
                        setProfile (prev => ({...prev, lvTotalCredits: result[0]?.lvTotalCredits || 0}))
                  })
                  .catch(err => console.log (err));

       } else if (Profile.LVType) {
            setProfile (prev => ({...prev, lvTotalCredits: 0}))
       }                                    

   }, [Profile.EmployeeID, Profile?.LVType, dispatch])
      


   const onInputChange = (evt) => {
          setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )         
   }

 

    // console.log(`typeofLeaves ${JSON.stringify(typeofLeaves)}`)
   // console.log(`allEmpList ${JSON.stringify(allEmpList)}`)
    
  //  allEmpList && alert (`allEmpList ${JSON.stringify(allEmpList.filter(profile => profile.EmployeeID === Profile.EmployeeID))}`)


    

   return (
    
//      <Form noValidate autoComplete='off' >
    
      <Grid container direction="row" item xs={12} alignItems="flex-start" justify="space-between"  padding-top padding-bottom padding={1} >
    
            <Grid container direction="column" item xs={12} alignItems="flex-start" justify="space-between"  padding-top padding-bottom >

                  <Grid container direction="row" alignItems="flex-start" item xs={6} marginTop={0} marginBottom={1}>
                        <Grid container direction="column" alignItems="flex-start" item xs={7}>
                            <H1><font color='darkblue'>Data Entry</font></H1> 
                        </Grid>
                        <Grid container direction="column" alignItems="flex-start" item xs={5}>
                            {/* <CheckBox1 name='IsApprovedLeave' value = { Boolean(Profile.OTEx)  } size="small"  label='Is Approved Leave?' fontColor= {Boolean(Profile.OTEx)? "green": "red"  } onChange={ onInputChange } />     */}
                            <CheckBox1 name='IsApprovedLeave' isDisabled = {isDisabled} value = { Boolean(Profile.IsApprovedLeave)  } size="small"  label='Is Approved Leave?' fontColor= {Boolean(Profile.IsApprovedLeave)? "green": "red"  } onChange={ onInputChange } />    
                        </Grid>
                  </Grid>
                   
                  {/* #1 */}
                  <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                       
                       <Grid container direction="column" alignItems="flex-start" item xs={6} sx={{ padding: .3,  }} >
                              <div style={{ marginTop: "7.5px", marginBottom: "7.5px", backgroundColor: "yellow" }}>
                                    {/* <TextField name='LeaveID' label='LeaveID' fullWidth value={Profile.LeaveID}  spacing={2} onChange ={ onInputChange } inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px', backgroundColor: "Orange", },  }}  size="medium"  variant="filled" color='secondary'  required  />   */}
                                    <TextField 
                                          name="LeaveID" label="Leave ID" 
                                          disabled = {isDisabled} 
                                          value={Profile.LeaveID || ""}
                                          onChange={onInputChange} variant="filled" color="secondary"
                                          size="medium" required fullWidth
                                          inputProps={{
                                                      style: {
                                                            fontSize: "1rem",
                                                            height: "31px",
                                                            paddingLeft: "80px",
                                                            paddingRight: "12px",
                                                            paddingTop: "5%",
                                                            boxSizing: "border-box",
                                                            backgroundColor: "lightyellow",
                                                            color: isDisabled ? "#1af137ff" : "#000",            // less contrast in disabled mode
                                                            cursor: isDisabled ? "not-allowed" : "text",
                                                            // opacity: isDisabled ? 1 : 1,                     // reduce intensity
                                                            overflow: "hidden",
                                                            textOverflow: "ellipsis",
                                                      },
                                                      maxLength: 50, // optional, limits input length
                                                }}
                                          InputLabelProps={{ shrink: true,  }}
                                          sx={{ mb:0}}
                                    />
      
                              </div>
                              
                              <TextField name='EmployeeID' label='EmployeeID' 
                                         disabled = {isDisabled} 
                                         value={Profile.EmployeeID}  
                                         onChange ={ onInputChange } 
                                         inputProps={{
                                                      style: {
                                                            fontSize: "1rem",
                                                            height: "31px",
                                                            paddingLeft: "80px",
                                                            paddingRight: "12px",
                                                            paddingTop: "5%",
                                                            boxSizing: "border-box",
                                                            // backgroundColor: "orange",
                                                            overflow: "hidden",
                                                            textOverflow: "ellipsis",
                                                      },
                                                      maxLength: 50, // optional, limits input length
                                                }}
                                          InputLabelProps={{ shrink: true,  }}
                                          sx={{ mb:0}} 
                                         fontColor='#000000' size="medium"  variant="filled" color='secondary'  
                             />  

                       </Grid>
                       
                       <Grid container direction="column" alignItems="flex-start" item xs={6}  sx={{ padding: .3,}} >
                              {/* <div style={{ marginBottom: "5px", backgroundColor: "yellow" }}> */}
                              <div style={{ marginBottom: "21px", width: "100%"  }}>
                                 <DatePicker 
                                                      name     =  'EntryDate'
                                                      label    =  'Entry Date'
                                                      isDisabled = {isDisabled} 
                                                      value    =  { Profile.EntryDate !== null? dayjs(Profile.EntryDate).format("MM/DD/YYYY"): dayjs().format("MM/DD/YYYY")  } 
                                                      onChange =  { onInputChange }  
                                                      // onChange =  { (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: Resigned? evt.target.value: null })) }  
                                                      
                                                      
                                          />
                              </div>    

                              <TextField name='EnrollNo' label='EnrollNo' 
                                         disabled = {isDisabled} 
                                         value={Profile.EnrollNo}  
                                         onChange ={ onInputChange } 
                                         inputProps={{
                                                      style: {
                                                            fontSize: "1rem",
                                                            height: "31px",
                                                            paddingLeft: "80px",
                                                            paddingRight: "12px",
                                                            paddingTop: "5%",
                                                            boxSizing: "border-box",
                                                            overflow: "hidden",
                                                            textOverflow: "ellipsis",
                                                      },
                                                      maxLength: 50, // optional, limits input length
                                                }}
                                          InputLabelProps={{ shrink: true,  }}
                                          sx={{ mb:0}}  
                                         size="medium"  variant="filled" color='secondary'  
                              />  

                       </Grid>

                  </Grid>

                  {/* #2 */}
                  <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  >
                        <Grid container direction="row" alignItems="flex-start"  sx={{ padding: .3}} >
                           
                              <div style={{ marginBottom: "5px", marginTop: "2px" }}>
                                    {console.log ('Profile:', Profile)}
                                    <Select
                                          name='EmployeeID'
                                          label='Employee name'
                                          isDisabled = {isDisabled} 
                                          value={Profile.EmployeeID}
                                          onChange={ onInputChange }
                                          isMultiple = {false}
                                          options={ 
                                                      allEmpList && allEmpList.map( (item, idx) => {
                                                      // return {id: item.EmployeeID, name: `${item.Lastname}, ${item.Firstname} ${item.Middlename.substring(1, 1)}. ` }
                                                      return {id: item.EmployeeID, name: item.Fullname }
                                                }) 
                                                }
                                          variant="filled"
                                          style={ { label: 'basic', customizedX: {width: 426, height: 31, fontSize: "1rem", padding: 0} } }
                                    /> 
                              </div>      
                        
                        </Grid> 
                        
                        <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3, paddingBottom: 1 }} >
                           <TextField name='Status' label='Working Status' 
                                      value={Profile.Status} onChange ={ onInputChange } 
                                      inputProps={{ style: { fontSize: "1rem", width: 442, height: '31px', padding: '0 80px',}, }} 
                                      size="medium" variant="filled"  />
                        </Grid> 

                  </Grid>       

                  {/* #3 */}      
                  <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between" sx={{ paddingBottom: 3 }} >

                        <Grid container direction="row" alignItems="flex-start" item xs={12} sx={{ padding: .3 }} >
                              
                              <Grid container direction="column" alignItems="flex-start" item xs={6} sx={{ padding: .3 }} >
                                    <DatePicker 
                                          name     =  'LDFrom'
                                          label    =  'From'
                                          // value    =  { Profile.LDFrom !== null? dayjs(Profile.LDFrom).format("MM/DD/YYYY"): dayjs().format('MM/DD/YYYY') } 
                                          value    =  { Profile?.LDFrom && Profile.LDFrom } 
                                          onChange =  { onInputChange }  
                                    />
                              </Grid>      
                              <Grid container direction="column" alignItems="flex-start" item xs={6} sx={{ padding: .3 }} >      
                        
                                    <DatePicker 
                                          name     =  'LDTo'
                                          label    =  'To'
                                          // value    =  { Profile.LDTo !== null? dayjs(Profile.LDTo).format('MM/DD/YYYY'): dayjs().format('MM/DD/YYYY') } 
                                          value    =  { Profile?.LDTo && Profile.LDTo } 
                                          onChange =  { onInputChange }  
                                    />
                              </Grid> 
                        
                        </Grid>       
                  </Grid>
                  
                  {/* #4 */}     
                  <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between" sx={{ paddingBottom: 1 }} >
                  
                       <Grid container direction="column" alignItems="flex-start" item xs={6} sx={{ padding: .3 }} >
                              <Select
                                          name='LVType'
                                          label='Type of Leave'
                                          value={Profile.LVType}
                                          onChange={onInputChange} 

                                          // onChange={ (onInputChange) => (
                                          //                       LeaveCredits.filter (lvCredits => lvCredits.EmployeeID === Profile.EmployeeID)
                                          //                       .map(lv => if(lv.) )
                                          //                  )() 
                                          //               }
                                          //          }

                                          options={ 
                                                      typeofLeaves.map( (item, idx) => {
                                                      return {id: item.LVType, name: item.LVDesc }
                                                }) 
                                                }
                                          variant="filled"
                                          style={ { label: 'basic', customizedX: {width: "220px", height: 31, fontSize: "1rem", padding: 0} } }
                                          
                              />
                              
                        </Grid>      

                        <Grid container direction="column" alignItems="flex-start" item xs={6} sx={{ padding: .3 }} >
                              <Select
                                          name='CntLVas'
                                          label='Count As'
                                          value={Profile.CntLVas}
                                          onChange={ onInputChange }
                                          options={ 
                                                      [{ CntLVas: "Half Day", Name: "Half Day"},{CntLVas: "Whole Day", Name: "Whole Day"}].map( (item, idx) => {
                                                      return {id: item.CntLVas, name: item.Name }
                                                }) 
                                                }
                                          variant="filled"
                                          fullWidth
                                          style={ { label: 'basic', customizedX: {width: "210px", height: 31, fontSize: "1rem", padding: 0} } }
                                          sx={{ width: "100%", height: 31, fontSize: "1rem", padding: 0 }}

                                                
                               />
                        </Grid>
      
                  </Grid>    

                  {/* #5 */}      
                  <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3}} >
                         
                         {
                           // alert (`Profile.lvTotalCredits : ${Profile.lvTotalCredits}`)
                         }
                         <TextField name='lvTotalCredits'   label='Available Leave Credit'   
                                    // inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 110px',}, }}  
                                    value={Profile.lvTotalCredits} 
                                    onChange={ onInputChange }
                                    inputProps={{
                                                      style: {
                                                            fontSize: "1rem",
                                                            height: "11px",
                                                            paddingLeft: "160px",
                                                            paddingRight: "12px",
                                                            paddingTop: "5%",
                                                            boxSizing: "border-box",
                                                            overflow: "hidden",
                                                            textOverflow: "ellipsis",
                                                      },
                                                      maxLength: 50, // optional, limits input length
                                                }}
                                    InputLabelProps={{ shrink: true, }}
                                    sx={{ mb: 0}}                                
                                    size="medium" variant="filled" fullWidth 
                         />
                  </Grid> 
                  
                  <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between" sx={{ padding: 1, paddingBottom: 1 }} >
                        <Grid container direction="column" alignItems="flex-start" item xs={4} sx={{ padding: 0, paddingLeft: .5 }} >
                              <span><font color="black">Mode of Credit</font></span>
                        </Grid>
                        <Grid container direction="column" alignItems="flex-start" item xs={4} sx={{ padding: .3, paddingLeft: 2 }} >
                              <CheckBox1 
                                    name='LvWPay' 
                                    value = { Boolean(Profile.LvWPay)  } 
                                    size="small"  label='With Pay' fontColor='#000000' 
                                    // onChange={ onInputChange } 
                                    onChange={(evt) => {
                                                      onInputChange(evt);
                                                      const isChecked = evt.target.value; // Or evt.target.checked, depending on your logic
                                                      if (isChecked) {
                                                            setProfile(prev => ({ ...prev, LvWoPay: 0 }));
                                                      }
                                                }}
                              />    
                        </Grid>
                        <Grid container direction="column" alignItems="flex-start" item xs={4} sx={{ padding: .3 }} >
                              <CheckBox1 
                                    name='LvWoPay' 
                                    value = { Boolean(Profile.LvWoPay)  } 
                                    size="small"  label='Without Pay' fontColor='#000000' 
                                    // onChange={ onInputChange } 
                                    onChange={(evt) => {
                                                      onInputChange(evt);
                                                      const isChecked = evt.target.value; // Or evt.target.checked, depending on your logic
                                                      if (isChecked) {
                                                            setProfile(prev => ({ ...prev, LvWPay: 0 }));
                                                      }
                                                }}
                              />    
                        </Grid>
                  </Grid>

                  {/* #6 */}      
                  <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3}} >
                        <TextField name='Reason' label='Reason'  value={Profile.Reason}  onChange ={ onInputChange }  inputProps={{ style: { fontSize: "1rem", height: '25px', padding: '0 70px',}, }}  size="medium"  multiline rows={5} autoComplete="off" variant="filled" fullWidth />
                  </Grid>

                  
                  
            </Grid>
      
      </Grid> 

      // </Form> 
   
    )

}



// ====================================================================================================================================================================================
const Lookup = ({List}) => {
    
      const [page, setPage] = React.useState(0);
      const [rowsPerPage, setRowsPerPage] = React.useState(10);
    
      const handleChangePage = (event, newPage) => {
            setPage(newPage);
      };
    
      const handleChangeRowsPerPage = (event) => {
            setRowsPerPage(+event.target.value);
            setPage(0);
      };
      
      // { id: 'Description', label: 'Description'  minWidth: 170, align: 'right', format: (value) => value.toLocaleString('en-US'),},
      
      const columns = [
                        // { id: 'LeaveID',      label: 'LeaveID',      minWidth: 100 },
                        { id: '',                  label: 'No.s',                minWidth: 100 },
                        { id: 'LeaveID',           label: 'LeaveID',             minWidth: 100 },
                        { id: 'EntryDate',         label: 'EntryDate',           format: (item) => dayjs(item).format('MM/DD/YYYY'),   minWidth: 100 },
                        { id: 'EmployeeID',        label: 'EmployeeID',          minWidth: 100 },
                        { id: 'LDFrom',            label: 'LDFrom',              format: (item) => dayjs(item).format('MM/DD/YYYY'),   minWidth: 100 },
                        { id: 'LDTo',              label: 'LDTo',                format: (item) => dayjs(item).format('MM/DD/YYYY'),   minWidth: 100 },
                        { id: 'TimeIn',            label: 'TimeIn',              format: (item) => dayjs(item).format('hh:mm A'),   minWidth: 100 },
                        { id: 'TimeOut',           label: 'TimeOut',             format: (item) => dayjs(item).format('hh:mm A'),   minWidth: 100 }, 
                        { id: 'CntLVas',           label: 'CntLVas',             minWidth: 100 },
                        { id: 'LvWPay',            label: 'LvWPay',              minWidth: 100 },
                        { id: 'LvWoPay',           label: 'LvWoPay',             minWidth: 100 },
                        { id: 'Type',              label: 'Type',                minWidth: 100 },
                        { id: 'Reason',            label: 'Reason',              minWidth: 100 },
                        { id: 'IsApprovedLeave',   label: 'Is Approved-Leave',   minWidth: 100 },  
                        { id: 'PreparedBy',        label: 'PreparedBy',          minWidth: 100 },
                        { id: 'CheckedBy',         label: 'CheckedBy',           minWidth: 100 },
                        { id: 'ApprovedBy',        label: 'ApprovedBy',          minWidth: 100 },
                  ];

          
      const rows = List ;  // Source: from masterlist page but being filtered for individual records
     

      return (
      
            <Paper sx={{ width: '100%', overflow: 'hidden' }}>
                  
                  <TableContainer sx={{ minHeight: 496 }}>
                  
                       <Table stickyHeader aria-label="sticky table">
                              
                              <TableHead>
                                    <TableRow>
                                          {columns.map((column) => (
                                                <TableCell
                                                      key={column.id}
                                                      align={column.align}
                                                      style={{ minWidth: column.minWidth }}
                                                >
                                                      {column.label}
                                                </TableCell>
                                          ))}
                                    </TableRow>
                              </TableHead>
                              
                              <TableBody>
                                    {
                                      rows
                                          .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                                          .map((row, idx) => {
                                                return (
                                                      <TableRow hover role="checkbox" tabIndex={-1} key={row.id}>
                                                            {columns.map((column) => {
                                                                  const value = row[column.id];
                                                                  return (
                                                                        // <TableCell key={column.id} align={column.align}>
                                                                        //       {column.format && typeof value === 'number'
                                                                        //       ? column.format(value)
                                                                        //       : value}
                                                                        // </TableCell>
                                                                        <TableCell key={column.id} align={column.align}>
                                                                              {
                                                                                 column.id===""? idx+1: 
                                                                                   column.format && typeof value !== 'number' ? column.format(value)
                                                                                      : value
                                                                              }
                                                                        </TableCell>
                                                                  );
                                                            })}
                                                      </TableRow>
                                                );
                                          })
                                    }
                              </TableBody>

                       </Table>
                  
                  </TableContainer>
                  
                  <TablePagination
                        rowsPerPageOptions={[10, 25, 100]}
                        component="div"
                        count={rows.length}
                        rowsPerPage={rowsPerPage}
                        page={page}
                        onPageChange={handleChangePage}
                        onRowsPerPageChange={handleChangeRowsPerPage}
                  />

            </Paper>

      );
  }
     
 

export default Leave;

//  <TextField  InputLabelProps={{ shrink: true }} label="Lastname" placeholder='Enter Lastname' sx={{ width: '250px', height: '5px',}}/>
