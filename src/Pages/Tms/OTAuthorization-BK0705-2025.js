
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
import styled from '@emotion/styled'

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
 


import Iconify from '../../components/iconify';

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



import { data as dataProfile,  fetchProfile, otAuthorizationData, fetchOTAuthorizations, allOTAuthorizations, doFetchDetails, fetchDetailStatus, addNewRecord, editRecord,  
         fetchOTs, details
       } from '../../features/tms/otAuthorizationsSlice';

import { data as EProfile, allEmployees, fetchEmployees } from '../../features/hr/employeesSlice';
import { data as DProfile, fetchDepartments, allDepartments  } from '../../features/hr/departmentsSlice';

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
  

    
const Signatory = ({List}) => {

      return (
              // alert (`Departments${Departments}`)
                  <Select
                        name='DeptID'
                        label='' // Type of shift'
                        // value = {Profile.DeptID}
                        // onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) }
                        options={ 
                              List.map( (item, idx) => {
                                                return {id: item.DeptID, name: item.Department}
                                          } )
                                        
                              }
                        variant="filled"  
                        style={ { label: 'basic', customizedX: {width: '340px', height: 31, fontSize: "1rem", padding: 0} } }
                  /> 
          );

}

const Departments = ({Depts, DepProfile, setDepProfile}) => {

      return (
              // alert (`Departments${Departments}`)
                  <Select
                        name='DeptID'
                        label=''
                        value = { DepProfile.DeptID? DepProfile.DeptID : 'All'}
                        onChange={ (evt) => setDepProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) }
                        options={ 
                              Depts.map( (item, idx) => {
                                                return {id: item.DeptID, name: item.Department}
                                          } )
                                        
                              }
                        variant="filled"  
                        style={ { label: 'basic', customizedX: {width: '240px', height: 31, fontSize: "1rem", padding: 0} } }
                  /> 
          );

}

const Employees = ({Emps, Profile, setProfile}) => {

      return (
              // alert (`Departments${Departments}`)
                  <Select
                        name='EmployeeID'
                        label='' // Type of shift'
                        value = { Profile?.EmployeeID && Profile.EmployeeID  }
                        onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) }
                        options={ 
                              Emps.map( (item, idx) => {
                                                return {id: item.EmployeeID, name: item.Fullname}
                                          } )
                                        
                              }
                        variant="filled"  
                        style={ { label: 'basic', customizedX: {width: '240px', height: 31, fontSize: "1rem", padding: 0} } }
                  /> 
          );

}


const Candidates = ({Details}) => {
      
      const [dts,setDts] = useState([])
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

      
      if (Details.length>0 && dts.length === 0)  {
            setDts([...Details]) // Avoid Component issue about re-rendering component !!!
      } 




      return (
            
            <Paper sx={{
                          height: "500px",
                          width: "410px",
                          overflow: "auto",
                          paddingTop: 4,
                          paddingBottom: 4,
                      }} 
                  style={{ padding: 10, paddingLeft: 10,  borderRadius: 11, borderColor: 'divider', 'overflow-x': 'hidden', 'overflow-y': 'scroll' }} 
                  variant="outlined" 
                  square 
            >
                  
                  <List dense sx={{  width: '410px', bgcolor: 'background.paper' }}>
                        
                        {/* {alert(`Details : ${Details.length}`)} */}
                        {/* {setDts(Details)} */}
                        {  
 
                               dts.map((Profile, idx) => {
                                    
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



const OTAutomatic = ({Profile, setProfile}) => {
         

      const onInputChange = (evt) => {
            setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )         
      }
      
      
      return (
      
                  <Grid container direction="row" item xs={12} alignItems="flex-start" justify="space-between"  padding-top padding-bottom padding={1} >
            
                        <Grid container direction="column" item xs={12} alignItems="flex-start" justify="space-between"  padding-top padding-bottom >
                  
                              <Grid container direction="row" alignItems="flex-start" item xs={6} marginTop={0}>
                                    <Grid container direction="column" alignItems="flex-start" item xs={6}>
                                        <H1><font color='darkblue'>Data Entry</font></H1> 
                                    </Grid>
                              </Grid>
                                    
                                    
                                    
                        </Grid>
                  
                  </Grid> 
      
      )

}

const OTStandard = ({Profile, setProfile, Signatories}) => {
         

      const onInputChange = (evt) => {
            setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )         
      }
      
      
      return (
      
                  <Grid container direction="row" item xs={12} alignItems="flex-start" justify="space-between"  padding-top padding-bottom padding={1} >
            
                        <Grid container direction="column" item xs={12} alignItems="flex-start" justify="space-between"  padding-top padding-bottom >
                  
                                    <Grid container direction="row" alignItems="flex-start" item xs={12} marginTop={0} marginBottom={.3}  >
                                          {/* <Grid container direction="column" alignItems="flex-start" item xs={4} sx={{paddingLeft: .5}}> */}
                                          <Grid container direction="column" alignItems="left"  item xs={12} padding={.5} paddingLeft={1}  margin={0}  border={0}  marginBottom={0} marginTop={.5} sx={{backgroundColor: 'tomato', borderRadius: '4px',}} >
                                              <font size='3.5' color='darkblue'><b> Overtime Setting </b></font> 
                                          </Grid>
                                    </Grid>      

                                    <Grid container direction="row" padding={.5} paddingLeft={1}  marginBottom='1px' item xs={12} style={{backgroundColor: 'lightblue', borderRadius: 4,  align: 'center'}}   >
                                                                  
                                          <Grid container direction="column" item xs={2}  sx={{ padding: .3, paddingLeft: 1, paddingTop: 1.3, alignContent: 'center',justify: "center" }} >
                                                      <div><font color='black'>O.T Start:</font></div>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={3.5}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left', justify: "center" }} >
                                                
                                               <TimePicker />

                                          </Grid>
                                          
                                          <Grid container direction="column" item xs={1.5}  sx={{ padding: .3, paddingTop: 1.3, alignContent: 'center', justify: "center" }} >
                                                      <div><font color='black'>O.T Stop:</font></div>
                                          </Grid> 
                                          <Grid container direction="column" item xs={3.5}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                
                                               <TimePicker />    

                                          </Grid>
                                    
                                    </Grid>
                                    
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, paddingTop: .5, paddingLeft: 0, alignContent: 'left',   }} >
                                          {/* sx={{backgroundColor: 'orange', borderRadius: '4px',}} */}
                                          <Grid container direction="column" alignItems="left"  item xs={12} padding={.5} paddingLeft={3}  margin={.5}  border={0}  marginBottom={0} marginTop={1} >
                                                <CheckBox1 name='IsSaveAsLogTimeRecord'  value= { Profile?.IsSaveAsLogTimeRecord? Profile.IsSaveAsLogTimeRecord: 0 } label='Save this as an actual log-time record?' fontColor='darkblue' onChange={ onInputChange } />
                                          </Grid>
                                    </Grid>
                                    

                                    <Grid container direction="row" alignItems="flex-start" item xs={6} marginTop={2} sx={{ border: '.5px dashed divider; border-width: 10 1px 1px 0', backgroundColor: 'divider'  }}>
                                          
                                          <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: 0, paddingTop: 0, paddingLeft: 0, alignContent: 'left',   }} >
                                                <Grid container direction="column" alignItems="left"  item xs={12} padding={.5} paddingLeft={1}  margin={.5}  border={0}  marginBottom={0} marginTop={.5} sx={{backgroundColor: 'orange', borderRadius: '4px',}} >
                                                        {/* <span color='black'>Properties <br/></span> */}
                                                        <font size='3.5' color='darkblue'><b> Properties </b></font> 
                                                </Grid>
                                          </Grid>

                                          <Grid container direction="row" item xs={12}  marginLeft={2} alignItems="flex-start" sx={{ padding: .3, paddingTop: .5, alignContent: 'left'}} >
                                                
                                                <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3,  paddingTop: 1.3,   alignContent: 'left' }} >
                                                      <span color='black'>O.T Hr(s) Total:</span>
                                                </Grid> 
                                                <Grid container direction="column" item xs={1.5}  alignItems="flex-start" sx={{ padding: .3}} >
                                                      <TextField name='OTHrsMax'  inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 8px',}, }}  value={ Profile?.OTHrsMax? Profile.OTHrsMax: 0}  onChange={ onInputChange }  size="medium" variant="outlined" fullWidth required/>
                                                </Grid>
                                                
                                          </Grid> 

                                          {/* Clocks-In Ready */}
                                           <Grid container direction="row" item xs={12}  alignItems="flex-start" marginLeft={2} sx={{ padding: .3, paddingTop: .5, alignContent: 'left'}} >
                                                <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, paddingTop: 1.3,  alignContent: 'left' }} >
                                                      <span color='black'>Clocks-In Ready: <br/></span>
                                                </Grid> 
                                                <Grid container direction="column" item xs={1.5}  alignItems="flex-start" sx={{ padding: .3}} >
                                                      <TextField name='OTHrsMax'  inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 8px',}, }}   value={Profile?.OTHrsMax?Profile.OTHrsMax:0} onChange={ onInputChange } size="medium" variant="outlined" fullWidth required/>
                                                </Grid>
                                                <Grid container direction="column" item xs={4}  alignItems="flex-start" sx={{ padding: .3}} >
                                                     <span color='black'>(Mins), Before the official O.T Shift</span>
                                                </Grid>
                                          </Grid> 
                                          
                                          

                                    </Grid>


                                    <Grid container direction="row" alignItems="flex-start" item xs={12} marginTop={1} marginBottom={.3}  >
                                          {/* <Grid container direction="column" alignItems="flex-start" item xs={4} sx={{paddingLeft: .5}}> */}
                                          <Grid container direction="column" alignItems="left"  item xs={12} padding={.5} paddingLeft={1}  margin={0}  border={0}  marginBottom={0} marginTop={.5} sx={{backgroundColor: 'tomato', borderRadius: '4px',}} >
                                              <font size='3.5' color='darkblue'><b> Break-Time Setting </b></font> 
                                          </Grid>
                                    </Grid> 

                                    <Grid container direction="row" alignItems="flex-start" item xs={6} marginTop={.2} sx={{ border: '.5px dashed divider; border-width: 10 1px 1px 0', backgroundColor: 'divider'  }} > 
                                          
                                          <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: 0, paddingTop: 0, paddingLeft: 0, alignContent: 'left',   }} >
                                                <Grid container direction="column" alignItems="left"  item xs={12} padding={.5} paddingLeft={1}  margin={.5}  border={0}  marginBottom={0} marginTop={.5} sx={{backgroundColor: 'orange', borderRadius: '4px',}} >
                                                        {/* <span color='black'>Properties <br/></span> */}
                                                        <font size='3.5' color='darkblue'><b> Properties </b></font> 
                                                </Grid>
                                          </Grid>

                                          <Grid container direction="row" item xs={12}  marginLeft={2} alignItems="flex-start" sx={{ padding: .3, paddingTop: .5, alignContent: 'left'}} >
                                                
                                                <Grid container direction="column" item xs={3}  alignItems="flex-start" sx={{ padding: .3, paddingTop: .5, paddingLeft: 0, alignContent: 'left',   }} >
                                                      <Grid container direction="column" alignItems="left"  item xs={12} padding={.5} paddingLeft={1}  margin={.5}  border={0}  marginBottom={0} marginTop={1}  >
                                                            <CheckBox1 name='IsSaveAsLogTimeRecord'  value= { Profile?.IsSaveAsLogTimeRecord? Profile.IsSaveAsLogTimeRecord: 0 } label='Use Time Interval?' fontColor='darkblue' onChange={ onInputChange } />
                                                      </Grid>
                                                </Grid>

                                                <Grid container direction="column" padding={.5} paddingLeft={1}  marginBottom='1px' item xs={9} style={{ borderRadius: 4,  align: 'center'}}   >
                                                                              
                                                     <Grid container direction="row" padding={.5} paddingLeft={1}  marginBottom='1px' item xs={12}    >
                                                            <Grid container direction="column" item xs={2.8}  sx={{ padding: .3, paddingLeft: 1, paddingTop: 1, alignContent: 'left',justify: "center" }} >
                                                                        <div><font color='black'>Brk-Start:</font></div>
                                                            </Grid> 
                                                            <Grid container direction="column" item xs={3}  alignItems="flex-start" sx={{ paddingLeft: 0, alignContent: 'left', justify: "center" }} >
                                                                  <TimePicker />
                                                            </Grid>
                                                            
                                                            <Grid container direction="column" item xs={2.8}  sx={{ padding: .3, paddingTop: 1, alignContent: 'center', justify: "center" }} >
                                                                        <div><font color='black'>Brk-Stop:</font></div>
                                                            </Grid> 
                                                            <Grid container direction="column" item xs={3}  alignItems="flex-start" sx={{  paddingLeft: 0, alignContent: 'left'}} >
                                                               <TimePicker />    
                                                            </Grid>
                                                      </Grid>
                                                </Grid>

                                                
                                          </Grid> 

                                          <Grid container direction="row" item xs={12}  marginLeft={2} alignItems="flex-start" sx={{ padding: .3, paddingTop: .3, alignContent: 'left'}} >
                                                
                                                <Grid container direction="column" item xs={3}  alignItems="flex-start" sx={{ padding: .3, paddingTop: 0, paddingLeft: 0, alignContent: 'left',   }} >
                                                      <Grid container direction="column" alignItems="left"  item xs={12} padding={.5} paddingLeft={1}  margin={.5}  border={0}  marginBottom={0} marginTop={.3}  >
                                                            <CheckBox1 name='IsSaveAsLogTimeRecord'  value= { Profile?.IsSaveAsLogTimeRecord? Profile.IsSaveAsLogTimeRecord: 0 } label='Is Required Minute?' fontColor='darkblue' onChange={ onInputChange } />
                                                      </Grid>
                                                </Grid>

                                                <Grid container direction="column" padding={.5} paddingLeft={1}  marginBottom='1px' item xs={9} style={{ borderRadius: 4,  align: 'center'}}   >
                                                                              
                                                     <Grid container direction="row" padding={.5} paddingLeft={1}  marginBottom='1px' item xs={8}    >
                                                            <Grid container direction="column" item xs={3}  sx={{ padding: .3, paddingLeft: 1, paddingTop: 1, alignContent: 'left',justify: "center" }} >
                                                                        <div><font color='black'>As early as</font></div>
                                                            </Grid> 
                                                            <Grid container direction="column" item xs={3}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left', justify: "center" }} >
                                                                 <TextField name='OTHrsMax'  inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 8px',}, }}   value={Profile?.OTHrsMax?Profile.OTHrsMax:0} onChange={ onInputChange } size="medium" variant="outlined" fullWidth required/>
                                                            </Grid>
                                                            
                                                            
                                                      </Grid>
                                                </Grid>

                                                
                                          </Grid>
                                          
                                          

                                    </Grid>


                                    {/* Reason */}
                                    <Grid container direction="row" alignItems="flex-start" item xs={12} marginTop={1} marginBottom={.3}  >
                                          {/* <Grid container direction="column" alignItems="flex-start" item xs={4} sx={{paddingLeft: .5}}> */}
                                          <Grid container direction="column" alignItems="left"  item xs={12} padding={.5} paddingLeft={1}  margin={0}  border={0}  marginBottom={0} marginTop={.5} sx={{backgroundColor: 'tomato', borderRadius: '4px',}} >
                                              <font size='3.5' color='darkblue'><b> Reasons </b></font> 
                                          </Grid>
                                    </Grid> 

                                    <Grid container direction="row" alignItems="flex-start" item xs={6} marginTop={.2} sx={{ border: '.5px dashed divider; border-width: 10 1px 1px 0', backgroundColor: 'divider'  }} > 
                                          
                                          <Grid container direction="row" item xs={12}  marginLeft={1} alignItems="flex-start" sx={{ padding: .3, paddingTop: .5, alignContent: 'left'}} >
                                                
                                                <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, paddingTop: .5, paddingLeft: 0, alignContent: 'left',   }} >
                                                   <TextField name='Notes' label='Enter your reason here ...'    onChange ={ onInputChange }  inputProps={{ style: { fontSize: "1rem", height: '32px', padding: '0 5px',}, }}  size="medium"  multiline rows={5} autoComplete="off" variant="filled" fullWidth/>
                                                </Grid>

                                                
                                          </Grid> 

                                    </Grid>


                                    {/* Signatory */}
                                    <Grid container direction="row" alignItems="flex-start" item xs={12} marginTop={1} marginBottom={.3}  >
                                          {/* <Grid container direction="column" alignItems="flex-start" item xs={4} sx={{paddingLeft: .5}}> */}
                                          <Grid container direction="column" alignItems="left"  item xs={12} padding={.5} paddingLeft={1}  margin={0}  border={0}  marginBottom={0} marginTop={.5} sx={{backgroundColor: 'tomato', borderRadius: '4px',}} >
                                              <font size='3.5' color='darkblue'><b> Signatory </b></font> 
                                          </Grid>
                                    </Grid> 

                                    <Grid container direction="row" alignItems="flex-start" item xs={6} marginTop={.2} sx={{ border: '.5px dashed divider; border-width: 10 1px 1px 0', backgroundColor: 'divider'  }} > 
                                          
                                          <Grid container direction="row" item xs={12}  marginLeft={1} alignItems="flex-start" sx={{ padding: .3, paddingTop: .5, alignContent: 'left'}} >
                                                
                                                <Grid container direction="column" item xs={3}  alignItems="flex-start" sx={{ padding: .3, paddingTop: .5, paddingLeft: 0, alignContent: 'left',   }} >
                                                    <font size='3.5' color='darkblue'><b> Prepare by: </b></font> 
                                                </Grid>

                                                <Grid container direction="column" item xs={9}  alignItems="flex-end" sx={{ padding: .3, paddingTop: .5, paddingLeft: 0, alignContent: 'left',   }} >
                                                      <Signatory List={Signatories} />
                                                </Grid>

                                                
                                          </Grid> 

                                    </Grid>

                                    <Grid container direction="row" alignItems="flex-start" item xs={6} marginTop={.2} sx={{ border: '.5px dashed divider; border-width: 10 1px 1px 0', backgroundColor: 'divider'  }} > 
                                          
                                          <Grid container direction="row" item xs={12}  marginLeft={1} alignItems="flex-start" sx={{ padding: .3, paddingTop: .5, alignContent: 'left'}} >
                                                
                                                <Grid container direction="column" item xs={3}  alignItems="flex-start" sx={{ padding: .3, paddingTop: .5, paddingLeft: 0, alignContent: 'left',   }} >
                                                    <font size='3.5' color='darkblue'><b> Approved by: </b></font> 
                                                </Grid>

                                                <Grid container direction="column" item xs={9}  alignItems="flex-end" sx={{ padding: .3, paddingTop: .5, paddingLeft: 0, alignContent: 'left',   }} >
                                                     <Signatory List={Signatories} />
                                                </Grid>

                                                
                                          </Grid> 

                                    </Grid>



                                    
                                    
                                   
                                    
                        </Grid>
                  
                  </Grid> 
      
      )

}



const OTTabs = ({Profile, setProfile, Depts}) => {
    

    const [value, setValue] = useState(0);
    const [DialogActionsVisibility,setDialogActionsVisibility] = useState(true);


    const handleChange = (evt) => {
       setValue (evt.target.value);
    }





    return (

            // <Box sx={{ borderBottom: 0, borderBottomWidth: '0px', borderColor: 'red', margin: '0px',  bgcolor: 'background.paper', width: '460px', height: '320px', padding: '0px' }}   >
                 
                  <TabContext value = { Number(value) } >
                       {/* borderColor: 'divider' */}
                      <Box sx={{borderBottom: 5, borderColor: 'darkblue', width: '503px', paddingBottom: '1px', marginLeft: '-12px', marginTop: '0px', marginBottom: '-23px',  }}>
                           
                           <TabList
                                aria-label='OTs'     
                                onClick={ handleChange }
                                indicatorColor="primary"
                                TabIndicatorProps={{ sx: {backgroundColor: 'blue', height: 4} }}
                                textColor='inherit' 
                              
                                variant='scrollable'
                                
                                sx={{  "& button": { border: "3px solid darkblue", borderTopLeftRadius: 10, borderTopRightRadius: 10, borderBottomRightRadius: 0, backgroundColor: 'darkblue'}, 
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

                               <Tab label='Standard'   {...a11yProps(0)}  Value='0'  style={{color: 'orange', fontSize: '12px', padding: 0, margin: 1, }} onClick={()=> setDialogActionsVisibility(true)}/>
                               <Tab label='Automatic'  {...a11yProps(1)}  Value='1'  style={{color: 'orange', fontSize: '12px', padding: 0, margin: 1, }} onClick = { ()=> setDialogActionsVisibility(false) } />
                               
                           </TabList>

                      </Box>

                      {/* DataEntry -> Details */}
                      <TabPanel value={0} >  
                         <Box border={2} color='darkblue' padding={1} sx={{ marginLeft: '-36px', width: '502px',  }}  >
                              <OTStandard Profile={Profile} setProfile={setProfile} Signatories={Depts}/>  
                         </Box>
                      </TabPanel>
                      
                      {/* DataEntry -> Lookup */}
                      <TabPanel value={1}>  
                         <Box border={2} color='darkblue' padding={1} sx={{ marginLeft: '-36px', width: '502px'}}  >
                             < OTAutomatic List={List} /> 
                         </Box>   
                      </TabPanel>
                    
                  </TabContext>   
              
            // </Box>



    )  
}



// #MAIN 

const OTAuthorization = ({data, setData}) => {
           
      const dispatch = useDispatch(); 
      
      // In order to gain access to the child component instance, you need to assign it to a `ref`, so we call `useRef()` to get one
      const refDataEntry = useRef();

      const [DialogActionsVisibility,setDialogActionsVisibility] = useState(true);

      
      const [Mode, setMode] = useState(data.Mode);
      const [Open, setOpen] = useState(true);
      const [validatePdfReport, setValidatePdfReport] = useState({fields: [], validateReport: false});

      
      useEffect (() => {
            dispatch(doFetchDetails(Mode === 'AddNewRecord'? 'Init': 'Idle'))
      }, [dispatch, Mode]);  
      
      const fStatus  = useSelector (fetchDetailStatus);
      
      
      const curData = useSelector(otAuthorizationData) 
      const [Profile, setProfile] = useState(data.dataProfile);   // Default Value
      const [DepProfile, setDepProfile] = useState({...DProfile});
      
      const [isGenerateNewID, setGenerateNewID] = useState(false);    
      const [fetchProgressValue, setfetchProgressValue] = useState (0);
 
      
      // alert (` Profile : ${JSON.stringify(Profile)}`)
      
      useEffect ( () => {
            dispatch (fetchEmployees( { UserRecordLevelRights: {}, setfetchProgressValue} ) );
      }, [])

      useEffect ( () => {
            dispatch (fetchDepartments( { UserRecordLevelRights: {}, setfetchProgressValue} ) );
      }, [])

      useEffect ( () => {
            dispatch (fetchOTs( { UserRecordLevelRights: {}, Details: " OTReq.OTCode LIKE ".concat("'", data.dataProfile.OTCode, "'"), setfetchProgressValue} ) ); 
      }, [])

      // // Applied Employees (Employees w/ overtime.)
      // useEffect ( () => {
            
      //         // if (fStatus === 'Idle' && typeof data.dataProfile.OTCode !== 'undefined') {
      //        // if (fStatus === 'Idle' ) {
      //             dispatch (fetchOTs( { UserRecordLevelRights: {}, Details: " OTReq.OTCode LIKE ".concat("'", data.dataProfile.OTCode, "'"), setfetchProgressValue} ) ); 
      //        // } 

      // }, [fStatus, data.dataProfile.OTCode, dispatch ])  // dispatch, data.dataProfile.OTCode

       
      
      const Emps          =    useSelector(allEmployees)
      const Depts         =    useSelector(allDepartments);
      const Details       =    useSelector(details)
      
      // const [Details, setDetails]   =   useState(useSelector(details)) // useSelector(details)
      // const Details   =   useState(useSelector(details))
 
      console.log(`details: ${JSON.stringify(useSelector(details))} `)
      console.log(`Details: ${JSON.stringify(Details)} `)





       // edit mode: for testing only: sample: OTCode: "Code071623-023335-01" 

      useEffect ( () => {
            
            if  (Mode === 'AddNewRecord') {

                  // Need a Dropdown List for multiple areacode accounts selections by the admin or coordinators based on record-level user rights.
                  setGenerateNewID (true); 
                  setProfile ( {...dataProfile} ); 

                  
            } else {
                  
                  
                  // if (fStatus === 'Idle')  {
               //          dispatch (fetchOTs( { UserRecordLevelRights: {}, Details: " OTReq.OTCode LIKE ".concat("'", data.dataProfile.OTCode, "'"), setfetchProgressValue} ) );       
                        dispatch (fetchProfile( (typeof data.dataProfile.OTCode !== 'undefined') ? data.dataProfile.OTCode: curData.Profile.OTCode   ) ) ;   
                 //  }
                  // if (fStatus === 'Succeeded' && (typeof curData !== 'undefined' && curData !== '') ) {
                  //       setProfile (curData);    
                  // }      
                   
                  
                  // Applied Employees (Employees w/ overtime.)
                        
                        // if (fStatus === 'Idle' ) {
                  //       // alert (`editmode fStatus: ${fStatus}`);
                  //       dispatch (fetchProfile( (typeof data.dataProfile.OTCode !== 'undefined') ? data.dataProfile.OTCode: curData.Profile.OTCode   ) ) ;   
                  //       setProfile (curData);  
                  // }
                  // if (fStatus === 'Succeeded' && (typeof curData !== 'undefined' && curData !== '') ) {
                  //       setProfile (curData);    
                  // }

                  // setProfile ( curData );  
                  // setProfile (curData); 

            }
  
      }, [Mode, fStatus, data.dataProfile.OTCode, dispatch ])   
    
      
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
            setData( {Mode: '', dataProfile: {} })
            setProfile({});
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

                  setFocusToTextBox ('OTCode');
                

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
                        <DialogTitle id='dialog-title' marginLeft='-10px' > {`Data Entry [ ${data.Mode} ]`} 
                        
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
                              
                              
                              <DataEntry ref={refDataEntry} Emps={Emps} Depts={Depts} DepProfile={DepProfile} setDepProfile={setDepProfile} Details={Details} Profile={Profile} setProfile={setProfile} setDialogActionsVisibility = {setDialogActionsVisibility} /> 
                              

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




const DataEntry = forwardRef( ({ Depts, DepProfile, setDepProfile, Emps, Details, Profile, setProfile, setDialogActionsVisibility}, ref) => {
       
      const [value, setValue]   = useState(0);
      const [OptAll, setOptAll] = useState("All");
      
      // useEffect ( () => {
      //      dispatch ( fetchOTAuthorizations ({ UserRecordLevelRights: {}, setfetchProgressValue} ));
      // }, [dispatch]) 


     
     // const fAllEmployees  = useSelector (allEmployees);
     // const fChangeShifts  = useSelector (allOTAuthorizations);
     // const AShifts  = useSelector (allShifts);



      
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
                 return Profile.OTCode;
            },

      
            // getEInformation() {
            // // console.log(`childEPersonalInfo ${childEPersonalInfo.current()}`)
            // return childEInfo.current.getPhotoBlob()
            // }, 

            
      }) ) ;
    

      
      return (
        
        
            <Paper  style={{ height: "100%", width:  "100%", 'overflow-x': 'hidden', 'overflow': 'hidden' }}
                    elevation={5} 
                    sx={{backgroundColor: 'divider'}}
            >


                  <Grid container direction="row" item xs={12} alignItems="flex-start" justify="space-between" padding={1} sx={{'overflow': 'hidden'}} > 
                        {/* style={{height: '10px'}} */}
                        <Grid container direction="row" item xs={12} alignItems="flex-start" justify="space-between" paddingleft={1}  >
                                    
                                    {/* #1 */}
                                    
                                    <Grid container direction="column" alignItems="flex-start" paddingTop={.5} item xs={3.5} marginTop={0} sx={{ paddingBottom: 1 }} >
                                          
                                          {/* Departments */}
                                          <Grid container direction="row" alignItems="flex-start" item xs={1} sx={{border: '2px solid darkgreen ', borderRadius: '4px',  backgroundColor: 'darkgreen'}}>
                                                <div> <font color='white' size='4'> <b> &nbsp; Departments </b>  </font> </div>
                                          </Grid>
                                          <Grid container direction="row" marginTop={.4}  alignItems="flex-start" item xs={1} >
                                                <div >
                                                    <Departments Depts={Depts} DepProfile={DepProfile} setDepProfile={setDepProfile} />
                                                </div>
                                          </Grid>

                                          
                                          {/* Employees */}
                                          <Grid container direction="row" alignItems="flex-start" marginTop={.5} item xs={1} sx={{border: '2px solid darkgreen ', borderRadius: '4px',  backgroundColor: 'darkgreen'}}>
                                                <div> <font color='white' size='4'> <b> &nbsp; Employees </b>  </font> </div>
                                          </Grid>
                                          <Grid container direction="row" marginTop={.4}  alignItems="flex-start" item xs={1} >
                                                <div >
                                                    <Employees Emps={Emps} Profile={Profile} setProfile={setProfile} />
                                                </div>
                                          </Grid>

                                          {/* Buttons */}
                                          <Grid container direction="row" alignItems="flex-start" marginTop={.5} item xs={12}>
                                                <Grid container direction="column" alignItems="flex-end" paddingRight={.5}  item xs={9}>
                                                      {/* <Button variant="contained" startIcon={<Iconify icon="eva:plus-fill" />} color='secondary' style={{maxWidth: '30px', maxHeight: '30px', minWidth: '30px', minHeight: '30px'}}  onClick={ () =>  setProfile( {Mode: 'AddNewRecord', dataProfile }) }> */}
                                                      <Button variant="contained" color='secondary' style={{maxWidth: '60px', maxHeight: '30px', minWidth: '60px', minHeight: '30px'}}  onClick={ () =>  setProfile( {Mode: 'AddNewRecord', dataProfile }) }>
                                                            All
                                                      </Button>    
                                                </Grid>
                                                
                                                {/* #sel */}
                                                <Grid container direction="column" alignItems="flex-end" item xs={3} >
                                                      <Button variant="contained" color='secondary' style={{maxWidth: '60px', maxHeight: '30px', minWidth: '60px', minHeight: '30px'}} 
                                                              onClick={ () =>{  
                                                                              if(Profile?.EmployeeID) {
                                                                                    // Details.push( {EmployeeID: Profile.EmployeeID }) ;
                                                                                    alert(`Array.isArray(Details) : ${Array.isArray(Details)}`)
                                                                                    Details.push( {"EmployeeID": Profile.EmployeeID, "Fullname": "Profile.Fullname"} ) ;
                                                                                    // setDetails( Details ) 
                                                                                    // alert(`Array.isArray(Details) : ${Array.isArray(Details)}`)
                                                                                   
                                                                                    console.log(JSON.stringify(Details))

                                                                              } else {
                                                                                    console.log (`Profile : ${JSON.stringify(Profile)}`)
                                                                              }

                                                                           }
                                                                      } 
                                                      >
                                                            
                                                            
                                                            { console.log(`Details : ${JSON.stringify(Details)}`)}
                                                            
                                                            Select

                                                      </Button>    
                                                </Grid> 
                                          </Grid>

                                          {/* Applied Employees */}
                                          <Grid container direction="row" alignItems="flex-start" marginTop={.5} marginBottom={.5}  item xs={.5} sx={{border: '2px solid darkgreen ', borderRadius: '4px',  backgroundColor: 'darkgreen'}}>
                                                 <div>
                                                     <font color='white' size='4'> <b> &nbsp; Listing </b>  </font>
                                                </div>
                                          </Grid>
                                          <Grid container direction="row" alignItems="flex-start" item xs={12}>
                                                
                                                {/* <Candidates Depts={[]} Emps={Applied.length>0? Applied: Emps.slice(0,50)} /> */}
                                                <Candidates Depts={[]} Details={Details}  />

                                          </Grid>
                                          <Grid container direction="row" alignItems="flex-start" item xs={12}  sx={{paddingLeft: 1, paddingTop: 1}} >
                                                <span><font color='darkblue'> <b> { `Total : ${Details.length>0? Details.length: 0}`} </b></font></span> 
                                          </Grid>

                                    </Grid>





                                    
                                    {/* #2 */}
                                    
                                    {/* <Grid container direction="column" alignItems="flex-start" item xs={9} sx={{padding: 2, backgroundColor: 'divider'}} > */}
                                    <Grid container direction="column" alignItems="flex-start" item xs={8.5} sx={{padding: 2, paddingTop: .5 ,height: '710px', 'overflow-y': 'scroll'}} >

                                         <Grid container direction="column" alignItems="flex-start" item  xs={1} sx={{padding: 1, height: '976px', border: '4px solid darkgreen ', borderRadius: '8px', backgroundColor: 'lightblue'}} >      
                                                      
                                                <Grid container direction="row" alignItems="flex-start" item xs={1} marginTop={.5}   >

                                                      <Paper variant='outlined' rectangle elevation={5} sx={{ width: "100%",  height: "41px", borderRadius: 1, backgroundColor: '#091425', borderColor: "#000", padding: .3 }}>
                                                      
                                                            <Grid container direction="row"  alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginLeft={1}  >
                                                                  <Grid container direction="column" item xs={1.5}  justify="center" alignItems="left" sx={{ padding: .3, paddingTop: 1,alignContent: 'left' }} >
                                                                        <div><font color='lightyellow'>OTCode:</font></div>
                                                                  </Grid> 
                                                                  <Grid container direction="column" item xs={10}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                                         
                                                                         {/* onChange = { (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  } */}
                                                                        <TextField name='OTCode' inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 8px', color: 'lightyellow'}, disableUnderline: true,}}  value={ Profile?.OTCode && Profile.OTCode  }   size="medium" variant="outlined" width='100%' />

                                                                  </Grid> 
                                                            </Grid>
                                                      
                                                      </Paper>
                                                      
                                                            
                                                      {/* Select Date Range: */}

                                                      <Grid container direction="row" border={0} alignItems="flex-start" item xs={12} marginTop={.5}  sx={{ height: '80px'}}>
                                                            
                                                            <Grid container direction="row" padding={.5} paddingLeft={1}  marginBottom='1px' item xs={12} style={{backgroundColor: 'lightgreen', borderRadius: 4,  align: 'center'}}   >
                                                                  <font><b> Select Date Range: </b></font>
                                                            </Grid> 

                                                            <Grid container direction="row" padding={.5} paddingLeft={1}  marginTop='2px' marginBottom='1px' item xs={12} style={{backgroundColor: 'lightblue', borderRadius: 4,  align: 'center'}}   >
                                                                  
                                                                  <Grid container direction="column" item xs={2}  sx={{ padding: .3, paddingLeft: 1, paddingTop: 1.3, alignContent: 'center',justify: "center" }} >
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
                                                                  
                                                                  <Grid container direction="column" item xs={1.5}  sx={{ padding: .3, paddingTop: 1.3, alignContent: 'center', justify: "center" }} >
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


                                                {/* Tabs */}

                                                <Grid container direction="row" alignItems="flex-start" item xs={1} marginTop={.5}  sx={{ height: '240px', paddingTop: .5,}}>
                                                            
                                                      <Grid container direction="row" padding={.5} paddingLeft={2}  marginBottom='1px' item xs={12} style={{backgroundColor: 'divider', borderRadius: 4,  align: 'center'}}   >
                                                      
                                                            <OTTabs Profile={Profile} setProfile={setProfile} Depts={Depts}/>
                                                      
                                                      </Grid>


                                                            
                                                            


                                                      {/* Starts to log-in for the next shift schedule */}
                                                      {/* <Grid container direction="row" padding={.5} paddingLeft={1} marginBottom='10px' marginTop='4px' item xs={12}  style={{borderRadius: 0,  align: 'center'}} sx={{ border: '3px dashed orange; border-width: 10 1px 1px 0'}}  >
                                                                  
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
                                                                  
                                                      </Grid> */}


                                                      {/* Remark / Notes */}
                                                      {/* <Grid container direction="row" padding={.5} paddingLeft={1}  marginBottom='10px' item xs={12}  style={{borderRadius: 0,  align: 'center'}} sx={{ border: '2px dotted darkgreen; border-width: 3 1px 1px 0'}}  >
                                                                  
                                                            <Grid container direction="row" alignItems="left"  item xs={4} marginLeft={1}  border={0}  marginBottom={2} marginTop={1} >
                                                                  
                                                                  <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, paddingTop: 1,  alignContent: 'center' }} >
                                                                        <span>Reasons</span>
                                                                  </Grid> 
                                                                  <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3}} >
                                                                        <TextField name='DODReasons'  inputProps={{ style: { fontSize: "1rem", height: '30px', width: '340px', padding: '0 10px',}, }}  size="medium"  multiline rows={3} autoComplete="off" variant="filled" value={Profile.DODReasons} onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) }  />
                                                                  </Grid>
                                                            
                                                            </Grid>
                                                                  
                                                      </Grid> */}







                                                            
                                                </Grid>
                                                
                                         
                                         </Grid>


                                    </Grid>
                                    
                        </Grid>
                        
                  </Grid> 

               
            </Paper>
        
        
      //   </Box>


              
             

      )

} );




export default OTAuthorization;

