import React, {useState, useEffect, useRef} from 'react';
import {useNavigate} from 'react-router-dom';



import { Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, 
         Button, Box,  Tab, Paper, TextField, 
         MenuItem, InputLabel,
         Checkbox,
         Grid, 
         FormGroup, 
         FormControl, FormLabel, RadioGroup as MUIRadioGroup, FormControlLabel, Radio, 
         ThemeProvider, useTheme, createTheme,Typography,
         TableContainer, Table, TableBody, TableHead, TableRow, TableCell
         
       } from '@mui/material';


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






// const MobileBasicConfiguration = ( {DialogStats}) => {

const MobileBasicConfiguration = () => {

      // alert (`DialogStats.isOpenDialog : ${JSON.stringify( DialogStats.isOpenDialog)}`)

      const navigate = useNavigate();

      const [Open, setOpen] = useState(true);    // const [Open, setOpen] = useState( DialogStats.isOpenDialog);
      
      const goBack = () => {
            if (window.history.length > 1) {
                  navigate(-1);
            } else {
                  navigate('/home'); // Fallback route
            }
      };


      function onCloseX(isXbutton) {
            setOpen(false); 
            goBack();
            // DialogStats.setOpenDialog(!DialogStats.isOpenDialog)
           
      }   
       





        return (
           //      <ThemeProvider theme = {theme} >
                       <Paper>
                             
                             <Dialog PaperProps={{ style: { borderRadius: 10 } }}
                                     open = {Open} 
                                     onCLose = {!Open} 
                                     fullwidth maxWidth = {'md'} 
                             >
                             <DialogTitle id='dialog-title'> Mobile Basic Configuration 
                             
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
                                   
                                     < BasicProfile /> 
                                   
                             </DialogContent>    

                             
                             <DialogActions sx={{marginTop: '0px', marginBottom: '5px', marginRight: '25px',}} >
                                   <Button autoFocus onClick={ () => setOpen(true) } sx={{backgroundColor: 'light', color: 'darkblue', borderColor: 'darkblue', }} variant='outlined'> Save </Button>    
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







 
const BasicProfile = () => {
      
   
      const [value, setValue] =  useState(0);
     
   const handleChange = (evt) => {
     
     setValue (evt.target.value);
     
   }
     
   

   return (
       
       <Box sx={{ borderBottom: 0, borderBottomWidth: '0px', borderColor: 'divider',  bgcolor: 'background.paper', width: '865px', height: '630px', }}   >
                
                 <TabContext value = { Number(value) } >
                  
                     <Box sx={{borderBottom: 4, borderColor: 'divider', width: '97%', marginLeft: '5px',  marginBottom: '-20px',   }}>
                          
                          <TabList
                               aria-label='Employee Profile'     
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
                              <Tab label='Basic' {...a11yProps(0)}  Value='0' style={{color: 'orange', fontSize: '12px', padding: 15, margin: 1, }} />
                              <Tab label='Advance' {...a11yProps(1)}  Value='1' style={{color: 'orange', fontSize: '12px', padding: 15, margin: 1, }} />
                              {/* <Tab label='Employee Rate'        {...a11yProps(2)}  Value='2' style={{color: 'orange', fontSize: '12px', padding: 15, margin: 1, }} />
                              <Tab label='Miscellaneous'        {...a11yProps(3)}  Value='3' style={{color: 'orange', fontSize: '12px', padding: 15, margin: 1, }} />
                              <Tab label='Attachment'           {...a11yProps(4)}  Value='4' style={{color: 'orange', fontSize: '12px', padding: 15, margin: 1, }} /> */}
                          </TabList>

                     </Box>
                     
                     <TabPanel value={0} >  
                         <Box border={4} color='gray' padding={1.5} sx={{ marginLeft: '-15px', }}  >
                        {/* <Box sx={{borderBottom: 4, borderColor: 'divider', width: '97%', marginLeft: '0',  marginBottom: '0',   }}> */}
                            <MobBasicConfig />  
                        </Box>
                     </TabPanel>
                     
                     <TabPanel value={1}>  
                        <Box border={4} color='gray' padding={1.5} sx={{ marginLeft: '-15px', }}  >
                            {/* <Advance />  */}
                        </Box>   
                     </TabPanel>
                     
                     {/* <TabPanel value={2}>  
                        <Box border={4} color='gray' padding={1.5} sx={{ marginLeft: '-15px', }}  >
                            <EmployeeRates />        
                        </Box>    
                     </TabPanel>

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


};

// ====================================================================================================================================================================================

const MobBasicConfig = () => {
   
   
   const [InitMobileBasicConfig, setInitMobileBasicConfig] = useState({
                 SIM_Mode:                  '',    // VALUES: Local, SIM Bank
                 API:                       '',    // VALUES: Disable, Old Version, New Version, AT, SMPP
                 Push_Event:                false,
                 Push_Method:               'email', // http, email
                 
                 Email:                     '',  // http, email
                 Email_Title:               '',  // http, email
                 Push_SMS:                  false,
                 Push_USSD:                 false,
                 Push_SMS_Result:           false,
                 Push_SMS_Deliever_Status:  false,
                 Push_Missed_Call:          false,
                 Push_Register_Status:      false,
                 Push_CDR:                  false,
                 Push_Device:               false,
                 Push_Abnormal:             false,
                 Advanced_Setting:          false,

                 USSD_Default_Encoding:     '',
                 GSM_Audio_Coding:          '',
                 VoLTE:                     'AUTO', // VALUES: AUTO, DISABLE, ENABLE
   });

   
   const {values, setValues, onInputChange} = useForm(InitMobileBasicConfig);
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
//                setInitMobileBasicConfig(res.data)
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

                 <Grid container direction="row" alignItems="flex-start" item xs={6} marginBottom={1.5}>
                       <Grid container direction="column" alignItems="flex-start" item xs={6}>
                           <H1>Settings</H1> 
                       </Grid>
                       {/* <Grid container direction="column" alignItems="flex-end" item xs={6}>
                           <CheckBox1 name='check' checked label='Active' onChange={ onInputChange } />    
                       </Grid> */}
                 </Grid>
                  
                 
                 <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                      <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                          <span>SIM Mode</span>
                      </Grid>
                      <Grid container direction="column" alignItems="flex-start" item xs={8}  sx={{ padding: .3 }} >
                             <Select
                                   name='SIM_Mode'
                                   // label='SIM_Mode'
                                   value={values.SIM_Mode} // {values.PosID === ''? 'Select Position': values.PosID  }
                                   onChange={onInputChange}
                                   options={ 
                                               [{id: 1, name: 'Local'}, {id:2, name: 'SIM Bank'}].map( (item, idx) => {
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
                          <span>API</span>
                      </Grid>
                    
                      <Grid container direction="column" alignItems="flex-start" item xs={8}  sx={{ padding: .3 }} >
                              <RadioGroup name =    'API'   label=    '' value=    {values.API}
                                          items =   { [ {'id': 'Disable', label: 'Disable'}, {'id': 'Old Version', label: 'Old Version'}, {'id': 'New Version', label: 'New Version'}, {'id': 'AT', label: 'AT'}, {'id': 'SMPP', label: 'SMPP'}] }
                                          onChange= {onInputChange}
                              
                              />
                        </Grid>
                 </Grid>
                 
                 <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                      <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                          <span>Push Event</span>
                      </Grid>
                       <Grid container direction="column" alignItems="flex-start" item xs={8} paddingLeft={1}>
                           <CheckBox1 name='Push_Event' checked label='' onChange={ onInputChange } />    
                       </Grid> 
                 </Grid>

                 {/* Push Event: Additional Settings */}
                 < Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                      <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                          <span>Push Method</span>
                      </Grid>
                      <Grid container direction="column" alignItems="flex-start" item xs={8}  sx={{ padding: .3 }} >
                             <Select
                                   name='Push_Method'
                                   // label='SIM_Mode'
                                   value={values.Push_Method} // {values.PosID === ''? 'Select Position': values.PosID  }
                                   onChange={onInputChange}
                                   options={ 
                                               [{id: 1, name: 'http'}, {id:2, name: 'email'}].map( (item, idx) => {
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
                            <span>Email</span>
                      </Grid>
                       <Grid container direction="column" alignItems="flex-start" item xs={8} paddingLeft={0}>
                           <TextField name='Email'   label=''    inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 10px',}, }}   size="medium" variant="filled" fullWidth required/>
                       </Grid> 
                 </Grid>
                 <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                      <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                            <span>Email Title</span>
                      </Grid>
                       <Grid container direction="column" alignItems="flex-start" item xs={8} paddingLeft={0}>
                           <TextField name='Email_Title'   label=''    inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 10px',}, }}   size="medium" variant="filled" fullWidth required/>
                       </Grid> 
                 </Grid>

                 <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                      <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                          <span>Push SMS</span>
                      </Grid>
                       <Grid container direction="column" alignItems="flex-start" item xs={8} paddingLeft={1}>
                           <CheckBox1 name='Push_SMS' checked label='' onChange={ onInputChange } />    
                       </Grid> 
                 </Grid>
                 <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                      <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                          <span>Push USSD</span>
                      </Grid>
                       <Grid container direction="column" alignItems="flex-start" item xs={8} paddingLeft={1}>
                           <CheckBox1 name='Push_USSD' checked label='' onChange={ onInputChange } />    
                       </Grid> 
                 </Grid>
                 <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                      <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                          <span>Push SMS Result</span>
                      </Grid>
                       <Grid container direction="column" alignItems="flex-start" item xs={8} paddingLeft={1}>
                           <CheckBox1 name='Push_SMS_Result' checked label='' onChange={ onInputChange } />    
                       </Grid> 
                 </Grid>
                 <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                      <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                          <span>Push SMS Deliever Status</span>
                      </Grid>
                       <Grid container direction="column" alignItems="flex-start" item xs={8} paddingLeft={1}>
                           <CheckBox1 name='Push_SMS_Deliever_Status' checked label='' onChange={ onInputChange } />    
                       </Grid> 
                 </Grid>
                 <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                      <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                          <span>Push Missed Call</span>
                      </Grid>
                       <Grid container direction="column" alignItems="flex-start" item xs={8} paddingLeft={1}>
                           <CheckBox1 name='Push_Missed_Call' checked label='' onChange={ onInputChange } />    
                       </Grid> 
                 </Grid>
                 <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                      <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                          <span>Push Register Status</span>
                      </Grid>
                       <Grid container direction="column" alignItems="flex-start" item xs={8} paddingLeft={1}>
                           <CheckBox1 name='Push_Register_Status' checked label='' onChange={ onInputChange } />    
                       </Grid> 
                 </Grid>
                 <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                      <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                          <span>Push CDR</span>
                      </Grid>
                       <Grid container direction="column" alignItems="flex-start" item xs={8} paddingLeft={1}>
                           <CheckBox1 name='Push_CDR' checked label='' onChange={ onInputChange } />    
                       </Grid> 
                 </Grid>
                 <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                      <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                          <span>Push Device</span>
                      </Grid>
                       <Grid container direction="column" alignItems="flex-start" item xs={8} paddingLeft={1}>
                           <CheckBox1 name='Push_Device' checked label='' onChange={ onInputChange } />    
                       </Grid> 
                 </Grid>
                 <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                      <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                          <span>Push Abnormal</span>
                      </Grid>
                       <Grid container direction="column" alignItems="flex-start" item xs={8} paddingLeft={1}>
                           <CheckBox1 name='Push_Abnormal' checked label='' onChange={ onInputChange } />    
                       </Grid> 
                 </Grid>
                 <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                      <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                          <span>Advanced Setting</span>
                      </Grid>
                       <Grid container direction="column" alignItems="flex-start" item xs={8} paddingLeft={1}>
                           <CheckBox1 name='Advanced_Setting' checked label='' onChange={ onInputChange } />    
                       </Grid> 
                 </Grid>
                 
                 <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                      <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                          <span>USSD Default Encoding</span>
                      </Grid>
                       <Grid container direction="column" alignItems="flex-start" item xs={8} paddingLeft={1}>
                           <CheckBox1 name='USSD_Default_Encoding' checked label='' onChange={ onInputChange } />    
                       </Grid> 
                 </Grid>

                 <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                      <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                          <span>GSM Audio Coding</span>
                      </Grid>
                       <Grid container direction="column" alignItems="flex-start" item xs={8} paddingLeft={1}>
                           <CheckBox1 name='GSM_Audio_Coding' checked label='' onChange={ onInputChange } />    
                       </Grid> 
                 </Grid>


                 <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                      <Grid container direction="column" alignItems="flex-start" item xs={4}  sx={{ padding: .3 }} >
                          <span>VoLTE</span>
                      </Grid>
                       <Grid container direction="column" alignItems="flex-start" item xs={8} paddingLeft={1}>
                           <CheckBox1 name='VoLTE' checked label='' onChange={ onInputChange } />    
                       </Grid> 
                 </Grid>

                 

                     {/* <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3 }} >
                       <TextField name='City' label='City'  inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }} size="medium" variant="filled" fullWidth required value={values.City} onChange={onInputChange}  />
                     </Grid> */}
               
                 
           </Grid>

           
            

                 
           
         </Grid>   
     </Form> 
  
   )

}



 const Advance = () => {
   
     const [initialValue, setInitialValue] = useState({
                   SIM_Mode:   '',
                   Lastname:     '',
                   Firstname:    '',
                   Middlename:   '',
                   Gender:       'Male',
                   Address:      '',
                   City:         '',
                   Birthdate:    new Date(),
                   Hiredate:     new Date(),
                   Status:       'Probationary',
                   CivilStatus:  'Single',
                   Payperiod:    'Semi-Monthly',
                   Department:   '',
                   Active:       true,
                   DeptID:       '',
                   StatusID:     '',
     });
 
      
     const {
              values, 
              setValues,
              onInputChange,
           } = useForm(initialValue);
 
 
 
     
 
     // use this to apply your own customized theme.
     const theme = createTheme({
            palette:  {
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
 
    
     return (
     
      <Form>
       
           <Grid container direction="column" alignItems="center" justifyContent ='center' item xs={12}  justify="space-between" >
               
                 <Grid container direction="column" item xs={6} alignItems="center"  justify="space-between"  padding-top padding-bottom paddingRight={1} border={0} >
                       <Grid container direction="row" alignItems="center" justifyContent="center" item xs={12} border={1} borderColor='gray' borderBottom={2} sx={{bgcolor: 'gray', borderTopLeftRadius: 5, borderTopRightRadius: 5, borderBottomLeftRadius: 5, borderBottomRightRadius: 5 }}  >  
                             <span><font color='white'>GOV'T IDs</font></span>
                       </Grid>
                       <Grid container direction="row" alignItems="center" justifyContent="center" item xs={12} marginLeft={1}  marginBottom={1} marginTop={1} >  
                       
                             <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginLeft={5}   >
                                   <Grid container direction="column" item xs={3}  alignItems="flex-start" sx={{ padding: 1, alignContent: 'left' }} >
                                         <span>TIN NUMBER</span>
                                   </Grid> 
                                   <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3}} >
                                         <TextField name='BasicRPM'   inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 8px',}, }}   size="medium" variant="outlined" fullWidth required/>
                                   </Grid> 
                             </Grid>
                             <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginLeft={5}>
                                   <Grid container direction="column" item xs={3}  alignItems="flex-start" sx={{ padding: 1, alignContent: 'left' }} >
                                         <span>SSS NUMBER</span>
                                   </Grid> 
                                   <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3}} >
                                         <TextField name='BasicRPD'   inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 8px',}, }}   size="medium" variant="outlined" fullWidth required/>
                                   </Grid> 
                             </Grid>
                             <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginLeft={5}>
                                   <Grid container direction="column" item xs={3}  alignItems="flex-start" sx={{ padding: 1, alignContent: 'left' }} >
                                         <span>PHILHEALTH NUMBER</span>
                                   </Grid> 
                                   <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3}} >
                                         <TextField name='BasicRPM'   inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 8px',}, }}   size="medium" variant="outlined" fullWidth required/>
                                   </Grid> 
                             </Grid>
                             <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between" marginLeft={5} >
                                   <Grid container direction="column" item xs={3}  alignItems="flex-start" sx={{ padding: 1, alignContent: 'left' }} >
                                         <span>PAG-IBIG NUMBER</span>
                                   </Grid> 
                                   <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3}} >
                                         <TextField name='BasicRPM'   inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 8px',}, }}   size="medium" variant="outlined" fullWidth required/>
                                   </Grid> 
                             </Grid>
                       </Grid>
                 </Grid>
                 
                 <Grid container direction="column" item xs={6} alignItems="center" justify="space-between"  padding-top padding-bottom  border={0} >
                     
                       <Grid container direction="row" alignItems="center" justifyContent="center" item xs={12} border={1} borderColor='gray' borderBottom={2} sx={{bgcolor: 'gray', borderTopLeftRadius: 5, borderTopRightRadius: 5, borderBottomLeftRadius: 5, borderBottomRightRadius: 5 }}  >  
                             <span><font color='white'>BANKS</font></span>
                       </Grid>
                       <Grid container direction="row" alignItems="center" justifyContent="center" item xs={12} marginLeft={1}   marginBottom={1} marginTop={1} >  
                             <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginLeft={5}   >
                                   <Grid container direction="column" item xs={3}  alignItems="flex-start" sx={{ padding: 1, alignContent: 'left' }} >
                                         <span>BANK NAME 1</span>
                                   </Grid> 
                                   <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3}} >
                                         <TextField name='BasicRPM'   inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 8px',}, }}   size="medium" variant="outlined" fullWidth required/>
                                   </Grid> 
                             </Grid>
                             <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginLeft={5}>
                                   <Grid container direction="column" item xs={3}  alignItems="flex-start" sx={{ padding: 1, alignContent: 'left' }} >
                                         <span>BANK ACCOUNT NUMBER</span>
                                   </Grid> 
                                   <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3}} >
                                         <TextField name='BasicRPD'   inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 8px',}, }}   size="medium" variant="outlined" fullWidth required/>
                                   </Grid> 
                             </Grid>
                             <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginLeft={5}>
                                   <Grid container direction="column" item xs={3}  alignItems="flex-start" sx={{ padding: 1, alignContent: 'left' }} >
                                         <span>BANK NAME 2</span>
                                   </Grid> 
                                   <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3}} >
                                         <TextField name='BasicRPM'   inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 8px',}, }}   size="medium" variant="outlined" fullWidth required/>
                                   </Grid> 
                             </Grid>
                             <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between" marginLeft={5} >
                                   <Grid container direction="column" item xs={3}  alignItems="flex-start" sx={{ padding: 1, alignContent: 'left' }} >
                                         <span>BANK ACCOUNT NUMBER</span>
                                   </Grid> 
                                   <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3}} >
                                         <TextField name='BasicRPM'   inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 8px',}, }}   size="medium" variant="outlined" fullWidth required/>
                                   </Grid> 
                             </Grid>
                       </Grid>
                 </Grid>     
              
           </Grid>   
           
           
           <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  >
                 <Grid container direction="row" alignItems="center" justifyContent="center" item xs={12} border={1} borderColor='gray' borderBottom={2} sx={{bgcolor: 'gray', borderTopLeftRadius: 5, borderTopRightRadius: 5, borderBottomLeftRadius: 5, borderBottomRightRadius: 5 }}  >  
                             <span><font color='white'>OTHER PERSONAL INFORMATION</font></span>
                 </Grid>

                 <Grid container direction="column" alignItems="flex-start" justifyContent ='left' item xs={6}  justify="space-between"  >

                       <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3}} >
                             <TextField name='ProvincialAddress'   label='Provincial Add.'    inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }}   size="medium" variant="filled" fullWidth />
                       </Grid> 
                       <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3}} >
                             <TextField name='City'   label='Zip Code'    inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }}   size="medium" variant="filled" fullWidth />
                       </Grid> 
                       <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3}} >
                             <TextField name='ZipCode'   label='Zip Code'    inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }}   size="medium" variant="filled" fullWidth />
                       </Grid> 
                       <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3}} >
                             <TextField name='Landline #'   label='Land line'    inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }}   size="medium" variant="filled" fullWidth />
                       </Grid> 
                       <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3}} >
                             <TextField name='Mobile'   label='Mobile'    inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }}   size="medium" variant="filled" fullWidth />
                       </Grid> 
                        
                       <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3}} >
                             <TextField name='EmailAddress'   label='Email Add.'    inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }}   size="medium" variant="filled" fullWidth />
                       </Grid> 
                       
                       <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3}} >
                             <DatePicker 
                                         name='Birthdate'
                                         label='Date of Birth'
                                         value={values.Birthdate} 
                                         onChange={onInputChange}
                             /> 
                       </Grid> 
                       <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3 }} >
                             <RadioGroup name=     'CivilStatus'   label=    'Civil Status' value=    {values.CivilStatus}
                                    items=    { [ {'id': 'Single', label: 'Single'}, {'id': 'Married', label: 'Married'}] }
                                    onChange= {onInputChange}
                       
                            /> 
                      </Grid>
                 </Grid> 

                 <Grid container direction="column" alignItems="flex-start" justifyContent ='left' item xs={6}  justify="space-between"  >
     
                       <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3}} >
                             <TextField name='EmergencyContactNum'   label='Emergency Contact#'    inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }}   size="medium" variant="filled" fullWidth />
                       </Grid> 
                       <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3}} >
                             <TextField name='EmergencyContactPerson'   label='Contact Person'    inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }}   size="medium" variant="filled" fullWidth />
                       </Grid> 
                       <Grid container direction="row" alignItems="center"  sx={{ padding: .3, marginTop: 1.5, border:0 }}  >
                           <TextField name='Memo' label='Memo' inputProps={{ style: { fontSize: "1rem", height: '220px', padding: '0 15px',}, }}  size="medium"  multiline rows={5} autoComplete="off" variant="filled" fullWidth />
                       </Grid>
                       
                 
                 </Grid> 
                
               
                 <Grid item xs={6} md={12}  >

                     {/* <DatePicker 
                            name='Birthdate'
                            label='Date of Birth'
                            value={values.Birthdate} 
                            onChange={onInputChange}
                      /> */}
                      
                     { 
                       // values.Birthdate
                      // alert('jeff nice!')
                     
                    

                    //  <DatePicker 
                        //     name='Birthdate'
                     //        label='Date of Birth'
                             // value={values.Birthdate}
                             // onChange={onInputChange}
                    //  />  
                 }  

                 </Grid>

                 {/* <Grid item xs={6} md={12}  >
                     
                    <DateTimePicker label='Select Data & Time' /> 
                 
                 </Grid>

                 <Grid item xs={6} md={12}  >
                      <DateTimePickerStaticLandscape  /> 
                 </Grid> */}
                 
             
           </Grid>


       </Form> 
    
     )
 
 }


  

 


export default MobileBasicConfiguration;

//  <TextField  InputLabelProps={{ shrink: true }} label="Lastname" placeholder='Enter Lastname' sx={{ width: '250px', height: '5px',}}/>
