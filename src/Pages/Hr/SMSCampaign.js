import React, {useState, useEffect, useMemo, useRef, forwardRef, useImperativeHandle} from 'react';
import { useDispatch, useSelector } from 'react-redux'; 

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

    import moment from 'moment';
    import swAlert from 'sweetalert2';

import { data as dataProfile, CampaignData, doFetch, doProfileFetch, fetchProfile,fetchNewGeneratedID, fetchProfileStatus, fetchStatus, addNewRecord, editRecord  } from '../../features/sms/smsCampaignSlice';

import { styled as styledMui } from '@mui/material/styles';
import { tableCellClasses } from '@mui/material/TableCell';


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





                             


const SMSCampaign = ({data, setData, List}) => {
          

      const dispatch = useDispatch();  
      const refDataEntry = useRef();
      

      const [DialogActionsVisibility, setDialogActionsVisibility] = useState(true);

      
      const [Mode, setMode]  = useState(data.Mode);
      const [Open, setOpen] = useState(true);
      
      const [isGenerateNewID, setGenerateNewID] =  useState(false);    
      
      
      const [Profile, setProfile] =  useState({...dataProfile});

      useEffect (() => {
            dispatch(doProfileFetch(Mode === 'AddNewRecord'? 'Init': 'Idle'))
      }, [Mode, dispatch]);  
 
       
      const fStatus  = useSelector (fetchProfileStatus);
 
 
      useEffect (() => {
            if (Mode === 'AddNewRecord' && fStatus === 'Init') {  dispatch(fetchNewGeneratedID() ) }
      }, [fStatus, dispatch]);   
 
 
       
       
       
      const curData = useSelector(CampaignData) 
       
       
       
      const result = useMemo( ()=> {
 
            if (fStatus === 'Idle') {
                  // alert ( `(typeof data.CID !== 'undefined') ? data.CID: curData.CID): ${ ((typeof data.dataCampaign.CID !== 'undefined') ? data.CID: curData.CID) } `)
                  dispatch (fetchProfile( (typeof data?.dataCampaign?.CID !== 'undefined') ? data.dataCampaign.CID: curData.CID) ) ;   
            } 
 
      }, [fStatus, Mode])


      useEffect ( () => {
            
            if  (Mode === 'AddNewRecord' && fStatus === 'Init' ) {

                  // Need a Dropdown List for multiple areacode accounts selections by the admin or coordinators based on record-level user rights.
                  // setGenerateNewID (true); 
                  // dispatch(getNewID())
                  // dispatch(generateNewID())
                  // alert (`{...curData} ${ JSON.stringify(curData)}`) 

                  setProfile ({...curData}); 
                   setFocusToTextBox ('CID');
                   refDataEntry?.current?.disabledTabPanel() 

                  // alert (`dataProfile ${JSON.stringify(Profile)}}`)

                  
            } else {
                  
                  if (fStatus === 'Idle') {
                      // dispatch (fetchProfile( (typeof data.dataProfile.USRCode !== 'undefined') ? data.dataProfile.USRCode: curData.Profile.USRCode   ) ) ;   
                  }
                  if (fStatus === 'Succeeded' && (typeof curData !== 'undefined' && curData !== '') ) {
                       setProfile (curData);          
                  }
            
            }
  
       }, [Mode, fStatus, data.CID, curData, dispatch ]) 


    

      useEffect(() => {

            const handleEsc = (event) => {
                  
                  if (event.key === 'Escape') {
                        OnXButton(true)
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

      function OnXButton(isXbutton) {
            setOpen(false); 
            if (isXbutton) {setData()}
       }   
       
       
       function setFocusToTextBox(id) {
             // ref.current.focus();
            try {
               document.getElementById(id).focus();  // bad practice for accessing DOM Element directly !!!, but we allow it to do shortcuts accessing the child component's element directly!
            } catch (err){}
             
       }



      function validateForm (Profile) {
            


          //  alert (`Profile :${JSON.stringify(Profile)}`)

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


            if (Profile.CID.length  === 0 ||  Profile.CID.trim() === "" ) {
                  valAlert({text: 'The User ID/Code field must not be empty.'})
                  return false
            }
            if (Profile.Name.length  === 0 ||  Profile.Name.trim() === "" ) {
                  valAlert({text: 'The Name field must not be empty.'})
                  return false
            }
            // if (Profile.Purpose.length  === 0 ||  Profile.Purpose.toString().trim() === "" ) {
            //       valAlert({text: 'The Purpose field must not be empty.'})
            //       return false
            // }
            // if (Profile.Audience.length  === 0 ||  Profile.Audience.toString().trim() === "" ) {
            //       valAlert({text: 'The Audience field must not be empty.'})
            //       return false
            // }
            // if (Profile.Timing.length  === 0 ||  Profile.Timing.toString().trim() === "" ) {
            //       valAlert({text: 'The Timing field must not be empty.'})
            //       return false
            // }
            // if (Profile.ContentType.length  === 0 ||  Profile.ContentType.toString().trim() === "" ) {
            //       valAlert({text: 'The ContentType field must not be empty.'})
            //       return false
            // }
            // if (Profile.Priority.length  === 0 ||  Profile.Priority.toString().trim() === "" ) {
            //       valAlert({text: 'The Priority field must not be empty.'})
            //       return false
            // }
            if (Profile.BlastMessage.length  === 0 ||  Profile.BlastMessage.trim() === "" ) {
                  valAlert({text: 'The BlastMessage field must not be empty.'})
                  return false
            }
            
            return true 
            
             
      }


      function OnSaveRecord (evt = null, validatePdfReport, Mode = 'AddNewRecord', Btn = 'Save&New') {
            
            
            // Let Validate

            if (validateForm(Profile) === false) return 0
            // if (validatePassword(Profile) === false) return 0
            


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

                  setFocusToTextBox ('CID');
                

            } else {
                  // Save&Close


                  if (Mode === 'AddNewRecord') { 
                  
                      dispatch ( addNewRecord (refDataEntry.current.getCurrent_Data()) )
                      // Mode === 'AddNewRecord' && refDataEntry.current.disabledTabPanel() 
                      

                  }

                  if (Mode === 'EditRecord') { 

                      dispatch ( editRecord (refDataEntry.current.getCurrent_Data()) )  

                  }
                  
                  
                  OnXButton(true);
              
            }      

      }
    
      
      
      




      return (
           //      <ThemeProvider theme = {theme} >
                       <Paper>
                             
                             <Dialog PaperProps={{ style: { borderRadius: 10 } }}
                                     open = {Open} 
                                     onCLose = {false} 
                                     fullwidth maxWidth = {'md'} 
                                    
                             >
                             <DialogTitle id='dialog-title'> {`SMS Campaign [ ${data.Mode === 'AddNewRecord'? 'New': 'Edit' } ]`} 
                             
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
                             <DialogContent style={{ height: '100%', overflow: "hidden"  }}>
                                   <DialogContentText id='dialog-description'> 
                                         {/* Employee Profile [New] */}
                                   </DialogContentText>
                                   
                                    <DataEntry ref={refDataEntry} List={List} Profile={Profile} setProfile={setProfile} setDialogActionsVisibility = {setDialogActionsVisibility} /> 
                                     
                             </DialogContent>    

                             
                             <DialogActions sx={{marginTop: '-25px', marginBottom: '5px', marginRight: '25px',}} >
                                    
                                          {/* Save&New */}
                                          <Button autoFocus onClick = { (evt) => OnSaveRecord(evt, null, Mode, 'Save&New')  } sx={{backgroundColor: 'light', color: 'darkblue', borderColor: Mode === 'AddNewRecord'? 'darkblue': 'lightblue',  }} variant='outlined'> Save & New </Button>    
                                          

                                          {/* Save&Close */}
                                          <Button onClick = {  (evt) => OnSaveRecord(evt, null,  Mode,  'Save&Close') }  sx={{backgroundColor: 'light', color: 'darkblue', borderColor: Mode === 'EditRecord'? 'darkblue': 'lightblue',  }} variant='outlined'> Save & Close </Button>    
                                          

                                          {/* Cancel */}
                                          <Button onClick = { () => OnXButton(true) } sx={{backgroundColor: 'light', color: 'darkblue', borderColor: 'lightblue', }} variant='outlined'> Cancel </Button>    
                                    
                                    </DialogActions>

                             </Dialog>
                       </Paper>        
                 // </ThemeProvider>
               );
};




function a11yProps (index) {
   
   return {
         id:              `full-width-tab-${index}`,
        'aria-controls':  `full-width-tabpanel-${index}`,
   };
 }







 
 const DataEntry = forwardRef( ({List, Profile, setProfile, setDialogActionsVisibility}, ref) => {
      
   
   const [value, setValue] =  useState(0);
   const [isTabDisabled, setIsTabDisabled] =  useState(0);
     
   const handleChange = (evt) => {
     // alert (`tab: ${evt.target.value}`)
     try {
         setValue (evt.target !=='undefined'? evt.target.value: 0);
     } catch (err) {
      setValue (0);
     }
     
     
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
            return Profile.CID;
            },


            // getEInformation() {
            // // console.log(`childEPersonalInfo ${childEPersonalInfo.current()}`)
            // return childEInfo.current.getPhotoBlob()
            // }, 

            disabledTabPanel() {
               setIsTabDisabled(1)
               // return alert ('df')
            }

      
   }) ) ;




   return (
       
       <Box sx={{ borderBottom: 0, borderBottomWidth: '0px', borderColor: 'divider',  bgcolor: 'background.paper', width: '865px', height: '74vh', }}   >
                
                 <TabContext value = { Number(value) } >
                  
                     <Box sx={{borderBottom: 4, borderColor: 'divider', width: '97%', marginLeft: '5px',  marginBottom: '-20px',   }}>
                          
                          <TabList
                               aria-label='Data Entry'     
                               onClick={ handleChange }
                               indicatorColor="secondary"
                               TabIndicatorProps={{ sx: {backgroundColor: 'orange', height: 4} }}
                               textColor='inherit' 
                               variant='scrollable'
                               sx={{  "& button": {borderTopLeftRadius: 8, borderTopRightRadius: 8, backgroundColor: 'darkblue' }, 
                                      "& button:hover": {backgroundColor: 'blue'},
                                      "& button:focus": {backgroundColor: 'darkblue'},
                                      "& button:active": {backgroundColor: 'cyan'},
                                      "& button:Mui-selected": {backgroundColor: 'darkblue'},
                                      
                                }}

                             // title= 'Tooltiptext'
                             
                           >

                              {/* <Tab label='Employee Information' {...a11yProps(0)}  Value='0' icon={<FavoriteIcon/> } iconPosition='start' /> */}
                              <Tab label='Data Entry' {...a11yProps(0)}  Value='0' style={{color: 'orange', fontSize: '12px', padding: 15, margin: 1, }} />
                              <Tab label='Look Up' {...a11yProps(1)}  
                                   Value='1' 
                                   style={{color: 'orange', fontSize: '12px', padding: 15, margin: 1, }} 
                              //      sx={{
                              //             pointerEvents: isTabDisabled ? 'none' : 'auto',
                              //             opacity: isTabDisabled ? 0.5 : 1,
                              //             backgroundColor: isTabDisabled ? '#f0f0f0' : 'white',
                              //       }}
                              />
                          </TabList>

                     </Box>
                     
                     <TabPanel value={0} >  
                         <Box border={4} color='gray' padding={1.5} sx={{ marginLeft: '-15px',  height: '620px',  }}  >
                        {/* <Box sx={{borderBottom: 4, borderColor: 'divider', width: '97%', marginLeft: '0',  marginBottom: '0',   }}> */}
                            <SMSBasicCampaign Profile={Profile} setProfile={setProfile} />  
                        </Box>
                     </TabPanel>
                     
                     <TabPanel value={1} 
                               sx={{
                                    pointerEvents: isTabDisabled ? 'none' : 'auto',
                                    opacity: isTabDisabled ? 0.5 : 1,
                                    backgroundColor: isTabDisabled ? '#f0f0f0' : 'white',
                              }}
                     >  
                        
                        <Box border={4} color='gray' padding={1.5} sx={{ marginLeft: '-15px', height: '620px',  }}  >
                             <Lookup List={List} Profile={Profile} setProfile={setProfile} tabHandler={handleChange}/> 
                        </Box>   

                     </TabPanel>
                  
                 </TabContext>   
             
           </Box>

         )


});

// ====================================================================================================================================================================================

const SMSBasicCampaign = ({Profile, setProfile}) => {
   
   
//    const [datSMSCampaign, setdatSMSCampaign] = useState({
                 
//                  CID:          '',   
//                  Name:         '',     
//                  Purpose:      '',
//                  Audience:     '', 
//                  Timing:       '', 
//                  ContentType:  '', 
//                  Title:        '',  
//                  Priority:     '',  
                 
//                  BlastMessage: '',
//    });

   
//    const {values, setValues, onInputChange} = useForm(datSMSCampaign);
   


   
   const onInputChange = (evt) => {
        setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )         
   }
   
  
    // Basic Config
//     useEffect ( () => {
                
//      Axios.get('http://localhost:8800/api/mobile_basic_configuration')
//             .then ((res) =>  {
//                setInitSMSBasicCampaign(res.data)
//                   // console.log (`res.data:  ${res.data}`) 
//               })
//             .catch( (err) => {
//                   console.log (err);
//                   alert(err)
//               });
        
//    }, []) 

    


   



   const inputOpenFileRef = React.createRef()

   const showOpenFileDlg = () => {
         
         inputOpenFileRef.current.click()
     }

     

   return (
   
    // <Form noValidate autoComplete='off' >
   
      <Grid container direction="row" item xs={12} border={0} sx={{width: '888px'}} alignItems="flex-start" justify="space-between"  padding-top padding-bottom padding={1.5}>
   
        <Grid container direction="column" item xs={12} alignItems="flex-start" justify="space-between"  padding-top padding-bottom >

                 <Grid container direction="row" alignItems="flex-start" item xs={6} marginBottom={1.5}>
                       <Grid container direction="column" alignItems="flex-start" item xs={6}>
                           <H1>SMS Campaign</H1> 
                       </Grid>
                       {/* <Grid container direction="column" alignItems="flex-end" item xs={6}>
                           <CheckBox1 name='check' checked label='Active' onChange={ onInputChange } />    
                       </Grid> */}
                 </Grid>
                  
                 
                 <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between" marginBottom={1.8} >
                      <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                            <span> Entry Date</span>
                      </Grid>
                      <Grid container direction="column" alignItems="flex-start" item xs={2} paddingLeft={0}>
                                 <DatePicker 
                                          name     = 'EntryDate'
                                          disabled ={true}
                                          label    = ''
                                          value    = { ( new Date(Profile.EntryDate)) instanceof Date ? moment(Profile.EntryDate).format('MM/DD/YYYY'): moment(new Date()).format('MM/DD/YYYY')   } 
                                          onChange = { (evt) => onInputChange }  
                                          sx={{width: '102px'}}
                                          
                                /> 
                      </Grid> 
                 </Grid>

                 <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  marginBottom={.3} >
                      <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                            <span><font size={4}color='red'> <b>*</b></font> CID</span>
                      </Grid>
                       <Grid container direction="column" alignItems="flex-start" item xs={8} paddingLeft={0}>
                           <TextField id='CID' name='CID'   label='' value={Profile.CID}  onChange ={ onInputChange } inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 10px',}, }}   size="medium" variant="filled" fullWidth required/>
                       </Grid> 
                 </Grid>

                 <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  marginBottom={.3} >
                      <Grid container direction="column" alignItems="flex-start" item xs={4}  paddingLeft={0}>
                            <span><font size={4}color='red'> <b>*</b></font> Name of the campaign</span>
                      </Grid>
                       <Grid container direction="column" alignItems="flex-start" item xs={8} paddingLeft={0}>
                           <TextField id='Name' name='Name'   label=''  value={Profile.Name}  onChange ={ onInputChange }   inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 10px',}, }}   size="medium" variant="filled" fullWidth required/>
                       </Grid> 
                 </Grid>

                 <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  marginBottom={.3} >
                        <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                            <span>Purpose</span>
                        </Grid>
                        <Grid container direction="column" alignItems="flex-start" item xs={8} paddingLeft={0}>
                              <Select
                                    id='Purpose'
                                    name='Purpose'
                                    // label='SIM_Mode'
                                    value={Profile.Purpose} // {values.PosID === ''? 'Select Position': values.PosID  }
                                    onChange={onInputChange}
                                    options={ 
                                                [{id: 0, name: 'Promotional'}, {id:1, name: 'Transactional'}, {id:2, name: 'Informational'}, {id:3, name: 'Engagement'}].map( (item, idx) => {
                                                      return {id: item.id, name: item.name}
                                                } ) 
                                                }
                                    variant="filled"
                                    style={ {label: 'basic', hint: ''} }            
                                                
                              />
                        </Grid>
                 </Grid>

                 <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  marginBottom={.3} >
                        <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                            <span>Audience</span>
                        </Grid>
                        <Grid container direction="column" alignItems="flex-start" item xs={8}  paddingLeft={0}>
                              <Select
                                    id='Audience'
                                    name='Audience'
                                    // label='SIM_Mode'
                                    value={Profile.Audience} // {values.PosID === ''? 'Select Position': values.PosID  }
                                    onChange={onInputChange}
                                    options={ 
                                                [{id: 0, name: 'General Audience'}, {id:1, name: 'Individual Orders'}, {id:2, name: 'Subscribers'}, {id:3, name: 'Loyal Customers'}].map( (item, idx) => {
                                                      return {id: item.id, name: item.name}
                                                } ) 
                                                }
                                    variant="filled"
                                    style={ {label: 'basic', hint: ''} }            
                                                
                              />
                        </Grid>
                 </Grid>

                 <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between" marginBottom={.3} >
                        <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                            <span>Timing</span>
                        </Grid>
                        <Grid container direction="column" alignItems="flex-start" item xs={8}  paddingLeft={0}>
                              <Select
                                    id='Timing'
                                    name='Timing'
                                    // label='SIM_Mode'
                                    value={Profile.Timing} // {values.PosID === ''? 'Select Position': values.PosID  }
                                    onChange={onInputChange}
                                    options={ 
                                                [{id: 0, name: 'Seasonal'}, {id:1, name: 'Trigger-based'}, {id:2, name: 'Scheduled'}, {id:3, name: 'End of Year'}].map( (item, idx) => {
                                                      return {id: item.id, name: item.name}
                                                } ) 
                                                }
                                    variant="filled"
                                    style={ {label: 'basic', hint: ''} }            
                                                
                              />
                        </Grid>
                 </Grid>

                 <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  marginBottom={.3} >
                        <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                            <span>ContentType</span>
                        </Grid>
                        <Grid container direction="column" alignItems="flex-start" item xs={8}  paddingLeft={0}>
                              <Select
                                    id='ContentType'
                                    name='ContentType'
                                    // label='SIM_Mode'
                                    value={Profile.ContentType} // {values.PosID === ''? 'Select Position': values.PosID  }
                                    onChange={onInputChange}
                                    options={ 
                                                [{id: 0, name: 'Discount/Offer'}, {id:1, name: 'Reminder/Alert'}, {id:2, name: 'Educational'}, {id:3, name: 'Survey'}].map( (item, idx) => {
                                                      return {id: item.id, name: item.name}
                                                } ) 
                                                }
                                    variant="filled"
                                    style={ {label: 'basic', hint: ''} }            
                                                
                              />
                        </Grid>
                 </Grid>

                 <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between" marginBottom={.3} >
                        <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                            <span>Priority</span>
                        </Grid>
                        <Grid container direction="column" alignItems="flex-start" item xs={8}  paddingLeft={0}>
                              <Select
                                    id='Priority'
                                    name='Priority'
                                    // label='SIM_Mode'
                                    value={Profile.Priority} // {values.PosID === ''? 'Select Position': values.PosID  }
                                    onChange={onInputChange}
                                    options={ 
                                                [{id: 0, name: 'Low'}, {id:1, name: 'Medium'}, {id:2, name: 'High'}].map( (item, idx) => {
                                                      return {id: item.id, name: item.name}
                                                } ) 
                                                }
                                    variant="filled"
                                    style={ {label: 'basic', hint: ''} }            
                                                
                              />
                        </Grid>
                 </Grid>






                
                 <Grid container direction="row" justifyContent ='left' marginTop={2} item xs={12}  justify="space-between"  >
                      <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                            <span> <font size={4}color='red'> <b>*</b></font> Blast Message</span>
                      </Grid>
                       <Grid container direction="column" alignItems="flex-start" item xs={8} paddingLeft={0}>
                          <TextField id='BlastMessage' name='BlastMessage' label=''  value={Profile.BlastMessage}  onChange ={ onInputChange }  inputProps={{ style: { fontSize: "1rem", height: '38px', padding: '0 2px',}, }}  size="medium"  multiline rows={5} autoComplete="off" variant="filled" fullWidth/>
                       </Grid> 
                 </Grid>

                 

                 

                 


                  

                 
                 
                 
                 
           </Grid>

           
            

                 
           
         </Grid>   
//      </Form> 
  
   )

}



const Lookup = ({List, Profile, setProfile, tabHandler}) => {
    

      const [page, setPage] = React.useState(0);
      const [rowsPerPage, setRowsPerPage] = React.useState(10);
    
      const handleChangePage = (event, newPage) => {
            setPage(newPage);
      };
    
      const handleChangeRowsPerPage = (event) => {
            setRowsPerPage(+event.target.value);
            setPage(0);
      };
      
      
      const columns = [
            { id: '',                label: 'No.s',                  align: "Right", minWidth: 100 },
            { id: 'EntryDate',       label: 'Entry Date',            align: "Right", minWidth: 100,  format: (dt) => (moment(dt).format('MM/DD/YYYY') )  },
            { id: 'CID',             label: 'CID',                   align: "Right", minWidth: 110 },
            { id: 'Name',            label: 'Name of the campaign',  align: "Right", minWidth: 170 },
            { id: 'Purpose',         label: 'Purpose',               align: "Right", minWidth: 170 },
            { id: 'Audience,',       label: 'Audience',              align: "Right", minWidth: 170 },
            { id: 'Timing, ',        label: 'Timing',                align: "Right", minWidth: 170 },
            { id: 'ContentType',     label: 'ContentType',           align: "Right", minWidth: 170 },
            { id: 'Priority',        label: 'Priority',              align: "Right", minWidth: 170 },
            { id: 'BlastMessage',    label: 'BlastMessage',          align: "Right", minWidth: 1000 },
            { id: ''},
   ];

      
          
      const rows = List ;  // Source: from masterlist page
     

      return (
      
            <Paper sx={{ width: '100%', overflow: 'hidden' }}>
                  
                  <TableContainer sx={{ minHeight: 544 }}>
                  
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
                                          .map((row, index) => {
                                                
                                                
                                               return (
                                                      <TableRow hover role="checkbox" tabIndex={-1} key={row.id} 
                                                                sx={{ height: '30px', cursor: "pointer" }}
                                                                onClick={ 
                                                                          
                                                                         () => {
                                                                              // alert (`setProfile: ${ JSON.stringify({ CID: row.CID , EntryDate: row.EntryDate,  Name: row.Name, Purpose: row.Purpose, Audience: row.Audience, Timing: row.Timing, ContentType: row.ContentType, Priority: row.Priority, BlastMessage: row.BlastMessage } ) }`)
                                                                              
                                                                              (()=> { 
                                                                                    tabHandler()
                                                                                    setProfile({ CID: row.CID , EntryDate: moment(row.EntryDate).format('MM/DD/YYYY'),  Name: row.Name, Purpose: row.Purpose, Audience: row.Audience, Timing: row.Timing, ContentType: row.ContentType, Priority: row.Priority, BlastMessage: row.BlastMessage } ) 
                                                                                    }
                                                                              )();
                                                                          }
                                                                        }
                                                      >
                                                      
                                                            {
                                                               columns.map((column, idx) => {
                                                                  
                                                                  // column?.format && alert (`column : ${column.format(new Date())}`)   
                                                                  
                                                                  const value = row[column.id];
                                                                  
                                                                  return (
                                                                        
                                                                        idx === 0 ?
                                                                              <TableCell key={index} align='center'>
                                                                                 {page * rowsPerPage + index + 1}
                                                                              </TableCell>
                                                                           :
                                                                              <TableCell key={column.id} align={column.align}>
                                                                                 
                                                                                 { 
                                                                                    // "new Date(value)" : this approach parsed value as an applicable/valid Date object.

                                                                                    column?.format && typeof value === 'number' && !isNaN(value)
                                                                                       ? column.format(value)
                                                                                       : column?.format && new Date(value) instanceof Date && (new Date(value)).getTime() ? column.format(value) 
                                                                                             : "".concat(value).length>=500? value.substring(0,500).concat(' ... '): value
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


  


export default SMSCampaign;

//  <TextField  InputLabelProps={{ shrink: true }} label="Lastname" placeholder='Enter Lastname' sx={{ width: '250px', height: '5px',}}/>
