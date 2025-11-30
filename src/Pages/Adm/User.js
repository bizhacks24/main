import React, {useState, useEffect, useMemo , useRef, forwardRef, useImperativeHandle} from 'react';
import { useDispatch, useSelector } from 'react-redux';

import swAlert from 'sweetalert2';
import { sentenceCase } from 'change-case';

import { Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, 
          Button, Box,  Tab, Paper, TextField, 
          MenuItem, InputLabel,
          Checkbox,
          Grid, 
          FormGroup, 
          FormControl, FormLabel, RadioGroup as MUIRadioGroup, FormControlLabel, Radio, 
          ThemeProvider, useTheme, createTheme,Typography,
          TableContainer, Table, TableBody, TableHead, TableRow, TableCell, TablePagination
          
        } from '@mui/material';

// import { styled as styledMui } from '@mui/material/styles';
// import { tableCellClasses } from '@mui/material/TableCell';
import Label from '../../components/label';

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
// import {ModalDisplay} from '../../api/functions';



import { data as dataProfile, userData, fetchProfile, doProfileFetch, fetchProfileStatus, fetchNewGeneratedID, addNewRecord, editRecord, doGatewaysFetch, allGateways, fetchGateways, fetchGatewayStatus, assignGateways, reloadGateways  } from '../../features/users/usersSlice';
import { fetchUserGroups, allUserGroups } from '../../features/users/userGroupsSlice';

import {  doFetch, fetchSmsSettings, allSmsSettings,  fetchStatus  } from '../../features/sms/smsSettingsSlice';
// import UserGroups from './UserGroups';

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
  




// ====================================================================================================================================================================================

const User = ({UserRecordLevelRights, List, data, setData}) => {
           
      const dispatch = useDispatch(); 
      
      // In order to gain access to the child component instance, you need to assign it to a `ref`, so we call `useRef()` to get one
      const refDataEntry = useRef();

      const [DialogActionsVisibility, setDialogActionsVisibility] = useState(true);

      const [Mode, setMode]  = useState(data.Mode);
      const [Open, setOpen] = useState(true);
      // const [validatePdfReport, setValidatePdfReport] = useState({fields: [], validateReport: false});

      // const [isGenerateNewID, setGenerateNewID] = useState(false);    
      // const [fetchProgressValue, setfetchProgressValue]  = useState (0);
      
      const [Profile, setProfile] = useState({...dataProfile});


      useEffect (() => {
           dispatch(doProfileFetch(Mode === 'AddNewRecord'? 'Init': 'Idle'))
      }, [Mode, dispatch]);  

      
      const fStatus  = useSelector (fetchProfileStatus);


      useEffect (() => {
            if (Mode === 'AddNewRecord' && fStatus === 'Init') {  dispatch(fetchNewGeneratedID() ) }
      }, [fStatus, dispatch]);  //}, [fStatus, dispatch]);  


      const curData = useSelector(userData) 
      
      
      
      const result = useMemo( ()=> {

           if (fStatus === 'Idle'){
               dispatch (fetchProfile( (typeof data.dataProfile.USRCode !== 'undefined') ? data.dataProfile.USRCode: curData.Profile.USRCode   ) ) ;   
           } 

      }, [fStatus])
      
      
      
      // useEffect ( () => {
      //     if(isGenerateNewID) {
      //        alert ( `dispatch(getNewID())`)
      //        dispatch(getNewID())
      //     }
      // }, [isGenerateNewID]); 
      
      
      
       

      useEffect ( () => {
            
            if  (Mode === 'AddNewRecord') {

                  // Need a Dropdown List for multiple areacode accounts selections by the admin or coordinators based on record-level user rights.
                  // setGenerateNewID (true); 
                  // dispatch(getNewID())
                  // dispatch(generateNewID())
                   setProfile ({...curData}); 
                   setFocusToTextBox ('Username');

                  // alert (`dataProfile ${JSON.stringify(Profile)}}`)

                  
            } else {
                  
                  if (fStatus === 'Idle') {
                      // dispatch (fetchProfile( (typeof data.dataProfile.USRCode !== 'undefined') ? data.dataProfile.USRCode: curData.Profile.USRCode   ) ) ;   
                  }
                  if (fStatus === 'Succeeded' && (typeof curData !== 'undefined' && curData !== '') ) {
                       setProfile (curData);          
                  }
            
            }
  
       }, [Mode, fStatus, data.dataProfile.USRCode, curData, dispatch ]) 
      //    }, [Mode, data.dataProfile.USRCode, curData, dispatch ]) 
      // }, []) 
    
      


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
      
      function setFocusToTextBox(id){
            // ref.current.focus();
            document.getElementById(id)?.focus && document.getElementById(id).focus();  // bad practice for accessing DOM Element directly !!!, but we allow it to do shortcuts accessing the child component's element directly!
      }
      
 
      function validateForm (Profile) {
            
            const valAlert = (erMsg)=> swAlert.fire({
                              title: 'Required',
                              text: erMsg.text,
                              icon: 'info',
                              confirmButtonText: 'OK',
                              
                              // Applying inline style to set z-index higher than Material-UI Dialog
                              customClass: {
                                    container: 'my-swal'
                  },
            });


            if (Profile.USRCode.length  === 0 ||  Profile.USRCode.trim() === "" ) {
                  valAlert({text: 'The User ID/Code field must not be empty.'})
                  return false
            }
            if (Profile.Username.length  === 0 ||  Profile.Username.trim() === "" ) {
                  valAlert({text: 'The Username field must not be empty.'})
                  return false
            }
            if (Profile.Password.length  === 0 ||  Profile.Password.trim() === "" ) {
                  valAlert({text: 'The Password field must not be empty.'})
                  return false
            }
            if (Profile.ConfirmedPassword.length  === 0 ||  Profile.ConfirmedPassword.trim() === "" ) {
                  valAlert({text: 'The Confirm Password field must not be empty.'})
                  return false
            }
            if (Profile.GrpCode.length  === 0 ||  Profile.GrpCode.trim() === "" ) {
                  valAlert({text: 'The Group / Role field must not be empty.'})
                  return false
            }
            
            
            return true 
             
      }

      function validatePassword(Profile) {

            const valAlert = (erMsg)=> swAlert.fire({
                  title: 'Mismatched',
                  text: erMsg.text,
                  icon: 'info',
                  confirmButtonText: 'OK',
                  
                  // Applying inline style to set z-index higher than Material-UI Dialog
                  customClass: {
                        container: 'my-swal'
                  },
            });

            if (Profile.Password  !== Profile.ConfirmedPassword) {
                  valAlert({text: 'The Password and its Confirmation do not match. Please re-enter them.'})
                  return false
            }
            
            return true 
      }



      function OnSaveRecord (evt = null, validatePdfReport, Mode = 'AddNewRecord', Btn = 'Save&New') {
            
            
            // Let Validate

            if (validateForm(Profile) === false) return 0
            if (validatePassword(Profile) === false) return 0
            


            // {alert (`Profile: ${JSON.stringify(Profile)}`)}
            
            if (Btn === 'Save&New') {
                  // Save&New

                  if (Mode === 'AddNewRecord') { 
                  
                     dispatch ( addNewRecord (refDataEntry.current.getCurrent_Data()) )
                     

                  }

                  if (Mode === 'EditRecord') { 
                   
                     dispatch ( editRecord (refDataEntry.current.getCurrent_Data()) )
                     
                     
                        
                  }

                  
                  setMode ('AddNewRecord')

                  setFocusToTextBox ('Username');
                

            } else {
                  // Save&Close


                  if (Mode === 'AddNewRecord') { 
                  
                      dispatch ( addNewRecord (refDataEntry.current.getCurrent_Data()) )

                  }

                  if (Mode === 'EditRecord') { 

                      dispatch ( editRecord (refDataEntry.current.getCurrent_Data()) )  

                  }
                  
                  
                  OnXButton();
              
            }      

      }


      // console.log(`Profile ${JSON.stringify(Profile)}`)


      return (
      //      <ThemeProvider theme = {theme} >
                  <Paper>
                        
                        <Dialog PaperProps={{ style: { borderRadius: 10 } }}
                                    open = {Open} 
                                    onCLose = {false} 
                                    fullwidth maxWidth = {'sm'}
                                    
                        >
                        <DialogTitle id='dialog-title' marginLeft='-10px' > {`User [ ${data.Mode} ]`} 
                        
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
                        <DialogContent style={{ height: '460px', width: '100%', overflow: "hidden"  }}>
                              <DialogContentText id='dialog-description'> 
                                    {/* Employee Profile [New] */}
                              </DialogContentText>
                              
                              <DataEntry ref={refDataEntry} List={List} Profile={Profile} setProfile={setProfile}  setDialogActionsVisibility = {setDialogActionsVisibility} /> 
                              

                        </DialogContent>    

                        {  DialogActionsVisibility? 
                                    // <DialogActions  sx={{marginTop: '-29px', marginBottom: '5px', marginRight: '5px',}} >
                                    //       <Button autoFocus onClick={ () => setOpen(true) } sx={{backgroundColor: 'light', color: 'darkblue', borderColor: 'darkblue', }} variant='outlined'> Save & New </Button>    
                                    //       <Button onClick={ () => OnXButton(true) } sx={{backgroundColor: 'light', color: 'darkblue', borderColor: 'darkblue', }} variant='outlined'> Save & Close </Button>    
                                    //       <Button onClick={ () => OnXButton(true) } sx={{backgroundColor: 'light', color: 'darkblue', borderColor: 'darkblue', }} variant='outlined'> Cancel </Button>    
                                    // </DialogActions>
                                    
                                    <DialogActions sx={{marginTop: '-25px', marginBottom: '5px', marginRight: '25px',}} >
                                    
                                          {/* Save&New */}
                                          <Button autoFocus onClick = { (evt) => OnSaveRecord(evt, null, Mode, 'Save&New')  } sx={{backgroundColor: 'light', color: 'darkblue', borderColor: Mode === 'AddNewRecord'? 'darkblue': 'lightblue',  }} variant='outlined'> Save & New </Button>    
                                          

                                          {/* Save&Close */}
                                          <Button onClick = {  (evt) => OnSaveRecord(evt, null,  Mode,  'Save&Close') }  sx={{backgroundColor: 'light', color: 'darkblue', borderColor: Mode === 'EditRecord'? 'darkblue': 'lightblue',  }} variant='outlined'> Save & Close </Button>    
                                          

                                          {/* Cancel */}
                                          <Button onClick = { () => OnXButton() } sx={{backgroundColor: 'light', color: 'darkblue', borderColor: 'lightblue', }} variant='outlined'> Cancel </Button>    
                                    
                                    </DialogActions>

                            : null        
                        }
                        </Dialog>

                  </Paper>        
            // </ThemeProvider>
      );
};



// ====================================================================================================================================================================================

const DataEntry = forwardRef( ({List, Profile, setProfile, UserGroups, setDialogActionsVisibility}, ref) => {
       
      
      const [value, setValue] = useState(0);
            
      const handleChange = (evt) => {
            setValue (evt.target.value);
      }
      


      useImperativeHandle(ref, () => ({
            
            initData() {
                  // alert ('initData')
                  // setProfile(data.dataProfile)
                  setProfile(  {...dataProfile})
                  
                  // setAccountability([])

            },

            getCurrent_Data() {
                  return {...Profile};
            },
            
            getCurrent_Id() {
                 // alert (`getCurrent_Id.Profile.EmployeeID; ${Profile.EmployeeID}`)
                 return Profile.USRCode;
            },

      
            // getEInformation() {
            // // console.log(`childEPersonalInfo ${childEPersonalInfo.current()}`)
            // return childEInfo.current.getPhotoBlob()
            // }, 

            
      }) ) ;
    

  
      return (
        
           //   <Box sx={{ borderBottom: 1, borderBottomWidth: '4px', borderColor: 'divider',  bgcolor: 'background.paper', width: '460px', height: '320px', }}   >
           <Box sx={{ borderBottom: 0, borderBottomWidth: '0px', borderColor: 'red', margin: '0px',  bgcolor: 'background.paper', width: '460px', height: '500vhpx', padding: '0px' }}   >
                 
                  <TabContext value = { Number(value) } >
                       {/* borderColor: 'divider' */}
                      <Box sx={{borderBottom: 5, borderColor: 'divider', width: '481px', marginLeft: '-12px', marginTop: '0px', marginBottom: '-22px',  }}>
                           
                           <TabList
                                aria-label='User'     
                                onClick={ handleChange }
                                indicatorColor="secondary"
                                TabIndicatorProps={{ sx: {backgroundColor: 'orange', height: 4} }}
                                textColor='inherit' 
                                variant='scrollable'
                                
                                sx={{  "& button": {borderTopLeftRadius: 30, borderTopRightRadius: 0, borderBottomRightRadius: 30, backgroundColor: 'darkblue'}, 
                                       "& button:hover": {backgroundColor: 'blue'},
                                       "& button:focus": {backgroundColor: 'darkblue'},
                                       "& button:active": {backgroundColor: 'cyan'},
                                       "& button:Mui-selected": {backgroundColor: 'darkblue'},
                                       
                                       minHeight: "25px", height: "35px", 
                                        
                                       
                                       
                                 }}
                                 
                                // style={{display:'flex',alignItems:'center'}}
                                // style={{ display: "inline-block", marginBottom: "0px" }} 
                                style={{ display: "flex", alignItems:'center',  marginBottom: "0px" }} 

                                // title= 'Tooltiptext'
                            >

                               {/* <Tab label='Employee Information' {...a11yProps(0)}  Value='0' icon={<FavoriteIcon/> } iconPosition='start' /> */}
                               <Tab label='User Info' {...a11yProps(0)}  Value='0' style={{color: 'orange', fontSize: '12px', padding: 0, margin: 1, }} onClick={()=> setDialogActionsVisibility(true)}/>
                               <Tab label='Gateway'  {...a11yProps(1)}  Value='1' style={{color: 'orange', fontSize: '12px', padding: 0, margin: 1, }} onClick = { ()=> setDialogActionsVisibility(false) } />
                               
                           </TabList>

                      </Box>

                      {/* DataEntry -> Details */}
                      <TabPanel value={0} >  
                         <Box border={2} color='divider' padding={1} sx={{ marginLeft: '-35px', width: '480px'}}  >
                             <Details Profile={Profile} setProfile={setProfile}  />  
                         </Box>
                      </TabPanel>
                      
                      {/* DataEntry -> Gateway */}
                      <TabPanel value={1}>  
                         <Box border={2} color='divider' padding={1} sx={{ marginLeft: '-35px', width: '480px',}}  >
                             <Gateway Profile={Profile} /> 
                         </Box>   
                      </TabPanel>
                    
                  </TabContext>   
              
            </Box>

      )

} );


// ====================================================================================================================================================================================

const Details = ({Profile, setProfile}) => {
    
   const dispatch = useDispatch();
    // console.log (`Profile ${JSON.stringify(Profile)}`)

    useEffect ( () => {
      dispatch(fetchUserGroups( {UserRecordLevelRights: {}, setfetchProgressValue: 0} ) )
    }, []);  


   const UserGroups = useSelector(allUserGroups);



    const onInputChange = (evt) => {
          setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )         
    }


     

 
    return (
    
//      <Form noValidate autoComplete='off' >
    
       <Grid container direction="row" item xs={12} alignItems="flex-start" justify="space-between"  padding-top padding-bottom padding={1} >
    
         <Grid container direction="column" item xs={12} alignItems="flex-start" justify="space-between"  padding-top padding-bottom >

                  <Grid container direction="row" alignItems="flex-start" item xs={6} marginTop={0}>
                        <Grid container direction="column" alignItems="flex-start" item xs={6}>
                            <H1><font color='darkblue'>Data Entry</font></H1> 
                        </Grid>
                  </Grid>
                   
                  
                  <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                       <Grid container direction="column" alignItems="flex-start" item xs={6}  sx={{ padding: .3 }} >
                           <TextField name='USRCode' label='User Code' disabled value={Profile.USRCode}  onChange ={ onInputChange } inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 100px',}, }}  size="medium"  variant="filled" color='secondary'  required  />  
                       </Grid>
                       {/* <Grid container direction="column" alignItems="flex-start" item xs={6}  sx={{ padding: .3 }} >
                           <TextField name='EnrollNo' label='EnrollNo' inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }}  size="medium"  variant="filled" color='secondary'  />  
                       </Grid> */}
                  </Grid>

 
                  <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  >
                      
                      <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3}} >
                         <TextField id='Username' name='Username'   label='Username' value={Profile.Username}  onChange ={ onInputChange }  inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 100px',}, }}   size="medium" variant="filled" fullWidth required/>
                      </Grid> 
                      
                      <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3 }} >
                           <TextField type='Password' name='Password' label='Password' textmode='password' value={ Profile.Password } onChange ={ onInputChange } inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 100px',}, }}  size="medium" variant="filled" fullWidth required/>
                      </Grid> 
                      <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3 }} >
                           <TextField type='Password' name='ConfirmedPassword' label='Confirm Password' textmode='password' value={ Profile.ConfirmedPassword } onChange ={ onInputChange } inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 100px',}, }}  size="medium" variant="filled" fullWidth required/>
                      </Grid> 

                      <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3, paddingTop: 2 }} >
                            {
                               // alert (`Profile.GrpCode : ${Profile.GrpCode}`)
                               // alert (`UserGroups : ${JSON.stringify(UserGroups)}`)
                            } 
                            <Select 
                                name='GrpCode'
                                label='User Group'
                                value= {Profile?.GrpCode && Profile.GrpCode.toUpperCase()}
                                onChange= { onInputChange }
                                options={ 
                                    UserGroups.map( (item, idx) => {
                                                      return {id: item.GrpCode.toUpperCase(), name: item.GrpName}
                                                } )
                                    }
                                variant="filled"  
                                style={ {label: 'basic' } }          
                            />

                      </Grid> 
                      
                      {/* { alert (`Profile : ${JSON.stringify(Profile)}`)} */}

                      <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3, paddingLeft: 1, paddingTop: 1.2 }} >
                          <div>
                              {/* <CheckBox1 name='isRecordLevelRightsAccess' value={Profile.isRecordLevelRightsAccess === 'undefined'? 0: Profile.isRecordLevelRightsAccess } label='Is Record-Level-Rights Access (Limited: Records Restriction)?' fontColor='#0099ff' onChange={ onInputChange } /> */}
                                    <CheckBox1 name='isRecordLevelRightsAccess' 
                                          disabled={true}  
                                           sx={{  color:  'gray'
                                           }}
                                          //       color: true ? 'gray' : '#0099ff', // Set color based on disabled state
                                          //                   '&.Mui-checked': {
                                          //                           color: true ? 'lightgray' : '#0099ff', // Checked color when disabled
                                          //                    }
                                          //    }}
                                          
                                          label='Is Record-Level-Rights Access (Limited: Records Restriction)?' 
                                          fontColor= 'gray' // '#0099ff' 
                                          value={false}
                                          onChange={ onInputChange } 
                                    />
                          </div>
                      </Grid> 
                      
                      <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3, paddingLeft: 1, paddingTop: 0  }} >
                          <div>
                              <CheckBox1 name='isLimitedAccess' value={ Profile.isLimitedAccess && Boolean(Profile.isLimitedAccess)  } label='Is limited Access?' fontColor='#0099ff' onChange={ onInputChange } />
                          </div>
                      </Grid>

                      <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3, paddingLeft: 1, paddingTop: 0  }} >
                          <div>
                              <CheckBox1 name='isAdminAccess' value={ Profile.isAdminAccess && Boolean(Profile.isAdminAccess)  } label='Is Full Access?' fontColor='#0099ff' onChange={ onInputChange } />
                          </div>
                      </Grid> 

                      
                      
                      {/* <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3}} >
                        <TextField name='Notes' label='Notes'  value={Profile.Notes}  onChange ={ onInputChange }  inputProps={{ style: { fontSize: "1rem", height: '46px', padding: '0 70px',}, }}  size="medium"  multiline rows={5} autoComplete="off" variant="filled" fullWidth/>
                      </Grid>  */}

                  </Grid>
                  
         </Grid>
      
      </Grid> 

      // </Form> 
   
    )

}



// ====================================================================================================================================================================================
const Gateway = ({Profile}) => {
    
      const dispatch =  useDispatch();
      

      useEffect ( () => {
             dispatch(doGatewaysFetch('Idle'))
      }, [dispatch])  

      
      const fStatus  = useSelector (fetchGatewayStatus);
      
      
      // alert (`Profile : ${JSON.stringify(Profile)}`)
      useEffect ( () => {
      
                    if (fStatus === 'Idle' || fStatus === 'Init') {
                        dispatch (fetchGateways(Profile));
                    } 
      }, [fStatus, dispatch])  // }, [fStatus, Status, dispatch, UserRecordLevelRights]) 

       

      const List  = useSelector (allGateways);
      
      // const List  = [{ID: '1', Gateway: '121212', Notes: 'ddf'}];
      // console.log(`List: ${JSON.stringify(List)}`)
     
      
      function reloadGateway(Profile) {

            // alert (`gateway : ${JSON.stringify(gateway)}`)
            dispatch(reloadGateways(Profile))
            // y(); 
              
      }



      return (
            <>
                <Paper sx={{ width: '100%', height: '8.5vh', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <font size={4} color="tomato">
                              <i>Assigning</i> <i style={{ cursor: 'pointer' }} onCLick={ ()=> reloadGateway(Profile) }><b>gateways</b></i> <i>{`to user: ${Profile.Username}`}</i>
                        </font>
                        
                        <Button variant="contained" color='secondary' 
                                                //   style={{maxWidth: '96px', maxHeight: '30px', minWidth: '96px', minHeight: '30px'}} 
                                                      sx={{
                                                            //      whiteSpace: 'normal',    // Allows text to wrap
                                                            //      wordWrap: 'break-word',  // Breaks long words
                                                            //      textAlign: 'center',     // Centers the text
                                                            //      width: '110px',          // Optional: Set a max width for the button
                                                            width: 130, // Fixed width
                                                            height: 35, // Fixed height
                                                            textAlign: 'center',     // Centers the text
                                                            fontSize: 'clamp(0.6rem, 2vw, .8)', // Responsive font size
                                                            whiteSpace: 'nowrap', // Prevents text from breaking onto multiple lines
                                                            overflow: 'hidden', // Hides any overflowed text
                                                            textOverflow: 'ellipsis', // Adds "..." if text is too long
                                                      }}
                                                      onClick={ 
                                                            () => reloadGateway(Profile)
                                                       }  
                        >     Reload Gateway

                        </Button> 

                </Paper>
                
                <Lookup List ={List} Profile={Profile} />
                
            </>
      );

  }
     
 
  const Lookup = ({List, Profile}) => {
    
      const dispatch = useDispatch();
      
      const [page, setPage] = React.useState(0);
      const [rowsPerPage, setRowsPerPage] = React.useState(10);
    
      const handleChangePage = (event, newPage) => {
            setPage(newPage);
      };
    
      const handleChangeRowsPerPage = (event) => {
            setRowsPerPage(+event.target.value);
            setPage(0);
      };
      
      
      
            
      function assignGateway(gateway) {

            // alert (`gateway : ${JSON.stringify(gateway)}`)
            dispatch(assignGateways(gateway))
            // y(); 
            
              
      }


      const columns = [
            { id: 'ID',          label: 'ID',          minWidth: 50 },
            { id: 'Gateway',     label: 'Gateway',     minWidth: 150 },
            { id: 'IsAssign',    label: 'Assign',      minWidth: 50 },
            { id: 'IsDefault',   label: 'Default',     minWidth: 50 },
            { id: 'Notes',       label: 'Notes',       minWidth: 200},
          ];

          
      const rows = List ;  // Source: from masterlist page
     
      // alert (`rows : ${JSON.stringify(rows)}`)

      return (
      
            <Paper sx={{ width: '100%', height: '31.8vh',  overflow: 'auto' }}>
            
                  {/* <TableContainer sx={{ minHeight: 217 }}> */}
                  <TableContainer sx={{ height: '95%' }}>
                  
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
                                    
                                    {/* {alert (`rows :${JSON.stringify(rows)}`)} */}
                                    
                                    {
                                      rows
                                          .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                                          
                                          .map((row) => {
                                                
                                                return (
                                                            // <TableRow sx={{ height: 1 }} style={{cursor: 'pointer', height: '50px' }} hover role="checkbox" tabIndex={-1} key={row.ID} onDoubleClick={ () => assignGateway({USRCode: Profile.USRCode, ID: row.ID, Gateway: row.Gateway,  IsAssign: row.IsAssign, Notes: row.Notes} )} >
                                                            <TableRow sx={{ height: 1 }} style={{cursor: 'pointer', height: '50px' }} hover role="checkbox" tabIndex={-1} key={row.ID}   >
                                                            {
                                                                columns.map((column) => {
                                                                  
                                                                  const value = row[column.id];

                                                                  return (
                                                                        <TableCell key={column.id} align={column.align}>
                                                                              
                                                                              {    
                                                                                 column.id === 'IsAssign' 
                                                                                    ? 
                                                                                         <Label style={{cursor: 'pointer' }} onDoubleClick={ () => assignGateway({USRCode: Profile.USRCode, ID: row.ID, Gateway: row.Gateway, IsAssign: row['IsAssign'], Notes: row.Notes} ) }
                                                                                              color={ ( Boolean(row[column.id]) === true && 'success') || 'error'} > {sentenceCase( Boolean(row[column.id]) === true? 'Yes' : 'No')} </Label>
                                                                                    : column.id === 'IsDefault' ?
                                                                                       <Label style={{cursor: 'pointer' }} onDoubleClick={ () => assignGateway({USRCode: Profile.USRCode, ID: row.ID, Gateway: row.Gateway,  IsDefault: row['IsDefault'], Notes: row.Notes} ) }
                                                                                              color={ ( Boolean(row[column.id]) === true && 'success') || 'error'} > {sentenceCase( Boolean(row[column.id]) === true? 'Yes' : 'No')} </Label>
                                                                                          :
                                                                                             column.format && typeof value === 'number'
                                                                                                      ? column.format(value)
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






export default User;

//  <TextField  InputLabelProps={{ shrink: true }} label="Lastname" placeholder='Enter Lastname' sx={{ width: '250px', height: '5px',}}/>
