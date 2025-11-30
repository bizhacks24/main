import React, {useState, useEffect, useMemo , useRef, forwardRef, useImperativeHandle} from 'react';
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


import  {ModalDisplay, FileAttachment, LoadPic, StripDataImageinBase64, convertBase64toBlob, getDataBlob,getBlobFile, IDGenerator } from '../../api/functions';
import { data as dataProfile, userData, fetchProfile, doProfileFetch, fetchProfileStatus, fetchNewGeneratedID, addNewRecord, changePassword  } from '../../features/users/usersSlice';
import { fetchUserGroups, allUserGroups } from '../../features/users/userGroupsSlice';
import UserGroups from './UserGroups';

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
  

function getImgFileBase64(inputElementID, Profile, setProfile) {
            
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
                        
                        // saveUploadImage(refEProfile.current.getCurrent_Id()) ;
                        
                        // saveUploadImage(myBlob, Profile.EmployeeID)
                        
                   }  


                  
             };

             reader.onerror = function (error) { 
                   console.log('Error: ', error); 
             };
       }

       return fileBase64;
} 



// ====================================================================================================================================================================================

const ChangePassword = ({data, setData}) => {
           
      const dispatch = useDispatch(); 
      
      // In order to gain access to the child component instance, you need to assign it to a `ref`, so we call `useRef()` to get one
      const refDataEntry = useRef();
      

      const [DialogActionsVisibility, setDialogActionsVisibility] = useState(true);

      // const [Mode, setMode]  = useState(data.Mode);
      const [Open, setOpen] = useState(true);
      // const [validatePdfReport, setValidatePdfReport] = useState({fields: [], validateReport: false});

      // const [isGenerateNewID, setGenerateNewID] = useState(false);    
      // const [fetchProgressValue, setfetchProgressValue]  = useState (0);
      
      const [Profile, setProfile] = useState({...data});

    // alert (`AuthData :${JSON.stringify(Profile)}`)
      



      // useEffect (() => {
      //      dispatch(doProfileFetch('Idle'))
      // }, [Mode, dispatch]);  

      
      // const fStatus  = useSelector (fetchProfileStatus);


      // useEffect (() => {
      //       if (Mode === 'AddNewRecord' && fStatus === 'Init') {  dispatch(fetchNewGeneratedID() ) }
      // }, [fStatus, dispatch]);  //}, [fStatus, dispatch]);  

    // const curData = useSelector(userData) 
      
      
      
      // const result = useMemo( ()=> {

      //      // if (fStatus === 'Idle'){
      //          dispatch (fetchProfile( (typeof data.USRCode !== 'undefined') ? data.USRCode: curData.Profile.USRCode   ) ) ;   
      //      // } 

      // }, [dispatch])
      
      
      // const curData = useSelector(userData) 

       

     // useEffect ( () => {
            
            
                  
            // if (fStatus === 'Idle') {
            //       // dispatch (fetchProfile( (typeof data.dataProfile.USRCode !== 'undefined') ? data.dataProfile.USRCode: curData.Profile.USRCode   ) ) ;   
            // }
            // if (fStatus === 'Succeeded' && (typeof curData !== 'undefined' && curData !== '') ) {
         //          setProfile (curData);          
            // }
            
            
  
      // }, [ dispatch ]) 
      // }, [Mode, fStatus, data.dataProfile.USRCode, dispatch ]) 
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
            setData(false)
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



      function OnSaveRecord () {
            
            try {
            
                  // Let Validate
                  if (validateForm(Profile) === false) return 0
                  if (validatePassword(Profile) === false) return 0
      
                  dispatch ( changePassword (refDataEntry.current.getCurrent_Data()) )  


                  swAlert.fire({
                                    title: 'Account',
                                    text: 'Update Complete!',
                                    icon: 'info',
                                    confirmButtonText: 'OK',
                                    
                                    // Applying inline style to set z-index higher than Material-UI Dialog
                                    customClass: {
                                          container: 'my-swal'
                                    },
                  });
                  

            } catch(err) {
                  
                  swAlert.fire({
                        title: 'Account',
                        text: `Error has been encoutered! ${err}`,
                        icon: 'warning',
                        confirmButtonText: 'OK',
                        
                        // Applying inline style to set z-index higher than Material-UI Dialog
                        customClass: {
                              container: 'my-swal'
                        },
                 })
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
                        <DialogTitle id='dialog-title' marginLeft='-10px' > {`User Account [Edit]`} 
                        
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
                              
                              <DataEntry ref={refDataEntry} Profile={Profile} setProfile={setProfile}  setDialogActionsVisibility = {setDialogActionsVisibility} /> 
                              

                        </DialogContent>    

                        {  DialogActionsVisibility? 
                                    
                                    <DialogActions sx={{marginTop: '-25px', marginBottom: '5px', marginRight: '25px',}} >
                                    
                                          {/* Save */}
                                          <Button onClick = {  () => OnSaveRecord() }  sx={{backgroundColor: 'light', color: 'darkblue' }} variant='outlined'> Update </Button>    
                                          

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
           <Box sx={{ borderBottom: 0, borderBottomWidth: '0px', borderColor: 'divider', margin: '0px',  bgcolor: 'background.paper', width: '460px', height: '320px', padding: '0px' }}   >
                 
                  
                        {/* <Box border={2} color='divider' padding={1} sx={{ marginLeft: '-35px', width: '480px'}}  >  */}
                             <Details Profile={Profile} setProfile={setProfile}  />  
                        {/* </Box> */}
                  
              
            </Box>

      )

} );


// ====================================================================================================================================================================================

const Details = ({Profile, setProfile}) => {
    
   const dispatch = useDispatch();
   
   const imgPhotoRef = useRef();
   const inputOpenFileRef = React.createRef()

    useEffect ( () => {
      dispatch(fetchUserGroups( {UserRecordLevelRights: {}, setfetchProgressValue: 0} ) )
    }, []);  


  
  
    const showOpenFileDlg = () => {
           
      inputOpenFileRef.current.click()
     
      console.log (` inputOpenFileRef.current.value ${inputOpenFileRef.current.value}`);
    
    }


    const onInputChange = (evt) => {
          setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )         
    }


     

 
    return (
    
//      <Form noValidate autoComplete='off' >
    
       <Grid container direction="row" item xs={12} alignItems="flex-start" justify="space-between"  padding-top padding-bottom padding={1} >
    
         <Grid container direction="column" item xs={12} alignItems="flex-start" justify="space-between"  padding-top padding-bottom >

                  <Grid container direction="row" alignItems="flex-start" item xs={6} marginTop={0} paddingBottom={.5}>
                        <Grid container direction="column" alignItems="flex-start" item xs={6}>
                            <H1><font color='darkblue'>Account Information</font></H1> 
                        </Grid>
                  </Grid>
                   
                  
                  <Grid container direction="row" justifyContent ='left' item xs={12}  justify="space-between"  >
                       <Grid container direction="column" alignItems="flex-start" item xs={6}  sx={{ padding: .3 }} >
                           <TextField name='USRCode' label='User Code' disabled value={Profile.USRCode}  onChange ={ onInputChange } inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }}  size="medium"  variant="filled" color='secondary'  required  />  
                       </Grid>
                       {/* <Grid container direction="column" alignItems="flex-start" item xs={6}  sx={{ padding: .3 }} >
                           <TextField name='EnrollNo' label='EnrollNo' inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }}  size="medium"  variant="filled" color='secondary'  />  
                       </Grid> */}
                  </Grid>


                  <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  >
                      
                      <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3}} >
                         <TextField id='Username' name='Username'   label='Username' value={Profile.Username}  onChange ={ onInputChange }  inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }}   size="medium" variant="filled" fullWidth required/>
                      </Grid> 
                      
                      <Grid container direction="row" alignItems="flex-start" sx={{ padding: .3 }} >
                           <TextField type='Password' name='Password' label='Password' textmode='password' value={ Profile.Password } onChange ={ onInputChange } inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }}  size="medium" variant="filled" fullWidth required/>
                      </Grid> 
                      <Grid container direction="row" alignItems="flex-start" marginBottom={2} sx={{ padding: .3 }} >
                           <TextField type='Password' name='ConfirmedPassword' label='Confirm Password' textmode='password' value={ Profile.ConfirmedPassword } onChange ={ onInputChange } inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 80px',}, }}  size="medium" variant="filled" fullWidth required/>
                      </Grid> 

                      <div width='100%'>

                              <img id='imgPhoto' 
                                    ref={imgPhotoRef} 
                                    src = { Boolean(Profile.Photo) && ( Profile.Photo instanceof Blob ? URL.createObjectURL(Profile.Photo) : LoadPic("data:image/png;base64, ", Profile.Photo) )  }
                                    
                                    // src = { String(Profile.Photo) }
                                    // src = { Boolean(Profile.Photo) && URL.createObjectURL(Profile.Photo)}
                                    //  src = { Boolean(Profile.Photo) && `${Profile.Photo}` }
                                    //  src = { Boolean(Profile.Photo) && `data:image/png;base64, ${Buffer.from(Profile.Photo).toString('Base64')}` }
                                    // reserved code: src = {   Boolean(Profile.Photo) &&  URL.createObjectURL(Profile.Photo)  }
                                    
                                    alt="Click to load your Photo here!" 
                                    align='center' 
                                    width={180} 
                                    height={180} 
                                    style={{ label: 'basic', cursor: 'pointer', borderRadius: '3%', border: "2px dashed  #808080", margin: "0px" }} 
                                    
                              />
                              
                              {/* reserved code: accept=".png, .jpg, .jpeg */}
                              {
                                    // const myBuffer = Buffer.from(someBase64String, 'base64');
                              //  console.log (`imageforQuery ('InputFilePhoto').then( blob => blob ) ${imageforQuery ('InputFilePhoto').then( blob => blob )}`)
                              }
                              
                              <input id='InputFilePhoto' name='Photo' ref={inputOpenFileRef} type="file" accept="image/*" style={{ display: "none" }}  onChange = { () => getImgFileBase64 ('InputFilePhoto', Profile, setProfile)} />
                              
                              {/* <input id='InputFilePhoto' name='Photo' ref={inputOpenFileRef} type="file" accept="image/*" style={{ display: "none" }}  onChange = { (e) =>  setProfile ( (prev) => ( {...prev, [e.target.name]:  e.target.files[0]} ) )  } /> */}
                              {/* <input id='InputFilePhoto' name='Photo' ref={inputOpenFileRef} type="file" accept="image/*" style={{ display: "none" }}  onChange = { (e) =>  setProfile ({...Profile, Photo:  getBlobFile( e.target.value )})  } /> */}
                              
                              

                              {/* <input id='InputFilePhoto' name='Photo' ref={inputOpenFileRef} type="file" accept="image/*" style={{ display: "none" }}  onChange = { () => setProfile( {...Profile, Profile: imageforQuery ('InputFilePhoto').then( blob => blob ) })  } /> */}
                              
                              <Button sx={{width: '100%', padding: '8px', marginTop: '2px'}} variant='contained' onClick={ showOpenFileDlg }  > Change Photo </Button >      

                        </div>
                      

                  </Grid>
                  
         </Grid>
      
      </Grid> 

      // </Form> 
   
    )

}



// ====================================================================================================================================================================================
const CompanyInfo = ({List}) => {
    
       
     

      return (
      
            <Paper sx={{ width: '100%', overflow: 'hidden' }}>
                <h1>User Photo Here...</h1>
                
                  
            </Paper>

      );
  }
     
 

export default ChangePassword;

//  <TextField  InputLabelProps={{ shrink: true }} label="Lastname" placeholder='Enter Lastname' sx={{ width: '250px', height: '5px',}}/>
