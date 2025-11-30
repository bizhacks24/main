// Ref: https://stackoverflow.com/questions/37949981/call-child-method-from-parent
// import React, {useRef, forwardRef, useImperativeHandle} from 'react';

import React, {useState, useEffect, useRef, forwardRef, useImperativeHandle,useMemo, useCallback} from 'react';
import {useNavigate} from 'react-router-dom'; 
import Axios from 'axios';
import { decode } from "base64-arraybuffer";

import { useDispatch, useSelector } from 'react-redux';
// import { FormDisabledProvider, useFormDisabled } from '../../components/forms/formDisabledContext';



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

          useMediaQuery,
          
        } from '@mui/material';

import EditNoteIcon from '@mui/icons-material/EditNote';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';


import moment from 'moment';

import { styled as styledMui } from '@mui/material/styles';
import { tableCellClasses } from '@mui/material/TableCell';


import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';

import {TabContext, TabList,TabPanel} from '@mui/lab';
import Stack from '@mui/material/Stack';

// 


import FavoriteIcon from '@mui/icons-material/Favorite' ;
import  {ModalDisplay, FileAttachment, LoadPic, StripDataImageinBase64, convertBase64toBlob, getDataBlob,getBlobFile, IDGenerator } from '../../api/functions';
import Iconify from '../../components/iconify';

 // import Typography from 'src/theme/overrides/Typography';
 
 
import { useForm, Form,
          TxtField, 
          CheckBox as CheckBox1,
          DatePicker, 
          DateTimePicker, DateTimePickerStaticLandscape,
          Select, 
          RadioGroup
        } from '../../components/controls' 

import PhotoX from "./Photo/Laura.jpg";  // launch-101.png
import {MyDocument}  from "../../api/generatePdf" ;


import {validateformEProfile} from "../../api/func_validations";

import { fetchEmployees, allEmployees, data as dataProfile, fetchProfile, employeeData, setEmployee, setCurrentID, getNewID, fetchStatus, fetchProfStatus, doProfileFetch, addNewRecord, editRecord } from '../../features/hr/employeesSlice';

import { fetchDepartments, allDepartments, fetchStatus as fetchDeptStatus } from '../../features/hr/departmentsSlice';
import { getAllStatus, allStatus, fetchStatus as fetchStatStatus } from '../../features/hr/statusesSlice';
import { getAllPositions, allPositions, fetchStatus as fetchPosStatus } from '../../features/hr/positionsSlice';
import { getAllShifts, allShifts, fetchStatus as fetchShfStatus } from '../../features/hr/shiftsSlice';
import { getAllSeparationCodes, allSeparationCodes, fetchStatus as fetchSepaStatus } from '../../features/hr/separationCodesSlice';


// import fs from 'fs';
  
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



// ====================================================================================================================================================================================

const EmpProfile = ({eProfile, eMode, UserRecordLevelRights}) => {

     const dispatch = useDispatch();
     const navigate = useNavigate();

    

     // FIX 1: Add the declaration for the child component ref
    const childEProfile = useRef();
    
    // FIX 2: Ensure the useState hook for Mode and setMode is present
    const [Mode, setMode] = useState(eMode);

     // --- State Management ---
     const [Open, setOpen] = useState(true);
     const [validatePdfReport, setValidatePdfReport] = useState({ fields: [], validateReport: false });
     const [isGenerateNewID, setGenerateNewID] = useState(false);
    
     
     // Ref for child component (keep this if you need to call methods imperatively)
     const childEProfileRef = useRef(); 

     // --- Redux Selectors ---
     const fStatus = useSelector(fetchProfStatus); 
     const tmpData = useSelector(employeeData); 
    
     // --- Derived State/Props (Cleaner Data Handling) ---
     // Calculate CompanyID once based on rights
     const userCompanyID = useMemo(() => {
        if (Mode === 'AddNewRecord' && UserRecordLevelRights.isRecordLevelRightsAccess) {
            const companyID = UserRecordLevelRights[0]?.CompanyID;
            return (companyID !== undefined && companyID !== '') ? companyID : '';
        }
        return '';
     }, [Mode, UserRecordLevelRights]);

     // Profile state synchronization: Use Redux data when successful, otherwise use initial/default data
     const [Profile, setProfile] = useState(() => ({
        ...dataProfile, // Assuming dataProfile is a default/initial state object
        CompanyID: userCompanyID,
        ...eProfile // Initial profile data passed via props
     }));

      // Effect to update local Profile state when Redux data changes
      useEffect(() => {
        if (fStatus === 'Succeeded' && tmpData) {
            // Merge fetched Redux data with any local state needed (like CompanyID)
            setProfile(prev => ({ 
                ...prev, 
                ...tmpData, 
                CompanyID: userCompanyID 
            })); 
        }
      }, [fStatus, tmpData, userCompanyID]);


      // --- Data Fetching and Initialization Effect --- 
      useEffect(() => {
      // -----------------------------------------------------------
      // 1. ADD NEW RECORD Logic (Generate New ID)
      // -----------------------------------------------------------
      if (Mode === 'AddNewRecord') {
            if (Boolean(UserRecordLevelRights.isRecordLevelRightsAccess) === true) {
                  
                  // userCompanyID is now calculated using useMemo at the top of the component
                  // We use the derived value 'userCompanyID' here instead of calculating it again.
                  if (userCompanyID) {
                  dispatch(getNewID({ AreaCode: userCompanyID.substring(0, 2) }));
                  setGenerateNewID(false);
                  }
            } else {
                  // No single CompanyID found, requires user selection
                  setGenerateNewID(true);
                  setProfile({ ...dataProfile }); // Reset profile for new entry
            }
            
      // -----------------------------------------------------------
      // 2. EDIT RECORD Logic (Fetch Existing Profile)
      // -----------------------------------------------------------
      } else if (Mode === 'EditRecord') { 
            
            if (fStatus === 'Idle' || fStatus === 'Failed') {
                  // Use the combined EmployeeID logic we agreed upon
                  const employeeIdToFetch = (typeof eProfile.EmployeeID !== 'undefined') ? eProfile.EmployeeID : tmpData.Profile.EmployeeID;
                  
                  if (employeeIdToFetch) {
                     dispatch(fetchProfile({ Id: employeeIdToFetch }));
                  }
            }
      }
      
      // Dependencies: Mode determines the action; fStatus prevents continuous refetching.
      }, [Mode, fStatus, eProfile?.EmployeeID, userCompanyID, dispatch, UserRecordLevelRights, tmpData?.Profile?.EmployeeID]);

      console.log("Mode", Mode )
      console.log("fStatus", fStatus )
      console.log("Profile", Profile)
      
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
            

            // Plain Javascript
            // document.getElementsByTagName('imgPhoto')[0].addEventListener("click",  (event) => {
            //       console.log(event.target.src);
            // });
    


            return () => {
                 document.removeEventListener('keyup', handleEsc);
                 document.removeEventListener('keydown', handleEnterButton);
            };

      }, []);


      // Use useCallback for stability
      const goBack = useCallback(() => {
            if (window.history.length > 1) {
                  navigate(-1);
            } else {
                  navigate('/home'); 
            }
      }, [navigate]);
      
      // Use useCallback for stability
      const OnXButton = useCallback(() => {
            setOpen(false); 
            goBack(); // Use the memoized goBack
      }, [goBack]);

      // Use useCallback for stability
      const setFocusToTextBox = useCallback((id) => {
            const input = document.getElementById(id);
            if (input) {
                  input.focus();
            } else {
                  console.warn(`No element found with ID: ${id}`);
            }
      }, []);

      // --- Keyboard Effect ---
      useEffect(() => {
            const handleEsc = (event) => {
                  if (event.key === 'Escape') {
                  OnXButton();
                  }
            };

            // Simplified Enter key handler (Keep it for now, but consider accessibility libraries)
            const handleEnterButton = (event) => {
                  if (event.keyCode === 13) {
                  event.preventDefault();

                  const allElements = document.querySelectorAll('[tabindex], button, input, select, textarea');
                  const currentNode = event.target;
                  const currentIndex = [...allElements].findIndex(el => currentNode.isEqualNode(el));

                  const targetIndex = (currentIndex + 1) % allElements.length;
                  allElements[targetIndex]?.focus(); 
                  }
            };

            document.addEventListener('keyup', handleEsc);
            document.addEventListener('keydown', handleEnterButton);
            
            return () => {
                  document.removeEventListener('keyup', handleEsc);
                  document.removeEventListener('keydown', handleEnterButton);
            };
      }, [OnXButton]); // Dependency on memoized OnXButton




      const saveUploadImage = async (empID) => {

            const formData = new FormData();
            
            // const datBlob = await document.getElementById('InputFilePhoto').files[0]
            const fileInput = document.getElementById('InputFilePhoto');
            const datBlob = fileInput?.files?.[0];


            console.log(' ------blob-------  '  )
            console.log(datBlob)
            console.log(' ------blob-------  '  )
            
           
            // formData.append('files', document.getElementById('InputFilePhoto').files[0] , empID )
            if (!datBlob || !(datBlob instanceof Blob)) {
               console.error("❌ Invalid Employee photo file.");
               return;
            }
            

           // //  const Blob = datBlob  //  datBlob instanceof Blob ? URL.createObjectURL(datBlob) : LoadPic("data:image/png;base64, ", datBlob)  

            formData.append('files',  datBlob , empID )
               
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
          
            // alert (`Mode === ${Mode} -- ${JSON.stringify(childEProfile.current.getCurrent_Data())}`)

            if (Btn === 'Save&New') {
                  // Save&New

                  if (Mode === 'AddNewRecord') { 
                  
                     dispatch ( addNewRecord (childEProfile.current.getCurrent_Data()) )

                  }
  
                  if (Mode === 'EditRecord') { 
                   
                     dispatch ( editRecord (childEProfile.current.getCurrent_Data()) )
                        
                  }

                  
                  saveUploadImage(childEProfile.current.getCurrent_Id());
                  
                  setMode ('AddNewRecord')

                  setFocusToTextBox ('EmployeeID');
                

            } else {
                  // Save&Close

                  if (Mode === 'AddNewRecord') { 
                  
                      dispatch ( addNewRecord (childEProfile.current.getCurrent_Data()) )

                  }

                  if (Mode === 'EditRecord') { 
                      // alert (`Edit Record --- ${JSON.stringify(childEProfile.current.getCurrent_Data())}`)
                      dispatch ( editRecord (childEProfile.current.getCurrent_Data()) )  

                  }
                  
                  // saveUploadImage(childEProfile.current.getCurrent_Data().EmployeeID)
                  
                  OnXButton();

                  saveUploadImage(childEProfile.current.getCurrent_Id()) ;
              
            }      

     }
      
      

      const isMobile = window.matchMedia('(max-width: 768px)').matches;
  
      
      return (
            // <ThemeProvider theme={theme}>
                  <Paper >
                        <Dialog
                                    PaperProps={{
                                          style: {
                                                      borderRadius: 10,
                                                      width: isMobile ? '95%' : '60%',
                                                      margin: 'auto',
                                                },
                                    }}
                                    open={true} // Set dynamically
                                    onClose={OnXButton}
                                    fullWidth
                                    maxWidth="md"

                                    
                        >
                              {/* <DialogTitle sx={{ textAlign: isMobile ? 'center' : 'left' }} > */}
                              {/* {`Employee Profile [${Mode === 'AddNewRecord' ? 'AddNew Record' : 'Edit Record'}]`} */}
                              
                              <DialogTitle sx={{ textAlign: 'left' }} >

                                    <Typography variant="h6" sx={{ fontWeight: 'bold', display: 'inline' }}>
                                        Employee Profile
                                    </Typography>{' '}
                                    
                                    [
                                          {Mode === 'AddNewRecord' ? (
                                          <>
                                                <AddCircleOutlineIcon
                                                //    sx={{ fontSize: 18, verticalAlign: 'middle', color: 'primary.main', mr: 0.5 }}
                                                sx={{ fontSize: 30, verticalAlign: 'middle', color: 'green', mr: 0.5 }}
                                                />
                                                Add New Record
                                          </>
                                          ) : (
                                          <>
                                                <EditNoteIcon
                                                   sx={{ fontSize: 30, verticalAlign: 'middle', color: 'orange', mr: 0.5 }}
                                                />
                                                Edit Record
                                          </>
                                          )}
                                    ]
                                    
                                    <IconButton
                                          aria-label="Close"
                                          onClick={OnXButton}
                                          sx={{
                                                position: 'absolute',
                                                right: 8,
                                                top: 8,
                                                color: theme.palette.grey[500],
                                          }}
                                    >
                                        <CloseIcon />

                                    </IconButton>

                              </DialogTitle>
                  
                              <DialogContent
                                    // sx={{
                                    // padding: isMobile ? '10px' : '20px',
                                    // //     overflowY: isMobile ? 'auto' : 'hidden',
                                    // overflow: 'hidden',
                                    // }}
                                    sx={{
                                          marginLeft: '-15px',
                                          width: '100%',
                                          maxHeight: '70vh',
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
                                    <Grid container spacing={2}>
                                          <Grid item xs={12}>
                                                <EProfile
                                                      ref={childEProfile}
                                                      Profile={Profile}
                                                      setProfile={setProfile}
                                                      setGenerateNewID={setGenerateNewID}
                                                />
                                          </Grid>
                              
                                          {isGenerateNewID && (
                                                <Grid item xs={12}>
                                                <IDGenerator
                                                      setProfile={setProfile}
                                                      UserRecordLevelRights={UserRecordLevelRights}
                                                      setGenerateNewID={setGenerateNewID}
                                                />
                                                </Grid>
                                          )}
                              
                                          { 
                                          validatePdfReport.validateReport && (
                                                <Grid item xs={12}>
                                                      <ModalDisplay
                                                            fieldsVal={validatePdfReport.fields}
                                                            DocFile={() => MyDocument(validatePdfReport.fields)}
                                                            setAttachFile={setValidatePdfReport}
                                                      />
                                                </Grid>
                                          )
                                    }
                                    </Grid>

                              </DialogContent>
                  
                              <DialogActions
                                    sx={{
                                          display: 'flex',                 // Enable flexbox
                                          justifyContent: 'flex-end',      // Align buttons to the right
                                          gap: '1px',                     // Add spacing between buttons
                                          padding: isMobile ? '10px' : '20px', // Adjust padding for responsiveness
                                    }}
                                    >
                                    <Button
                                          autoFocus
                                          onClick={(evt) => OnSaveRecord(Mode, 'Save&New')}
                                          sx={{
                                                fontSize: isMobile ? '12px' : '16px',
                                                padding: isMobile ? '8px 12px' : '10px 16px',
                                          }}
                                          variant="outlined"
                                          disabled
                                    >
                                          Save & New
                                    </Button>

                                    <Button
                                          onClick={(evt) => {
                                                const aProfile = validateformEProfile(Profile);
                                                if (aProfile.length > 0) {
                                                setValidatePdfReport({ fields: aProfile, validateReport: true });
                                                return 0;
                                                }
                                                setValidatePdfReport({ fields: aProfile, validateReport: false });
                                                return OnSaveRecord(Mode, 'Save&Close');
                                          }}
                                          sx={{
                                                fontSize: isMobile ? '12px' : '16px',
                                                padding: isMobile ? '8px 12px' : '10px 16px',
                                          }}
                                          variant="outlined"
                                          // disabled
                                    >
                                    
                                          Save & Close
                                    
                                    </Button>

                                    <Button
                                          onClick={() => OnXButton()}
                                          sx={{
                                                fontSize: isMobile ? '12px' : '16px',
                                                padding: isMobile ? '8px 12px' : '10px 16px',
                                          }}
                                          variant="outlined"
                                    >
                                          Cancel
                                    
                                    </Button>

                              </DialogActions>

                              
                        </Dialog>

                  </Paper>
            // </ThemeProvider>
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




// const EProfile = forwardRef( ({data}, ref) => { 

const EProfile = forwardRef( ({Profile, setProfile, setGenerateNewID}, ref) => { 

      //  console.log (`SRC: EProfile ==> eProfile ${ JSON.stringify(eProfile) }`)
      
      
      const dispatch = useDispatch();  
      
      const [isDisabled, setIsDisabled] = useState(false); // useState(sessionData?.GrpName === 'Administrator'? false: true);

      const [value, setValue] =  useState(0);
      const [accountability, setAccountability] =  useState([]);
      
      
      const childEInfo = useRef();
      

           
      // // // useEffect ( () => {
            
      // // //       dispatch(doProfileFetch(data.Mode === 'AddNewRecord'? 'Init': 'Idle'))
        
      // // // }, [data.Mode, dispatch])

      
      // // // const fStatus  = useSelector (fetchProfStatus);
      
      
      // // // useEffect ( () => {
      
      // // //                   if (fStatus === 'Idle') {
      // // //                        // alert (`eProfile.EmployeeID ${eProfile.EmployeeID}`)
      // // //                       dispatch (fetchProfile( eProfile.EmployeeID  ) ) ; 
      // // //                    } 
                    
      // // // }, [fStatus, eProfile.EmployeeID, dispatch]) 

      
      
      // // // const [Profile, setProfile] =  useState( useSelector(employeeData) );  

      
       
      




      

      // const Profile  =  useSelector (employeeData); 
      
      // alert (`useSelector (employeeData) ${ JSON.stringify(useSelector (employeeData))}`)

      

      // alert (`Profile ${  JSON.stringify(Profile)}`)
      
      


      // // useEffect (() => {

      // //             // if (data.Mode === 'AddNewRecord') {
                        
      // //             //      // alert (`ADD NEW ==> eProfile.EmployeeID : ${eProfile.EmployeeID} `)

      // //             //       setProfile({...eProfile})

      // //             // } else {     

      // //                    console.log (`EDIT ==> Profile.EmployeeID 106: ${eProfile.EmployeeID} `)
      // //                    // setProfile(Profile)
                       
      // //                   // Axios.get(`/api-eportal/employees/dataentry/:id='${eProfile.EmployeeID}'`)
      // //                   //       .then ((res) =>  {
      // //                   //             // console.log(`Axios.get(/api-eportal/employees/dataentry/:id= res.data ${ JSON.stringify(res.data[0])}`)
                                    
      // //                   //             console.log ('`EDIT ==> Profile.EmployeeID : ')
      // //                   //             console.log (`JSON.stringify(res.data)`)
      // //                   //             console.log (JSON.stringify(res.data[0]))
                                    
      // //                   //             setProfile(res.data[0])
      // //                   //       })
      // //                   //       .catch((err) => {
      // //                   //             setProfile(Profile)
      // //                   //             alert (err);
      // //                   //       })

      // //                   // 02-0001 
      // //                   // response = await Axios.get(`/api-eportal/employees/:status=${Status}`, configProgress)

      // //                   async function getData(){
      // //                         try{
      // //                           // const response = await Axios.get(`/api-eportal/employees/dataentry/:id='${eProfile.EmployeeID}'`);
      // //                           const response = await Axios.get('/api-eportal/employees/data-entry/data/',  { params: { id: eProfile.EmployeeID } } );
      // //                           console.log(JSON.stringify(response.data[0])); // returns correct value
      // //                           setProfile(response.data[0]); // sets undefined to the state movie
      // //                         }
      // //                         catch(error){
      // //                           console.error(error);
      // //                         }
      // //                       } 

      // //                       getData();
                        
                       
      // //             }



      // //       // }
      
      // // , []);


      // useEffect (() => {

      //       if (data.Mode === 'Edit') {
      //           Axios.get(`/api-eportal/employee/photo/:id='${data.Id}'`)
      //                .then ((res) =>  {
      //                         console.log(`res.data ${ JSON.stringify(res.data[0])}`)
      //                         setEPhoto(res.data[0])
      //                })
      //                .catch((err) => {
      //                    console.log (err);
      //                })
      //       }            
      
      // }, []);

     

      useEffect(() => {
            if (Profile?.EmployeeID) {
                  // Axios.get(`/api-eportal/accountabilities/:id='${Profile.EmployeeID}'`)
                  Axios.get(`/api-eportal/accountabilities/${Profile.EmployeeID}`)
                  .then((res) => setAccountability(res.data))
                  .catch((err) => console.log(err));
            }
      }, [Profile?.EmployeeID]);

      const fDeptStatus = useSelector(fetchDeptStatus);
      const fStatStatus = useSelector(fetchStatStatus);
      const fPosStatus  = useSelector(fetchPosStatus);
      const fShfStatus  = useSelector(fetchShfStatus);
      const fSepaStatus = useSelector(fetchSepaStatus);

      useEffect(() => {
            if (fDeptStatus === 'Idle')  dispatch(fetchDepartments());
            if (fStatStatus === 'Idle')  dispatch(getAllStatus());
            if (fPosStatus === 'Idle')   dispatch(getAllPositions());
            if (fShfStatus === 'Idle')   dispatch(getAllShifts());
            if (fSepaStatus === 'Idle')  dispatch(getAllSeparationCodes());
      }, [fDeptStatus, fStatStatus, fPosStatus, fShfStatus, fSepaStatus, dispatch]);


      // const handleChange = (_, newValue) => setValue(newValue);

      const handleChange = evt => setValue (evt.target.value)
      
      console.log('EmployeeProfile::fDeptStatus:', fDeptStatus)
   
      useImperativeHandle(ref, () => ({
        
        initData() {
           // alert ('initData')
           // setProfile(eProfile)
           setProfile(  {...dataProfile})
           
           setAccountability([])

        },

        
        
        getCurrent_Data() {
           
          // return Profile ;           

           // console.log (`Profile ${ JSON.stringify( {...Profile, Photo: childEInfo.current.getPhotoBlob()}) }`)           
           // console.log (`Profile ${ JSON.stringify( {...Profile, Photo: document.getElementById('imgPhoto').src   }) }`)           
           // return {...Profile, Photo: childEInfo.current.getPhotoBlob()};
           
           // console.log(` document.getElementById('imgPhoto').src ${ (document.getElementById('imgPhoto').src) }`)
           // return {...Profile, Photo:  (document.getElementById('imgPhoto').src).substring(22) };
           
           // return {...Profile, Photo:  childEInfo.current.getPhotoBlob() };
           
           // #Tobecontinued !!! - all about blob saving to dbase.
           // return {...Profile, Photo:  Buffer.from(childEInfo.current.getPhotoBlob()).toString('Base64')  };
           // return {...Profile, Photo:   childEInfo.current.bufferizeImageFile(document.getElementById('Photo').files[0])  };
           
           return {...Profile};
           

        },
        
        
        getCurrent_Id() {
           
             // alert (`getCurrent_Id.Profile.EmployeeID; ${Profile.EmployeeID}`)
             return Profile.EmployeeID;
  
          },

        // data:image/png;base64,





        getEInformation() {
            // console.log(`childEPersonalInfo ${childEPersonalInfo.current()}`)
            return childEInfo.current.getPhotoBlob()
            
        }, 

       
   
        
        
    }) ) ;


      



    return (
        
       <Box sx={{ borderBottom: 10, borderBottomWidth: '0px', borderColor: 'divider',  bgcolor: 'background.paper', width: '865px', height: '100%', }}   >
            

                  <TabContext value = { Number(value) } >
                      <Box sx={{borderBottom: 0, borderColor: 'divider', width: '97%', marginLeft: '8px',  marginBottom: '-23px',   }}>
                           
                           <TabList
                                aria-label='Employee Profile'     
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
                               <Tab label='Employee Information' {...a11yProps(0)}  Value='0' style={{color: 'orange', fontSize: '12px', padding: 15, margin: 1, }} />
                               <Tab label='Personal Information' {...a11yProps(1)}  Value='1' style={{color: 'orange', fontSize: '12px', padding: 15, margin: 1, }} />
                               <Tab label='Employee Rate'        {...a11yProps(2)}  Value='2' style={{color: 'orange', fontSize: '12px', padding: 15, margin: 1, }} />
                               <Tab label='Miscellaneous'        {...a11yProps(3)}  Value='3' style={{color: 'orange', fontSize: '12px', padding: 15, margin: 1, }} />
                               <Tab label='Attachment'           {...a11yProps(4)}  Value='4' style={{color: 'orange', fontSize: '12px', padding: 15, margin: 1, }} />

                           </TabList>

                      </Box>
                      
                      <TabPanel value={0} >  
                         <Box border={2} borderColor='divider' padding={.5} 
                               sx={{ marginLeft: '-15px', }}  
                         >
                         
                           <EmployeeInformation 
                                ref = {childEInfo}
                                Profile = {Profile}  
                                setProfile = {setProfile} 
                                setGenerateNewID={setGenerateNewID}
                                isDisabled={isDisabled}
                           />
                         </Box>

                      </TabPanel>
                      
                      <TabPanel value={1}>  
                         <Box border={2} borderColor='divider' height='100%' padding={.5} 
                              sx={{ marginLeft: '-15px', }}  
                         >
                              <PersonalInformation 
                                    Profile={Profile} 
                                    setProfile={setProfile} 
                                    ref = {ref}
                                    isDisabled={isDisabled}
                              /> 
                         </Box>   
                      </TabPanel>
                      
                      <TabPanel value={2}>  
                         <Box border={2} borderColor='divider' height='100%' padding={.5} 
                              sx={{ marginLeft: '-15px', }}  
                         >
                             <EmployeeRates 
                                Profile={Profile} 
                                setProfile={setProfile} 
                                isDisabled={isDisabled}
                             />        
                         </Box>    
                      </TabPanel>

                      <TabPanel value={3}> 
                         <Box border={2} borderColor='divider' height='100%' padding={.5} 
                              sx={{ marginLeft: '-15px', }}  
                         >
                              <Miscellaneous 
                                    Profile={Profile} 
                                    setProfile={setProfile} 
                                    isDisabled={isDisabled}
                              />               

                         </Box> 
                        </TabPanel>

                      <TabPanel value={4}>  
                         <Box border={2} borderColor='divider' height='100%' padding={.5} 
                               sx={{ marginLeft: '-15px', }}  
                         >
                             
                             <Attachments 
                                 Profile={Profile} 
                                 setProfile={setProfile} 
                                 accountability={accountability} setAccountability={setAccountability} 
                                 isDisabled={isDisabled}
                              />                       
                                 
                         </Box>
                      </TabPanel>
                  
                  </TabContext>   

                                    
              
            </Box>

          )

 } )


 // ====================================================================================================================================================================================
 
 const EmployeeInformation = forwardRef( ({Profile, setProfile, setGenerateNewID, isDisabled}, ref) => {
       
       const dispatch = useDispatch();
       
      // useEffect ( async () => {  
            
      //       try {
      //            await dispatch ( fetchEProfile('02-0001') ).unwrap();
      //            // await dispatch ( fetchEProfile(EmployeeID) ).unwrap();
      //            //  onInputChange(datProfile)

                 
      //       }catch (err) {
      //            console.log (err) 
                 
      //      }
            
      // }, [] ) 

     const imgPhotoRef = useRef();
      
     const fDepartments  = useSelector (allDepartments);
     const fStatus  = useSelector (allStatus);
     const fPositions  = useSelector (allPositions);
     const fShifts  = useSelector (allShifts);
     
     //  fDepartments.length>0 && alert('fDepartments, ' + JSON.stringify(fDepartments))
   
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

      const showOpenFileDlg = () => {
           
            inputOpenFileRef.current.click()
           
            console.log (` inputOpenFileRef.current.value ${inputOpenFileRef.current.value}`);
          
      }


      // console.log (`lastname: ${Profile.LastName}, Profile.Photo ${Profile.Photo}`)

//       const loadPic = (BlobPhoto) => {
//             // ref: https://stackoverflow.com/questions/63007518/how-to-convert-blob-from-mysql-to-base64
//             // If you base64 the image, the column should be longtext. Blob are for binary.

//             try {
//                   if ( BlobPhoto === null || BlobPhoto === "undefined") {
//                         // default photo here
//                         return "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";
//                     }

//                     const base64String = Buffer.from(BlobPhoto).toString('Base64')
//                     return base64String

//               }
//             catch (err) {
//                  // alert (`error photo here as default for error!!! ${err}`)
//                  return ''  
//             }
  
            
//     }

    
    function getImgFileBase64(inputElementID) {
            
           const files = document.getElementById(inputElementID).files;
           
           let fileBase64 = null;

            if (files.length > 0) {
                
                  const reader = new FileReader();
                        
                  reader.readAsDataURL(files[0]);
                  // reader.readAsText(files[0], 'UTF-8');

                  reader.onload = function () { 
                        
                         fileBase64  =  reader.result;   // the result attribute contains the data as a data: URL representing the file's data as a base64 encoded
                         // console.log(`getImgFileBase64(inputElementID), reader.result : ${reader.result}`);

                        // document.getElementById('imgPhoto').src = fileBase64
                        // if (fileBase64 !== null && fileBase64 !== "undefined" ) {
                        
                        if ( fileBase64.length > 0 ) {
                             //  alert (`1 - setProfile({...Profile, Photo: StripDataImageinBase64(fileBase64) }): ${setProfile({...Profile, Photo: StripDataImageinBase64(fileBase64) })} `)   
                            
                             // setProfile({...Profile, Photo: StripDataImageinBase64(fileBase64) })
                             // alert (`fileBase64.length ${fileBase64.length}`)
                             
                             // const blobX  =  convertBase64toBlob(fileBase64) ;
                             // console.log(`blobX ${blobX}`)
                             // const myBuffer = Buffer.from(fileBase64, 'base64');
                             
                             const myBlob = convertBase64toBlob(fileBase64) // decode(fileBase64);
                             console.log(`myBlob ${myBlob}`)
                             console.log(` URL.createObjectURL(myBlob) ${  URL.createObjectURL(myBlob) }`)

                             // document.getElementById('imgPhoto').src = URL.createObjectURL(myBlob);

                             setProfile({...Profile, Photo: myBlob})
                             
                             // saveUploadImage(childEProfile.current.getCurrent_Id()) ;
                             
                             // saveUploadImage(myBlob, Profile.EmployeeID)
                             
                        }  


                       
                  };

                  reader.onerror = function (error) { 
                        console.log('Error: ', error); 
                  };
            }

            return fileBase64;
    } 
      
    


    function imageforQuery(imageid) {
            
            alert (`imageforQuery ${imageid}`)
            
            // let text = "Hello World!";
            // let encoded = window.btoa(text);
            // let decoded = window.atob(encoded);

            return new Promise( resolve => {

                        const file = document.getElementById(imageid).files[0];
                        const reader = new FileReader();
                  
                        reader.onload = function () {
                                          let base64String = reader.result.replace("data:", "").replace(/^.+,/, "");
                                          base64String = `data:image/png;base64, ${base64String}`;   // base64String = `data:image/jpeg;base64, ${base64String}`;
                                    
                                          const binary = window.atob(base64String.split(",")[1]);
                                         
                                          const array = [];
                                          // for (let i = 0; i < binary.length; i++) {
                                          //       array.push(binary.charCodeAt(i));
                                          // }
                                          let i =0
                                          while ( i <= binary.length)
                                          {
                                                array.push(binary.charCodeAt(i));
                                                i+=1;
                                          }
                                    
                                          const imgFileFrontBlob = new Blob([new Uint8Array(array)], {
                                                type: "image/png",
                                          });
                                          
                                          resolve(imgFileFrontBlob);
                        };
                  
                        reader.readAsDataURL(file);
            });
    }


    



    useImperativeHandle(ref, () => ({

            getPhotoBlob() {
                  
                  return imageforQuery('InputFilePhoto').then( imgFileFrontBlob => {
                             alert (`Use your blob here.`)
                              // saveToDB(imgFileFrontBlob); // Example of how you would use it.
                              // console.log (`imgFileFrontBlob ${imgFileFrontBlob}`)
                             return imgFileFrontBlob

                       }).catch (err => {
                           alert (`failed promises!! ${err}`)
                       }) 
      
            },

             // Read buffer of an image file:
              // const data = readImageFile(inputfile); // `data`'s type is Buffer

 
            //  bufferizeImageFile(file) {
            //     // read binary data from a file:
            //     // const bitmap = fs.readFileSync(file);
            //     // const buf =  new Buffer.Alloc(bitmap);
            //     return 'buf';
            // }

            
            

  
    }) )  ;
          
    
    
    



    return (
     
      <Form noValidate autoComplete='off' >
      
            <Grid border={0} id='000'container direction="row" item xs={12} alignItems="flex-start" justify="space-between"  padding-top padding-bottom padding={1.5} >
            
                  <Grid container direction="column" item xs={8} alignItems="flex-start" justify="space-between"  padding-top padding-bottom >

                        <Grid container direction="row" alignItems="flex-start" item xs={6}>
                              <Grid container direction="column" alignItems="flex-start" item xs={6}>
                                  {/* <h2 style={{color: "#0099ff"}}> Data Entry </h2>  */}
                                  <span style={{ fontSize: "1.3rem", color: "#0099ff", fontWeight: "bold"}}>Data Entry</span>
                              </Grid>
                              <Grid container direction="column" alignItems="flex-end" item xs={6}>
                                  <CheckBox1 name='Active'  isDisabled={isDisabled} value= { Profile?.Active || 0 } label='Active' fontColor='#0099ff' onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value })  ) } />     
                              </Grid>
                        </Grid>
                        
                        
                        <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                             
                              <Grid container alignItems="center" spacing={1} sx={{ padding: 0.3 }}>
                                    {/* Employee ID + Button Group */}
                                    <Grid item xs={7}>
                                          <Grid container alignItems="center" spacing={0.5}>
                                                <Grid item xs>
                                                      <TextField
                                                            id="EmployeeID"
                                                            name="EmployeeID"
                                                            label="Employee ID"
                                                            disabled={isDisabled}
                                                            inputProps={{ style: { fontSize: "1rem", height: "31px", padding: "0 80px",  },
                                                                      }}
                                                            value={Profile?.EmployeeID || ""}
                                                            onChange={(evt) =>
                                                                  setProfile((prev) => ({...prev,[evt.target.name]: evt.target.value, }))
                                                                 }
                                                            size="medium" variant="filled"  color="secondary"  required fullWidth
                                                      />
                                                </Grid>

                                                <Grid item>
                                                      <Button
                                                            variant="contained"
                                                            disabled
                                                            sx={{
                                                                  padding: "3px 16px",
                                                                  whiteSpace: "nowrap",
                                                                  minWidth: 0,
                                                                  height: "40px",
                                                            }}
                                                             onClick={() => setGenerateNewID(true)}
                                                      >
                                                      ...
                                                      </Button>
                                                </Grid>
                                          </Grid>
                                    </Grid>

                                    {/* EnrollNo Field */}
                                    <Grid item xs={5}>
                                          <TextField
                                                name="EnrollNo"
                                                label="EnrollNo"
                                                disabled={isDisabled}
                                                inputProps={{
                                                style: {
                                                      fontSize: "1rem",
                                                      height: "31px",
                                                      padding: "0 50px",
                                                      },
                                                }}
                                                value={Profile?.EnrollNo || ""}
                                                onChange={(evt) => setProfile((prev) => ({  ...prev,  [evt.target.name]: evt.target.value,  }))
                                                }
                                                size="medium"  variant="filled"  color="secondary" fullWidth
                                          />
                                    </Grid>
                              
                              </Grid>

                              
                        </Grid>


                        <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  >
                        <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3}} >
                              <TextField name='LastName'   label='LastName'   disabled={isDisabled} inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }}  value={Profile?.LastName || ""} onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  }  size="medium" variant="filled" fullWidth required/>
                        </Grid> 
                        <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3 }} >
                              <TextField name='FirstName'  label='FirstName'  disabled={isDisabled}  inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }}  value={Profile?.FirstName || ""} onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) } size="medium" variant="filled" fullWidth required/>
                        </Grid> 
                        <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3 }} >
                              <TextField name='MiddleName' label='MiddleName'  disabled={isDisabled} inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }} value={Profile?.MiddleName || ""} onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  } size="medium" variant="filled" fullWidth required/>
                        </Grid>
                        <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3}} >
                              <TextField name='Address'      label='Address'   inputProps={{ style: { fontSize: "1rem", height: '35px', padding: '0 10px',}, }}  size="medium"  multiline rows={2} autoComplete="off" variant="filled" value={Profile?.Address || ""} onChange={  (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  } fullWidth required/>
                        </Grid>
                        <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3 }} >
                              <TextField name='City' label='City'  inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }} size="medium" variant="filled" fullWidth required value={Profile?.City || ""} onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  }  />
                        </Grid>
                        
                        <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3 }} >
                              <RadioGroup name=     'Gender'   label=    'Gender' value=    {Profile?.Gender || "Male"}
                                          items=    { [ {'id': 'Male', label: 'Male'}, {'id': 'Female', label: 'Female'}] }
                                          onChange= {  (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  }
                              
                              />
                        </Grid>

            

                        <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3 }} >
                                                            
                                    <Select
                                          name='PosID'
                                          label='Positions'
                                          value={Profile?.PosID || ""}
                                          onChange={  (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) }
                                          options={ 
                                                fPositions.map( (item, idx) => {
                                                return {id: item.PosID, name: item.Position}
                                          }) 
                                          }
                                    variant="filled"
                                    style={ {label: 'basic' } }
                              />
                                    

                              </Grid>


                              {  
                                    <Select
                                          name='StatusID'
                                          label='Working Status'
                                          value={Profile?.StatusID || ""}
                                          isDisabled={isDisabled}
                                          onChange={  (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) }
                                          options={ 
                                                      fStatus.map( (item, idx) => {
                                                      return {id: item.StatusID, name: item.Status}
                                                }) 
                                                }
                                          variant="filled"
                                          style={ {label: 'basic' } }
                                    />       

                              } 
                        

                        {/* <hr width="100%" color='gray'/> */}
                        <br /> <br /> 
                        <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3 }} >
                              
                                    {/* {`Profile.DeptID ${Profile.DeptID}`}  */}

                                    { 
                                                <Select
                                                      name='DeptID'
                                                      label='Department'
                                                      value = {Profile?.DeptID || ""}
                                                      onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) }
                                                      options={ 
                                                            fDepartments.map( (item, idx) => {
                                                                              return {id: item.DeptID, name: item.Department}
                                                                        } )
                                                            
                                                            }
                                                      variant="filled"  
                                                      style={ {label: 'basic' } }          
                                                /> 
                                    
                                    }

                        </Grid>

                        <br /> <br /><br />
                        

                        {/* <hr width="100%" color='gray' style={{ height: '2px', 'background-color': '#ff0000', 'border-bottom': '3px dotted grey', display: 'block' }} /> */}
                        {/* <hr width="100%" color='gray' style={{ height: '2px', 'background-color': '#ff0000', 'border-bottom': '3px dotted grey', display: 'block', border: '1px dashed #ccc', 'border-top-style': 'dotted'  }} /> */}

                        <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3}} >
                              <TextField name='Notes'  label='Notes'  disabled={isDisabled}  inputProps={{ style: { fontSize: "1rem", height: '30px', padding: '0 10px',}, }}  size="medium"  multiline rows={5} autoComplete="off" variant="filled" value={Profile?.Notes || ""} onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) } fullWidth/>
                        </Grid> 

                        </Grid>
                        
                  </Grid>

                  
                  { /*  
                        ====================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================
                        BEGIN: PHOTO & SETTINGS 
                        ====================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================
                        padding-top  padding-bottom 
                  */}
                  
                  {
                  // var base64String = btoa(String.fromCharCode(...new Uint8Array(result.data)));
                  // setBackenddata(base64String)
                  // Converted to Buffer:
                  }
                  
                  
                  
            


                  <Grid container direction="column" item xs={4} alignItems="flex-end" justify="space-between"     >
                  
                  <Grid container direction="column" alignItems="center" justifyContent="center" item xs={12} Spacing={2} sx={{marginLeft: '4px'}} >
                        
                        { // console.log( `Photo.Photo: ${Profile.Photo}`)
                              //  evt.preventDefault = true;
                                                      //       // testing only!
                                                      //       Axios.post ('/api-eportal/generatePdf', {
                                                      //             "companyName":     "Jeffrey",
                                                      //             "companyPhone":    "sosa",
                                                      //             "companyEmail":    "hello@blanklabs.dev",
                                                      //             "receiptNumber":   "1121",
                                                      //             "paymentMethod":   "Makati",
                                                      //             "amount":         "$29.99",
                                                      //             "datePaid":       "2024/01/15"
                                                      //       }
                                                      //       )
                                                      //       .then ( res => {
                                                      //       if (res.data.Status === 'Success'){
                                                      //       console.log('Succeeded!')
                                                      //       } else {
                                                      //       console.log(`Failed! ${ JSON.stringify(res.data.Message)}`)
                                                      //       }
                                                      //       })
                                                      //       .catch( err => console.log(`catch err: ${err}`));
                                                      // }
                                                // return alert ('nice jeff')
                        } 

                              

                        <div width='100%'>

                              <img id='imgPhoto' 
                                    ref={imgPhotoRef} 
                                    src = { Boolean(Profile?.Photo || 0) && ( Profile?.Photo instanceof Blob ? URL.createObjectURL(Profile.Photo) : LoadPic("data:image/png;base64, ", Profile.Photo) )  }
                                    
                                    // src = { String(Profile.Photo) }
                                    // src = { Boolean(Profile.Photo) && URL.createObjectURL(Profile.Photo)}
                                    //  src = { Boolean(Profile.Photo) && `${Profile.Photo}` }
                                    //  src = { Boolean(Profile.Photo) && `data:image/png;base64, ${Buffer.from(Profile.Photo).toString('Base64')}` }
                                    // reserved code: src = {   Boolean(Profile.Photo) &&  URL.createObjectURL(Profile.Photo)  }
                                    
                                    alt="Click to load your Photos here!" 
                                    align='center' 
                                    width={255} 
                                    height={260} 
                                    style={{ cursor: 'pointer', borderRadius: '3%', border: "2px dashed  #808080", margin: "0px" }} 
                                    
                              />
                              
                              {/* reserved code: accept=".png, .jpg, .jpeg */}
                              {
                                    // const myBuffer = Buffer.from(someBase64String, 'base64');
                              //  console.log (`imageforQuery ('InputFilePhoto').then( blob => blob ) ${imageforQuery ('InputFilePhoto').then( blob => blob )}`)
                              }
                              
                              <input id='InputFilePhoto' name='Photo' ref={inputOpenFileRef} type="file" accept="image/*" style={{ display: "none" }}  onChange = { () => getImgFileBase64 ('InputFilePhoto')} />
                              
                              {/* <input id='InputFilePhoto' name='Photo' ref={inputOpenFileRef} type="file" accept="image/*" style={{ display: "none" }}  onChange = { (e) =>  setProfile ( (prev) => ( {...prev, [e.target.name]:  e.target.files[0]} ) )  } /> */}
                              {/* <input id='InputFilePhoto' name='Photo' ref={inputOpenFileRef} type="file" accept="image/*" style={{ display: "none" }}  onChange = { (e) =>  setProfile ({...Profile, Photo:  getBlobFile( e.target.value )})  } /> */}
                              
                              

                              {/* <input id='InputFilePhoto' name='Photo' ref={inputOpenFileRef} type="file" accept="image/*" style={{ display: "none" }}  onChange = { () => setProfile( {...Profile, Profile: imageforQuery ('InputFilePhoto').then( blob => blob ) })  } /> */}
                              
                              <Button sx={{width: '100%', padding: '8px', marginTop: '2px'}} variant='contained' onClick={ showOpenFileDlg }  > Change Photo </Button >      

                        </div> 
                  </Grid>
                  
                  {/* (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: getImgFileBase64 ('Photo') }) ) */}
                  
                  <Grid container direction="column" alignItems="center" justifyContent="center" item xs={12} Spacing={2}  sx={{marginLeft: '4px',  marginTop: '10px'}}  >
                        
                        <div>
                                    <Select
                                                      name='ShiftID'
                                                      label='Shift'
                                                      isDisabled={isDisabled}
                                                      value={Profile?.ShiftID || 1}
                                                      onChange={  (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) }
                                                      options={ 
                                                            fShifts.map( (item, idx) => {
                                                            return {id: item.ShiftID, name: item.Shiftname}
                                                      }) 
                                                      }
                                                      variant='outlined'  
                                                      style={ {label: 'basic' } }
                                          />


                              
                        </div>      
                        
                  </Grid>
                  
                  <br />

                  {/* Rest Day */}
                  <Grid container direction="row" alignItems="center" justifyContent="center" item xs={12} Spacing={1} border={.5} borderColor='gray' borderBottom={2} sx={{borderTopLeftRadius: 5, borderTopRightRadius: 5 , borderBottomLeftRadius: 5, borderBottomRightRadius: 5, marginLeft: '4px', marginBottom: '4px', }} >
                              <Grid container direction="row" alignItems="center" justifyContent="center" item xs={12} border={.5} borderColor='gray' bgcolor='gray' sx={{bgcolor: 'gray', borderTopLeftRadius: 3, borderTopRightRadius: 3 }}  >
                                    <span><font color='white'>Rest Day</font></span>
                              </Grid>
                              {/* <Grid container direction="row" alignItems="center" justifyContent="center" item xs={12} Spacing={1.5} sx={{margin: '2.5px', }} >
                                    
                                    
                                    <Grid container direction="column" alignItems="flex-start" item xs={2} >
                                          <CheckBox1 name='RestMon' isDisabled={isDisabled} value = { Boolean(Profile?.RestMon || 0)  }  size="small"  label='Mon' onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) } />    
                                    </Grid>
                                    <Grid container direction="column" alignItems="flex-start" item xs={2}>
                                    <CheckBox1 name='RestTue' isDisabled={isDisabled} value = { Boolean(Profile?.RestTue || 0)  }   label='Tue' onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  } />    
                                    </Grid>
                                    <Grid container direction="column" alignItems="flex-start" item xs={2}>
                                    <CheckBox1 name='RestWed' isDisabled={isDisabled} value = { Boolean(Profile?.RestWed || 0)  } label='Wed' onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) } />    
                                    </Grid>
                                    <Grid container direction="column" alignItems="flex-start" item xs={2}>
                                    <CheckBox1 name='RestThu' isDisabled={isDisabled} value = { Boolean(Profile?.RestThu || 0)  } label='Thu' onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) } />    
                                    </Grid>
                                    <Grid container direction="column" alignItems="flex-start" item xs={2}>
                                    <CheckBox1 name='RestFri' isDisabled={isDisabled} value = { Boolean(Profile?.RestFri || 0)  } label='Fri' onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) } />  
                                    </Grid>   
                                     
                              </Grid> */}
                              {/* <Grid container direction="row" alignItems="center" justifyContent="center" item xs={12} Spacing={1.5} sx={{margin: '2.5px', }} >
                                    
                                    <Grid container direction="column" alignItems="flex-start" item xs={2}>
                                    <CheckBox1 name='RestSat' isDisabled={isDisabled} value = { Boolean(Profile?.RestSat || 0)  } label='Sat' onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) } />    
                                    </Grid>
                                    <Grid container direction="column" alignItems="flex-start" item xs={2}>
                                    <CheckBox1 name='RestSun' isDisabled={isDisabled} value = { Boolean(Profile?.RestSun || 0)  } label='Sun' onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) } />    
                                    </Grid>
                                    
                              </Grid> */}

                              <Grid
                                    container direction="row" alignItems="center" justifyContent="center"
                                    spacing={1} // use lowercase "spacing" not "Spacing"
                                    sx={{ margin: '6px' }}
                              >
                                    {
                                          [  { name: 'RestSun', label: 'Sun' },
                                             { name: 'RestMon', label: 'Mon' },
                                             { name: 'RestTue', label: 'Tue' },
                                             { name: 'RestWed', label: 'Wed' },
                                             { name: 'RestThu', label: 'Thu' },
                                             { name: 'RestFri', label: 'Fri' },
                                             { name: 'RestSat', label: 'Sat' },
                                          ].map((day) => (
                                                <Grid item xs={3} key={day.name} >
                                                      <CheckBox1
                                                            name={day.name}
                                                            label={day.label}
                                                            isDisabled={isDisabled}
                                                            size="small"
                                                            value={Boolean(Profile?.[day.name] || 0)}
                                                            onChange={(evt) =>
                                                                  setProfile((prev) => ({
                                                                        ...prev,
                                                                        [evt.target.name]: evt.target.value,
                                                                  }))
                                                          }
                                                      />
                                                </Grid>
                                          ))
                                    }
                              </Grid>
                              
                  </Grid>

                  
                  {/* Automatic O.T Settings */}
                  <Grid container direction="row" alignItems="center" justifyContent="left" item xs={12} Spacing={0} border={.5} borderColor='gray' borderBottom={2} sx={{borderTopLeftRadius: 5, borderTopRightRadius: 5 , borderBottomLeftRadius: 5, borderBottomRightRadius: 5, marginLeft: '4px', marginBottom: '4px',  }} >
                              <Grid container direction="row" alignItems="center" justifyContent="center" item xs={12} border={.5} borderColor='gray' bgcolor='gray' sx={{bgcolor: 'gray', borderTopLeftRadius: 3, borderTopRightRadius: 3 }}  >
                                    <span><font color='white'>Advance Setting</font></span>
                              </Grid>
                              <Grid container direction="row" alignItems="center" justifyContent="center" item xs={12} Spacing={0}>
                                    
                                    <Grid container direction="row" alignItems="center" item xs={10} borderBottom={1}>
                                          <CheckBox1 name='AutoEarlyOTComputation' isDisabled={isDisabled} value = { Boolean(Profile?.AutoEarlyOTComputation || 0)  }  size="small" checked label='OT-E Computation (Auto)' onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) } />    
                                    </Grid>
                                    <Grid container direction="row" alignItems="center" item xs={10} borderBottom={1}>
                                          <CheckBox1 name='AutoOTComputation'  isDisabled={isDisabled} value = { Boolean(Profile?.AutoOTComputation || 0)  }  size="small" checked label='OT-S Computation (Auto)' onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) } />    
                                    </Grid>
                                    <Grid container direction="row" alignItems="center" item xs={10} borderBottom={1}> 
                                          <CheckBox1 name='check'    size="small" isDisabled={isDisabled} label='DTR (Auto)' />    
                                    </Grid>
                                    <Grid container direction="row" alignItems="center" item xs={10} >
                                          <CheckBox1 name='AllowLeave'  isDisabled={isDisabled} value = { Boolean(Profile?.AllowLeave || 0)  } size="small" checked label='Allow Leave' onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) } />    
                                    </Grid>
                                    
                              </Grid>
                              
                  </Grid>

                  
                  {/* Exemptions */}
                  
                  <Grid container direction="row" alignItems="center" justifyContent="left" item xs={12} Spacing={0} border={1} borderColor='gray' borderBottom={2} sx={{borderTopLeftRadius: 5, borderTopRightRadius: 5 , borderBottomLeftRadius: 5, borderBottomRightRadius: 5, marginLeft: '4px', marginBottom: '1px', }} >
                              <Grid container direction="row" alignItems="center" justifyContent="center" item xs={12} border={1} borderColor='gray' borderBottom={2} sx={{bgcolor: 'gray', borderTopLeftRadius: 3, borderTopRightRadius: 3 }}  >  
                              {/* border={.5} borderColor='gray' bgcolor='gray' borderTopLeftRadius={10} */}
                                    <span><font color='white'>Exemptions</font></span>
                              </Grid>
                              {/* <Grid container direction="row" alignItems="center" justifyContent="center" item xs={12} Spacing={0} >
                              
                                    <Grid container direction="column" alignItems="center" justifyContent="center" item xs={6} Spacing={0} >
                                          
                                          <Grid container direction="row" alignItems="center" justifyContent="center" item xs={6}  >
                                                <CheckBox1 name='LatesEx' isDisabled={isDisabled} value = { Boolean(Profile?.LatesEx || 0)  } size="small"  label='Lates' onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) } />    
                                          </Grid>
                                          <Grid container direction="row" alignItems="center" justifyContent="center" item xs={6} >
                                                <CheckBox1 name='UTEx' isDisabled={isDisabled} value = { Boolean(Profile?.UTEx || 0)  } size="small"  label='Undertime' onChange={  (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) } />    
                                          </Grid>
                                          <Grid container direction="row" alignItems="center" justifyContent="center" item xs={6}  > 
                                                <CheckBox1 name='OTEx' isDisabled={isDisabled} value = { Boolean(Profile?.OTEx || 0)  } size="small"  label='Overtime' onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) } />    
                                          </Grid>
                                          <Grid container direction="row" alignItems="center" justifyContent="center" item xs={6} >
                                                <CheckBox1 name='AbsentEx' isDisabled={isDisabled} value = { Boolean(Profile?.AbsentEx || 0)  } size="small"  label='Absences' onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) } />    
                                          </Grid>
                                          
                                    </Grid>

                                    <Grid container direction="column" alignItems="center" justifyContent="center" item xs={6} Spacing={0}>
                                          
                                          <Grid container direction="row" alignItems="center" item xs={10}  >
                                                <CheckBox1 name='NDiffEx' isDisabled={isDisabled} value = { Boolean(Profile?.NDiffEx || 0)  } size="small"  label='Night Differential' onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) } />    
                                          </Grid>
                                          <Grid container direction="row" alignItems="center" item xs={10} >
                                                <CheckBox1 name='RestDayEx' isDisabled={isDisabled} value = { Boolean(Profile?.RestDayEx || 0)  } size="small"  label='Restday' onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) } />    
                                          </Grid>
                                          <Grid container direction="row" alignItems="center" item xs={10}  > 
                                                <CheckBox1 name='HolidayEx' isDisabled={isDisabled} value = { Boolean(Profile?.HolidayEx || 0)  } size="small"  label='Holiday' onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) } />    
                                          </Grid>
                                          <Grid container direction="row" alignItems="center" item xs={10} >
                                                <CheckBox1 name='HolidayRestEx' isDisabled={isDisabled} value = { Boolean(Profile?.HolidayRestEx || 0)  } size="small"   label='Holiday-Rest' onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) } />    
                                          </Grid>
                                          
                                    </Grid>
                              </Grid>       */}
                              <Grid
                                    container
                                    direction="row"
                                    alignItems="flex-start"
                                    justifyContent="center"
                                    spacing={.5}
                                    // sx={{ marginY: '2px', marginX: '2px' }}
                                      sx={{ ml: 2 }}
                                    >
                                    {/* First Column */}
                                    <Grid border={0} container item xs={6} direction="column" spacing={1} alignItems="left">
                                        {   [
                                                { name: 'LatesEx', label: 'Lates' },
                                                { name: 'UTEx', label: 'Undertime' },
                                                { name: 'OTEx', label: 'Overtime' },
                                                { name: 'AbsentEx', label: 'Absences' },
                                             ].map((item) => (
                                                <Grid item key={item.name} xs={6} >
                                                      <CheckBox1
                                                            name={item.name}
                                                            label={item.label}
                                                            isDisabled={isDisabled}
                                                            size="small"
                                                            value={Boolean(Profile?.[item.name] || 0)}
                                                            onChange={(evt) =>
                                                                  setProfile((prev) => ({
                                                                  ...prev,
                                                                  [evt.target.name]: evt.target.value,
                                                                  }))
                                                            }
                                                      />
                                                </Grid>
                                              ))
                                          }
                                    </Grid>

                                    {/* Second Column */}
                                    <Grid container item xs={6} direction="column" spacing={1} alignItems="left">
                                        {   [
                                                { name: 'NDiffEx', label: 'Night Diff.' },
                                                { name: 'RestDayEx', label: 'Restday' },
                                                { name: 'HolidayEx', label: 'Holiday' },
                                                { name: 'HolidayRestEx', label: 'Holiday-Rest' },
                                            ].map((item) => (
                                                <Grid item key={item.name} xs={10} >
                                                      <CheckBox1
                                                            name={item.name}
                                                            label={item.label}
                                                            isDisabled={isDisabled}
                                                            size="small"
                                                            value={Boolean(Profile?.[item.name] || 0)}
                                                            onChange={(evt) =>
                                                                  setProfile((prev) => ({
                                                                  ...prev,
                                                                  [evt.target.name]: evt.target.value,
                                                                  }))
                                                            }
                                                      />
                                                </Grid>
                                            ))
                                        }
                                    </Grid>

                              </Grid>
                              
                  </Grid>

                  </Grid>
                  { /*  
                        ====================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================
                        END: PHOTO & SETTINGS 
                        ====================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================
                  */} 

                        
                  
            </Grid>   
      
      </Form> 

    )

} );




const PersonalInformation = ({Profile, setProfile, isDisabled}, ref) => {
      

      const [Resigned, setResigned] = useState( Profile.DateofResignation && true);
      const fSeparationCodes = useSelector (allSeparationCodes);
      const refDateResigned = useRef();

      

//      // const dispatch = useDispatch();
      // const [eProfile, setEProfile] = useState(Profile);

//     //  const {EmployeeID} =  { ...(useSelector (employeeData)) };
    
       
//       // const {
//       //          value, 
//       //          setValue,
//       //          onInputChange,
//       //       } = useForm(initialValue);
  
      
//       // use this to apply your own customized theme.
//       const theme = createTheme({
//              palette:  {
//                 primary: {
//                     main: "#D433FF",
//                 }
//              },
//              Typography: {
//                   h1:  {
//                      fontSize: "1000px",
//                   }
//              }
  
//       })
  
    // alert (`Profile.TIN ${Profile.TIN}`)


     
     



      return (
      
            <Form>
                {/* <Grid id='000' container direction="row" item xs={12} alignItems="flex-start" justify="space-between"  padding-top padding-bottom padding={1.5} */}
                   <Grid container direction="row" alignItems="center" justifyContent ='center' 
                         item xs={12}  justify="space-between"
                         marginTop={1}
                         marginBottom={2}
                   >
                  
                  
                        <Grid container direction="column" item xs={6} alignItems="left"  justify="space-between"  padding-top padding-bottom paddingRight={.5} border={0} >
                              
                              <Grid container direction="row" alignItems="center" justifyContent="center" item xs={12} border={1} borderColor='gray' borderBottom={2} sx={{bgcolor: 'gray', borderTopLeftRadius: 5, borderTopRightRadius: 5, borderBottomLeftRadius: 5, borderBottomRightRadius: 5 }}  >  
                                    <span><font color='white'>GOV'T IDs</font></span>
                              </Grid>
                              <Grid container direction="row" alignItems="center" justifyContent="center" item xs={12} marginLeft={1}  marginBottom={1} marginTop={1} >  
                              
                                    <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginLeft={1}   >
                                          <Grid container direction="column" item xs={4}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                                <span>TIN #.</span>
                                          </Grid> 
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <TextField name='TIN'  disabled={isDisabled} inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 8px',}, }}  value={Profile.TIN} onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  } size="medium" variant="outlined" fullWidth required/>
                                          </Grid> 
                                    </Grid>
                                    <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginLeft={1}>
                                          <Grid container direction="column" item xs={4}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                                <span>SSS #.</span>
                                          </Grid> 
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3}} >
                                                <TextField name='SSSNo'   disabled={isDisabled} inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 8px',}, }}   value={Profile.SSSNo} onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  } size="medium" variant="outlined" fullWidth required/>
                                          </Grid> 
                                    </Grid>
                                    <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginLeft={1}>
                                          <Grid container direction="column" item xs={4}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                                <span>PHILHEALTH #.</span>
                                          </Grid> 
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3}} >
                                          <TextField name='PhilHealthNo'   disabled={isDisabled}inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 8px',}, }}   value={Profile.PhilHealthNo} onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  } size="medium" variant="outlined" fullWidth required/>
                                          </Grid> 
                                    </Grid>
                                    <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between" marginLeft={1} >
                                          <Grid container direction="column" item xs={4}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                                <span>PAG-IBIG #.</span>
                                          </Grid> 
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3}} >
                                          <TextField name='PagIBIGNo'  disabled={isDisabled} inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 8px',}, }}   value={Profile.PagIBIGNo} onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  } size="medium" variant="outlined" fullWidth required/>
                                          </Grid> 
                                    </Grid>
                              </Grid>
                        </Grid>

                        
                        <Grid container direction="column" item xs={6} alignItems="left"  justify="space-between"  padding-top padding-bottom paddingleft={0} border={0} >
                        
                        {/* <Grid container direction="column" item xs={6} alignItems="center" justify="space-between"  padding-top paddingLeft={0} padding-bottom  border={0} > */}
                        
                              <Grid container direction="row" alignItems="center" justifyContent="center" item xs={12} border={1} borderColor='gray' borderBottom={2} sx={{bgcolor: 'gray', borderTopLeftRadius: 5, borderTopRightRadius: 5, borderBottomLeftRadius: 5, borderBottomRightRadius: 5 }}  >  
                                    <span><font color='white'>BANKS</font></span>
                              </Grid>

                              <Grid container direction="row" alignItems="center" justifyContent="center" item xs={12} marginLeft={1}   marginBottom={1} marginTop={1} >  
                                    <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginLeft={5}   >
                                          <Grid container direction="column" item xs={4}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                                <span>BANK NAME 1</span>
                                          </Grid> 
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3}} >
                                                <TextField name='BankAcctName1'  disabled={isDisabled} inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 8px',}, }}   value={Profile.BankAcctName1} onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  } size="medium" variant="outlined" fullWidth required/>
                                          </Grid> 
                                    </Grid>
                                    <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginLeft={5}>
                                          <Grid container direction="column" item xs={4}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                                <span>BANK ACCT #.</span>
                                          </Grid> 
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3}} >
                                          <TextField name='BankAcctNo1'   disabled={isDisabled} inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 8px',}, }}   value={Profile.BankAcctNo1} onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  } size="medium" variant="outlined" fullWidth required/>
                                          </Grid> 
                                    </Grid>
                                    <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginLeft={5}>
                                          <Grid container direction="column" item xs={4}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                                <span>BANK NAME 2</span>
                                          </Grid> 
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3}} >
                                                <TextField name='BankAcctName2'  disabled inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 8px',}, }}   value={Profile.BankAcctName2} onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  } size="medium" variant="outlined" fullWidth required/>
                                          </Grid> 
                                    </Grid>
                                    <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between" marginLeft={5} >
                                          <Grid container direction="column" item xs={4}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                                <span>BANK ACCT #.</span>
                                          </Grid> 
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3}} >
                                                <TextField name='BankAcctNo2' disabled  inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 8px',}, }}  value={Profile.BankAcctNo2} onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  }  size="medium" variant="outlined" fullWidth required/>
                                          </Grid> 
                                    </Grid>
                              </Grid>


                        </Grid>     
                  
                  </Grid>   

                  
                  <Grid container direction="row" alignItems="flex-start" justifyContent ='left' 
                        item xs={12}  justify="space-between"  
                        marginBottom={2}
                  >
                  
                        <Grid container direction="row" alignItems="center" justifyContent="center" item xs={12} border={1} borderColor='gray' borderBottom={2} sx={{bgcolor: 'gray', borderTopLeftRadius: 5, borderTopRightRadius: 5, borderBottomLeftRadius: 5, borderBottomRightRadius: 5 }}  >  
                                    <span><font color='white'>EMPLOYMENT / RESIGNATION INFORMATION</font></span>
                        </Grid>

                        <Grid container direction="column" alignItems="flex-start" justifyContent ='left' item xs={6}  justify="space-between"  >

                              <Grid container direction="row" alignItems="left" justifyContent="left" item xs={12} marginLeft={0} border={0}  marginBottom={0} marginTop={1} >
                                    
                                    <Grid container direction="column" alignItems="left"  item xs={4} marginLeft={1}  border={0}  marginBottom={2} marginTop={1} >
                                          <span> Date of employment </span> 
                                    </Grid>

                                    <Grid container direction="column" alignItems="left"  item xs={4} marginLeft={1}  border={0}  marginBottom={2} marginTop={1} >
                                          <DatePicker 
                                                      name     = 'Hiredate'
                                                      label    = ''
                                                      isDisabled={isDisabled}
                                                      value    = { Profile.Hiredate} 
                                                      onChange = { (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value })) }  
                                                      
                                          />  
                                    </Grid>
                                    
                              </Grid>

                              <Grid container direction="row" alignItems="left" justifyContent="left" item xs={12} marginLeft={0} border={0}  marginBottom={0} marginTop={1} >
                                    
                                    <Grid container direction="column" alignItems="left"  item xs={4} marginLeft={1}  border={0}  marginBottom={2} marginTop={1} >
                                          {/* <CheckBox1 name='DateofResignation'  value= { Profile.DateofResignation === true ? 1: 0 } label='Date of separation' fontColor='#0099ff' onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value })  ) } />      */}
                                          <CheckBox1 name='isDateResigned'  isDisabled={isDisabled} value= { Resigned } label='Date of separation' fontColor='#0099ff' onChange={ 
                                                (evt) => { 
                                                            setResigned ( evt.target.value ) 
                                                            setProfile ( (prev) => ({...prev, DateofResignation: Resigned? refDateResigned.value : null }))
                                                            // setProfile ( (prev) => ({...prev, DateofResignation: evt.target.value == true? refDateResigned.value : null }))
                                                          }

                                                } 
                                          />     
                                    </Grid>

                                    <Grid container direction="column" alignItems="left"  item xs={4} marginLeft={1}  border={0}  marginBottom={2} marginTop={1} >
                                          
                                          <DatePicker 
                                                      name     =  'DateofResignation'
                                                      ref = {refDateResigned}
                                                      label    =  ''
                                                      // value    =  { Resigned && Profile.DateofResignation !== null ? Profile.DateofResignation: null } 
                                                      // value    =  { Profile.DateofResignation !== null ? Profile.DateofResignation: null } 
                                                      isDisabled={isDisabled}
                                                      value    =  { Profile.DateofResignation !== null? Profile.DateofResignation: new Date() } 
                                                      onChange =  { (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value })) }  
                                                      // onChange =  { (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: Resigned? evt.target.value: null })) }  
                                                      // disabled
                                                      
                                          />  
                                          
                                          {console.log (`Profile.DateofResignation ${Profile.DateofResignation}`)}
                                          {console.log (`Resigned ${Resigned}`)}
                                          {console.log (`new Date()  ${Profile.DateofResignation !== null? Profile.DateofResignation: new Date() }`)}
                                          
                                          
                                    </Grid>

                              </Grid>
            
                        </Grid> 


                        <Grid container direction="row" alignItems="left" justifyContent="left" item xs={6} marginLeft={0} border={0}  marginBottom={0} marginTop={1} >
                                    
                              <Grid container direction="column" alignItems="left"  item xs={4} marginLeft={1}  border={0}  marginBottom={2} marginTop={1} >
                                    <span> Type of separation </span> 
                              </Grid>

                              <Grid container direction="column" alignItems="left"  item xs={4} marginLeft={1}  border={0}  marginBottom={2} marginTop={1} >
                                    <div>
                                          <Select
                                                name='SPCode'
                                                label=''
                                                isDisabled={isDisabled}
                                                value={Profile.SPCode}
                                                onChange={  (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) }
                                                options={ 
                                                      fSeparationCodes.map( (item, idx) => {
                                                      return {id: item.SPCode, name: item.Attrision_Reason}
                                                }) 
                                                }
                                                variant='outlined'  
                                                // style={ {label: 'basic' } }
                                                style={ {val: { width: 200, height: 31, fontSize: "1rem", padding: 0 } } }
                                          />
                                    </div> 


                              </Grid>
                              
                        </Grid>

                        
                  
                  </Grid>

                  <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  >
                  
                        <Grid container direction="row" alignItems="center" justifyContent="center" item xs={12} border={1} borderColor='gray' borderBottom={2} sx={{bgcolor: 'gray', borderTopLeftRadius: 5, borderTopRightRadius: 5, borderBottomLeftRadius: 5, borderBottomRightRadius: 5 }}  >  
                                    <span><font color='white'>OTHER PERSONAL INFORMATION</font></span>
                        </Grid>

                        <Grid container direction="column" alignItems="flex-start" justifyContent ='left' item xs={6}  justify="space-between"  >

                              <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3}} >
                                    <TextField name='ProvAdd'   label='Provincial Add.'    inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }}  value={Profile.ProvincialAddress} onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  }  size="medium" variant="filled" fullWidth />
                              </Grid> 
                              <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3}} >
                                    <TextField name='City'   label='City'    inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }}  value={Profile.City} onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  }  size="medium" variant="filled" fullWidth />
                              </Grid> 
                              <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3}} >
                                    <TextField name='ZipCode'   label='ZipCode'    inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }}  value={Profile.ZipCode} onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  }  size="medium" variant="filled" fullWidth />
                              </Grid> 
                              <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3}} >
                                    <TextField name='Landline'   label='Landline'    inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }}   value={Profile.Landline} onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  } size="medium" variant="filled" fullWidth />
                              </Grid> 
                              <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3}} >
                                    <TextField name='MobileNo'   label='Mobile'    inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }}  value={Profile.MobileNo} onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  }  size="medium" variant="filled" fullWidth />
                              </Grid> 
                              
                              <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3}} >
                                    <TextField name='EmailAddress'   label='Email Add.'    inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }}  value={Profile.EmailAddress} onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  }  size="medium" variant="filled" fullWidth />
                              </Grid> 
                              
                              <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3}} border={0}>
                                    <Grid container direction="row" alignItems="left" justifyContent="left" item xs={12} marginLeft={0} border={0}  marginBottom={0} marginTop={1} >
                                          <Grid container direction="column" alignItems="left"  item xs={5} marginLeft={1}  border={0}  marginBottom={2} marginTop={1} >
                                                <DatePicker 
                                                            name     = 'Birthdate'
                                                            label    = 'Date of Birth'
                                                            value    = { Profile.Birthdate} 
                                                            onChange = { (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value })) }  
                                                            
                                                /> 
                                          </Grid>
                                          {/* <Grid container direction="column" alignItems="left"  item xs={5} marginLeft={1}  border={0} marginBottom={2} marginTop={1} >
                                                <DatePicker 
                                                            name     = 'Hiredate'
                                                            label    = 'Date of Hire'
                                                            isDisabled={isDisabled}
                                                            value    = { Profile.Hiredate} 
                                                            onChange = { (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value })) }  
                                                            
                                                /> 
                                          </Grid> */}
                              </Grid>
                              
                              </Grid> 
                              
                              
                              <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3 }} >
                                    <RadioGroup name=     'CivilStatus'   label=    'Civil Status' value=    {Profile.CivilStatus || 'Single'}
                                          items=    { [ {'id': 'Single', label: 'Single'}, {'id': 'Married', label: 'Married'}] }
                                          onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  }  
                              
                              /> 
                        </Grid>

                        </Grid> 

                        <Grid container direction="column" alignItems="flex-start" justifyContent ='left' item xs={6}  justify="space-between"  >
            
                              <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3}} >
                                    <TextField name='EmergencyContactNumber'   label='Emergency Contact#'    inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }}  value={Profile.EmergencyContactNumber}  onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  } size="medium" variant="filled" fullWidth />
                              </Grid> 
                              <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3}} >
                                    <TextField name='EmergencyContactPerson'   label='Contact Person'    inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }}  value={Profile.EmergencyContactPerson}  onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  } size="medium" variant="filled" fullWidth />
                              </Grid> 
                              <Grid container direction="row" alignItems="center"  sx={{ padding: .3, marginTop: 1.5, border:0 }}  >
                              <TextField name='Memo' label='Memo' inputProps={{ style: { fontSize: "1rem", height: '30px', padding: '0 15px',}, }}  value={Profile.Memo} onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  } size="medium"  multiline rows={5} autoComplete="off" variant="filled" fullWidth />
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




const EmployeeRates = ({Profile, setProfile, isDisabled}) => {
      
      // const [eProfile, setEProfile] = useState(Profile);
      // const [initialValue, setInitialValue] = useState({
      //               EmployeeID:           '',
      //               Payperiod:            'Semi-Monthly',
      //               DeductionPeriod:      'Semi-Monthly',
      //               EEMR_ID:              '',
      // });
  

      const [LstEEMR, setLstEEMR] = useState([]); 
      
 
      // const {
      //          values, 
      //          setValues,
      //          onInputChange,
      //       } = useForm(initialValue);
  
  
      // EEMR
      useEffect ( () => {
                        
            Axios.get('/api-eportal/eemr')
                  .then ((res) =>  {
                        setLstEEMR(res.data)
                        // console.log (`res.data:  ${res.data}`) 
                  })
                  .catch( (err) => {
                        setLstEEMR([])  
                        console.log (err);
                        alert(err)
                  });
            
      }, [])  
      
  

      const getEEMR = () => {

            return LstEEMR;
      
      }
          

          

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
        
         <Grid container direction="row" item xs={12} alignItems="flex-start" justify="space-between"   padding-top padding-bottom padding={1.5}
              sx={{
                        maxHeight: '70vh',
                        overflowY: 'auto',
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
             
              {/* COL1 */}
              <Grid container direction="column" item xs={4} alignItems="center" justify="space-between"  padding-top padding-bottom >
                  
                  <Grid container direction="column" alignItems="center" item xs={12}  marginLeft={6}>
                        <Grid container direction="column" alignItems="flex-start" item xs={6} marginBottom={.5}>
                            <Button sx={{width: '100%', padding: '8px', marginTop: '2px', }} disabled={isDisabled}  variant='contained' > EEMR Settings </Button >      
                        </Grid>
                        <Grid container direction="column" alignItems="flex-start" item xs={12} border={1}>
                              <Grid container direction="column" alignItems="left" item xs={6} sx={{ marginBottom: '2px', marginLeft: '10px'}}>
                                 <CheckBox1 name='isEEMR' isDisabled={isDisabled} value= {Boolean(Profile.isEEMR)}  label='EEMR [Enabled]' onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) } />    
                              </Grid>
                              <Grid container direction="column" alignItems="center" item xs={6} sx={{marginBottom: 1.5, marginTop: 1}}>
                                     <Select
                                          name='EEMR_ID'
                                          label='EEMR Setting'
                                          isDisabled={isDisabled}
                                          value={Profile.EEMR_ID } 
                                          onChange={(evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) }
                                          options={ 
                                                      getEEMR().map((item, idx) => {
                                                              return {id: item.EEMR_ID, name: item.EEMR_ID}
                                                      }) 
                                                  }
                                          variant="filled"
                                          style={ {label: 'basic' } }            
                                   />
                              </Grid>

                              <Grid item xs={12} border={0}  container direction="column" marginLeft={0} sx={{borderTopLeftRadius: 0, borderTopRightRadius: 0, marginBottom: 0 }}  >
                                    <Grid container direction="row" alignItems="center" justifyContent="center" item xs={12} border={0} borderColor='black' borderBottom={0} sx={{bgcolor: 'gray',  borderTopLeftRadius: 0, borderTopRightRadius: 0 }}  >  
                                          <span><font color='white'><b> Employee Rate </b></font></span>
                                    </Grid>
                                    <Grid container direction="row" alignItems="center" justifyContent="center" item xs={12} marginLeft={1}   >  
                                          <FormControl>
                                                <MUIRadioGroup row 
                                                            name='RateDay'
                                                            value={Profile.RateDay}
                                                            onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  }
                                                >
                                                      <FormControlLabel value='DailyRate'         control={<Radio disabled={isDisabled} />} label='Daily Rate' /> 
                                                      <FormControlLabel value='MonthlyRate'       control={<Radio disabled={isDisabled} />} label='Monthly Rate' /> 
                                                      
                                                </MUIRadioGroup>
                                          </FormControl>
                                    </Grid>
                              </Grid>

                        </Grid>
                  </Grid>

              </Grid>

              {/* COL2 */}
             <Grid container direction="column" item xs={8} alignItems="center" justify="space-between" border='1px' borderColor='gray' padding-top padding-bottom >
                  
                  <Grid item xs={12} border={1} marginLeft={6} sx={{borderTopLeftRadius: 3, borderTopRightRadius: 3, marginBottom: 1 }}  >
                        <Grid container direction="row" alignItems="center" justifyContent="center" item xs={12} border={1} borderColor='gray' borderBottom={2} sx={{bgcolor: 'gray', borderTopLeftRadius: 3, borderTopRightRadius: 3 }}  >  
                              <span><font color='white'>Payperiod</font></span>
                        </Grid>
                        <Grid container direction="row" alignItems="center" justifyContent="center" item xs={12} marginLeft={1}   >  
                              <FormControl>
                                    <MUIRadioGroup row 
                                                name='PayPeriod'
                                                value={Profile.PayPeriod}
                                                onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  } 
                                    >
                                          <FormControlLabel value='Daily'         control={<Radio disabled={isDisabled}  />} label='Daily' /> 
                                          <FormControlLabel value='Weekly'        control={<Radio disabled={isDisabled}  />} label='Weekly' /> 
                                          <FormControlLabel value='Semi-Monthly'  control={<Radio disabled={isDisabled} />} label='Semi-Monthly' /> 
                                          <FormControlLabel value='Monthly'       control={<Radio disabled={isDisabled} />} label='Monthly' /> 
                                    </MUIRadioGroup>
                              </FormControl>
                        </Grid>
                  </Grid>
                  
                  <Grid item xs={12} border={1} marginLeft={6} sx={{borderTopLeftRadius: 3, borderTopRightRadius: 3 }}  >
                        <Grid container direction="row" alignItems="center" justifyContent="center" item xs={12} border={1} borderColor='gray' borderBottom={2} sx={{bgcolor: 'gray', borderTopLeftRadius: 3, borderTopRightRadius: 3 }}  >  
                              <span><font color='white'>Deduction Period</font></span>
                        </Grid>
                        <Grid container direction="row" alignItems="center" justifyContent="center" item xs={12} marginLeft={1}   >  
                              <FormControl>
                                    {/* <FormLabel> Deduction Period </FormLabel> */}
                                    <MUIRadioGroup row 
                                                name='DeductionPeriod'
                                                value={Profile.DeductionPeriod}
                                                onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  }
                                    >
                                          <FormControlLabel value='Daily'         control={<Radio disabled={isDisabled} />} label='Daily' /> 
                                          <FormControlLabel value='Weekly'        control={<Radio disabled={isDisabled} />} label='Weekly' /> 
                                          <FormControlLabel value='Semi-Monthly'  control={<Radio disabled={isDisabled} />} label='Semi-Monthly' /> 
                                          <FormControlLabel value='Monthly'       control={<Radio disabled={isDisabled} />} label='Monthly' /> 
                                    </MUIRadioGroup>

                              </FormControl>
                        </Grid>
                  </Grid>

             </Grid>

         </Grid>    
               
       
         {/* 
           ROW2 ================================================================================================================================================================================ 
        */}
      
         <Grid container direction="row" item xs={12} alignItems="flex-start" justify="space-between"   padding-top padding-bottom padding={1.5}>
             {/* COL1 */}
             <Grid container direction="column" item xs={6} alignItems="center" justify="space-between"  padding-top padding-bottom >
                       
                        <Grid container direction="row" alignItems="center" justifyContent="center" item xs={12} border={.5} borderColor='gray' borderBottom={2} sx={{bgcolor: 'gray', borderTopLeftRadius: 3, borderTopRightRadius: 0, marginBottom: 1 }}  >  
                              <span><font color='white'>EMPLOYEE RATES</font></span>
                        </Grid>
                        <Grid container direction="row" alignItems="center" justifyContent="center" item xs={12} marginLeft={1}   >  
                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  >
                                    <Grid container direction="column" item xs={3}  alignItems="flex-start" sx={{ padding: 1, alignContent: 'left' }} >
                                          <span>Monthly Rate</span>
                                    </Grid> 
                                    <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3}} >
                                          <TextField name='BasicRPM'   disabled={isDisabled}  inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 8px',}, }}  value={Profile.BasicRPM} onChange = { (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  }  size="medium" variant="outlined" fullWidth required/>
                                    </Grid> 
                              </Grid>
                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  >
                                    <Grid container direction="column" item xs={3}  alignItems="flex-start" sx={{ padding: 1, alignContent: 'left' }} >
                                          <span>Daily Rate</span>
                                    </Grid> 
                                    <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3}} >
                                          <TextField name='BasicRPD'   disabled={isDisabled}  inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 8px',}, }}  value={Profile.BasicRPD} onChange = { (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  } size="medium" variant="outlined" fullWidth required/>
                                    </Grid> 
                              </Grid>
                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  >
                                    <Grid container direction="column" item xs={3}  alignItems="flex-start" sx={{ padding: 1, alignContent: 'left' }} >
                                          <span>Working Days</span>
                                    </Grid> 
                                    <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3}} >
                                          <TextField name='No_Of_Days'  disabled={isDisabled} inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 8px',}, }}  value={Profile.No_Of_Days} onChange = { (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  }  size="medium" variant="outlined" fullWidth required/>
                                    </Grid> 
                              </Grid>
                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  >
                                    <Grid container direction="column" item xs={3}  alignItems="flex-start" sx={{ padding: 1, alignContent: 'left' }} >
                                          <span>Hrs Work/Day </span>
                                    </Grid> 
                                    <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3}} >
                                          <TextField name='No_Of_Hrs'  disabled={isDisabled}  inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 8px',}, }}  value={Profile.No_Of_Hrs} onChange = { (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  }   size="medium" variant="outlined" fullWidth required/>
                                    </Grid> 
                              </Grid>
                             
                        </Grid>
             </Grid>     
             {/* COL2 */}
             <Grid container direction="column" item xs={6} alignItems="center" justify="space-between"  padding-top padding-bottom >
                       <Grid container direction="row" alignItems="center" justifyContent="center" item xs={12} border={1} borderColor='gray' borderBottom={2} sx={{bgcolor: 'gray', borderTopLeftRadius: 0, borderTopRightRadius: 3 }}  >  
                              <span><font color='white'>PAYMENT OPTIONS</font></span>
                        </Grid>
                        <Grid container direction="row" alignItems="center" justifyContent="center" item xs={12} marginLeft={1}   >  
                              <FormControl>
                                    {/* <FormLabel> Deduction Period </FormLabel> */}
                                    <MUIRadioGroup row 
                                                name='PaymentOption'
                                                value={Profile.PaymentOption}
                                                onChange= { (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  }
                                    >
                                          <FormControlLabel value='ATM / PAYCARD'         control={<Radio disabled={isDisabled} />}     label='ATM / PAYCARD' /> 
                                          <FormControlLabel value='CASH'                  control={<Radio disabled={isDisabled} />}     label='CASH' /> 
                                          <FormControlLabel value='CHECK'                 control={<Radio disabled={isDisabled} />}     label='CHECK' /> 
                                          <FormControlLabel value='DIRECT DEPOSIT'        control={<Radio disabled={isDisabled} />}     label='DIRECT DEPOSIT' /> 
                                          <FormControlLabel value='MOBILE WALLET'         control={<Radio disabled={isDisabled} />}     label='MOBILE WALLET' /> 
                                    </MUIRadioGroup>

                              </FormControl>
                        </Grid>
             </Grid>     
         </Grid>             

       

     

        </Form> 
     
      )
  
  }
     
  


  const Miscellaneous = ({Profile, setProfile, isDisabled}) => {
    
     const formRef = useRef(null);
     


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
      


      // *** Reserved for future use ***
      // <fieldset disabled>
      //    <input type="text" value="This is disabled" />
      //    <button>Can't click me</button>
      // </fieldset>


     
      return (
        
            <Form id="myForm" ref={formRef}>

                  <Grid container direction="row" alignItems="flex-start" justifyContent ='left' 
                        item xs={12}  justify="space-between"
                        marginTop={1}
                        marginBottom={2}  
                  >
                        
                        <Grid container direction="row" alignItems="center" justifyContent="center" item xs={12} border={1} borderColor='gray' borderBottom={2} sx={{bgcolor: 'gray', borderTopLeftRadius: 5, borderTopRightRadius: 5, borderBottomLeftRadius: 5, borderBottomRightRadius: 5, marginBottom: 1 }}  >  
                                    <span><font color='white'>GOV'T CONTRIBUTION AND TAXES</font></span>
                        </Grid>

                        <Grid container direction="column" alignItems="flex-start" justifyContent ='left' item xs={3}  justify="space-between"   >

                              <Grid container direction="row" alignItems="center" sx={{ padding: 0, bgcolor: 'cyan', }}  marginBottom={1}  >
                              <Grid container direction="row" xs={10} alignItems="flex-start" justifyContent ='center'  border={0}>
                                    <CheckBox1 name='check'  label='SSS Contribution' isDisabled={isDisabled} value= { Boolean(Profile.SSSContTableSet) || Boolean(Profile.SSSContSet) ? 1: 0 } onChange = { (evt) => setProfile ( (prev) => ({...prev, [`SSSContTableSet`]: evt.target.value, [`SSSContSet`]: false  }) )  }  />    
                                    </Grid>
                              </Grid> 
                              <Grid container direction="row" xs={10} alignItems="center" marginLeft={2.5} sx={{ padding: .3, bgcolor: 'divider', borderTopLeftRadius: 5, borderTopRightRadius: 5, borderBottomLeftRadius: 5, borderBottomRightRadius: 5, marginBottom: 1 }}  >  
                                    <Grid container direction="column" xs={6} alignItems="center" sx={{ padding: .3}} >
                                    <CheckBox1 name='SSSContTableSet' label='Table' isDisabled={isDisabled} value= { Boolean(Profile.SSSContTableSet) } onChange = { (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value, [`SSSContSet`]: evt.target.value? false: Boolean(Profile.SSSContSet)   }) )  } />    
                                    </Grid>

                                    <Grid container direction="column" xs={6} alignItems="flex-start" sx={{ padding: .3}} >
                                    <CheckBox1 name='SSSContSet'  label='Manual' isDisabled={isDisabled} value= {Boolean(Profile.SSSContSet)} onChange = { (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value, [`SSSContTableSet`]: evt.target.value? false: Boolean(Profile.SSSContTableSet)  } ) )  } />    
                                    </Grid>
                              </Grid> 
                              
                              <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3}} >
                                    <TextField name='SSS_ER'   label='SSS ER' disabled={isDisabled} inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }}  value= {Profile.SSS_ER} onChange = { (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  } size="medium" variant="filled" fullWidth />
                              </Grid> 
                              <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3}} >
                                    <TextField name='EC_ER'   label='EC ER'  disabled={isDisabled}  inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }}  value= {Profile.EC_ER} onChange = { (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  } size="medium" variant="filled" fullWidth />
                              </Grid> 
                              <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3}} >
                                    <TextField name='SSS_EE'   label='SSS EE'  disabled={isDisabled}  inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }}  value= {Profile.SSS_EE} onChange = { (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  }  size="medium" variant="filled" fullWidth />
                              </Grid> 
                              
                              
                        </Grid> 

                        <Grid container direction="column" alignItems="flex-start" justifyContent ='left' item xs={3}  justify="space-between"  >

                              <Grid container direction="row" alignItems="center" sx={{ padding: 0, bgcolor: 'cyan'}}  marginBottom={1}>
                                    <CheckBox1 name='check'  label='PhilHealth Contribution' isDisabled={isDisabled} value= { Boolean(Profile.PhilHealthContTableSet) || Boolean(Profile.PhilHealthContSet) ? 1: 0 } onChange = { (evt) => setProfile ( (prev) => ({...prev, [`PhilHealthContTableSet`]: evt.target.value, [`PhilHealthContSet`]: false  }) )  }  />    
                              </Grid> 
                              <Grid container direction="row" xs={10} alignItems="center" marginLeft={2.5} sx={{ padding: .3, bgcolor: 'divider', borderTopLeftRadius: 5, borderTopRightRadius: 5, borderBottomLeftRadius: 5, borderBottomRightRadius: 5, marginBottom: 1 }}  >  
                                    <Grid container direction="column" xs={6} alignItems="center" sx={{ padding: .3}} >
                                        <CheckBox1 name='PhilHealthContTableSet'  label='Table' isDisabled={isDisabled} value= {Boolean(Profile.PhilHealthContTableSet)} onChange = { (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value, [`PhilHealthContSet`]: evt.target.value? false: Boolean(Profile.PhilHealthContSet)  }) )  } />    
                                    </Grid>
                                    <Grid container direction="column" xs={6} alignItems="flex-start" sx={{ padding: .3}} >
                                       <CheckBox1 name='PhilHealthContSet'  label='Manual' isDisabled={isDisabled} value= {Boolean(Profile.PhilHealthContSet)} onChange = { (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value, [`PhilHealthContTableSet`]: evt.target.value? false: Boolean(Profile.PhilHealthContTableSet)  }) )  } />    
                                    </Grid>
                              </Grid> 
                              
                              <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3}} >
                                    <TextField name='MED_EE'   label='MED ER'  disabled={isDisabled} inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }}  value= {Profile.MED_EE} onChange = { (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  }  size="medium" variant="filled" fullWidth />
                              </Grid> 
                              <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3}} >
                                    <TextField name='MED_ER'   label='MED EE' disabled={isDisabled}   inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }}   value= {Profile.MED_ER} onChange = { (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  } size="medium" variant="filled" fullWidth />
                              </Grid> 
                              
                              
                              
                        </Grid> 

                        <Grid container direction="column" alignItems="flex-start" justifyContent ='left' item xs={3}  justify="space-between"  >

                              <Grid container direction="row" alignItems="center" sx={{ padding: 0, bgcolor: 'cyan'}}  marginBottom={1}>
                                    <CheckBox1 name='check'  label='Pag-IBIG Contribution' isDisabled={isDisabled} value= { Boolean(Profile.PagIbigContTableSet) || Boolean(Profile.PagIbigContSet) ? 1: 0 } onChange = { (evt) => setProfile ( (prev) => ({...prev, [`PagIbigContSet`]: evt.target.value, [`PagIbigContTableSet`]: false  }) )  }  />    
                              </Grid> 
                              <Grid container direction="row" xs={10} alignItems="center" marginLeft={2.5} sx={{ padding: .3, bgcolor: 'divider', borderTopLeftRadius: 5, borderTopRightRadius: 5, borderBottomLeftRadius: 5, borderBottomRightRadius: 5, marginBottom: 1 }}  >  
                                    <Grid container direction="column" xs={6} alignItems="center" sx={{ padding: .3}} >
                                        <CheckBox1 name='PagIbigContTableSet' label='Table' isDisabled={isDisabled} value= {Boolean(Profile.PagIbigContTableSet)} onChange = { (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value, [`PagIbigContSet`]: evt.target.value? false: Boolean(Profile.PagIbigContSet) }) )  } />    
                                    </Grid>
                                    <Grid container direction="column" xs={6} alignItems="flex-start" sx={{ padding: .3}} >
                                        <CheckBox1 name='PagIbigContSet' label='Manual' isDisabled={isDisabled} value= {Boolean(Profile.PagIbigContSet)} onChange = { (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value, [`PagIbigContTableSet`]: evt.target.value? false: Boolean(Profile.PagIbigContTableSet) }) )  } />    
                                    </Grid>
                              </Grid> 
                              
                              <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3}} >
                                    <TextField name='PagIbigERCont'   label='Employer'  disabled={isDisabled}  inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }}   value= {Profile.PagIbigERCont} onChange = { (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  } size="medium" variant="filled" fullWidth />
                              </Grid> 
                              <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3}} >
                                    <TextField name='PagIbigECont'   label='Employee'  disabled={isDisabled} inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }}   value= {Profile.PagIbigECont} onChange = { (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  } size="medium" variant="filled" fullWidth />
                              </Grid> 
                              
                              
                        </Grid>  

                        <Grid container direction="column" alignItems="flex-start" justifyContent ='left' item xs={3}  justify="space-between"  >

                              <Grid container direction="row" alignItems="center" sx={{ padding: 0, bgcolor: 'cyan'}}  marginBottom={1}>
                                    <CheckBox1 name='check'  label='W/TAX' isDisabled={isDisabled} value= { Boolean(Profile.ETaxTableSet) || Boolean(Profile.ETaxSet) ? 1: 0 } onChange = { (evt) => setProfile ( (prev) => ({...prev, [`ETaxTableSet`]: evt.target.value, [`ETaxSet`]: false  }) )  }  />    
                              </Grid> 
                              <Grid container direction="row" xs={10} alignItems="center" marginLeft={2.5} sx={{ padding: .3, bgcolor: 'divider', borderTopLeftRadius: 5, borderTopRightRadius: 5, borderBottomLeftRadius: 5, borderBottomRightRadius: 5, marginBottom: 1 }}  >  
                                    <Grid container direction="column" xs={6} alignItems="center" sx={{ padding: .3}} >
                                         <CheckBox1 name='ETaxTableSet' label='Table' isDisabled={isDisabled} value= {Boolean(Profile.ETaxTableSet)} onChange = { (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value, [`ETaxSet`]: evt.target.value? false: Boolean(Profile.ETaxSet) }) )  } />    
                                    </Grid>
                                    <Grid container direction="column" xs={6} alignItems="flex-start" sx={{ padding: .3}} >
                                         <CheckBox1 name='ETaxSet' label='Manual' isDisabled={isDisabled} value= {Boolean(Profile.ETaxSet)} onChange = { (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value, [`ETaxTableSet`]: evt.target.value? false: Boolean(Profile.ETaxTableSet) }) )  } />    
                                    </Grid>
                              </Grid> 
                              
                              <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3}} >
                                    <TextField name='ETax'   label='Per Month'  disabled={isDisabled}  inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }}  value= {Profile.ETax} onChange = { (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  }  size="medium" variant="filled" fullWidth />
                              </Grid> 
                              
                              
                              
                        </Grid> 
                  
                  
                  </Grid>


            </Form> 
         
     
      )

}



export const Attachments = ({Profile, setProfile, accountability, setAccountability, isDisabled}) => {
      
      
      const [Popup, setPopup] = useState({selected: null, id: ''});
      const [AttachFile, setAttachFile] = useState(false);
      
      const handleOpenMenu = (evt, empID) => {
            evt.preventDefault();
            console.log (`evt ${evt.currentTarget}`)
            return  setPopup({selected: evt.currentTarget, id: empID});
        };
      
      const handleCloseMenu = () => {
            return  setPopup({selected: null, id: ''});
        };

      
        
        
      const StyledTableCell = styledMui(TableCell)(({ theme }) => ({
            [`&.${tableCellClasses.head}`]: {
            backgroundColor: theme.palette.common.black,
            color: theme.palette.common.white,
            },
            [`&.${tableCellClasses.body}`]: {
            fontSize: 12,
            },
      }));
      
      const StyledTableRow = styled(TableRow)(({ theme }) => ({
            '&:nth-of-type(odd)': {
            backgroundColor: theme.palette.action.hover,
            },
            // hide last border
            '&:last-child td, &:last-child th': {
            border: 0,
            },
      }));


      
      const styles = {
            button: {
                      width: 30, 
                      height: 30,
                      padding: 3,
                    },
            icon:   {
                      width: 5, 
                      height: 5,
                    },
        };
      





      function createData( name, calories, fat, carbs, protein) {
            return { name, calories, fat, carbs, protein };
      }
    
      
      // const rows = [
      //   createData('Frozen yoghurt', 159, 6.0, 24, 4.0),
      //   createData('Ice cream sandwich', 237, 9.0, 37, 4.3),
      //   createData('Eclair', 262, 16.0, 24, 6.0),
      //   createData('Cupcake', 305, 3.7, 67, 4.3),
      //   createData('Gingerbread', 356, 16.0, 49, 3.9),
      // ];
      
      const rows = accountability;

      
      
      return (
         
            <>   <br/>
                 <Button id='UFile' onClick = { () => setAttachFile(true) } sx={{backgroundColor: 'light', color: 'darkblue', borderColor: 'lightblue',}} disabled={!isDisabled} variant='outlined'  > Attach file </Button>
                 {
                  AttachFile ?   <FileAttachment tblDestination = 'tblephotos' setAttachFile={setAttachFile} /> : null
                 } 

                 <br/><br/>

                 <TableContainer component={Paper}>
                        <Table sx={{ minWidth: 700 }} aria-label="customized table">
                        <TableHead>
                        {/* <StyledTableRow> */}
                        <TableRow>
                              <TableCell>Accnt. No</TableCell>
                              <TableCell align="right">Accnt. Name</TableCell>
                              {/* <TableCell align="right">Fat&nbsp;(g)</TableCell>     */}
                              <TableCell align="right">Date Received</TableCell>
                              <TableCell align="right">File Attachment</TableCell>
                              <TableCell align="right">Notes</TableCell>
                              <TableCell align="right">|Manage</TableCell>
                        </TableRow>
                        </TableHead>
                        <TableBody>
                              {  
                                    rows.map((row) => (
                                          <TableRow key={row.name}>
                                                 {/* <StyledTableCell component="th" scope="row"> */}
                                                <TableCell component="th" scope="row">
                                                   {row.AccntNo}
                                                </TableCell>
                                                <TableCell align="right">{row.AccntName}</TableCell>
                                                <TableCell align="right">{row.Description}</TableCell>
                                                <TableCell align="right">{moment(row.DateReceived).format('MM/DD/YYYY')}</TableCell>
                                                <TableCell align="right">{row.File_Attachment}</TableCell>
                                                
                                                {/* <StyledTableCell name= 'operator' align="right" size='small' padding="none" > */}
                                                <TableCell name= 'operator' align="right" size='small'>
                                                      <IconButton style={styles.button } iconStyle={styles.icon} color="inherit" onClick = { (evt) => handleOpenMenu (evt,  row.name ) } >
                                                            <Iconify icon={'eva:more-vertical-fill'}  />
                                                      </IconButton>
                                                </TableCell>
                                                

                                          </TableRow>
                                    ))
                              }
                        </TableBody>
                                   
                        </Table>
                                       

                        </TableContainer> 

                        {
                              <Popover
                                    open =            {Boolean(Popup.selected)}
                                    anchorEl =        {Popup.selected}
                                    onClose =         {handleCloseMenu}
                                    anchorOrigin =    {{ vertical: 'top', horizontal: 'left' }}
                                    transformOrigin = {{ vertical: 'top', horizontal: 'right' }}
                                    PaperProps = {{
                                                      sx: {
                                                      p: 1,
                                                      height: '100%',
                                                      width: '100%',
                                                      '& .MuiMenuItem-root': {
                                                            px: 1,
                                                            typography: 'body2',
                                                            borderRadius: 0.75,
                                                      },
                                                      },
                                                }}
                              >
                                    
                                    <MenuItem  onClick={ () =>  alert("setProfile( {isEditProfile: !newProfile.isEditProfile, Mode: 'Edit', Id: open.id} )") } >
                                    {/* <Iconify icon={'eva:edit-fill'} sx={{ mr: 2 }} /> { `Edit ${open.id}` } */}
                                        <Iconify icon={'eva:edit-fill'} sx={{ mr: 2 }} /> { `Add` } 
                                    </MenuItem>

                                    <MenuItem sx={{ color: 'error.main' }}  onClick={ () => alert ('Delete') } >
                                        <Iconify icon={'eva:trash-2-outline'} sx={{ mr: 2 }} /> { `Remove` }
                                    </MenuItem>

                              </Popover>
                        } 
            </>

        );
      
    
    }


 export default EmpProfile;

//  <TextField  InputLabelProps={{ shrink: true }} label="LastName" placeholder='Enter LastName' sx={{ width: '250px', height: '5px',}}/>
