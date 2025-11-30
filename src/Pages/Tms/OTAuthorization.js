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

import dayjs from 'dayjs';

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
          RadioGroup, 
          SelectCheckbox
        } from '../../components/controls' 


// import PhotoX from "./Photo/Laura.jpg";  // launch-101.png
import {toProperCase} from '../../api/functions_aux';



import { data as dataProfile,  fetchProfile, otAuthorizationData, fetchOTAuthorizations, allOTAuthorizations, doFetchDetails, fetchDetailStatus, addNewRecord, editRecord,  
         fetchOTs, details
       } from '../../features/tms/otAuthorizationsSlice';

import { data as EProfile, allEmployees, fetchEmployees } from '../../features/hr/employeesSlice';
import { data as DProfile, fetchDepartments, allDepartments  } from '../../features/hr/departmentsSlice';
import { fetchSignatories, allSignatories  } from '../../features/hr/signatoriesSlice';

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
  

    
const SignatoryPrepBy = ({List, Profile, setProfile}) => {

      return (
              // alert (`Departments${Departments}`)
                  <Select
                        name='OTPreparedBy'
                        label='' // Type of shift'
                        value = {Profile.OTPreparedBy}
                        onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) }
                        options={ 
                                    List
                                          ? List.map( (item, idx) => {
                                                      return {id: item.ID, name: toProperCase(item.Fullname)}
                                                } )
                                          : []      
                                          
                                    }
                        variant="filled"  
                        style={ { label: 'basic', customizedX: {width: '366px', height: 31, fontSize: "1rem", padding: 0} } }
                  /> 
          );

}

const SignatoryCheckby = ({List, Profile, setProfile}) => {

      return (
              // alert (`Departments${Departments}`)
                  <Select
                        name='OTCheckedBy'
                        label='' // Type of shift'
                        value = {Profile.OTCheckedBy}
                        onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) }
                        options={ 
                                    List
                                          ? List.map( (item, idx) => {
                                                      return {id: item.ID, name: toProperCase(item.Fullname)}
                                                } )
                                          : []      
                                          
                                    }
                        variant="filled"  
                        style={ { label: 'basic', customizedX: {width: '366px', height: 31, fontSize: "1rem", padding: 0} } }
                  /> 
          );

}

const SignatoryApprBy = ({List, Profile, setProfile}) => {

      return (
              // alert (`Departments${Departments}`)
                  <Select
                        name='OTApprovedBy'
                        label='' // Type of shift'
                        value = {Profile.OTApprovedBy}
                        onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) }
                        options={ 
                                    List
                                    ? List.map( (item, idx) => {
                                                      return {id: item.ID, name: toProperCase(item.Fullname)}
                                                } )
                                    : []          
                              }
                        variant="filled"  
                        style={ { label: 'basic', customizedX: {width: '366px', height: 31, fontSize: "1rem", padding: 0} } }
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
                        style={ { label: 'basic', customizedX: {width: '290px', height: 31, fontSize: "1rem", padding: 0} } }
                  /> 
          );

}

const Employees = ({Emps, setSelectedEmployees, Profile, setProfile}) => {

     // alert (`Emps: ${JSON.stringify(Emps)}`) 
//      {alert (`Profile: ${JSON.stringify(Profile)}`)}
      
      return (
              // alert (`Departments${Departments}`)
                  // <Select
                  //       name='EmployeeID'
                  //       label='' // Type of shift'
                  //       isMultiple = {true}
                  //       value = { Profile?.EmployeeID && Profile.EmployeeID  }
                  //       onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) }
                  //       options={ 
                  //             Emps.map( (item, idx) => {
                  //                               return {id: item.EmployeeID, name: item.Fullname}
                  //                         } )
                                        
                  //             }
                  //       variant="filled"  
                  //       style={ { label: 'basic', customizedX: {width: '290px', height: 31, fontSize: "1rem", padding: 0} } }
                  // /> 

                  <SelectCheckbox
                        name="EmployeeID"
                        label=""
                        options={Emps}
                        value={Profile.EmployeeID}
                        onChange={(e) =>
                              setProfile((prev) => ({
                                    ...prev,
                                    EmployeeID: e.target.value,
                              }))
                        }


                        // onChange={(e) => {
                        //       setSelectedEmployees((prev) => ({
                        //             ...prev,
                        //             EmployeeID: e.target.value,
                        //       }));
                        //      // console.log(`e.target.value, `,e.target.value,) 
                        // }
                        // }
                        // onChange={(e) => {
                        //       setSelectedEmployees((prev) =>
                        //             prev.includes(e.target.value)
                        //             ? prev
                        //             : [...prev, e.target.value]
                        //       );

                        //      // console.log(`e.target.value, `,e.target.value,) 
                        // }}
                        // onChange={(e) => {
                        //       setSelectedEmployees( e.target.value
                        //       )
                        //      // console.log(`e.target.value, `,e.target.value,) 
                        // }}
                        valueKey="EmployeeID"
                        labelKey="Fullname"
                        style={{ width: 296 }} // 👈 adjust width her
                  />
          );

}


const Candidates = ({Details}) => {
    
      console.log(`Details 100"`, Details)
    
      const [dts, setDts] = useState([])
      const [checked, setChecked] = React.useState([]);
      
      const handleToggle = (value) => () => {
      
            // const currentIndex = checked.indexOf(value);
            // const newChecked = [...checked];

            // if (currentIndex === -1) {
            //       newChecked.push(value);
            // } else {
            //       newChecked.splice(currentIndex, 1);
            // }

            // setChecked(newChecked);
      };

      
      useEffect(()=>{
           // if (Details.length > 0 && dts.length === 0)  {
                setDts([...Details]) // Avoid Component issue about re-rendering component !!!
           // }
      },[Details])
       




      return (
            
            <Paper sx={{
                        //   height: "500px",
                        height: "100%",
                          width: "410px",
                          overflow: "auto",
                          paddingTop: 4,
                          paddingBottom: 4,
                      }} 
                  style={{ padding: 10, paddingLeft: 10,  borderRadius: 11, 
                         borderColor: 'divider', 'overflow-x': 'hidden', }} 
                        //  'overflow-y': 'scroll' 
                  variant="outlined" 
                  square 
                  border={1}
            >
                  
                  <List dense 
                       sx={{  width: '410px', height: '100%', bgcolor: 'background.paper' }}
                        

                     >
                        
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
      
                  <Grid border={3} container direction="row" item xs={12} alignItems="flex-start" justify="space-between"  padding-top padding-bottom padding={1} sx={{width: '96%', }} >
            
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

const OTStandard = ({Profile, setProfile}) => {
         

      const onInputChange = (evt) => {
            setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )         
      }
      



      
      return (
      
                  <Grid border={3} container direction="row" item xs={12} alignItems="flex-start" justify="space-between"  padding-top padding-bottom padding={1} sx={{width: '96%', }} >
            
                        <Grid container direction="column" item xs={12} alignItems="flex-start" justify="space-between"  padding-top padding-bottom >
                  
                                    <Grid border={0} container direction="row" alignItems="flex-start" item xs={12} marginTop={0} marginBottom={.3} sx={{width: '100%'}} >
                                          {/* <Grid container direction="column" alignItems="flex-start" item xs={4} sx={{paddingLeft: .5}}> */}
                                          <Grid container direction="column" alignItems="left"  item xs={12} padding={.5} paddingLeft={1}  margin={0}  border={0}  marginBottom={0} marginTop={.5} sx={{backgroundColor: 'tomato', borderRadius: '4px',}} >
                                              <font size='3.5' color='darkblue'><b> Overtime Setting </b></font> 
                                          </Grid>
                                    </Grid>      

                                    <Grid container direction="row" padding={.5} paddingLeft={1}  marginBottom='1px' item xs={12} style={{backgroundColor: 'lightblue', borderRadius: 4,  align: 'center'}}   >
                                                                  
                                          <Grid container direction="column" item xs={2}  sx={{ padding: .3, paddingLeft: 1, paddingTop: 1.3, alignContent: 'center',justify: "center" }} >
                                                      <div><font color='black'>O.T Start:</font></div>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={4}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left', justify: "center" }} >
                                                
                                               <TimePicker />

                                          </Grid>
                                          
                                          <Grid container direction="column" item xs={1.5}  sx={{ padding: .3, paddingTop: 1.3, alignContent: 'center', justify: "center" }} >
                                                      <div><font color='black'>O.T Stop:</font></div>
                                          </Grid> 
                                          <Grid container direction="column" item xs={4}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                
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
                                                
                                                <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, paddingTop: .5, paddingLeft: 0, alignContent: 'left',   }} >
                                                      <Grid container direction="column" alignItems="left"  item xs={12} padding={.5} paddingLeft={1}  margin={.5}  border={0}  marginBottom={0} marginTop={1}  >
                                                            <CheckBox1 name='BRKTimeset'  
                                                               value= { Profile?.BRKTimeset || 0 } 
                                                               label='Use Time Interval?' fontColor='darkblue' 
                                                               onChange={(evt) => {
                                                                              onInputChange(evt);
                                                                              const isChecked = evt.target.value; // Or evt.target.checked, depending on your logic
                                                                              if (isChecked) {
                                                                                 setProfile(prev => ({ ...prev, BRKTotalMinset: 0 }));
                                                                              }
                                                                       }} 
                                                            />
                                                      </Grid>
                                                </Grid>

                                                <Grid container direction="column" padding={.5} paddingLeft={1}  marginBottom='1px' item xs={9} style={{ borderRadius: 4,  align: 'center'}}   >
                                                                              
                                                     <Grid container direction="row" padding={.5} paddingLeft={1}  marginBottom='1px' item xs={12}    >
                                                            <Grid border={0} container direction="column" item xs={6}  sx={{ padding: .3, paddingLeft: 6, paddingTop: 1, alignContent: 'left',justify: "center" }} >
                                                                        <div><font color='black'>Brk-Start:</font></div>
                                                            </Grid> 
                                                            <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ paddingLeft: 0, alignContent: 'left', justify: "center" }} >
                                                                  <TimePicker name='BRKTIMEF' 
                                                                              value={ Profile?.BRKTIMEF ?? dayjs().format('YYYY-MM-DD HH:mm') }
                                                                              isDisabled={ Profile?.BRKTimeset ? 0 : 1} 
                                                                  />
                                                            </Grid> 
                                                            
                                                            <Grid container direction="column" item xs={6}  sx={{ padding: .3, paddingLeft: 6, paddingTop: 1, alignContent: 'left', justify: "center" }} >
                                                                        <div><font color='black'>Brk-Stop:</font></div>
                                                            </Grid> 
                                                            <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{  paddingLeft: 0, alignContent: 'left'}} >
                                                                 <TimePicker name='BRKTIMET' 
                                                                             value={ Profile?.BRKTIMET ?? dayjs().format('YYYY-MM-DD HH:mm') }     
                                                                             isDisabled={ Profile?.BRKTimeset ? 0 : 1} 
                                                                  />           
                                                            </Grid>
                                                      </Grid>
                                                </Grid>

                                                
                                          </Grid> 

                                          <Grid container direction="row" item xs={12}  marginLeft={2} alignItems="flex-start" sx={{ padding: .3, paddingTop: .3, alignContent: 'left'}} >
                                                
                                                <Grid container direction="column" item xs={3}  alignItems="flex-start" sx={{ padding: .3, paddingTop: 0, paddingLeft: 0, alignContent: 'left',   }} >
                                                      <Grid container direction="column" alignItems="left"  item xs={12} padding={.5} paddingLeft={1}  margin={.5}  border={0}  marginBottom={0} marginTop={.3}  >
                                                            <CheckBox1 name='BRKTotalMinset'  
                                                                       value= { Profile?.BRKTotalMinset || 0} 
                                                                       label='Is Required Minute?' fontColor='darkblue' 
                                                                       onChange={(evt) => {
                                                                              onInputChange(evt);
                                                                              const isChecked = evt.target.value; // Or evt.target.checked, depending on your logic
                                                                              if (isChecked) {
                                                                                 setProfile(prev => ({ ...prev, BRKTimeset: 0 }));
                                                                              }
                                                                       }}
                                                            />
                                                      </Grid>
                                                </Grid>

                                                <Grid container direction="column" padding={.5} paddingLeft={1}  marginBottom='1px' item xs={9} style={{ borderRadius: 4,  align: 'center'}}   >
                                                                              
                                                     <Grid container direction="row" padding={.5} paddingLeft={1}  marginBottom='1px' item xs={8}    >
                                                            <Grid container direction="column" item xs={3}  sx={{ padding: .3, paddingLeft: 1, paddingTop: 1, alignContent: 'left',justify: "center" }} >
                                                                        <div><font color='black'>As early as</font></div>
                                                            </Grid> 
                                                            <Grid container direction="column" item xs={3}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left', justify: "center" }} >
                                                                 <TextField name='BRKTotalMins'  
                                                                            inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 8px',}, }}   value={ Profile?.BRKTotalMins || 0} onChange={ onInputChange } size="medium" variant="outlined" fullWidth required
                                                                            disabled={ Profile?.BRKTotalMinset ? 0 : 1}
                                                                  />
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
                                                   <TextField name='Notes' label='Enter your reason here ...'    onChange ={ onInputChange }  inputProps={{ style: { fontSize: "1rem", height: '15px', padding: '0 5px',}, }}  size="medium"  multiline rows={5} autoComplete="off" variant="filled" fullWidth/>
                                                </Grid>

                                                
                                          </Grid> 

                                    </Grid>


                                    {
                                          // Signatories
                                    }



                                    
                                    
                                   
                                    
                        </Grid>
                  
                  </Grid> 
      
      )

}



const OTTabs = ({Profile, setProfile, Depts, Signatories}) => {
    

    const [value, setValue] = useState(0);
    const [DialogActionsVisibility,setDialogActionsVisibility] = useState(true);


    const handleChange = (evt) => {
       setValue (evt.target.value);
    }





    return (

            // <Box sx={{ borderBottom: 0, borderBottomWidth: '0px', borderColor: 'red', margin: '0px',  bgcolor: 'background.paper', width: '100%', height: '100%', padding: '0px' }}   >
            <Box sx={{ borderBottom: 0, borderBottomWidth: '0px',   margin: '0px',  width: '100%', height: '100%', marginLeft: '-10px', padding: '0px' }}   >
                 
                  <TabContext value = { Number(value) } >
                       {/* borderColor: 'divider' */}
                        <br/>
                        <Box border={0} 
                              sx={{borderBottom: 5, borderColor: 'darkblue', width: '100%', paddingBottom: '0px', marginLeft: 0, marginTop: '0px', marginBottom: '-23px',  }}
                        >
                           
                           <TabList
                                aria-label='OTs'     
                                onClick={ handleChange }
                                indicatorColor="primary"
                              //   TabIndicatorProps={{ sx: {backgroundColor: 'blue', height: 4} }}
                                textColor='inherit' 
                              
                                variant='scrollable'
                                
                              //   sx={{  "& button": { border: "3px solid darkblue", borderTopLeftRadius: 10, borderTopRightRadius: 10, borderBottomRightRadius: 0, backgroundColor: 'darkblue'}, 
                              //          "& button:hover": {backgroundColor: 'blue'},
                              //          "& button:focus": {backgroundColor: 'darkblue'},
                              //          "& button:active": {backgroundColor: 'cyan'},
                              //          "& button:Mui-selected": {backgroundColor: 'darkblue'},
                                       
                              //          minHeight: "25px", height: "35px", 
                              //    }}
                                 
                                // style={{display:'flex',alignItems:'center'}}
                                // style={{ display: "inline-block", marginBottom: "0px" }} 
                                style={{ display: "flex", alignItems:'center',  marginBottom: "0px" }} 

                                // title= 'Tooltiptext'
                                TabIndicatorProps={{
                                          sx: {
                                                backgroundColor: 'orange',
                                                height: 4,
                                          },
                                          }}
                                          sx={{
                                          "& .MuiTab-root": {
                                                borderTopLeftRadius: 10,
                                                borderTopRightRadius: 10,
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
                            >

                               {/* <Tab label='Employee Information' {...a11yProps(0)}  Value='0' icon={<FavoriteIcon/> } iconPosition='start' /> */}

                               <Tab label='Standard'   {...a11yProps(0)}  Value='0'  style={{color: 'orange', fontSize: '12px', padding: 0, margin: 1, }} onClick={()=> setDialogActionsVisibility(true)}/>
                               <Tab label='Automatic'  {...a11yProps(1)}  Value='1'  style={{color: 'orange', fontSize: '12px', padding: 0, margin: 1, }} onClick = { ()=> setDialogActionsVisibility(false) } />
                               
                           </TabList>

                      </Box>
                      
                       
                      {/* DataEntry -> Details */}
                      <TabPanel value={0} >  
                            <Box border={0} color='darkblue' padding={0} sx={{ marginLeft: '-24px', width: '112%',  }} >
                                <OTStandard Profile={Profile} setProfile={setProfile} />  
                            </Box>
                      </TabPanel>
                      
                      {/* DataEntry -> Lookup */}
                      <TabPanel value={1}>  
                          <Box border={0} color='darkblue' padding={1} sx={{ marginLeft: '-24px', width: '112%'}}  >
                             < OTAutomatic List={List} /> 
                         </Box>   
                      </TabPanel>
                    
                  </TabContext> 

                   {/* Signatories */}
                  <Grid container direction="column" item xs={12} alignItems="flex-start" justify="space-between"  padding-top padding-bottom >

                        <Grid container direction="row" alignItems="flex-start" item xs={12} marginTop={1} marginBottom={.3}  >
                              {/* <Grid container direction="column" alignItems="flex-start" item xs={4} sx={{paddingLeft: .5}}> */}
                              <Grid container direction="column" alignItems="left"  item xs={12} padding={.5} paddingLeft={1}  margin={0}  border={0}  marginBottom={0} marginTop={.5} sx={{backgroundColor: 'darkgreen', borderRadius: '4px',}} >
                                    <font size='3.5' color='darkblue'><b> Signatory </b></font> 
                              </Grid>
                        </Grid> 

                        <Grid container direction="row" alignItems="flex-start" item xs={6} marginTop={.2} sx={{ border: '.5px dashed divider; border-width: 10 1px 1px 0', backgroundColor: 'divider'  }} > 
                              
                              <Grid container direction="row" item xs={12}  marginLeft={1} alignItems="flex-start" sx={{ padding: .3, paddingTop: .5, alignContent: 'left'}} >
                                    
                                    <Grid container direction="column" item xs={3}  alignItems="flex-start" sx={{ padding: .3, paddingTop: .5, paddingLeft: 0, alignContent: 'left',   }} >
                                          <font size='3.5' color='darkblue'><b> Prepared by: </b></font> 
                                    </Grid>

                                    <Grid container direction="column" item xs={9}  alignItems="flex-end" sx={{ padding: .3, paddingTop: .5, paddingLeft: 0, alignContent: 'left',   }} >
                                          <SignatoryPrepBy List={Signatories} Profile={Profile} setProfile={setProfile} />                                   
                                   </Grid>

                                    
                              </Grid> 

                        </Grid>

                        <Grid container direction="row" alignItems="flex-start" item xs={6} marginTop={.2} sx={{ border: '.5px dashed divider; border-width: 10 1px 1px 0', backgroundColor: 'divider'  }} > 
                              
                              <Grid container direction="row" item xs={12}  marginLeft={1} alignItems="flex-start" sx={{ padding: .3, paddingTop: .5, alignContent: 'left'}} >
                                    
                                    <Grid container direction="column" item xs={3}  alignItems="flex-start" sx={{ padding: .3, paddingTop: .5, paddingLeft: 0, alignContent: 'left',   }} >
                                          <font size='3.5' color='darkblue'><b> Checked by: </b></font> 
                                    </Grid>

                                    <Grid container direction="column" item xs={9}  alignItems="flex-end" sx={{ padding: .3, paddingTop: .5, paddingLeft: 0, alignContent: 'left',   }} >
                                          <SignatoryCheckby List={Signatories} Profile={Profile} setProfile={setProfile} />                                    
                                   </Grid>

                                    
                              </Grid> 

                        </Grid>
                        <Grid container direction="row" alignItems="flex-start" item xs={6} marginTop={.2} marginBottom={1} sx={{ border: '.5px dashed divider; border-width: 10 1px 1px 0', backgroundColor: 'divider'  }} > 
                              
                              <Grid container direction="row" item xs={12}  marginLeft={1} alignItems="flex-start" sx={{ padding: .3, paddingTop: .5, alignContent: 'left'}} >
                                    
                                    <Grid container direction="column" item xs={3}  alignItems="flex-start" sx={{ padding: .3, paddingTop: .5, paddingLeft: 0, alignContent: 'left',   }} >
                                          <font size='3.5' color='darkblue'><b> Approved by: </b></font> 
                                    </Grid>

                                    <Grid container direction="column" item xs={9}  alignItems="flex-end" sx={{ padding: .3, paddingTop: .5, paddingLeft: 0, alignContent: 'left',   }} >
                                          <SignatoryApprBy List={Signatories} Profile={Profile} setProfile={setProfile} />
                                    </Grid>

                                    
                              </Grid> 
                              
                        </Grid>

                  </Grid>

            </Box>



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
      
      // { {alert( `OTAuthorization::data: ${JSON.stringify(data)}`)} }

      
      const curData = useSelector(otAuthorizationData) 
      const [Profile, setProfile] = useState({...data.Profile});   // Default Value
      const [DepProfile, setDepProfile] = useState({...DProfile});
      


      
      const [isGenerateNewID, setGenerateNewID] = useState(false);    
      const [fetchProgressValue, setfetchProgressValue] = useState (0);
 
      
      // alert (` OTAuthorization::Profile : ${JSON.stringify(data)}`)
      
      useEffect ( () => {
            dispatch (fetchEmployees( { UserRecordLevelRights: [], setfetchProgressValue} ) );
      }, [])

      useEffect ( () => {
            dispatch (fetchDepartments( { UserRecordLevelRights: [], setfetchProgressValue} ) );
      }, [])

      useEffect ( () => {
            dispatch (fetchSignatories( { UserRecordLevelRights: [], setfetchProgressValue} ) );
      }, [])

      useEffect ( () => {
            data.Profile?.OTCode && dispatch (fetchOTs( { Details: " OTReq.OTCode LIKE ".concat("'", data.Profile.OTCode, "'"), UserRecordLevelRights: [], setfetchProgressValue} ) ); 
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
      const Signatories   =    useSelector(allSignatories)
      
      // const [Details, setDetails]   =   useState(useSelector(details)) // useSelector(details)
      // const Details   =   useState(useSelector(details))
 
      // console.log(`Depts: ${JSON.stringify(useSelector(allDepartments))} `)
      // console.log(`Signatories: ${JSON.stringify(Signatories)} `)

      const  [selectedEmployees, setSelectedEmployees] = useState([]);
      
      useEffect(() => {
            
            if (Profile?.EmployeeID && Array.isArray(Profile.EmployeeID)) {
                  setSelectedEmployees(
                        Emps.filter(emp => Profile.EmployeeID.includes(emp.EmployeeID))
                  );
            } else {
                  setSelectedEmployees([]);
            }

            console.log(`OTAuthorization::selectedEmployees`, selectedEmployees);
            console.log(`Profile`, Profile);

      }, [Profile?.EmployeeID, Emps]);


       // edit mode: for testing only: sample: OTCode: "Code071623-023335-01" 

      useEffect ( () => {
            
            if  (Mode === 'AddNewRecord') {

                  // Need a Dropdown List for multiple areacode accounts selections by the admin or coordinators based on record-level user rights.
                  setGenerateNewID (true); 
            //      alert (`...data.dataProfile: ${JSON.stringify(data.dataProfile)}`)
                setProfile ( {...data.Profile} ); 

                  
            } else {
                  
                  
                  // if (fStatus === 'Idle')  {
               //          dispatch (fetchOTs( { UserRecordLevelRights: {}, Details: " OTReq.OTCode LIKE ".concat("'", data.dataProfile.OTCode, "'"), setfetchProgressValue} ) );       
                        dispatch (fetchProfile( (typeof data.Profile.OTCode !== 'undefined') ? data.Profile.OTCode: curData.Profile.OTCode   ) ) ;   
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
  
      }, [Mode, fStatus, data, dispatch ])   
    
      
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
            
            document.getElementById(id)?.focus();  // bad practice for accessing DOM Element directly !!!, but we allow it to do shortcuts accessing the child component's element directly!
      }
      
 
      function OnSaveRecord (evt = null, validatePdfReport, Mode = 'AddNewRecord', Btn = 'Save&New') {
            
            if (Btn === 'Save&New') {
                  // Save&New

                  if (Mode === 'AddNewRecord') { 
                  
                     console.log('refDataEntry.current.getCurrent_Data()',refDataEntry.current.getCurrent_Data())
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
      
                  <Paper>
                
                        <Dialog id='' PaperProps={{ style: {borderRadius: 10 },  sx: {
                                            minWidth: window.innerWidth * .80,
                                            minHeight: window.innerHeight * .68,
                                            overflow: "auto"  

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
                        {/* <DialogContent style={{  'overflow-y': 'hidden', height: window.innerHeight * .92, width:  window.innerWidth * .46, }} > */}
                        <DialogContent style={{  'overflow-y': 'hidden', height: '100%', width:  '100%', }} >
                        {/* <DialogContent style={{ height: "100%", width:  "100%",   overflow: "hidden"  }} > */}
                        
                              <DialogContentText id='dialog-description'> 
                                    {/* Employee Profile [New] */}
                              </DialogContentText>
                              
                              
                              <DataEntry ref={refDataEntry} Emps={Emps} selectedEmployees={selectedEmployees} setSelectedEmployees={setSelectedEmployees} Depts={Depts} DepProfile={DepProfile} setDepProfile={setDepProfile} Details={Details} Signatories={Signatories} Profile={Profile} setProfile={setProfile} setDialogActionsVisibility = {setDialogActionsVisibility} /> 
                              

                        </DialogContent>    

                        {  DialogActionsVisibility? 
                                    
                                    <DialogActions sx={{marginTop: '0px', marginBottom: '10px', marginRight: '25px',}} >
                                    
                                          {/* Save&New */}
                                          <Button autoFocus onClick = { (evt) => OnSaveRecord(evt, validatePdfReport, Mode, 'Save&New')  } 
                                                  //   sx={{backgroundColor: 'light', color: 'darkblue', borderColor: Mode === 'AddNewRecord'? 'darkblue': 'lightblue',  }} 
                                                  color='secondary'
                                                  variant='contained'
                                          > 
                                                  Save 
                                          </Button>    

                                          {/* Cancel */}
                                          <Button onClick = { () => OnXButton() } 
                                                  //   sx={{backgroundColor: 'light', color: 'darkblue', borderColor: 'lightblue', }} 
                                                  color='secondary'
                                                  variant='contained'
                                          > 
                                              Cancel 
                                          </Button>    
                                    
                                    </DialogActions>

                            : null        
                        }
                        </Dialog>

                  </Paper>        
            
      );
};




const DataEntry = forwardRef( ({ Depts, DepProfile, setDepProfile, Emps, selectedEmployees, setSelectedEmployees, Details, Signatories, Profile, setProfile, setDialogActionsVisibility}, ref) => {
       
      const [value, setValue]   = useState(0);
      const [isApproved, setIsApproved]   = useState(0);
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
    

      
      // const clonedDetails = [...Details]; // or details.slice()
      
      const onButtonClickAll = () => {
            setSelectedEmployees (Emps)
      }


      
      
      // alert(`DataEntry::Profile, ${JSON.stringify(Profile)}`)

      



      return (
        
        
          <Paper
                  elevation={5}
                  sx={{
                  height: "60vh", // adjusts to 60% of viewport height
                  width: "100%",
                  overflowY: "auto",
                  backgroundColor: "divider",
                  display: "flex",
                  flexDirection: "column"
                  }}
          >
                  <Grid
                        container
                        direction="column"
                        alignItems="flex-start"
                        justifyContent="flex-start"
                        padding={1}
                        sx={{
                              flexGrow: 1, // allows Grid to fill available Paper space
                              backgroundColor: "divider",
                              gap: 2 // optional spacing between items
                        }}
                  >
                                          
                        {/* style={{height: '10px'}} */}
                        <Grid container direction="row" item xs={12} alignItems="flex-start" justify="space-between" paddingleft={1} >
                                    
                                    {/* #1 */}
                                    
                                    <Grid container direction="column" alignItems="flex-start" paddingTop={.5} item xs={3.5} marginTop={0} sx={{ paddingBottom: 1 }} >
                                          
                                          {/* Departments */}
                                          <Grid container direction="row" alignItems="flex-start" item xs={1} sx={{border: '2px solid darkgreen ', borderRadius: '4px',  backgroundColor: 'darkgreen'}}>
                                                <div> <font color='white' size='4'> <b> &nbsp; Departments </b>  </font> </div>
                                          </Grid>
                                          <Grid border={0}container direction="row" marginTop={.4}  alignItems="flex-start" item xs={1} sx={{width: '100%'}}>
                                                <div sx={{width: '100%'}}>
                                                    <Departments Depts={Depts} DepProfile={DepProfile} setDepProfile={setDepProfile} />
                                                </div>
                                          </Grid>

                                          
                                          {/* Employees */}
                                          <Grid container direction="row" alignItems="flex-start" marginTop={.5} item xs={1} sx={{border: '2px solid darkgreen ', borderRadius: '4px',  backgroundColor: 'darkgreen'}}>
                                                <div> <font color='white' size='4'> <b> &nbsp; Employees </b>  </font> </div>
                                          </Grid>
                                          <Grid container direction="row" marginTop={.4}  alignItems="flex-start" item xs={1} >
                                                <div >
                                                    <Employees Emps={Emps} setSelectedEmployees={setSelectedEmployees} Profile={Profile} setProfile={setProfile} />
                                                </div>
                                                
                                          </Grid>

                                          {/* Buttons */}
                                          <Grid container direction="row" alignItems="flex-start" marginTop={.5} item xs={12}>
                                                <Grid container direction="column" alignItems="flex-end" paddingRight={.5}  item xs={12}>
                                                      {/* <Button variant="contained" startIcon={<Iconify icon="eva:plus-fill" />} color='secondary' style={{maxWidth: '30px', maxHeight: '30px', minWidth: '30px', minHeight: '30px'}}  onClick={ () =>  setProfile( {Mode: 'AddNewRecord', dataProfile }) }> */}
                                                      <Button variant="contained" color='secondary' style={{maxWidth: '160px', maxHeight: '30px', minWidth: '60px', minHeight: '30px'}}  
                                                              onClick={    
                                                                // setProfile( {Mode: 'AddNewRecord', dataProfile }) }
                                                                // clonedDetails.push([...Details]) }
                                                                // alert(`clonedDetails: ${JSON.stringify(clonedDetails)}`) 
                                                                () => onButtonClickAll()  
                                                            }
                                                      >
                                                               Select All
                                                      </Button>    
                                                </Grid>
                                                
                                                {/* #sel */}
                                                {/* <Grid container direction="column" alignItems="flex-end" item xs={3} >
                                                      <Button variant="contained" color='secondary' style={{maxWidth: '60px', maxHeight: '30px', minWidth: '60px', minHeight: '30px'}} 
                                                              onClick={ () =>{  
                                                                              if(Profile?.EmployeeID) {
                                                                                    // Details.push( {EmployeeID: Profile.EmployeeID }) ;
                                                                                   // alert(`Details: ${ JSON.stringify(Details)}`)
                                                                                    
                                                                                    // clonedDetails.push( {EmployeeID: Profile.EmployeeID, Fullname: Profile.Lastname || 'no name'} ) ;
                                                                                    // setDetails( Details ) 
                                                                                    // alert(`Array.isArray(Details) : ${Array.isArray(Details)}`)
                                                                                   onButtonClickSelect ()
                                                                                   // console.log(JSON.stringify(Details))

                                                                              } else {
                                                                                    console.log (`Profile : ${JSON.stringify(Profile)}`)
                                                                              }

                                                                           }
                                                                      } 
                                                      >
                                                            
                                                            
                                                            { console.log(`Details : ${JSON.stringify(Details)}`)}
                                                            
                                                            Select

                                                      </Button>    
                                                </Grid>  */}
                                          </Grid>

                                          {/* Applied Employees */}
                                          <Grid container direction="row" alignItems="flex-start" marginTop={.5} marginBottom={.5}  item xs={.5} sx={{border: '2px solid darkgreen ', borderRadius: '4px',  backgroundColor: 'darkgreen'}}>
                                                 <div>
                                                     <font color='white' size='4'> <b> &nbsp; Listing </b>  </font>
                                                </div>
                                          </Grid>
                                          <Grid container direction="row" alignItems="flex-start" item xs={12}>
                                                
                                                {/* <Candidates Depts={[]} Emps={Applied.length>0? Applied: Emps.slice(0,50)} /> */}
                                                <Candidates Depts={[]} Details={selectedEmployees} setSelectedEmployees={setSelectedEmployees}  />

                                          </Grid>
                                          <Grid container direction="row" alignItems="flex-start" item xs={12}  sx={{paddingLeft: 1, paddingTop: 1}} >
                                                <span><font color='darkblue'> <b> { `Total : ${selectedEmployees.length>0? selectedEmployees.length: 0}`} </b></font></span> 
                                          </Grid>

                                    </Grid>





                                    
                                    {/* #2 */}
                                    
                                    {/* <Grid container direction="column" alignItems="flex-start" item xs={9} sx={{padding: 2, backgroundColor: 'divider'}} > */}
                                    <Grid container direction="column" alignItems="flex-start" item xs={8.5} sx={{padding: 2, paddingTop: .5 , minHeight: '100%', 'overflow': 'auto'}} >

                                         <Grid container direction="column" alignItems="flex-start" item  xs={1} sx={{padding: 1, height: '100%', border: '4px solid darkgreen ', borderRadius: '8px', backgroundColor: 'lightblue'}} >      
                                                      
                                                <Grid container direction="row" alignItems="flex-start" item xs={1} marginTop={.5}   >

                                                      <Paper
                                                            variant="outlined"
                                                            elevation={5}
                                                            square
                                                            sx={{
                                                                  width: '100%',
                                                                  p: 1,
                                                                  borderRadius: 1,
                                                                  backgroundColor: '#091425',
                                                                  borderColor: '#000',
                                                            }}
                                                      >
                                                            <Grid border={0} container spacing={2} alignItems="center" xs={12} sx={{width: '100%', }}>
                                                                  {/* Row 1: OTCode */}
                                                                  <Grid item xs={1.5}>
                                                                        <Typography variant="body2" sx={{ color: 'lightyellow', pl: 1 }}>
                                                                        OTCode:
                                                                        </Typography>
                                                                  </Grid>
                                                                  <Grid item xs={4.5}>
                                                                        <TextField
                                                                              name="OTCode"
                                                                              value={Profile?.OTCode || ''}
                                                                              variant="outlined"
                                                                              size="small"
                                                                              fullWidth
                                                                              InputProps={{
                                                                              sx: {
                                                                                    fontSize: '1rem',
                                                                                    height: 36,
                                                                                    color: 'lightyellow',
                                                                                    px: 1,
                                                                              },
                                                                              }}
                                                                        />
                                                                  </Grid>

                                                                  {/* Row 2: Is Approve */}
                                                                  {/* <Grid item xs={1.5}>
                                                                        <Typography variant="body2" sx={{ color: 'lightyellow', pl: 1 }}>
                                                                        Is Approve:
                                                                        </Typography>
                                                                  </Grid> */}
                                                                  <Grid
                                                                        container
                                                                        item
                                                                        xs={6}
                                                                        justifyContent="flex-end"
                                                                        alignItems="center"
                                                                        border={0}
                                                                  >
                                                                        <Grid item>
                                                                              <CheckBox1
                                                                                    name="IsApprovedOT"
                                                                                    value={Profile?.IsApprovedOT ?? 0}
                                                                                    label="Is OT Approved?"
                                                                                    fontColor="lightyellow"
                                                                                    onChange={ (evt) => setProfile( (prev)=> ({...prev, [evt.target.name]: evt.target.value}) )}
                                                                              />
                                                                        </Grid>
                                                                  </Grid>
                                                            
                                                            </Grid>

                                                      </Paper>
                                                      
                                                            
                                                      {/* Select Date Range: */}

                                                      <Grid container direction="row" border={0} alignItems="flex-start" item xs={12} marginTop={.5}  sx={{ height: '80px'}}>
                                                            
                                                            <Grid container direction="row" padding={.5} paddingLeft={1}  marginBottom='1px' item xs={12} style={{backgroundColor: 'lightgreen', borderRadius: 4,  align: 'center'}}   >
                                                                  <font><b> Select Date Range: </b></font>
                                                            </Grid> 

                                                            <Grid container direction="row" padding={.5} paddingLeft={1}  marginTop='14px' marginBottom='1px' item xs={12} style={{backgroundColor: 'lightblue', borderRadius: 4,  align: 'center'}}   >
                                                                  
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
                                                      
                                                            <OTTabs Profile={Profile} setProfile={setProfile} Depts={Depts} Signatories={Signatories}/>
                                                      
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

