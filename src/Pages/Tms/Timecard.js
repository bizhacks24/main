// Ref: https://stackoverflow.com/questions/37949981/call-child-method-from-parent
// import React, {useRef, forwardRef, useImperativeHandle} from 'react';

import React, {useState, useEffect, useRef, forwardRef, useImperativeHandle} from 'react';
import Axios from 'axios';
import { decode } from "base64-arraybuffer";
import dayjs from 'dayjs';

import { useDispatch, useSelector } from 'react-redux';

// import {Buffer} from 'buffer';

import styled from '@emotion/styled'

import {  Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, 
          Popover, Button, Box,  Tab, Paper, TextField, 
          MenuItem, InputLabel,
          Checkbox,
          Grid, 
          FormGroup, 
          FormControl, FormLabel, RadioGroup as MUIRadioGroup, FormControlLabel, Radio, 
          ThemeProvider, useTheme, createTheme,Typography,
          TableContainer, Table, TableBody, TableHead, TableRow, TableCell,
          Divider 
          
        } from '@mui/material';


import moment from 'moment';

import { styled as styledMui } from '@mui/material/styles';
import { tableCellClasses } from '@mui/material/TableCell';


import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';

import {TabContext, TabList,TabPanel} from '@mui/lab';
import Stack from '@mui/material/Stack';

// 


import FavoriteIcon from '@mui/icons-material/Favorite' ;
import { grey } from '@mui/material/colors';
import  {FileAttachment, LoadPic, StripDataImageinBase64, convertBase64toBlob, getDataBlob,getBlobFile } from '../../api/functions';
import Iconify from '../../components/iconify';

 // import Typography from 'src/theme/overrides/Typography';
 
 
import { useForm, Form,
          TxtField, 
          CheckBox as CheckBox1,
          DatePicker,TimePicker, 
          DateTimePicker, DateTimePickerStaticLandscape,
          Select, 
          RadioGroup
        } from '../../components/controls' 



import { fetchDepartments,  allDepartments, departmentData as DProfile, fetchStatus as fetchDeptStatus, doFetch as doFetchDept} from '../../features/hr/departmentsSlice';
import { fetchEmployees, allEmployees, fetchStatus as fetchEmpStatus, fetchProfile as fetchEProfile } from '../../features/hr/employeesSlice';
import { fetchProfile as fetchTimeProfile, data as dataTProfile,  addNewRecord, editRecord  } from '../../features/tms/timecardsSlice';



const controller = new AbortController(); // Create an AbortController 


  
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



const Timecard = ({data, setTProfile}) => {

      
     const dispatch = useDispatch(); 

     const [Mode, setMode]  = useState(data.Mode);
     const [Open, setOpen] = useState(true);
     
     
     // In order to gain access to the child component instance,
     // you need to assign it to a `ref`, so we call `useRef()` to get one
     const childProfile = useRef();
  
      
    
      // alert(`data ${JSON.stringify(data)}`)

      
      useEffect(() => {

            const handleEsc = (event) => {
                  
                  if (event.key === 'Escape') {
                        OnXButton()
                  }
            };

            document.addEventListener('keyup',  handleEsc, );

            // Plain Javascript
            // document.getElementsByTagName('imgPhoto')[0].addEventListener("click",  (event) => {
            //       console.log(event.target.src);
            // });

            return () => {
               document.removeEventListener('keyup', handleEsc);
            };

      }, []);


      


      
      // window.onload = function() {

      //       document.getElementById('imgPhoto').addEventListener('click',  (e) => {
            
      //             //   const img = document.createElement('img');
      //       //   img.setAttribute('src', 'http://blog.stackoverflow.com/wp-content/uploads/stackoverflow-logo-300.png');
      //       //   e.target.appendChild(img);
      //        alert ('nice')
            
      //       });
          
      //     };

          

      
      // document.addEventListener('keyup', (e) => {
      //       if (e.key === "Escape") { 
      //           // hide modal code
      //           // alert("Escape key pressed")
      //           OnXButton()
      //       }
      //   });
      


          
      function OnXButton() {
            setOpen(false); 
            // alert (`OnXButton:data ${JSON.stringify(data)}`)
            
            setTProfile( (prev) => {
                  // alert (`OnXButton:TProfle ${JSON.stringify(prev)}`)
                  return {...prev, ...data, Mode: ''}
            } ) 
      }   
      
     
      function setFocusToTextBox(id){
          
            // ref.current.focus();
            document.getElementById(id).focus();  // bad practice for accessing DOM Element directly !!!, but we allow it to do shortcuts accessing the child component's element directly!
      
      }

      function saveUploadImage (empID) {

            const formData = new FormData();
            console.log(' -------------  '  )
            console.log( document.getElementById('InputFilePhoto').files[0])
            console.log(' -------------  '  )
            
            formData.append('files', document.getElementById('InputFilePhoto').files[0] , empID )
            // formData.append('files', blob )
            
               
               
           //     // formData.append('PhotoBlob', blob)
               
           //   // console.log(`document.getElementById('InputFilePhoto').files[0] ${document.getElementById('InputFilePhoto').files[0]}`)
     
           //     // formData.append('File', blob )
               
               Axios.post ('/api-eportal/upload', formData)
                    .then ( res => {
                             if (res.data.Status === 'Success'){
                                   console.log('Succeeded!')
                             } else {
                                   console.log(`Failed! ${ JSON.stringify(res.data.Message)}`)
                             }
                          })
                    .catch( err => console.log(`catch err: ${err}`));
     
         }


      
      function OnSaveRecord (Mode = 'AddNewRecord', Btn = 'Save&New') {
             
            if (Btn === 'Save&New') {
                  // Save&New

                  if (Mode === 'AddNewRecord') { 
                  
                     dispatch ( addNewRecord (childProfile.current.getCurrent_Data()) )

                  }

                  if (Mode === 'EditRecord') { 
                    // alert(`${Mode} :: ${JSON.stringify(childProfile.current.getCurrent_Data())}`)
                     dispatch ( editRecord (childProfile.current.getCurrent_Data()) )
                        
                  }

                  
                 //  saveUploadImage(childProfile.current.getCurrent_Data().EmployeeID)

                  // Refocus - for data entry 
                 setMode ('AddNewRecord')
                 childProfile.current.initData() 
                 setFocusToTextBox ('EmployeeID');
    


            }      
            else {
                  // Save&Close

                  // alert (`Mode = 'AddNewRecord', Btn = 'Save&New', Mode: ${Mode} , Btn: ${Btn}}`)

                  setTProfile( (prev) => ({...prev, Mode: '', dataTProfile}) )

                  if (Mode === 'AddNewRecord') { 
                  
                       // alert(`${Mode} :: ${JSON.stringify(childProfile.current.getCurrent_Data())}`)
                       dispatch ( addNewRecord (childProfile.current.getCurrent_Data()) )

                  }

                  if (Mode === 'EditRecord') { 

                      dispatch ( editRecord (childProfile.current.getCurrent_Data()) )  

                  }
                  
                  // saveUploadImage(childProfile.current.getCurrent_Data().EmployeeID)
                  
                  OnXButton();
                  
                  

            }      

     }
      
   


      return (

            <Paper>
          
              <Dialog 
                  // PaperProps={{ style: { borderRadius: 10, minHeight: "85px", width: "auto" } }} 
                  // open={Open} 
                  // onClose={OnXButton} 
                  // fullWidth 
                  // maxWidth="sm"
                  open={Open}
                  onClose={OnXButton}
                  fullWidth
                  maxWidth="sm"
                  PaperProps={{
                  style: {
                        borderRadius: 10,
                        height: '620px', // or whatever fixed height you need
                        width: 'auto',
                        overflow: 'auto' // prevents scrollbars if content is too long
                  }
                  }}

               >

                
                {/* Dialog Title */}
                <DialogTitle id="dialog-title">
                        {`Timecard [ ${Mode === 'AddNewRecord' ? 'Add New Record' : 'Edit Record'} ]`}
                        <IconButton
                              aria-label="Close"
                              onClick={OnXButton}
                              sx={{
                                    position: 'absolute',
                                    right: 8,
                                    top: 8,
                                    color: (theme) => theme.palette.grey[500],
                                    }}
                              >
                                <CloseIcon />
                        </IconButton>
                </DialogTitle>
                
                {/* Dialog Content */}
                <DialogContent 
                              //   sx={{ height: 'auto', overflow: "hidden", minHeight: "50vh" }}
                              sx={{ 
                                    height: "auto", 
                                    overflow: "hidden", 
                                    minHeight: "566px",
                                    width: "100%", // Makes the content fully responsive
                                    maxWidth: "600px", // Restricts maximum width for better control
                                    margin: "0 auto", // Centers the content within the dialog
                              }}
                  >
                        <DialogContentText id="dialog-description">
                        {/* Placeholder for description */}
                        </DialogContentText>

                        <Profile ref={childProfile} data={data} /> 
                        
                  </DialogContent>

                {/* Vertical Bar Separator */}
                <Divider sx={{ marginTop: "10px", borderBottomWidth: "2px" }} />

          
                {/* Dialog Actions (Responsive Button Layout) */}
                <DialogActions
                        sx={{
                        display: "flex", // Enables horizontal alignment
                        justifyContent: "center", // Centers buttons horizontally
                        gap: "2px", // Adds spacing between buttons
                        padding: "10px",
                        flexWrap: "nowrap", // Prevents buttons from stacking on smaller screens
                        }}
                        >
                        <Button
                              autoFocus
                              onClick={() => OnSaveRecord(Mode, 'Save&New')}
                              sx={{
                                    minWidth: "120px",
                                    padding: "8px",
                                    borderColor: Mode === 'AddNewRecord' ? 'darkblue' : 'lightblue',
                              }}
                              variant="outlined"
                              disabled
                              >
                                     Save & New
                        </Button>

                        <Button
                              onClick={() => OnSaveRecord(Mode, 'Save&Close')}
                              sx={{
                                    minWidth: "120px",
                                    padding: "8px",
                                    borderColor: Mode === 'EditRecord' ? 'darkblue' : 'lightblue',
                              }}
                              variant="outlined"
                              >
                                     Save & Close
                        </Button>

                        <Button
                              onClick={() => OnXButton(true)}
                              sx={{
                                    minWidth: "120px",
                                    padding: "8px",
                                    borderColor: 'lightblue',
                              }}
                              variant="outlined"
                              >
                                     Cancel
                        </Button>
                </DialogActions>

              </Dialog>

            </Paper>
          );

};



// ====================================================================================================================================================================================

function a11yProps (index) {
    
    return {
          id:              `full-width-tab-${index}`,
         'aria-controls':  `full-width-tabpanel-${index}`,
    };
  }


// ====================================================================================================================================================================================




const Profile = forwardRef( ({data}, ref) => { 

      const dispatch = useDispatch();  
      
      const [value, setValue] =  useState(0);
      const [profileData, setProfileData] =  useState(data.dataTProfile);    
      

      const childEInfo = useRef();
      
     //  alert (`profileData: ${ JSON.stringify(profileData)}`)
     
      
      useEffect(() => {

            dispatch(doFetchDept('Idle'))
            
            if (data.Mode === 'AddNewRecord') {
                  // alert(`data.dataTProfile ${JSON.stringify(data)}`)   
                  // setProfileData(data.dataTProfile)
                  
                  dispatch(fetchEProfile(data?.dataTProfile?.EmployeeID || null))
                        .unwrap()
                        .then((res) => { 
                              console.log(`fetchTimeProfile ${JSON.stringify(res)}`)
                              console.log(`fetchTimeProfile:`, res)
                              setProfileData((prev)=> ({...prev, ...res,  LogDate: dayjs().format("MM/DD/YYYY"),  LogTime: dayjs().format("MM/DD/YYYY hh:mm A")}))
                              // setProfileData((prev)=> ({
                              //            ...prev, 
                              //            ...Object.fromEntries(
                              //               Object.entries(res).filter( ([key]) => ["EmployeeID","EnrollNo","StatusID","DeptID"].includes(key)) )
                              // }))
                              // console.log(`fetchTimeProfile:profileData`, profileData)
                        })   

            } else { 
                  
                   dispatch(fetchTimeProfile(data?.dataTProfile?.TRID || null))
                        .unwrap()
                        .then((res) => { 
                              console.log(`fetchTimeProfile ${JSON.stringify(res)}`)
                              console.log(`fetchTimeProfile:`, res)
                              setProfileData((prev)=> ({...prev, ...res}))
                        })      
            }

      }, []);      


    
      // // Departments
      const fDeptStatus  = useSelector (fetchDeptStatus);

      useEffect ( () => {

            if (fDeptStatus === 'Idle') {
                dispatch ( fetchDepartments ({UserRecordLevelRights: [], setfetchProgressValue: () => {}, signal: controller.signal}));
            }
            
            // return () => {
            //        if (fDeptStatus === 'Loading') {    
            //          controller.abort(); // Abort the fetch request when the component unmounts
            //         } 
            // }

      }, [fDeptStatus, dispatch])  // [fDeptStatus, dispatch]

      
      // // Employees
      const fEmpStatus  = useSelector (fetchEmpStatus);

      useEffect ( () => {

            if (fEmpStatus === 'Idle') {
                  dispatch ( fetchEmployees({Status: 'Active', UserRecordLevelRights: [], setfetchProgressValue: ()=>{}, signal: controller.signal}) );
            }
            
            // return () => {
            //       if (fEmpStatus === 'Loading') {    
            //          controller.abort(); // Abort the fetch request when the component unmounts
            //       } 
            // }

      }, [fEmpStatus, dispatch])  

    
    const handleChange = (evt) => {
      
      setValue (evt.target.value);
      
    }
      

   
    useImperativeHandle(ref, () => ({
        
        initData() {
           
           setProfileData(dataTProfile)
         
        },

        
        
        getCurrent_Data() {
          
             // console.log (`profileData ${ JSON.stringify( {...profileData, Photo: document.getElementById('imgPhoto').src   }) }`)           
           
             return {...profileData};

        },
        
        
        getEInformation() {
            return childEInfo.current.getPhotoBlob()
            
        }, 

       
   
        
        
    }) ) ;


      



    return (
        
      //  <Box sx={{ borderBottom: 1, borderBottomWidth: '8px', borderColor: 'divider',  bgcolor: 'background.paper', width: '565px', height: '615px', }}   >
      <Box 
            sx={{
                  // borderBottom: 1,
                  // borderBottomWidth: '8px',
                  // borderColor: 'divider',
                  bgcolor: 'background.paper',
                  width: '100%', /* Makes it flexible within its parent */
                  minWidth: '105%', /* Ensures it doesn’t exceed its intended size */
                  height: 'auto', /* Allows it to expand/shrink as needed */
                  minHeight: '50vh', /* Provides a baseline height */
                  padding: '1px', /* Adds responsive spacing */
                  display: 'flex', /* Enables flexible content alignment */
                  flexDirection: 'column', /* Stacks content neatly */
                  marginRight: '5px', /* Ensures responsiveness */
            }}
      >
                
                  <TabContext value = { Number(value) } >
                      {/* <Box sx={{borderBottom: 0, borderColor: 'divider', width: '97%', marginLeft: '8px',  marginBottom: '-23px',   }}> */}
                      <Box   
                              sx={{
                                    borderBottom: 4,
                                    borderColor: 'divider',
                                    width: '96%', /* Fully responsive width */
                                    maxWidth: '100%', /* Keeps it within parent boundaries */
                                    // marginLeft: 'auto', /* Centers dynamically */
                                    marginRight: '5px', /* Ensures responsiveness */
                                    marginBottom: '-23px',
                                    padding: '1px', /* Adds consistency */
                                    display: 'flex', /* Enables responsive layout */
                                    flexDirection: 'column', /* Keeps content aligned neatly */
                                    overflowY: "hidden", // Enables vertical scrolling when content exceeds height
                                    maxHeight: "96vh", // Triggers scrollbar when content overflows
                                    maxWidth: "100%", // Triggers scrollbar when content overflows


                              }}
                        >
                           
                           <TabList
                                aria-label='Data Entry'     
                                onClick={ handleChange }
                                indicatorColor="secondary"
                                TabIndicatorProps={{ sx: {backgroundColor: 'orange', height: 5} }}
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
                               <Tab label='Data Entry' {...a11yProps(0)}  Value='0' 
                                    style={{color: 'orange', fontSize: '12px', paddingLeft: 38, paddingRight: 38, paddingTop: 2, paddingBottom: 2,  margin: 0, }} 
                               />
                               
                           </TabList>

                      </Box>
                      
                      <TabPanel value={0}
                                sx={{
                                    display: "flex",
                                    flexDirection: "column",
                                    alignItems: "flex-start", // Ensures everything aligns to the left
                                    justifyContent: "flex-start", // Keeps vertical alignment consistent
                                    paddingLeft: "0px", // Removes any unintended extra padding
                                }}
                      >
                              <Box className="scroll-box"  
                                   style={{ overflow: "auto", width:"100%", maxWidth: "1200px",  margin: "0 auto", maxHeight: "60vh", '-webkit-overflow-scrolling': "touch" }}

                              
                                   border={2}
                                   borderColor="divider"
                                   width="100%"
                                   height="auto"
                                   padding={2}

                                   sx={{
                                     maxWidth: "1200px",
                                     minHeight: "60vh",
                                     display: "flex",
                                     flexDirection: "row", // Changed to row to align items horizontally
                                     alignItems: "flex-start",
                                     justifyContent: "space-between", // Ensures separation between items
                                     margin: "0 auto",
                                     overflow: "auto",
                                   }}
                                 
                                    >
                                    <DataEntry
                                          ref={childEInfo}
                                          profileData={profileData}
                                          setProfileData={setProfileData}
                                          sx={{
                                                width: "100%",
                                                maxWidth: "900px",
                                                flexGrow: 1,
                                                overflowX: "auto",
                                                whiteSpace: "nowrap",
                                              }}
                                          
                                            
                                          
                                          />
                              </Box>

                      </TabPanel>
                      
                      
                  </TabContext>   

                                    
              
            </Box>

          )

} )


 // ====================================================================================================================================================================================
 
 const DataEntry = forwardRef( ({profileData, setProfileData}, ref ) => {
    
     const imgPhotoRef = useRef();
      
     
     const fDepartments  = useSelector (allDepartments);
     const fEmployees  = useSelector (allEmployees);
     const [isDisabled, setIsDisabled] = useState(true); // configurable pwedeng mangaling sa User-Privileges. 
     

   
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

    

   
      const inputOpenFileRef = React.createRef()

      // const showOpenFileDlg = () => {
           
      //       inputOpenFileRef.current.click()
           
      //       console.log (` inputOpenFileRef.current.value ${inputOpenFileRef.current.value}`);
          
      // }
      
//       function getImgFileBase64(inputElementID) {
            
//             const files = document.getElementById(inputElementID).files;
            
//             let fileBase64 = null;
 
//              if (files.length > 0) {
                 
//                    const reader = new FileReader();
                         
//                    reader.readAsDataURL(files[0]);
//                    // reader.readAsText(files[0], 'UTF-8');
 
//                    reader.onload = function () { 
                         
//                           fileBase64  =  reader.result;   
                         
//                          if ( fileBase64.length > 0 ) {
                              
//                               const myBlob = convertBase64toBlob(fileBase64) // decode(fileBase64);
//                               console.log(`myBlob ${myBlob}`)
//                               console.log(` URL.createObjectURL(myBlob) ${  URL.createObjectURL(myBlob) }`)
 
//                               setProfileData({...profileData, Photo: myBlob})
 
                              
                              
//                          }  
 
 
                        
//                    };
 
//                    reader.onerror = function (error) { 
//                          console.log('Error: ', error); 
//                    };
//              }
 
//              return fileBase64;
//      } 

    
      useImperativeHandle(ref, () => ({

            getPhotoBlob() {
                  
                  return alert('for future use')
      
            },

         
  
    }) )  ;
          
    
    
    


 return (
    
      <Form noValidate autoComplete='off' >
    
            <Grid container direction="row" item xs={12} alignItems="flex-start" justify="space-between"  padding-top padding-bottom padding={.5}>
      
                        {/* transferred code */}
                        <Grid container direction="rows" item xs={12} alignItems="flex-start" justify="space-between"  padding-top padding-bottom >

                              <Grid container direction="column" item xs={12} alignItems="flex-start" justify="space-between"  padding-top padding-bottom >

                                    {/* <hr width="100%" color='gray'/> */}
                                    
                                          <Grid container direction="column" alignItems="flex-start" item xs={12}>
                                                <Grid container direction="column" alignItems="flex-start" item xs={12}>
                                                     <h5 style={{color: "#0099ff"}}> TRID: {profileData?.TRID || '***'}</h5> 
                                                </Grid>
                                          </Grid>
                                    
                                    {/* 
                                          =================================================================================================================================================================  
                                          Department list 
                                          =================================================================================================================================================================
                                    */}
                                    <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3 }} border={0} >
                                                
                                                { 
                                                            <Select
                                                                  name='DeptID'
                                                                  label='Departments'
                                                                  value = {profileData?.DeptID}
                                                                  onChange={ (evt) => setProfileData ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) }
                                                                  options={ 
                                                                        fDepartments.map( (item, idx) => {
                                                                                          return {id: item.DeptID, name: item.Department}
                                                                                    } )
                                                                        
                                                                        }
                                                                  variant="filled"
                                                                  // style={ {val: { width: '100%', height: 31, fontSize: "1rem", padding: 0 }, label: 'customized', disabled: false} }
                                                                  style={ {label: 'customized', val: { width: '488px', height: 31, fontSize: "1rem", padding: 0 }, disabled: isDisabled} }
                                                                  
                                                            /> 
                                                
                                                }

                                    </Grid>
                                    
                                          {/* 
                                          =================================================================================================================================================================  
                                          Employees list 
                                          =================================================================================================================================================================
                                    */}

                                    <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3 }}  >
                                          
                                          { 
                                                      <Select
                                                            name='EmployeeID'
                                                            label='Employees'
                                                            value = {profileData?.EmployeeID || 'SOSA'}
                                                            onChange={ (evt) => setProfileData ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) }
                                                            options={ 
                                                                  fEmployees.map( (item, idx) => {
                                                                                    return {id: item.EmployeeID, name: item.Fullname}
                                                                              } )
                                                                  
                                                                  }
                                                            variant="filled"
                                                            style={ { label: 'customized', val: { width: '488px', height: 31, fontSize: "1rem", padding: 0 }, disabled: isDisabled } }
                                                      /> 
                                          
                                          }

                                    </Grid>
                              
                              </Grid>

                              {/* <Grid container direction="column" item xs={4} alignItems="flex-start" justify="space-between"  paddingLeft='10' padding-top padding-bottom marginTop={1} marginBottom={3}>

                                    <img id='imgPhoto' 
                                          src = { Boolean(profileData?.Photo) && ( profileData?.Photo instanceof Blob ? URL.createObjectURL(profileData?.Photo) : LoadPic("data:image/png;base64, ", profileData.Photo) )  }
                                          alt="Employee Photos" 
                                          align='center' 
                                          width={160} height={180} 
                                          style={{ cursor: 'pointer', borderRadius: '3%', border: "2px dashed  #808080", margin: "0px" }} 
                                          border='1'
                                    />
                                
                              </Grid>       */}

                        </Grid>
                        

                        {  /* 
                        ======================================================================================================================================================================== 
                                                                                                            DATA
                        ======================================================================================================================================================================== 
                        */
                        }
                        
                        
                        <Grid container direction="row" alignItems="flex-start" item xs={12} >
                              
                              {/* <Grid container direction="row" alignItems="flex-start" item xs={12} border={3}> </Grid> */}
                              <br/><br/>
                              <Grid container direction="column" alignItems="flex-start" item xs={12} border= {0} backgroundColor="#0099ff" >
                                  {/* <h3 style={{color: "#000000"}}> Data </h3>  */}
                                  <span style={{color: "#000000"}} > &nbsp; <b>Data</b> </span> 
                              </Grid>
                              
                              <span>Select Date & Time</span>
                        </Grid>
                        
                        <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginLeft={2}   >
                        
                              <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: 0, alignContent: 'left' }} >
                                    <Grid container direction="column" item xs={1.5}  alignItems="flex-start" sx={{ padding: 1, alignContent: 'left' }} >
                                          <span>Date From</span>
                                    </Grid> 
                                    <Grid container direction="column" alignItems="left"  item xs={4} marginLeft={1}  border={0} marginBottom={.5} marginTop={.5} >
                                          <DatePicker 
                                                      name     = 'DateFrom'
                                                      label    = ''
                                                      value    = { profileData?.LogDate } 
                                                      onChange = { (evt) => setProfileData ( (prev) => ({...prev, [evt.target.name]: evt.target.value })) }  
                                                      
                                          /> 
                                    </Grid>
                                    <Grid container direction="column" item xs={1}  alignItems="flex-start" sx={{ padding: 1, alignContent: 'left' }} >
                                          <span>Date To</span>
                                    </Grid> 
                                    <Grid container direction="column" alignItems="left"  item xs={4} marginLeft={1}  border={0} marginBottom={0} marginTop={.5} >
                                          <DatePicker 
                                                      name     = 'DateTo'
                                                      label    = ''
                                                      value    = { profileData?.LogDate } 
                                                      onChange = { (evt) => setProfileData ( (prev) => ({...prev, [evt.target.name]: evt.target.value })) }  
                                                      
                                          /> 
                                    </Grid>
                              </Grid>      
                                    
                              <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: 0, alignContent: 'left' }} >

                                    <Grid container direction="column" item xs={1.5}  alignItems="flex-start" sx={{ padding: 1, alignContent: 'left' }} >
                                          <span>Log-Time</span>
                                    </Grid> 
                                    <Grid container direction="column" alignItems="left"  item xs={4} marginLeft={1}  border={0} marginBottom={1} marginTop={0} >
                                          {
                                                // alert(`profileData?.LogTime ${profileData?.LogTime}`)
                                          }
                                          {/* <TimePicker
                                                name     = "LogTime"
                                                label    = ""
                                                // value    = { profileData?.LogTime ? moment(profileData.LogTime, "MM/DD/YYYY hh:mm A"): null }
                                               // value    = { profileData?.LogTime ? new Date(moment(profileData.LogTime, "hh:mm A")): '12:00' }
                                               // value = { profileData?.LogTime ? new Date(moment(profileData.LogTime, "hh:mm A")) : '12:00' }
                                               // value = { profileData?.LogTime ? moment(profileData.LogTime, "hh:mm A").toDate() : new Date().setHours(12, 0)}
                                               // value = { profileData?.LogTime ? dayjs(profileData.LogTime, "hh:mm A") : dayjs().hour(12).minute(0) }
                                               value = { profileData?.LogTime ? dayjs(profileData.LogTime, "hh:mm A") : dayjs().hour(12).minute(0) }

                                             //  onChange = { (evt) => setProfileData ( (prev) => ({...prev, [evt.target.name]: evt.target.value })) }  
                                             // onChange={(newValue) => setProfileData(prev => ({ ...prev, LogTime: newValue.format("hh:mm A") }))}
                                             onChange={(newValue) => setProfileData(prev => ({ ...prev, LogTime: newValue.format("hh:mm A") }))}
                                          /> */}



                                          <TimePicker
                                                name     = "LogTime"
                                                label    = ""
                                                // value = { profileData?.LogTime ? dayjs(profileData.LogTime, "MM/DD/YYYY hh:mm A") : dayjs().hour(12).minute(0).format("MM/DD/YYYY hh:mm A") }
                                                value={
                                                      profileData?.LogTime && dayjs(profileData.LogTime, "MM/DD/YYYY hh:mm A").isValid()
                                                        ? dayjs(profileData.LogTime, "MM/DD/YYYY hh:mm A")
                                                        : dayjs().format("MM/DD/YYYY hh:mm A") // Default fallback time
                                                    }
                                                  
                                                onChange = { (evt) => setProfileData ( (prev) => ({...prev, [evt.target.name]: evt.target.value })) }  
                                          />
                                          

                                         
                                    </Grid>      
                              </Grid>      

                        </Grid>

                        
                        
                        {/* <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                        <Grid container direction="column" alignItems="flex-start" item xs={6}  sx={{ padding: .3 }} >
                              <TextField id='EmployeeID' name='EmployeeID' label='Employee ID' inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }}  value={profileData.EmployeeID } onChange={ (evt) => setProfileData ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )   } size="medium"  variant="filled" color='secondary'  required  />  
                        </Grid>
                        <Grid container direction="column" alignItems="flex-start" item xs={6}  sx={{ padding: .3 }} >
                              <TextField name='EnrollNo' label='EnrollNo' inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }}  value={profileData.EnrollNo } onChange={ (evt) => setProfileData ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )   } size="medium"  variant="filled" color='secondary'  />  
                        </Grid>
                        </Grid>


                        <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  >
                        <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3}} >
                              <TextField name='Lastname'   label='Lastname'    inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }}  value={profileData.Lastname} onChange={ (evt) => setProfileData ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  }  size="medium" variant="filled" fullWidth required/>
                        </Grid> 
                        <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3 }} >
                              <TextField name='Firstname'  label='Firstname'   inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }}  value={profileData.Firstname} onChange={ (evt) => setProfileData ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) } size="medium" variant="filled" fullWidth required/>
                        </Grid> 
                        <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3 }} >
                              <TextField name='Middlename' label='Middlename'  inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }} value={profileData.Middlename} onChange={ (evt) => setProfileData ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  } size="medium" variant="filled" fullWidth required/>
                        </Grid>
                        <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3}} >
                              <TextField name='Address'      label='Address'   inputProps={{ style: { fontSize: "1rem", height: '35px', padding: '0 70px',}, }}  size="medium"  multiline rows={2} autoComplete="off" variant="filled" value={profileData.Address} onChange={  (evt) => setProfileData ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  } fullWidth/>
                        </Grid>
                        <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3 }} >
                              <TextField name='City' label='City'  inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }} size="medium" variant="filled" fullWidth required value={profileData.City} onChange={ (evt) => setProfileData ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  }  />
                        </Grid>
                        <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3 }} >
                              <RadioGroup name=     'Gender'   label=    'Gender' value=    {profileData.Gender}
                                          items=    { [ {'id': 'Male', label: 'Male'}, {'id': 'Female', label: 'Female'}] }
                                          onChange= {  (evt) => setProfileData ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  }
                              
                              />
                        </Grid>

            

                        

                        <br /> <br /><br />
                        */}

                         {/* <hr width="100%" color='gray' style={{ height: '2px', 'background-color': '#ff0000', 'border-bottom': '3px dotted grey', display: 'block' }} />  */}
                        
                        <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3}} >
                              <TextField name='Notes'  label='Notes'   inputProps={{ style: { fontSize: "1rem", height: '20px', padding: '0 0px',}, }}  size="medium"  multiline rows={4} autoComplete="off" variant="filled" value={profileData?.Notes} onChange={ (evt) => setProfileData ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) } fullWidth/>
                        </Grid> 

                        
                        
            </Grid>

          
      </Form> 
   
 )

} );




 



export default Timecard;

//  <TextField  InputLabelProps={{ shrink: true }} label="Lastname" placeholder='Enter Lastname' sx={{ width: '250px', height: '5px',}}/>
