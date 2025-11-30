import React, {useState, useEffect, useRef, forwardRef, useImperativeHandle} from 'react';
import { useDispatch, useSelector } from 'react-redux';
 

import { Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, 
          Button, Box,  Tab, Paper, TextField, 
          MenuItem, InputLabel,
          Checkbox,
          Grid, 
          FormGroup, 
          FormControl, FormLabel, RadioGroup as MUIRadioGroup, FormControlLabel, Radio, 
          ThemeProvider, useTheme, createTheme,Typography,
          TableContainer, Table, TableBody, TableHead, TableRow, TableCell, TablePagination,

          List,ListItem,ListItemText, ListItemButton, IconButton,Avatar, ListItemAvatar ,
          
          styled as StyledMui
          
        } from '@mui/material';


import { styled as styledX } from '@mui/material/styles';

// https://mui.com/material-ui/material-icons/
// import CommentIcon from '@mui/icons-material/Comment';
// import ScheduleSendIcon from '@mui/icons-material/ScheduleSend';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import CloseIcon from '@mui/icons-material/Close';


// import { styled as styledMui } from '@mui/material/styles';
// import { tableCellClasses } from '@mui/material/TableCell';



import {TabContext, TabList,TabPanel} from '@mui/lab';
// import Stack from '@mui/material/Stack';


// import FavoriteIcon from '@mui/icons-material/Favorite' 
 // import Typography from 'src/theme/overrides/Typography';
 
import styled from '@emotion/styled'
  
import { useForm, Form,
          TxtField, 
          CheckBox as CheckBox1,
          DatePicker, TimePicker,
          DateTimePicker, DateTimePickerStaticLandscape,
          Select, 
          RadioGroup
        } from '../../components/controls' 


// import PhotoX from "./Photo/Laura.jpg";  // launch-101.png
import {ModalDisplay} from '../../api/functions';



import { data as dataProfile,  fetchProfile, changeShiftData, fetchChangeShifts, allChangeShifts, doFetch, fetchStatus, addNewRecord, editRecord  } from '../../features/tms/changeShiftsSlice';
import { fetchShifts, allShifts } from '../../features/tms/shiftsSlice';
import { allEmployees, fetchEmployees } from '../../features/hr/employeesSlice';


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
  


const Departments = ({Depts}) => {

      return (
              // alert (`Departments${Departments}`)
                  <Select
                        name='DeptID'
                        label='' // Type of shift'
                        // value = {Profile.DeptID}
                        // onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) }
                        options={ 
                              Depts.map( (item, idx) => {
                                                return {id: item.DeptID, name: item.Department}
                                          } )
                                        
                              }
                        variant="filled"  
                        style={ { label: 'basic', customizedX: {width: '256px', height: 31, fontSize: "1rem", padding: 0} } }
                  /> 
          );

}    



const Employees = ({AppliedList}) => {
      
      
      const [checked, setChecked] = React.useState([]);

      
      const handleToggle = (value) => () => {
      
            const currentIndex = checked.indexOf(value);
            const newChecked = [...checked];

            if (currentIndex === -1) {
                  newChecked.push(value);
            } else {
                  newChecked.splice(currentIndex, 1);
            }

            setChecked(newChecked);
      };




      return (
            
            <Paper sx={{
                     maxHeight: "630px",
                     overflow: "auto",
                     paddingTop: 4,
                     paddingBottom: 4,
                    }} 
                  style={{ padding: 10, paddingLeft: 10,  borderRadius: 11, borderColor: 'divider', 'overflow-y': 'scroll' }} 
                  variant="outlined" 
                  square 
            >
                  
                  <List dense sx={{  maxWidth: '410px', bgcolor: 'background.paper' }}>
                        
                        {console.log (`AppliedList ${AppliedList} `)}

                        {

                              AppliedList.map((Profile, idx) => {
                                    
                                    const labelId = `checkbox-list-secondary-label-${Profile.EmployeeID}`;
                                    
                                    return (
                                          <ListItem
                                                key={Profile.EmployeeID}
                                                alignItems="flex-start"
                                                primaryTypographyProps={{ 
                                                      variant: 'subtitle2', 
                                                      style: {
                                                            color:         'black',
                                                            whiteSpace:    'nowrap',
                                                            overflow:      'hidden',
                                                            textOverflow:  'ellipsis',
                                                            alignItems:    'start'
                                                      }
                                                }}
                                                style={{ paddingTop: 0, paddingBottom: 0, margin: 0 }}
                                                sx={{':hover': 
                                                        {  
                                                            // 'width': '150px','height': '300px',
                                                            // 'position': 'fixed',
                                                            // 'margin': '10px 30px 20px 20px', 'padding': '10px 30px 20px 20px',
                                                            // 'top': '20px','right': '20px','bottom': '20px','left': '20px',
                                                                'color' : 'black',
                                                            //    'opacity' : 0.33,
                                                                'backgroundColor': 'blue', 
                                                        }, 
                                                    }} 

                                                secondaryAction={
                                                      <Checkbox
                                                            edge="end"
                                                            onChange={handleToggle(Profile.EmployeeID)}
                                                            checked={checked.includes(Profile.EmployeeID)}
                                                            inputProps={{ 'aria-labelledby': labelId }}
                                                            />
                                                      }
                                                disablePadding
                                          >
                                                <ListItemButton>
                                                {/* <ListItemAvatar>
                                                
                                                <Avatar
                                                      alt={`Avatar n°${idx + 1}`}
                                                      // src={`/static/images/avatar/${value + 1}.jpg`}
                                                      src={`../../../public/assets/images/avatar/avatar_default.jpg`}
                                                />
                                                </ListItemAvatar> */}

                                                {/* <ListItemText id={labelId} primary={`Line item ${value + 1}`} /> */}
                                                <ListItemText id={labelId} primary={`${idx+1}.) [ ${Profile.EmployeeID} ] - ${Profile.Fullname}`} />
                                                </ListItemButton>
                                          </ListItem>
                                    );
                                 }
                              )
                       }
                  </List>

            </Paper>

          );

}





// #MAIN 

const CShiftDataEntry = ({curDate, AppliedList, Emps, setCSDataEntryOpen, data, setData}) => {
           
      const dispatch = useDispatch(); 
      
      // In order to gain access to the child component instance, you need to assign it to a `ref`, so we call `useRef()` to get one
      const refDataEntry = useRef();

      const [DialogActionsVisibility,setDialogActionsVisibility] = useState(true);

      
      const [Mode, setMode]  = useState(data.Mode);
      const [Open, setOpen] = useState(true);
      const [validatePdfReport, setValidatePdfReport] = useState({fields: [], validateReport: false});

      
      const fStatus  = useSelector (fetchStatus);
      
      const curData = useSelector(changeShiftData) 
      const [Profile, setProfile] =  useState({...dataProfile});
      const [isGenerateNewID, setGenerateNewID] =  useState(false);    
      
      const [fetchProgressValue, setfetchProgressValue]  = useState (0);

      
      
      
      // useEffect ( () => {
      //       dispatch (fetchEmployees( { UserRecordLevelRights: {}, setfetchProgressValue} ) );
      // }, [dispatch])



      useEffect ( () => {
            dispatch(doFetch(Mode === 'AddNewRecord'? 'Init': 'Idle'))
      }, [dispatch]);  
      
      
      useEffect ( () => {
            dispatch(fetchShifts({UserRecordLevelRights: [], setfetchProgressValue}))
      }, [dispatch]);

      
      

       // edit mode: for testing only: sample: ShiftCode: "Code071623-023335-01" 

      useEffect ( () => {
            
            if  (Mode === 'AddNewRecord') {

                  // Need a Dropdown List for multiple areacode accounts selections by the admin or coordinators based on record-level user rights.
                  setGenerateNewID (true); 
                  setProfile ( {...dataProfile} ); 

                  
            } else {
                  
                  if (fStatus === 'Idle') {
                      //  alert ('editmode');
                        dispatch (fetchProfile( (typeof data.dataProfile.ShiftCode !== 'undefined') ? data.dataProfile.ShiftCode: curData.Profile.ShiftCode   ) ) ;   
                        // dispatch (fetchProfile( (typeof data.dataProfile.ShiftCode !== 'undefined') ? "Code071623-023335-01" : curData.Profile.ShiftCode   ) ) ;   
                  }
                  if (fStatus === 'Succeeded' && (typeof curData !== 'undefined' && curData !== '') ) {
                        setProfile ( {...curData} );    
                  }

                  setProfile ( curData );  

            }
  
      }, [Mode, fStatus, data.dataProfile.ShiftCode, dispatch ]) 
    
      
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
            setCSDataEntryOpen(false)
      }  
      
      function setFocusToTextBox(id){
            // ref.current.focus();
            document.getElementById(id).focus();  // bad practice for accessing DOM Element directly !!!, but we allow it to do shortcuts accessing the child component's element directly!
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

                  setFocusToTextBox ('ShiftCode');
                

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


      


      return (
      
                  <Paper >
                        
                        <Dialog id='' PaperProps={{ style: {borderRadius: 10 },  sx: {
                                            maxWidth: window.innerWidth * .68,
                                            maxHeight: window.innerHeight * .93,
                                            overflow: "hidden"  

                                          }  }}
                                    open = {Open} 
                                    onCLose = {false} 
                                    
                                     // fullwidth maxWidth = {''}
                                    // style={{ height: "100vh", width:  "100vw",   overflow: "hidden"  }}
                                    
                                    
                        >
                        <DialogTitle id='dialog-title' marginLeft='-10px' > {`Data Entry - slice-frm-master [ ${data.Mode} ]`} 
                        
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
                        <DialogContent style={{  'overflow-y': 'hidden', height: window.innerHeight * .92, width:  window.innerWidth * .46, }} >
                        {/* <DialogContent style={{ height: "100%", width:  "100%",   overflow: "hidden"  }} > */}
                        
                              <DialogContentText id='dialog-description'> 
                                    {/* Employee Profile [New] */}
                              </DialogContentText>
                              
                              
                              <DataEntry ref={refDataEntry} AppliedList={AppliedList} Emps={Emps} Profile={Profile} setProfile={setProfile} setDialogActionsVisibility = {setDialogActionsVisibility} /> 
                              

                        </DialogContent>    

                        {  DialogActionsVisibility? 
                                    
                                    <DialogActions sx={{marginTop: '0px', marginBottom: '10px', marginRight: '25px',}} >
                                    
                                          {/* Save&New */}
                                          <Button autoFocus onClick = { (evt) => OnSaveRecord(evt, validatePdfReport, Mode, 'Save&New')  } sx={{backgroundColor: 'light', color: 'darkblue', borderColor: Mode === 'AddNewRecord'? 'darkblue': 'lightblue',  }} variant='outlined'> Save </Button>    

                                          {/* Cancel */}
                                          <Button onClick = { () => OnXButton() } sx={{backgroundColor: 'light', color: 'darkblue', borderColor: 'lightblue', }} variant='outlined'> Cancel </Button>    
                                    
                                    </DialogActions>

                            : null        
                        }
                        </Dialog>

                  </Paper>        
            
      );
};





const DataEntry = forwardRef( ({AppliedList, Emps, Profile, setProfile, setDialogActionsVisibility}, ref) => {
       
      const [value, setValue]   = useState(0);
      const [OptAll, setOptAll] = useState("All");
      
      // useEffect ( () => {
      //      dispatch ( fetchChangeShifts ({ UserRecordLevelRights: {}, setfetchProgressValue} ));
      // }, [dispatch]) 


     
     // const fAllEmployees  = useSelector (allEmployees);
     // const fChangeShifts  = useSelector (allChangeShifts);
     const AShifts  = useSelector (allShifts);



      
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
                 return Profile.ShiftCode;
            },

      
            // getEInformation() {
            // // console.log(`childEPersonalInfo ${childEPersonalInfo.current()}`)
            // return childEInfo.current.getPhotoBlob()
            // }, 

            
      }) ) ;
    

  
      return (
        
      //    <Box
      //          sx={{
      //          display: 'flex',
      //          flexWrap: 'wrap',
      //          '& > :not(style)': {
      //             sm: 1,
      //             width: '1256px',
      //             height: '828px',
      //          },
      //          }}
      //    >
         
        
            <Paper  style={{ height: "100%", width:  "100%", 'overflow-x': 'hidden', 'overflow': 'hidden' }}
                    elevation={5} 
                    sx={{backgroundColor: 'divider'}}
            >


                  <Grid container direction="row" item xs={12} alignItems="flex-start" justify="space-between" padding={1} sx={{'overflow': 'hidden'}} > 
                        {/* style={{height: '10px'}} */}
                        <Grid container direction="row" item xs={12} alignItems="flex-start" justify="space-between" paddingleft={1}  >
                                    
                                    {/* #1 */}
                                    
                                    <Grid container direction="column" alignItems="flex-start" item xs={3.5} marginTop={0} sx={{ paddingBottom: 1 }} >
                                          
                                          <Grid container direction="row" alignItems="flex-start" item xs={1} sx={{border: '2px solid darkgreen ', borderRadius: '4px',  backgroundColor: 'darkgreen'}}>
                                                 <div>
                                                     <font color='white' size='4'> <b> &nbsp; Employees </b>  </font>
                                                </div>
                                          </Grid>
                                          <Grid container direction="row" alignItems="flex-start" item xs={12}>
                                                
                                                <RadioGroup value={OptAll} items={ [{id: 'All', label: 'All'}, {id: 'Applied', label: 'Applied'}] } onChange={ ()=> setOptAll (OptAll==="All"? "Applied":"All") }/>
                                                
                                          </Grid>
                                          <Grid container direction="row" alignItems="flex-start" item xs={12}>
                                                
                                                <Employees Depts={[]} AppliedList={AppliedList.length>0? AppliedList: Emps} />

                                          </Grid>
                                          {/* <Grid container direction="row" alignItems="flex-start" item xs={12}  >
                                                <h4><font color='darkblue'> { `Total : ${AppliedList.length>0? AppliedList.length: Emps.length}`} </font></h4> 
                                          </Grid> */}
                                          <Grid container direction="row" alignItems="flex-start" item xs={12}  sx={{paddingLeft: 1, paddingTop: 1}} >
                                                <span><font color='darkblue'> <b> { `Total : ${AppliedList.length>0? AppliedList.length: AppliedList.length}`} </b></font></span> 
                                          </Grid>


                                    </Grid>
                                    
                                    {/* #2 */}
                                    
                                    {/* <Grid container direction="column" alignItems="flex-start" item xs={9} sx={{padding: 2, backgroundColor: 'divider'}} > */}
                                    <Grid container direction="column" alignItems="flex-start" item xs={8.5} sx={{padding: 2, height: '680px', 'overflow-y': 'scroll'}} >

                                         <Grid container direction="column" alignItems="flex-start" item  xs={1} sx={{padding: 1, height: '980px', border: '4px solid darkgreen ', borderRadius: '8px', backgroundColor: 'lightblue'}} >      
                                                      
                                                <Grid container direction="row" alignItems="flex-start" item xs={1} marginTop={.5}   >

                                                      <Paper variant='outlined' rectangle elevation={5} sx={{ width: "100%",  height: "41px", borderRadius: 1, backgroundColor: '#091425', borderColor: "#000", padding: .3 }}>
                                                      
                                                            <Grid container direction="row"  alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginLeft={1}  >
                                                                  <Grid container direction="column" item xs={2}  justify="center" alignItems="center" sx={{ padding: .3, paddingTop: 1,alignContent: 'center' }} >
                                                                        <div><font color='lightyellow'>CShift Code:</font></div>
                                                                  </Grid> 
                                                                  <Grid container direction="column" item xs={10}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                                        <TextField name='ShiftCode' inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 8px', color: 'lightyellow'}, disableUnderline: true,}}  value={'Profile.ShiftCode'} onChange = { (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  }  size="medium" variant="outlined" width='100%' />
                                                                  </Grid> 
                                                            </Grid>
                                                      
                                                      </Paper>
                                                      
                                                            
                                                      {/* Select Date Range: */}

                                                      <Grid container direction="row" border={0} alignItems="flex-start" item xs={12} marginTop={.5}  sx={{ height: '80px'}}>
                                                            
                                                            <Grid container direction="row" padding={.5} paddingLeft={1}  marginBottom='1px' item xs={12} style={{backgroundColor: 'lightgreen', borderRadius: 4,  align: 'center'}}   >
                                                                  <font><b> Select Date Range: </b></font>
                                                            </Grid> 

                                                            <Grid container direction="row" padding={.5} paddingLeft={1}  marginBottom='1px' item xs={12} style={{backgroundColor: 'lightblue', borderRadius: 4,  align: 'center'}}   >
                                                                  
                                                                  <Grid container direction="column" item xs={2}  sx={{ padding: .3, paddingLeft: 1, paddingTop: 1, alignContent: 'center',justify: "center" }} >
                                                                              <div><font color='black'>Date From:</font></div>
                                                                  </Grid> 
                                                                  
                                                                  <Grid container direction="column" item xs={3.5}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left', justify: "center" }} >
                                                                        
                                                                        <DatePicker 
                                                                              name     =  'DateofResignation'
                                                                              // ref = {refDateResigned}
                                                                              label    =  ''
                                                                              // value    =  { Resigned && Profile.DateofResignation !== null ? Profile.DateofResignation: null } 
                                                                              // value    =  { Profile.DateofResignation !== null ? Profile.DateofResignation: null } 
                                                                              // value    =  { Profile.DateofResignation !== null? Profile.DateofResignation: new Date() } 
                                                                              // onChange =  { (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value })) }  
                                                                              // onChange =  { (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: Resigned? evt.target.value: null })) }  
                                                                              // disabled
                                                                        />

                                                                  </Grid>
                                                                  
                                                                  <Grid container direction="column" item xs={1.5}  sx={{ padding: .3, paddingTop: 1, alignContent: 'center', justify: "center" }} >
                                                                              <div><font color='black'>Date To:</font></div>
                                                                  </Grid> 
                                                                  <Grid container direction="column" item xs={3.5}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                                        
                                                                        <DatePicker 
                                                                              name     =  'DateofResignation'
                                                                              // ref = {refDateResigned}
                                                                              label    =  ''
                                                                              // value    =  { Resigned && Profile.DateofResignation !== null ? Profile.DateofResignation: null } 
                                                                              // value    =  { Profile.DateofResignation !== null ? Profile.DateofResignation: null } 
                                                                              // value    =  { Profile.DateofResignation !== null? Profile.DateofResignation: new Date() } 
                                                                              // onChange =  { (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value })) }  
                                                                              // onChange =  { (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: Resigned? evt.target.value: null })) }  
                                                                              // disabled
                                                                        />     

                                                                  </Grid>
                                                                  
                                                            </Grid>

                                                      </Grid>      
                                                          
                                                          
                                                </Grid>


                                                {/* ShiftReference */}

                                                <Grid container direction="row" alignItems="flex-start" item xs={1} marginTop={.5}  sx={{ height: '240px', paddingTop: .5,}}>
                                                            
                                                            {/* #Shift Entry */}

                                                            <Grid container direction="row" padding={.5} paddingLeft={2}  marginBottom='1px' item xs={12} style={{backgroundColor: 'orange', borderRadius: 4,  align: 'center'}}   >
                                                            
                                                                 <CheckBox1 name='ShiftReference'  value= { Profile.ShiftReference } label='Shift Reference' fontColor={Profile.ShiftReference?'green':'darkblue'} color={Profile.ShiftReference? "success": "default"} onChange={ 
                                                                        (evt) => { 
                                                                                    // setResigned ( evt.target.value ) 
                                                                                    // setProfile ( (prev) => ({...prev, DateofResignation: Resigned? refDateResigned.value : null }))
                                                                                    setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value  }))
                                                                              }

                                                                        } 
                                                                  />
                                                            
                                                            </Grid>
                                                            
                                                            <Grid container direction="row" padding={.5} paddingLeft={1}  marginBottom='10px' item xs={12}  style={{borderRadius: 0,  align: 'center'}} sx={{ border: '3px dashed orange; border-width: 10 1px 1px 0'}}  >
                                                                              
                                                      
                                                                        <Grid container direction="column" alignItems="left"  item xs={4} paddingTop={.8} marginLeft={1}  border={0}  marginBottom={2} marginTop={1} >
                                                                              <span> Shifts: <br/> {`Available (${AShifts.length} )`} </span> 
                                                                        </Grid>
                                          
                                                                        <Grid container direction="column" alignItems="left"  item xs={4} marginLeft={1}  border={0}  marginBottom={2} marginTop={1} >
                                                                              <div>
                                                                                    
                                                                                    <Select
                                                                                                      name='ShiftID'
                                                                                                      label=''
                                                                                                      value={Profile.ShiftID}
                                                                                                      onChange={  (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) }
                                                                                                      options={ 
                                                                                                            AShifts.map( (item, idx) => {
                                                                                                            return {id: item.ShiftID, name: item.Shiftname}
                                                                                                      }) 
                                                                                                      }
                                                                                                      variant='outlined'  
                                                                                                      // style={ {label: 'basic' } }
                                                                                                      style={ {val: { width: 200, height: 31, fontSize: "1rem", padding: 0 } } }
                                                                                                      
                                                                                    />
                                                                             </div> 
                                          
                                                                        </Grid>
                                                                        
                                                            </Grid>
                                                            
                                                            
                                                            {/* #Manual Entry */}
                                                            
                                                            <Grid container direction="row" padding={.5} paddingLeft={2}  marginBottom='1px' item xs={12} style={{backgroundColor: 'orange', borderRadius: 4,  align: 'center'}}   >
                                                                
                                                                 <CheckBox1 name='ManualEntry'  value= { Profile.ManualEntry } label='Manual Entry [Customized]' fontColor='darkblue' onChange={ 
                                                                           (evt) => { 
                                                                                setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value  }))
                                                                           }
                                                                        } 
                                                                  />
                                                            </Grid>

                                                            
                                                            {/* Shift Enabled - Manual Entry */}
                                                            
                                                            <Grid container direction="row" padding={.5} paddingLeft={1}  marginBottom='1px' item xs={12} border={1}  style={{borderRadius: 0,  align: 'center'}} sx={{ border: '3px dashed orange; border-width: 10 1px 1px 0'}}  >
                                                                
                                                                  <Grid container direction="row" padding={0} paddingLeft={0}  marginBottom='1px' item xs={12} border={0}  style={{borderRadius: 0,  align: 'center'}}   >             
                                                      
                                                                              <Grid container direction="column" alignItems="left"  item xs={5} paddingTop={.8} marginLeft={4}  border={0}  marginBottom={0} marginTop={1} >
                                                                                    <CheckBox1 name='ManualEntry'  value= { Profile.ManualEntry } label='Shift Rule' fontColor='darkblue' onChange={ 
                                                                                          (evt) => { 
                                                                                                setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value  }))
                                                                                                }
                                                                                          } 
                                                                                    />
                                                                              </Grid>
                                                
                                                                              <Grid container direction="column" alignItems="left"  item xs={5} marginLeft={2}  border={0}  marginBottom={2} marginTop={1} >
                                                                        
                                                                                    <Grid container direction="row" item xs={2}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                                                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, paddingTop: 1,  alignContent: 'center'}} >
                                                                                                <span>Shitft Start</span>
                                                                                          </Grid> 
                                                                                          
                                                                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                                                                <TimePicker />
                                                                                          </Grid> 
                                                                                    </Grid> 
                                                                                    <Grid container direction="row" item xs={2}  alignItems="flex-end" sx={{ padding: .3, alignContent: 'center'}} >
                                                                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, paddingTop: 1,  alignContent: 'center'}} >
                                                                                              <span>Shitft Stop</span>
                                                                                          </Grid> 
                                                                                          
                                                                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                                                                              <TimePicker />
                                                                                          </Grid> 
                                                                                    </Grid>
                                                                                    
                                                                                    {/* Grace Period */}
                                                                                    <Grid container direction="row" item xs={2}  alignItems="flex-end" sx={{ padding: .3, paddingTop: 3, alignContent: 'center'}} >
                                                                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, paddingTop: 0,  alignContent: 'center' }} >
                                                                                                            <span>Grace <br/> Period</span>
                                                                                                {/* <CheckBox1 name='ManualEntry'  value= { Profile.ManualEntry } label='Grace Period' fontColor='darkblue' onChange={ 
                                                                                                      (evt) => { 
                                                                                                            setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value  }))
                                                                                                            }
                                                                                                      } 
                                                                                                /> */}
                                                                                          </Grid> 
                                                                                          <Grid container direction="column" item xs={4}  alignItems="flex-start" sx={{ padding: .3}} >
                                                                                                <TextField name='RequiredMinAllowedBeforeNextShifttoStart'  inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 8px',}, }}   value={Profile.RequiredMinAllowedBeforeNextShifttoStart} onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  } size="medium" variant="outlined" fullWidth required/>
                                                                                          </Grid>
                                                                                          <Grid container direction="column" item xs={2}  alignItems="flex-start" sx={{ padding: .3, paddingTop: 1,  alignContent: 'right' }} >
                                                                                                <span>Min(s)</span>
                                                                                          </Grid>
                                                                                    </Grid>
                                                                                    

                                                                              </Grid>
                                                                              
                                                                              
                                                                                          
                                                                  </Grid>
                                                                  
                                                                  {/* Lunch Enabled */}
                                                                  
                                                                  <Grid container direction="row" padding={0} paddingLeft={0}  marginBottom='1px' item xs={12} border={0}  style={{borderRadius: 0,  align: 'center'}}   >             
                                                      
                                                                              <Grid container direction="column" alignItems="left"  item xs={5} paddingTop={.8} marginLeft={4}  border={0}  marginBottom={0} marginTop={1} >
                                                                                    <CheckBox1 name='LunchEnable'  value= { Profile.LunchEnable } label='Lunch Enable' fontColor='darkblue' onChange={ 
                                                                                          (evt) => { 
                                                                                                setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value  }))
                                                                                                }
                                                                                          } 
                                                                                    />
                                                                              </Grid>
                                                
                                                                              <Grid container direction="column" alignItems="left"  item xs={5} marginLeft={2}  border={0}  marginBottom={2} marginTop={1} >
                                                                        
                                                                                    {/* <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, paddingBottom: .1, alignContent: 'left', backgroundColor: 'divider'}} >
                                                                                          <span>Thursday</span>
                                                                                    </Grid>  */}
                                                                                    <Grid container direction="row" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                                                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, paddingTop: 1,  alignContent: 'center'}} >
                                                                                                <span>Lunch Start</span>
                                                                                          </Grid> 
                                                                                          
                                                                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                                                                <TimePicker />
                                                                                          </Grid> 
                                                                                    </Grid> 
                                                                                    <Grid container direction="row" item xs={6}  alignItems="flex-end" sx={{ padding: .3, alignContent: 'center'}} >
                                                                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, paddingTop: 1, alignContent: 'center'}} >
                                                                                               <span>Lunch Stop</span>
                                                                                          </Grid> 
                                                                                          
                                                                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                                                                               <TimePicker />
                                                                                          </Grid> 
                                                                                    </Grid>

                                                                              </Grid>
                                                                                          
                                                                  </Grid>

                                                                  {/* AM-Break Enabled */}
                                                                  
                                                                  <Grid container direction="row" padding={0} paddingLeft={0}  marginBottom='1px' item xs={12} border={0}  style={{borderRadius: 0,  align: 'center'}}   >             
                                                      
                                                                              <Grid container direction="column" alignItems="left"  item xs={5} paddingTop={.8} marginLeft={4}  border={0}  marginBottom={0} marginTop={1} >
                                                                                    <CheckBox1 name='LunchEnable'  value= { Profile.LunchEnable } label='AM-Break Enable' fontColor='darkblue' onChange={ 
                                                                                          (evt) => { 
                                                                                                setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value  }))
                                                                                                }
                                                                                          } 
                                                                                    />
                                                                              </Grid>
                                                
                                                                              <Grid container direction="column" alignItems="left"  item xs={5} marginLeft={2}  border={0}  marginBottom={2} marginTop={1} >
                                                                        
                                                                                    {/* <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, paddingBottom: .1, alignContent: 'left', backgroundColor: 'divider'}} >
                                                                                          <span>Thursday</span>
                                                                                    </Grid>  */}
                                                                                    <Grid container direction="row" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                                                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, paddingTop: 1,  alignContent: 'center'}} >
                                                                                                <span>Break Start</span>
                                                                                          </Grid> 
                                                                                          
                                                                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                                                                <TimePicker />
                                                                                          </Grid> 
                                                                                    </Grid> 
                                                                                    <Grid container direction="row" item xs={6}  alignItems="flex-end" sx={{ padding: .3, alignContent: 'center'}} >
                                                                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, paddingTop: 1, alignContent: 'center'}} >
                                                                                            <span>Break Stop</span>
                                                                                          </Grid> 
                                                                                          
                                                                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                                                                            <TimePicker />
                                                                                          </Grid> 
                                                                                    </Grid>

                                                                              </Grid>
                                                                                          
                                                                  </Grid>

                                                                  {/* PM-Break Enabled */}
                                                                  
                                                                  <Grid container direction="row" padding={0} paddingLeft={0}  marginBottom='1px' item xs={12} border={0}  style={{borderRadius: 0,  align: 'center'}}   >             
                                                      
                                                                              <Grid container direction="column" alignItems="left"  item xs={5} paddingTop={.8} marginLeft={4}  border={0}  marginBottom={0} marginTop={1} >
                                                                                    <CheckBox1 name='LunchEnable'  value= { Profile.LunchEnable } label='PM-Break Enable' fontColor='darkblue' onChange={ 
                                                                                          (evt) => { 
                                                                                                setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value  }))
                                                                                                }
                                                                                          } 
                                                                                    />
                                                                              </Grid>
                                                
                                                                              <Grid container direction="column" alignItems="left"  item xs={5} marginLeft={2}  border={0}  marginBottom={2} marginTop={1} >
                                                                        
                                                                                    {/* <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, paddingBottom: .1, alignContent: 'left', backgroundColor: 'divider'}} >
                                                                                          <span>Thursday</span>
                                                                                    </Grid>  */}
                                                                                    <Grid container direction="row" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                                                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3,  paddingTop: 1,  alignContent: 'center'}} >
                                                                                                <span>Break Start</span>
                                                                                          </Grid> 
                                                                                          
                                                                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                                                                <TimePicker />
                                                                                          </Grid> 
                                                                                    </Grid> 
                                                                                    <Grid container direction="row" item xs={6}  alignItems="flex-end" sx={{ padding: .3, alignContent: 'center'}} >
                                                                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, paddingTop: 1, alignContent: 'center'}} >
                                                                                                <span>Break Stop</span>
                                                                                          </Grid> 
                                                                                          
                                                                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                                                                               <TimePicker />
                                                                                          </Grid> 
                                                                                    </Grid>

                                                                              </Grid>
                                                                                          
                                                                  </Grid>
                                                            
                                                            </Grid>


                                                            {/* Starts to log-in for the next shift schedule */}
                                                            <Grid container direction="row" padding={.5} paddingLeft={1} marginBottom='10px' marginTop='4px' item xs={12}  style={{borderRadius: 0,  align: 'center'}} sx={{ border: '3px dashed orange; border-width: 10 1px 1px 0'}}  >
                                                                        
                                                                        <Grid container direction="row" padding={.5} paddingLeft={2}  marginBottom='1px' item xs={6} style={{backgroundColor: 'tomato', borderRadius: 4,  align: 'center'}}   >
                                                                              
                                                                              <CheckBox1 name='RequiredMinAllowedBeforeNextShifttoStartEnabled'  value= { Profile.RequiredMinAllowedBeforeNextShifttoStartEnabled } label='Starts to log-in for the next shift schedule' fontColor='darkblue' onChange={ 
                                                                                          (evt) => { 
                                                                                                setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value  }))
                                                                                          }
                                                                                    } 
                                                                              />

                                                                        </Grid>

                                                                        <Grid container direction="row" alignItems="left"  item xs={4} marginLeft={1}  border={0}  marginBottom={2} marginTop={1} >
                                                                              
                                                                              <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, paddingTop: 1,  alignContent: 'center' }} >
                                                                                    <span>As early as</span>
                                                                              </Grid> 
                                                                              <Grid container direction="column" item xs={4}  alignItems="flex-start" sx={{ padding: .3}} >
                                                                                    <TextField name='RequiredMinAllowedBeforeNextShifttoStart'  inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 8px',}, }}   value={Profile.RequiredMinAllowedBeforeNextShifttoStart} onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  } size="medium" variant="outlined" fullWidth required/>
                                                                              </Grid>
                                                                              <Grid container direction="column" item xs={2}  alignItems="flex-start" sx={{ padding: .3, paddingTop: 1,  alignContent: 'right' }} >
                                                                                    <span>Min(s)</span>
                                                                              </Grid> 
                                          
                                                                        </Grid>
                                                                        
                                                            </Grid>


                                                            {/* Remark / Notes */}
                                                            <Grid container direction="row" padding={.5} paddingLeft={1}  marginBottom='10px' item xs={12}  style={{borderRadius: 0,  align: 'center'}} sx={{ border: '2px dotted darkgreen; border-width: 3 1px 1px 0'}}  >
                                                                        
                                                                  <Grid container direction="row" alignItems="left"  item xs={4} marginLeft={1}  border={0}  marginBottom={2} marginTop={1} >
                                                                        
                                                                        <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, paddingTop: 1,  alignContent: 'center' }} >
                                                                              <span>Reasons</span>
                                                                        </Grid> 
                                                                        <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3}} >
                                                                              <TextField name='DODReasons'  inputProps={{ style: { fontSize: "1rem", height: '30px', width: '340px', padding: '0 10px',}, }}  size="medium"  multiline rows={3} autoComplete="off" variant="filled" value={Profile.DODReasons} onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) }  />
                                                                        </Grid>
                                                                 
                                                                  </Grid>
                                                                        
                                                            </Grid>







                                                            
                                                </Grid>
                                                
                                         
                                         </Grid>


                                    </Grid>
                                    
                        </Grid>
                        
                  </Grid> 

               
            </Paper>
        
        
      //   </Box>


              
             

      )

} );


// ====================================================================================================================================================================================

const Details = ({Profile, setProfile, Depts, Emps, Shifts}) => {
   
      
      const onInputChange = (evt) => {
          setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )         
      }

        

      function daysInMonth(anyDateInMonth) {
            return new Date(anyDateInMonth.getFullYear(), 
                            anyDateInMonth.getMonth()+1, 
                            0).getDate();
      }
         
      
      const Calendar = () => {
                     
            const monthNames = ["January", "February", "March", "April", "May","June","July", "August", "September", "October", "November","December"];
            const curDate = new Date("2024-09-01"); // Current Date
         
         
            let _table = "<h2> Calendar </h2> ";
         
            const rows = 5;
            const cols = 6;
            const daysMonth =  daysInMonth (curDate)  
         
            
         
            let dayIdx = 1;
            
            // alert (`d ${curDate}`) 
         
         
            _table = "<table border='6' cellspacing='0' cellpadding='0' style='width: 98%; height: 98vh;  background: skyblue; '>" 
            
            _table += `<caption> <h2><b>${monthNames[curDate.getMonth()].toUpperCase()} - ${ curDate.getFullYear() }  </b> </h2> </caption>`
         
            for(let row=0; row<rows; row+=1){
         
                  // _table += "<tr style='border: 10px'> ";
                  
                  // headers
                  if (row===0){
                     
                     _table += "<thead> <tr style='border: 10px' height='50px'> ";
                     
                     for (let th=0; th<=6; th+=1){
                          _table+= `<th style='border: 10px,'> 
                                          ${ th===0? 'SUN': th===1? 'MON': th===2? 'TUE':th===3? 'WED': th===4? 'THU': th===5? 'FRI': 'SAT'   }
                                   </th>`;
                     }

                     _table += "</tr> </thead>";
                  }
         
                  
                  _table += "<tr style='border: 10px'> ";
         
                  // days num
                  for(let col=0; col<=cols; col+=1) {
                        
                        const dt = new Date(`${curDate.getFullYear()}-${curDate.getMonth()+1}-${dayIdx}`); 
         
                        if(dayIdx <= daysMonth) { 
                              
                           // alert (`col: ${col}   dt: ${dt.getDay()}`) 
         
                           if (col === Number(dt.getDay()))  {
                                _table += `<td 
                                       style = " cursor: pointer; background: skyblue;  
                                                 vertical-align: middle; word-wrap:break-word;  
                                                 padding-bottom: 0;
                                              
                                               " 
                                      
                                       align="center" valign="middle"

                                       ondblclick="alert('${dt}')"
                                 > 
                                      
                                       <div style="position: relative; align-items: center; border: 0px dashed black;
                                            
                                            justify-content: center;
                                             ">
                                      
                                             <div id=day"${dayIdx}" align='center'  
                                                  style = "position: relative; height:60%; width:70%;   background:orange; filter: alpha(opacity=10);  opacity: 0.6; z-index: 1; border: 10px solid black;  border-radius: 60px; border-color: darkblue;  text-align: center; vertical-align: middle; line-height: 0px; 
                                                  margin: 10 auto; "
                                             > 
                                          
                                                  <h1 style="font-size:3vw"> <b>${dayIdx}</h1>
                                             
                                             </div>   
                                             
                                             <!--bak: <div style="position: absolute; display: block; width: 80%; height: 80%; top: 0px; left: 0; margin: 0 auto; padding: .5px;    --> 
                                             <div style="position: absolute; display: block; width: 90%; height: 80%; margin: 0 auto; padding: .5px;   
                                                  white-space:wrap; vertical-align: middle;  z-index: 2;   border: 0px dashed darkblue; 
                                                  left: 5px;
                                                  top: 2px;
                                                  " 
                                             >
                                                <br/> 
                                                  <font color='darkblue'>Shift 1: 8:00AM - 5:00PM </font> 
                                                  <font color='tomato'>LUNCH: 12:00PM - 1:00PM </font>
                                                  <font color='red'>Remark: Extended work shifts </font>
                                                  <font color='green'>Approved by: Supervisor </font>
                                                   
                                          
                                             </div> 
                                    
                                    </div> 
                                    
                                    
                                       
                                  </td>`;
                                 dayIdx+=1;
         
                           }  else {
                              _table += `<td></td>`;
                               continue;  
                           }
         
                        } else {
                           break;
                        }
                  }
            
                 _table+= "</tr>";
            
            }
         
            _table += '</table>';
         
            
            return (_table);
          
         
      }
  
       
     
      useEffect ( () => {
            
            document.getElementById('divCalendar').innerHTML = Calendar()

            // Select all table cells
            const cells = document.querySelectorAll('td');

            // Add event listeners to each cell
            cells.forEach(cell => {
                  cell.addEventListener('mouseenter', () => {
                         cell.style.backgroundColor = 'cyan'; // Change to desired color
                  });

                  cell.addEventListener('mouseleave', () => {
                         cell.style.backgroundColor = ''; // Revert to original color
                  });  
            });

         
      }, [])
     
 
      

     
      return (
         
       // padding-top padding-bottom style={{   marginBottom: '11px'}}
       <Grid container direction="row" item xs={12} alignItems="flex-start" justify="space-between" padding={.5}   > 
          {/* style={{height: '10px'}} */}
         <Grid container direction="row" item xs={12} alignItems="flex-start" justify="space-between"  >
                  
                  {/* #1 */}
                  
                  <Grid container direction="column" alignItems="flex-start" item xs={2} marginTop={0} sx={{ paddingBottom: 1 }} >
                        
                        <Grid container direction="row" alignItems="flex-start" item xs={12}>
                            <H1><font color='darkblue'>{ `Departments (${Depts.length})`}</font></H1> 
                        </Grid>
                        
                        <Grid container direction="row" alignItems="flex-start" item xs={12}>
                            <Departments Depts={Depts}/>
                        </Grid>

                        <Grid container direction="row" alignItems="flex-start" item xs={12}>
                            <H1><font color='darkblue'> { `Employees (${Emps.length})`} </font></H1> 
                            <Employees Depts={Depts} Emps={Emps} />
                        </Grid>

                  </Grid>
                  
                   {/* #2 */}
                  
                  <Grid container direction="column" alignItems="flex-start" item xs={10} sx={{paddingLeft: 4, }} >
                        
                        {/* <Grid container direction="row" alignItems="flex-start" item xs={12}>
                            <H1><font color='darkblue'>Properties</font></H1> 
                            <Properties  />
                        </Grid> */}
                          {/* sx={{marginTop: '2', marginBottom: '2'}} borderColor: '#000', 'overflow-y': 'scroll' }} variant="outlined" square */}
                         <Grid container direction="row" alignItems="flex-start" item xs={12} marginTop={.5}  sx={{ maxHeight: '240px'}}>
                               
                               <Grid container direction="row" padding={.5} paddingLeft={1}  marginBottom='1px' item xs={12} style={{backgroundColor: 'orange', borderRadius: 10,  align: 'center'}}   >
                                   <h1 style={{  display:           'flex',
                                                'align-items':      'center',
                                                'justify-content':  'center',
                                                'text-align':       'center',
                                                 width:             '100%',
                                                
                                                /* You need to define an explicit height! */
                                                height: '           10px',
                                                size:               23,
                                            }}
                                    >

                                    <b> <font color='darkblue'  style={{'margin':'15'}}>CALENDAR</font> </b></h1>

                               </Grid> 

                               <Grid container direction="row" padding={.5} paddingLeft={1} alignItems="flex-center" item xs={12} style={{'overflow-y': 'scroll', backgroundColor: 'divider', borderRadius: 10,}}  sx={{ height: '68vh', overflow: 'auto'}} >
                                    
                                     <Paper id="divCalendar" elevation={10} align='center' border='0px'  sx={{width: '100%', height: '100vh',}}> </Paper>;

                               </Grid>
                               


                        </Grid>
                        
                  </Grid>

                  
                  
         </Grid>
      
      </Grid> 

    
    )

}




     
 

export default CShiftDataEntry;

//  <TextField  InputLabelProps={{ shrink: true }} label="Lastname" placeholder='Enter Lastname' sx={{ width: '250px', height: '5px',}}/>
