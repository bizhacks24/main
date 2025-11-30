import React, {useState, useEffect, useRef, forwardRef, useImperativeHandle} from 'react';
import {useNavigate} from 'react-router-dom'; 
import { useDispatch, useSelector } from 'react-redux';

import swAlert from 'sweetalert2';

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


import { styled as styledMui } from '@mui/material/styles';
import { tableCellClasses } from '@mui/material/TableCell';


import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';

import {TabContext, TabList,TabPanel} from '@mui/lab';
import Stack from '@mui/material/Stack';


import { data as dataProfile, smsSettingData, doFetch, doProfileFetch, fetchSmsSettings, allSmsSettings, fetchProfile,fetchNewGeneratedID, fetchProfileStatus, fetchStatus, addNewRecord, editRecord, deleteRecord, isRecordExist  } from '../../features/sms/smsSettingsSlice';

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





                             


const SMSSettings = () => {
          
      const dispatch = useDispatch(); 
      const navigate = useNavigate(); 

      const refDataEntry = useRef();
      const [Open, setOpen] = useState(true);


      const [Profile, setProfile] =  useState({});

      const goBack = () => {
            if (window.history.length > 1) {
                  navigate(-1);
            } else {
                  navigate('/home'); // Fallback route
            }
      };

      
      const fStatus  = useSelector (fetchProfileStatus);

      
      useEffect ( () => {
            dispatch(doFetch('Idle'))
      }, [fStatus]);  


      const curData = useSelector(smsSettingData) 

      useEffect ( () => {
            
                  
            if (fStatus === 'Idle') {
                  dispatch (fetchProfile(1));
                  setProfile ({...dataProfile});   
            }
            if (fStatus === 'Succeeded' && (typeof curData !== 'undefined' && curData !== '') ) {
                  setProfile (curData);    
            }
            
            setProfile (curData);

          
      }, [fStatus, dispatch]) 


      // console.log(`Profile ${JSON.stringify(Profile)}`)


      useEffect(() => {

            const handleEsc = (event) => {
                  
                  if (event.key === 'Escape') {
                        onCloseX()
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


      function onCloseX(isXbutton) {
           setOpen(false); 
           // navigate ('/home')
           goBack()
           // if (isXbutton) {setNewProfile()}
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

            function validateURL(url) {
                  try {
                    new URL(url);
                    return true;
                  } catch (error) {
                    return false;
                  }
            }


            // if (Profile.USRCode.length  === 0 ||  Profile.USRCode.trim() === "" ) {
            //       valAlert({text: 'The User ID/Code field must not be empty.'})
            //       return false
            // }
                
                
            if (Profile.Gateway.length  === 0 ||  Profile.Gateway.trim() === "" ) {
                  valAlert({text: 'The Gateway field must not be empty.'})
                  return false
            }
            
            if (validateURL (Profile.Gateway) === false) {
                  valAlert({text: 'The Gateway field has invalid url'})
                  return false
            }
            
            
            return true 
             
      }

      const isRecord_Exist = async (Profile) =>  {
            
            console.log ('isrecord_exist TESTer')

            const valAlert = (erMsg)=> swAlert.fire({
                              title: 'Record Status',
                              text: erMsg.text,
                              icon: 'info',
                              confirmButtonText: 'OK',
                              
                              // Applying inline style to set z-index higher than Material-UI Dialog
                              customClass: {
                                    container: 'my-swal'
                  },
            });

                
            console.log ("Profile :", Profile )

            if (Profile.Gateway.length  > 0 && Profile.Gateway.trim() !== "" ) {
                
                  console.log ("Profile : ", Profile )

                  try {
                        const isRecordFound = await dispatch(isRecordExist(Profile));

                        console.log ("Profile 101, isRecordFound: ", isRecordFound)

                        if (isRecordFound.payload) {   
                             valAlert({text: 'This record is already exists!'});
                             return true;
                        }

                      } catch (error) {
                             console.error("Error during record existence check:", error);
                      }
            }

            return false 
             
      }


      
      
      const OnSaveRecord = async () => {
           
            // Save&Close
           
            // Get the current data from refDataEntry
            const profileData = refDataEntry.current.getCurrent_Data();
         
            // Step 1: Validate the form
            if (!validateForm(profileData)) {
                  return 0; // Exit if validation fails
            }

            // Step 2: Check if the record exists and wait for it to complete
            const recordExists = await isRecord_Exist(profileData);
            if (recordExists === true) {
                  return 0; // Exit if the record already exists
            }
           

            // Step 3: Execute the try-catch block for saving records
            try {
                  if (profileData.ID === "Auto") {
                     await dispatch(addNewRecord(profileData)); // Add new record
                  } else {
                     await dispatch(editRecord(profileData)); // Edit existing record
                  }

                  // Confirm successful save
                  alert("Record has been saved!");

            } catch (err) {
                  console.error("OnSaveRecord Error:", err);
                  alert(`OnSaveRecord Error: ${err.message}`);
            }

      }




      return (
           //      <ThemeProvider theme = {theme} >
                       <Paper>
                             
                             <Dialog PaperProps={{ style: { borderRadius: 10, width: '75vw', height: '85vh' } }}
                                     open = {Open} 
                                     onCLose = {false} 
                                    // fullwidth maxWidth = {'md'} 
                             >
                             <DialogTitle id='dialog-title'> SMS Settings 
                             
                                   <IconButton
                                         aria-label="Close"
                                         onClick={() => onCloseX(true) }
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
                                   
                                     <DataEntry ref={refDataEntry} Profile={Profile} setProfile={setProfile} /> 
                                   
                             </DialogContent>    

                             
                             <DialogActions sx={{marginTop: '0px', marginBottom: '5px', marginRight: '25px',}} >
                                   <Button autoFocus onClick={ () => OnSaveRecord() } sx={{backgroundColor: 'light', color: 'darkblue', borderColor: 'darkblue', }} variant='outlined'> Save </Button>    
                                   <Button onClick={ () => onCloseX(true) } sx={{backgroundColor: 'light', color: 'darkblue', borderColor: 'darkblue', }} variant='outlined'> Cancel </Button>    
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







 
const DataEntry = forwardRef( ( {Profile, setProfile}, ref) => {
      
   
   const [value, setValue] =  useState(0);
     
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
           return Profile.ID;
      },


      // getEInformation() {
      // // console.log(`childEPersonalInfo ${childEPersonalInfo.current()}`)
      // return childEInfo.current.getPhotoBlob()
      // }, 

      
  }) ) ;

   

   return (
       
       <Box sx={{ borderBottom: 0, borderBottomWidth: '0px', borderColor: 'divider',  bgcolor: 'background.paper', width: '865px', height: '494px', }}   >
                
                 <TabContext value = { Number(value) } >
                  
                     <Box sx={{borderBottom: 4, borderColor: 'divider', width: '97%', marginLeft: '5px',  marginBottom: '-20px',   }}>
                          
                          <TabList
                               aria-label='Basic Profile'     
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
                              <Tab label='SMS Settings'   {...a11yProps(0)}  Value='0' style={{color: 'orange', fontSize: '12px', padding: 15, margin: 1, }} />
                              <Tab label='Email Setting'  {...a11yProps(1)}  Value='1' style={{color: 'orange', fontSize: '12px', padding: 15, margin: 1, }} />
                              <Tab label='Gateway'        {...a11yProps(2)}  Value='2' style={{color: 'orange', fontSize: '12px', padding: 15, margin: 1, }} />
                              {/*
                              <Tab label='Miscellaneous'        {...a11yProps(3)}  Value='3' style={{color: 'orange', fontSize: '12px', padding: 15, margin: 1, }} />
                              <Tab label='Attachment'           {...a11yProps(4)}  Value='4' style={{color: 'orange', fontSize: '12px', padding: 15, margin: 1, }} /> */}
                          </TabList>

                     </Box>
                     
                     <TabPanel value={0} >  
                         <Box border={4} color='gray' padding={1.5} sx={{ marginLeft: '-15px',  width: '65%', height: '96%',  }}  >
                        {/* <Box sx={{borderBottom: 4, borderColor: 'divider', width: '97%', marginLeft: '0',  marginBottom: '0',   }}> */}
                            <SMSBasicConfig Profile={Profile} setProfile={setProfile} />          
                        </Box>
                     </TabPanel>
                     
                     <TabPanel value={1}>  
                        <Box border={4} color='gray' padding={1.5} sx={{ marginLeft: '-15px',  width: '65%', height: '96%',  }}  >
                            <EmailAccount_Settings Profile={Profile} setProfile={setProfile} />        
                        </Box>   
                     </TabPanel>
                     
                      <TabPanel value={2}>  
                        <Box border={4} color='gray' padding={1.5} sx={{ marginLeft: '-15px',  width: '65%', height: '96%',  }}  >
                            <SMS_Settings Profile={Profile} setProfile={setProfile} />        
                        </Box>    
                     </TabPanel>

                     {/*
                     <TabPanel value={3}> 
                        <Box border={4} color='gray' padding={1.5} sx={{ marginLeft: '-15px', }}  >
                           <Miscellaneous />           
                        </Box> 
                       </TabPanel>

                     <TabPanel value={4}>  
                        <Box border={4} color='gray' padding={1.5} sx={{ marginLeft: '-15px', }}  >
                            <Attachments />                
                        </Box>
                     </TabPanel>
                  */}
                  
                 </TabContext>   
             
           </Box>

         )


});

// ====================================================================================================================================================================================

const SMSBasicConfig = () => {
   
   
   const [InitSMSBasicConfig, setInitSMSBasicConfig] = useState({
                 
                 SMS_Resend_After_Failure:      0,    // VALUES: 0,1,2,3
                 Bind_Mail_to_Port:             false,     
                 
                 SMS_to_Email:                  false,
                 Destination_Email_Address_1:   '', 
                 Destination_Email_Address_2:   '', 
                 Destination_Email_Address_3:   '', 
                 Title:                         '',  
                 Content_Include:               '',  
                 
                 Email_to_SMS:                  false,
                 SMS_Sending_Port:              '',   // Values: Content, Bind Mailbox
                 Check_Email_Every:             1,    // Minutes (Up to 60)
                 Subject:                       '', 
   });

   
   const {values, setValues, onInputChange} = useForm(InitSMSBasicConfig);
   const [valAPI, setValAPI] = useState('New Version'); 
   



   

   // use this to apply your own customized theme.
   const theme = createTheme({
          palette:  {
             mode: 'dark',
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

   
   
  
    // Basic Config
//     useEffect ( () => {
                
//      Axios.get('http://localhost:8800/api/mobile_basic_configuration')
//             .then ((res) =>  {
//                setInitSMSBasicConfig(res.data)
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
   
    <Form noValidate autoComplete='off' >
   
      <Grid container direction="row" item xs={12} border={0} sx={{width: '100%'}} alignItems="flex-start" justify="space-between"  padding-top padding-bottom padding={1.5}>
   
        <Grid container direction="column" item xs={12} alignItems="flex-start" justify="space-between"  padding-top padding-bottom >

                 <Grid container direction="row" alignItems="flex-start" item xs={6} marginBottom={1.5}>
                       <Grid container direction="column" alignItems="flex-start" item xs={6}>
                           <H1>SMS Settings</H1> 
                       </Grid>
                       {/* <Grid container direction="column" alignItems="flex-end" item xs={6}>
                           <CheckBox1 name='check' checked label='Active' onChange={ onInputChange } />    
                       </Grid> */}
                 </Grid>
                  
                 
                 <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                      <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                          <span>SMS Resend After Failure</span>
                      </Grid>
                      <Grid container direction="column" alignItems="flex-start" item xs={8}  sx={{ padding: .3 }} >
                             <Select
                                   name='SMS_Resend_After_Failure'
                                   // label='SIM_Mode'
                                   value={values.SMS_Resend_After_Failure} // {values.PosID === ''? 'Select Position': values.PosID  }
                                   onChange={onInputChange}
                                   options={ 
                                               [{id: 0, name: '0'}, {id:1, name: '1'}, {id:2, name: '2'}, {id:3, name: '3'}].map( (item, idx) => {
                                                     return {id: item.id, name: item.name}
                                               } ) 
                                           }
                                   variant="filled"
                                   style={ {label: 'basic', hint: ''} }            
                                              
                             />
                      </Grid>
                 </Grid>

                 <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                      <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                          <span>Bind Mail to Port</span>
                      </Grid>
                    
                      <Grid container direction="column" alignItems="flex-start" item xs={8} paddingLeft={1}>
                           <CheckBox1 name='Bind_Mail_to_Port' checked label='' onChange={ onInputChange } />    
                       </Grid> 
                 </Grid>
                 

                 <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                      <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                          <span>SMS to Email</span>
                      </Grid>
                    
                      <Grid container direction="column" alignItems="flex-start" item xs={8} paddingLeft={1}>
                           <CheckBox1 name='SMS_to_Email' checked label='' onChange={ onInputChange } />    
                       </Grid> 
                 </Grid>
                 <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                      <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                            <span>Destination Email Address 1</span>
                      </Grid>
                       <Grid container direction="column" alignItems="flex-start" item xs={8} paddingLeft={0}>
                           <TextField name='Destination_Email_Address_1'   label=''    inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 10px',}, }}   size="medium" variant="filled" fullWidth required/>
                       </Grid> 
                 </Grid>
                 <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                      <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                            <span>Destination Email Address 2</span>
                      </Grid>
                       <Grid container direction="column" alignItems="flex-start" item xs={8} paddingLeft={0}>
                           <TextField name='Destination_Email_Address_2'   label=''    inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 10px',}, }}   size="medium" variant="filled" fullWidth required/>
                       </Grid> 
                 </Grid>
                 <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                      <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                            <span>Destination Email Address 3</span>
                      </Grid>
                       <Grid container direction="column" alignItems="flex-start" item xs={8} paddingLeft={0}>
                           <TextField name='Destination_Email_Address_3'   label=''    inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 10px',}, }}   size="medium" variant="filled" fullWidth required/>
                       </Grid> 
                 </Grid>

                 <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                      <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                            <span>Title</span>
                      </Grid>
                       <Grid container direction="column" alignItems="flex-start" item xs={8} paddingLeft={0}>
                           <TextField name='Title'   label=''    inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 10px',}, }}   size="medium" variant="filled" fullWidth required/>
                       </Grid> 
                 </Grid>

                 <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                        <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                            <span>Content Include</span>
                        </Grid>
                        <Grid container direction="column" alignItems="flex-start" item xs={8}  sx={{ padding: .3 }} >
                              <Select
                                    name='Content_Include'
                                    // label='SIM_Mode'
                                    value={values.Content_Include} // {values.PosID === ''? 'Select Position': values.PosID  }
                                    onChange={onInputChange}
                                    options={ 
                                                [{id: 0, name: 'None'}, {id:1, name: 'IP'}, {id:2, name: 'MAC'}, {id:3, name: 'SN'}].map( (item, idx) => {
                                                      return {id: item.id, name: item.name}
                                                } ) 
                                                }
                                    variant="filled"
                                    style={ {label: 'basic', hint: ''} }            
                                                
                              />
                        </Grid>
                 </Grid>

                 


                  <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                      <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                          <span>Email to SMS</span>
                      </Grid>
                    
                      <Grid container direction="column" alignItems="flex-start" item xs={8} paddingLeft={1}>
                           <CheckBox1 name='Email_to_SMS' checked label='' onChange={ onInputChange } />    
                       </Grid> 
                 </Grid>
                 
                 
                 <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                        <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                            <span>SMS Sending Port</span>
                        </Grid>
                        <Grid container direction="column" alignItems="flex-start" item xs={8}  sx={{ padding: .3 }} >
                              <Select
                                    name='SMS_Sending_Port'
                                    // label='SIM_Mode'
                                    value={values.Content_Include} // {values.PosID === ''? 'Select Position': values.PosID  }
                                    onChange={onInputChange}
                                    options={ 
                                                [{id: 0, name: 'Content'}, {id:1, name: 'Bind Mailbox'},].map( (item, idx) => {
                                                      return {id: item.id, name: item.name}
                                                } ) 
                                                }
                                    variant="filled"
                                    style={ {label: 'basic', hint: ''} }            
                                                
                              />
                        </Grid>
                 </Grid>


                 
                 
                 
                 <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                      <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                            <span>Check Email Every</span>
                      </Grid>
                       <Grid container direction="column" alignItems="flex-start" item xs={8} paddingLeft={0}>
                           <TextField name='Check_Email_Every'   label=''    inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 10px',}, }}   size="medium" variant="filled" fullWidth required/>
                       </Grid> 
                 </Grid>

                 <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                      <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                            <span>Subject</span>
                      </Grid>
                       <Grid container direction="column" alignItems="flex-start" item xs={8} paddingLeft={0}>
                           <TextField name='Subject'   label=''    inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 10px',}, }}   size="medium" variant="filled" fullWidth required/>
                       </Grid> 
                 </Grid>
                 
           </Grid>

           
            

                 
           
         </Grid>   
    </Form> 
  
   )

}



 const EmailAccount_Settings = () => {
   
      
      
      const [EmailAccount, setEmailAccount] = useState({
          
         // Email Account     
            Email:                         '',  
            Username:                      '',     
            Password:                      '',     
            
         // Outgoing_SMTP               
            Server:                        '', 
            Port:                          '', 
            TLS_Enable:                    false, 
            STARTTLS_Enable:               false,  
            Content_Include:               '',  
            
         // Incoming               
            Protocol:                      '',   // Values: IMAP, POP3
            Server:                        '',   // Values: Content, Bind Mailbox
            Port:                          '',   
            TLS_Enable:                    false, 
     });


     const {values, setValues, onInputChange} = useForm(EmailAccount);






      // use this to apply your own customized theme.
      const theme = createTheme({
      palette:  {
            mode: 'dark',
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




      // Basic Config
      //     useEffect ( () => {
            
      //      Axios.get('http://localhost:8800/api/mobile_basic_configuration')
      //             .then ((res) =>  {
      //                setInitSMSBasicConfig(res.data)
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

            <Form noValidate autoComplete='off' >

                  <Grid container direction="row" item xs={12} border={0} sx={{width: '888px'}} alignItems="flex-start" justify="space-between"  padding-top padding-bottom padding={1.5}>

                       <Grid container direction="column" item xs={12} alignItems="flex-start" justify="space-between"  padding-top padding-bottom >

                              {/* Email Account */}
                              
                              <Grid container direction="row" alignItems="flex-start" item xs={6} marginBottom={1.5}>
                                    <Grid container direction="column" alignItems="flex-start" item xs={6}>
                                    <H1>Email Account</H1> 
                                    </Grid>
                                    {/* <Grid container direction="column" alignItems="flex-end" item xs={6}>
                                    <CheckBox1 name='check' checked label='Active' onChange={ onInputChange } />    
                                    </Grid> */}
                              </Grid>
                              
                              
                              <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                                    <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                                          <span>Email</span>
                                    </Grid>
                                    <Grid container direction="column" alignItems="flex-start" item xs={8}  sx={{ padding: .3 }} >
                                          <TextField name='Email'   label=''    inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 10px',}, }}   size="medium" variant="filled" fullWidth required/> 
                                    </Grid>
                              </Grid>

                              <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                                    <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                                          <span>Username</span>
                                    </Grid>
                                    <Grid container direction="column" alignItems="flex-start" item xs={8}  sx={{ padding: .3 }} >
                                          <TextField name='Username'   label=''    inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 10px',}, }}   size="medium" variant="filled" fullWidth required/> 
                                    </Grid>
                              </Grid>

                              <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                                    <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                                          <span>Password</span>
                                    </Grid>
                                    <Grid container direction="column" alignItems="flex-start" item xs={8}  sx={{ padding: .3 }} >
                                          <TextField name='Password'   label=''    inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 10px',}, }}   size="medium" variant="filled" fullWidth required/> 
                                    </Grid>
                              </Grid>

                              
                              {/* Outgoing(SMTP) */}

                              <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                                    <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                                          <span>Server</span>
                                    </Grid>
                                    <Grid container direction="column" alignItems="flex-start" item xs={8}  sx={{ padding: .3 }} >
                                          <TextField name='Server'   label=''    inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 10px',}, }}   size="medium" variant="filled" fullWidth required/> 
                                    </Grid>
                              </Grid>

                              <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                                    <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                                          <span>Port</span>
                                    </Grid>
                                    <Grid container direction="column" alignItems="flex-start" item xs={8}  sx={{ padding: .3 }} >
                                          <TextField name='Port'   label=''    inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 10px',}, }}   size="medium" variant="filled" fullWidth required/> 
                                    </Grid>
                              </Grid>


                              <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                                    <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                                          <span>TLS Enable</span>
                                    </Grid>
                                    <Grid container direction="column" alignItems="flex-start" item xs={8} paddingLeft={1}>
                                          <CheckBox1 name='TLS_Enable' checked label='' onChange={ onInputChange } />    
                                    </Grid> 
                              </Grid>

                              <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                                    <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                                          <span>STARTTLS  Enable</span>
                                    </Grid>
                                    <Grid container direction="column" alignItems="flex-start" item xs={8} paddingLeft={1}>
                                          <CheckBox1 name='STARTTLS_Enable' checked label='' onChange={ onInputChange } />    
                                    </Grid> 
                              </Grid>

                              
                              {/* Incoming */}
                              
                              <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                                    <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                                    <span>Protocol</span>
                                    </Grid>
                                    <Grid container direction="column" alignItems="flex-start" item xs={8}  sx={{ padding: .3 }} >
                                          <Select
                                                name='Protocol'
                                                // label='SIM_Mode'
                                                value={values.Protocol} // {values.PosID === ''? 'Select Position': values.PosID  }
                                                onChange={onInputChange}
                                                options={ 
                                                            [{id: 0, name: 'IMAP'}, {id:1, name: 'POP3'},].map( (item, idx) => {
                                                                  return {id: item.id, name: item.name}
                                                            } ) 
                                                            }
                                                variant="filled"
                                                style={ {label: 'basic', hint: ''} }            
                                                            
                                          />
                                    </Grid>
                              </Grid>
                              
                              <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                                    <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                                          <span>Server</span>
                                    </Grid>
                                    <Grid container direction="column" alignItems="flex-start" item xs={8} paddingLeft={0}>
                                          <TextField name='Server'   label=''    inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 10px',}, }}   size="medium" variant="filled" fullWidth required/>
                                    </Grid> 
                              </Grid>
                              <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                                    <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                                          <span>Port</span>
                                    </Grid>
                                    <Grid container direction="column" alignItems="flex-start" item xs={8} paddingLeft={0}>
                                          <TextField name='Port'   label=''    inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 10px',}, }}   size="medium" variant="filled" fullWidth required/>
                                    </Grid> 
                              </Grid>

                              <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                                    <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                                          <span>TLS Enable</span>
                                    </Grid>
                                    <Grid container direction="column" alignItems="flex-start" item xs={8} paddingLeft={1}>
                                          <CheckBox1 name='TLS_Enable' checked label='' onChange={ onInputChange } />    
                                    </Grid> 
                              </Grid>

  
                              
                              
                              
                        </Grid>

                              
                        
                  </Grid>   

            </Form> 

      )
 
 }

 const SMS_Settings = ({Profile, setProfile}) => {
   
   
      const dispatch =  useDispatch();
      
      
      useEffect ( () => {
            dispatch(doFetch('Idle'))
      }, [])  

      const fStatus  = useSelector (fetchStatus);

      
      useEffect ( () => {
      
                    if (fStatus === 'Idle') {
                        dispatch (fetchSmsSettings( {Status: '', QryMode: {}, UserRecordLevelRights: [], setfetchProgressValue: 100} ) );
                    } 
      }, [fStatus, dispatch])  // }, [fStatus, Status, dispatch, UserRecordLevelRights]) 

       

      const List  = useSelector (allSmsSettings);
      

     
      const onInputChange = (evt) => {
         setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )         
      }


      // alert (`Profile: ${Profile.Gateway}`)


    
   
   
      // use this to apply your own customized theme.
      const theme = createTheme({
      palette:  {
            mode: 'dark',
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

  
       
      // const inputOpenFileRef = React.createRef()

      // const showOpenFileDlg = () => {
      //      inputOpenFileRef.current.click()
      // }

      function setFocusToTextBox(id){
            // ref.current.focus();
            document.getElementById(id)?.focus && document.getElementById(id).focus();  // bad practice for accessing DOM Element directly !!!, but we allow it to do shortcuts accessing the child component's element directly!
      }
      
 
     


      function onAddNew() {
            
            setFocusToTextBox("Gateway")
            setProfile((prev) => ({...prev, ID: 'Auto', Gateway: "", Notes: '' }) )

      }

      function onDelete(ID) {

            if ("".concat(ID).replace(/\s+/g, '') === '' || ID === "Auto") {
                  // alert ("Record is not yet selected!, Just select the record and try again", "Record is not yet selected")
                  swAlert.fire({
                  title: 'Record Status',
                  text: 'Record is not yet selected! Just select the record and try again',
                  icon: 'info',
                  confirmButtonText: 'OK',
                  });

            } else {  
            
            // if (selected.length > 0 && window.confirm(`Are you sure you want to delete this record?`, `Delete Record (${selected.length})`) === true ) {
            //     dispatch (deleteRecord(selected) )
            // }

            
                  swAlert.fire({
                              title: 'Are you sure?',
                              text: "You won't be able to revert this!",
                              icon: 'warning',
                              showCancelButton: true,
                              confirmButtonColor: '#3085d6',
                              cancelButtonColor: '#d33',
                              confirmButtonText: `Yes, delete ID:(${ID})!`,
                              
                              // Applying inline style to set z-index higher than Material-UI Dialog
                              customClass: {
                                    container: 'my-swal'
                              },

                              })
                              .then((result) => {
                                                if (result.isConfirmed) {
                                                      // alert (`Profile: ${JSON.stringify(Profile)}`)
                                                      dispatch (deleteRecord([ {...Profile}, ID]) )    
                                                      swAlert.fire(
                                                                  'Deleted!',
                                                                  `Record with ID# ${ID} has been deleted.`,
                                                                  'success'
                                                      )
                                                }
                              })

            }
      
      }



      

      return (

            <Form noValidate autoComplete='off' >

                  <Grid container direction="row" item xs={12} border={0} sx={{width: '100%', hieght: '55%'}} alignItems="flex-start" justify="space-between"  padding-top padding-bottom padding={1.5}>

                       <Grid container direction="column" item xs={12} alignItems="flex-start" justify="space-between"  padding-top padding-bottom >

                              {/* Email Account */}
                              
                              <Grid container direction="row" alignItems="flex-start" item xs={6} marginBottom={1.5}>
                                    <Grid container direction="column" alignItems="flex-start" item xs={6}>
                                    <H1>Data Entry</H1> 
                                    </Grid>
                                    {/* <Grid container direction="column" alignItems="flex-end" item xs={6}>
                                    <CheckBox1 name='check' checked label='Active' onChange={ onInputChange } />    
                                    </Grid> */}
                              </Grid>
                              
                              
                              <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                                    <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                                          <span>ID (Auto)</span>
                                    </Grid>
                                    <Grid container direction="column" alignItems="flex-start" item xs={8}  sx={{ padding: .3 }} >
                                          <TextField id='ID' name='ID'   label=''  disabled  inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 10px',}, }} value={Profile.ID}  onChange={ onInputChange } size="small" variant="filled" fullWidth required/> 
                                    </Grid>
                              </Grid>

                              <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                                    <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                                          <span>Gateway</span>
                                    </Grid>
                                    {/* <Grid container direction="column" alignItems="flex-start" item xs={8}  sx={{ padding: .3 }} >
                                          <TextField name='Gateway'   label=''    inputProps={{ style: { fontSize: "1rem", height: '2px', padding: '0 10',}, }}   value={Profile.Gateway}  onChange={ onInputChange } size="medium" variant="filled" fullWidth required/> 
                                    </Grid> */}
                                    <Grid container direction="column" alignItems="flex-start" item xs={8}  sx={{ padding: .3 }} >
                                          <TextField id='Gateway' name='Gateway'   label=''    inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 10px',}, }} value={Profile.Gateway}  onChange={ onInputChange } size="small" variant="filled" fullWidth required/> 
                                    </Grid>
                              </Grid>

                              <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                                    <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                                          <span>Notes</span>
                                    </Grid>
                                    {/* <Grid container direction="column" alignItems="flex-start" item xs={8}  sx={{ padding: .3 }} >
                                        <TextField name='Notes'  inputProps={{ style: { fontSize: "1rem", height: '31px', width: '488px', padding: '0 .5px',}, }}  size="medium"  multiline rows={2} autoComplete="off" variant="filled" value={Profile.Notes}  onChange={ onInputChange }  />
                                    </Grid> */}
                                    <Grid container direction="column" alignItems="flex-start" item xs={8}  sx={{ padding: .3 }} >
                                          <TextField id='Notes' name='Notes'   label=''    inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 10px',}, }} value={Profile.Notes}  multiline rows={1} onChange={ onInputChange } size="small" variant="filled" fullWidth required/> 
                                    </Grid>
                              </Grid>

                              
                              <Grid border={0} container direction="row" justifyContent="space-between" alignItems="center" spacing={.3} xs={12}>
                                    <Grid item  sx={{ padding: 0.3 }} >
                                          <span><b>Listing</b></span>
                                    </Grid>
                                    
                                     {/* Button Group */}
                                    <Grid  item  container  direction="row"  justifyContent="flex-end"  alignItems="center"  spacing={.3}  xs="auto"  >
                                          <Grid item sx={{ padding: 0.3 }} >
                                                <Button sx={{  backgroundColor: 'light',  color: 'darkblue', borderColor: 'darkblue',   marginRight: 0, 
                                                      fontSize: '0.75rem',  // Smaller font size
                                                      padding: '4px 8px',   // Smaller padding
                                                      minWidth: 'auto',     // Removing the minimum width restriction
                                                 }} 
                                                        variant="outlined"
                                                        onClick={() => onAddNew ()  }
                                                >
                                                      New
                                                </Button>
                                          </Grid>
                                          
                                          <Grid  item  sx={{ padding: 0.3 }}  >
                                                <Button sx={{ backgroundColor: 'light',   color: 'darkblue',  borderColor: 'darkblue', 
                                                      fontSize: '0.75rem',  // Smaller font size
                                                      padding: '4px 8px',   // Smaller padding
                                                      minWidth: 'auto',     // Removing the minimum width restriction
                                                }}   
                                                        variant="outlined" 
                                                        onClick={() => onDelete(Profile.ID)}
                                                >
                                                      Del
                                                </Button>
                                          </Grid>

                                    </Grid>
                                                                        
                              </Grid>


                              

                               {/* Remark / Notes */}
                              {/* <Grid container direction="row" padding={.5} paddingLeft={1}  marginBottom='10px' item xs={12}  style={{borderRadius: 0,  align: 'center'}} sx={{ border: '2px dotted darkgreen; border-width: 3 1px 1px 0'}}  >
                                          
                                    <Grid container direction="row" alignItems="left"  item xs={4} marginLeft={1}  border={0}  marginBottom={2} marginTop={1} >
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, paddingTop: 1,  alignContent: 'center' }} >
                                                <span>Notes</span>
                                          </Grid> 
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3}} >
                                                <TextField name='Notes'  inputProps={{ style: { fontSize: ".8", height: '30px', width: '340px', padding: '0 10px',}, }}  size="medium"  multiline rows={3} autoComplete="off" variant="filled" value={values.Notes}  onChange={ onInputChange }  />
                                          </Grid>
                                    
                                    </Grid>
                                          
                              </Grid> */}

                              {/* Gateways listing */}

                              <Lookup List={List} setProfile={setProfile} />
                              


                              
                              
                        </Grid>

                              
                        
                  </Grid>   

            </Form> 

      )
 
 }


 const Lookup = ({ List, setProfile }) => {
      const [page, setPage] = useState(0);
      const [rowsPerPage, setRowsPerPage] = useState(10);
      const [order, setOrder] = useState('asc');
      const [orderBy, setOrderBy] = useState('');
    
      const handleRequestSort = (property) => {
        const isAsc = orderBy === property && order === 'asc';
        setOrder(isAsc ? 'desc' : 'asc');
        setOrderBy(property);
      };
    
      const handleChangePage = (event, newPage) => {
        setPage(newPage);
      };
    
      const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(+event.target.value);
        setPage(0);
      };
    
      const sortRows = (rows, comparator) => {
        const stabilizedRows = rows.map((el, index) => [el, index]);
        stabilizedRows.sort((a, b) => {
          const order = comparator(a[0], b[0]);
          if (order !== 0) return order;
          return a[1] - b[1];
        });
        return stabilizedRows.map((el) => el[0]);
      };
    
      const getComparator = (order, orderBy) => {
        return order === 'desc'
          ? (a, b) => (b[orderBy] < a[orderBy] ? -1 : 1)
          : (a, b) => (a[orderBy] < b[orderBy] ? -1 : 1);
      };
    
      const columns = [
        { id: 'ID', label: 'ID', minWidth: 100 },
        { id: 'Gateway', label: 'Gateway', minWidth: 110 },
        { id: 'Default', label: 'Default', minWidth: 170 },
        { id: 'Notes', label: 'Notes', minWidth: 170 },
      ];
    
      const rows = List;  // Source: from masterlist page
    
      return (
        <Paper sx={{ width: '100%', height: '100%', overflow: 'hidden' }}>
          <TableContainer sx={{ height: '34vh' }}>
            <Table stickyHeader aria-label="sticky table">
              <TableHead>
                <TableRow>
                  {columns.map((column) => (
                    <TableCell
                      key={column.id}
                      align={column.align}
                      style={{ minWidth: column.minWidth, cursor: 'pointer' }}
                      onClick={() => handleRequestSort(column.id)}
                    >
                      {column.label}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {sortRows(
                  rows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
                  getComparator(order, orderBy)
                ).map((row) => {
                  return (
                    <TableRow
                      hover
                      role="checkbox"
                      tabIndex={-1}
                      key={row.ID}
                      style={{ cursor: 'pointer' }}
                      onClick={() =>
                        setProfile((prev) => ({
                          ...prev,
                          ID: row.ID,
                          Gateway: row.Gateway,
                          Notes: row.Notes,
                        }))
                      }
                    >
                      {columns.map((column) => {
                        const value = row[column.id];
                        return (
                          <TableCell key={column.id} align={column.align}>
                            {column.format && typeof value === 'number'
                              ? column.format(value)
                              : value}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  );
                })}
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
    };
 
  

 
export default SMSSettings;

//  <TextField  InputLabelProps={{ shrink: true }} label="Lastname" placeholder='Enter Lastname' sx={{ width: '250px', height: '5px',}}/>
