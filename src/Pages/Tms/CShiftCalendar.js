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
import swAlert from 'sweetalert2';  // icon:  'success', 'error', 'warning', 'info', 'question'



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




import { data as dataProfile,  fetchProfile, changeShiftData, fetchChangeShifts, allChangeShifts, doFetch, fetchStatus, addNewRecord, editRecord  } from '../../features/tms/changeShiftsSlice';
import { fetchDepartments, allDepartments, fetchStatus as fetchDeptStatus } from '../../features/hr/departmentsSlice';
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
                        style={ { label: 'basic', customizedX: {width: '281px', height: 31, fontSize: "1rem", padding: 0} } }
                  /> 
          );

}


const Employees = forwardRef(({ Emps }, ref) => {
      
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

      

      useImperativeHandle(ref, () => ({
            
             selectedEmps () {
                  
                  return checked;
            }   
            
      
      }) ) ;





      return (
            
            <Paper sx={{
                     maxHeight: "586px",
                     overflow: "auto",
                     paddingTop: 4,
                     paddingBottom: 4,
                    }} 
                  style={{ padding: 10, paddingLeft: 10,  borderRadius: 11, borderColor: 'divider', 'overflow-y': 'scroll' }} 
                  variant="outlined" 
                  square 
            >
                  
                  <List dense sx={{ width: '100%', maxWidth: 360, bgcolor: 'background.paper' }}>
                        {
                              Emps.slice(0, 100).map((Profile, idx) => {
                                    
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

});


const Properties = (Prop ={Type: "Standard"}) => {
     
      const Std = () => {
            
            return (

                  <Grid container direction="row" alignItems="flex-start"  item xs={12}  justify="space-between"  marginLeft={1}   >
                       
                        {/* <Typography variant="h5">Default Paper</Typography> */}
                        
                        <Grid container direction="column" item xs={12}  justifyContent ='center' alignItems="flex-start" sx={{ padding: .3, alignContent: 'center' }} >
                              <Paper style={{ padding: 10, paddingLeft: 10,  width: "100%", height: "80px", borderRadius: 10, borderColor: '#000' }} variant="outlined" square >
                                  <CheckBox1 name='Active'  value= { 1 } label="First-In, Last-Out" fontColor='#0099ff' onChange={  () => alert ('d')   } />     
                              </Paper>
                        </Grid> 
                        

                  </Grid>

                  
            )
      }


      const FlexiSlide = () => {
            
            return (
                  <Paper style={{ padding: 10, paddingLeft: 10,  width: "95%", height: "120px", borderRadius: 10, borderColor: '#000' }} variant="outlined" square >
                        {/* <Typography variant="h5">Default Paper</Typography> */}
                        
                        <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginLeft={1}   >
                              <Grid container direction="column" item xs={2}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                              <CheckBox1 name='Active'  value= { 1 } label="First-In, Last-Out" fontColor='#0099ff' onChange={  () => alert ('d')   } />     
                              </Grid> 
                        </Grid>

                  </Paper>
            )
      }



      const FlexiCompact = () => {

            return (
                  <Paper style={{ padding: 10, paddingLeft: 10,  width: "95%", height: "120px", borderRadius: 10, borderColor: '#000' }} variant="outlined" square >
                        {/* <Typography variant="h5">Default Paper</Typography> */}
                        
                        <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginLeft={1}   >
                              <Grid container direction="column" item xs={2}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                              <CheckBox1 name='Active'  value= { 1 } label="First-In, Last-Out" fontColor='#0099ff' onChange={  () => alert ('d')   } />     
                              </Grid> 
                        </Grid>

                  </Paper>
            )
      }



      if (Prop.Type === "Standard" ) {
            return <std/>
      }  
      
      if (Prop.Type === "Flexi-Slide" ) {
            return  <FlexiSlide/>
      } 
      
      
      return  <FlexiCompact />
      
}




// {spacing, setSpacing}
const ShiftDetails = ( {Shift}) => {
     

     return (
             // columnSpacing={{ xs: 1, sm: 2, md: 3 }}, justify="space-between" 
             
            //  <Grid item container spacing={.5} style={{ border: '2px solid', backgroundColor: 'divider' }} direction="row" alignItems="center" justifyContent ='left' xs={12}  >
             
             <Grid item container spacing={.5} marginTop={.5} style={{border: '0px solid', backgroundColor: 'divider' }} sx={{overflowY: "scroll", maxHeight: "500px", paddingBottom: 1 }} direction="row" alignItems="center" justifyContent ='center' xs={12}  >
                   

                  {/* textAlign: "left", */}
                  {/* <Grid item xs={2.5} style={{ border: '3px solid', backgroundColor: 'divider' }}>   */}
                  
                  {/* #Shift Enabled */}
                  <Grid item xs={2.5}  >        
                        
                        <Paper style={{ padding: 10, paddingLeft: 10,  width: 250, height: "768px", borderRadius: 10, borderColor: 'grey' }} variant="outlined" square >
                              {/* <Typography variant="h5">Default Paper</Typography> */}
                              
                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginLeft={1}   >
                                    <Grid container direction="column" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                        <CheckBox1 name='Active'  value= { 1 } label='Shift Rule Enabled' fontColor='#0099ff'  onChange={  () => alert ('d')   } />     
                                    </Grid> 
                              </Grid>

                              
                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginLeft={1}   >
                                    <Grid container direction="column" item xs={4}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                          <span>Grace (Min.)</span>
                                    </Grid> 
                                    <Grid container direction="column" item xs={3}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'center'}} >
                                          <TextField name='Graceperiod'   inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 8px',}, }}  value= "15" size="medium" variant="outlined" fullWidth required />
                                    </Grid> 
                                    <Grid container direction="column" item xs={5}  alignItems="flex-end" sx={{ padding: .3, alignContent: 'center'}} >
                                          <CheckBox1 name='Active'  value= { 1 } label='Is GSTD Rule?' fontColor='#0099ff' onChange={  () => alert ('d')   } />     
                                    </Grid> 
                              </Grid>

                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginLeft={1}   >
                                    <Grid container direction="column" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                       <CheckBox1 name='Active'  value= { 1 } label='Apply to all' fontColor='#0099ff' onChange={  () => alert ('d')   } />     
                                    </Grid> 
                              </Grid>
                               
                              {/* #Monday */}
                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginBottom={1.5}   >
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, paddingBottom: .1, alignContent: 'left', backgroundColor: 'divider'}} >
                                          <span>Monday</span>
                                    </Grid> 
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <span>Shitft Begin</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <TimePicker />
                                          </Grid> 
                                    </Grid> <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                              <span>Shitft End</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                               <TimePicker />
                                          </Grid> 
                                    </Grid> 
                              </Grid>
                              
                              {/* #Tuesday */}
                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginBottom={1.5}   >
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3,  paddingBottom: .1, alignContent: 'left', backgroundColor: 'divider'}} >
                                          <span>Tuesday</span>
                                    </Grid> 
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <span>Shitft Begin</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <TimePicker />
                                          </Grid> 
                                    </Grid> <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                              <span>Shitft End</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                               <TimePicker />
                                          </Grid> 
                                    </Grid> 
                              </Grid>
                              
                              {/* #Wednesday */}
                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginBottom={1.5}  >
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, paddingBottom: .1, alignContent: 'left', backgroundColor: 'divider'}} >
                                          <span>Wednesday</span>
                                    </Grid> 
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <span>Shitft Begin</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <TimePicker />
                                          </Grid> 
                                    </Grid> <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                              <span>Shitft End</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                               <TimePicker />
                                          </Grid> 
                                    </Grid> 
                              </Grid>
                              
                              {/* #Thursday */}
                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginBottom={1.5}  >
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, paddingBottom: .1, alignContent: 'left', backgroundColor: 'divider'}} >
                                          <span>Thursday</span>
                                    </Grid> 
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <span>Shitft Begin</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <TimePicker />
                                          </Grid> 
                                    </Grid> <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                              <span>Shitft End</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                               <TimePicker />
                                          </Grid> 
                                    </Grid> 
                              </Grid>

                              {/* #Friday */}
                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginBottom={1.5} >
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, paddingBottom: .1, alignContent: 'left', backgroundColor: 'divider'}} >
                                          <span>Friday</span>
                                    </Grid> 
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <span>Shitft Begin</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <TimePicker />
                                          </Grid> 
                                    </Grid> <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                              <span>Shitft End</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                               <TimePicker />
                                          </Grid> 
                                    </Grid> 
                              </Grid>

                              {/* #Saturday */}
                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginBottom={1.5}  >
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, paddingBottom: .1, alignContent: 'left', backgroundColor: 'divider'}} >
                                          <span>Saturday</span>
                                    </Grid> 
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <span>Shitft Begin</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <TimePicker />
                                          </Grid> 
                                    </Grid> <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                              <span>Shitft End</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                               <TimePicker />
                                          </Grid> 
                                    </Grid> 
                              </Grid>

                              {/* #Sunday */}
                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginBottom={1.5}  >
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3,paddingBottom: .1, alignContent: 'left', backgroundColor: 'divider'}} >
                                          <span>Sunday</span>
                                    </Grid> 
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <span>Shitft Begin</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <TimePicker />
                                          </Grid> 
                                    </Grid> <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                              <span>Shitft End</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                               <TimePicker />
                                          </Grid> 
                                    </Grid> 
                              </Grid>



                        </Paper>

                  </Grid>


                  {/* #Lunch/Middle Enabled */}
                  <Grid item xs={2.5}  >        
                        
                        <Paper style={{ padding: 10, paddingLeft: 10,  width: 250, height: "768px", borderRadius: 10, borderColor: 'grey' }} variant="outlined" square >
                              
                              {/* <Typography variant="h5">Default Paper</Typography> */}
                              
                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginLeft={1}   >
                                    <Grid container direction="column" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                         <CheckBox1 name='Active'  value= { 1 } label='Lunch / Middle Shift Rule Enabled' fontColor='#0099ff' onChange={  () => alert ('d')   } />     
                                    </Grid> 
                              </Grid>


                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginLeft={1}   >
                                    <Grid container direction="column" item xs={4}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                          <span>Grace (Min.)</span>
                                    </Grid> 
                                    <Grid container direction="column" item xs={3}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                          <TextField name='Graceperiod'   inputProps={{ style: { fontSize: "1rem", height: '31px', padding: '0 8px',}, }}  value= "15" size="medium" variant="outlined" fullWidth required />
                                    </Grid> 
                                    
                              </Grid>

                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginLeft={1}   >
                                    <Grid container direction="column" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                       <CheckBox1 name='Active'  value= { 1 } label='Apply to all' fontColor='#0099ff' onChange={  () => alert ('d')   } />     
                                    </Grid> 
                              </Grid>
                               
                              {/* #Monday */}
                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginBottom={1.5}   >
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, paddingBottom: .1, alignContent: 'left', backgroundColor: 'divider'}} >
                                          <span>Monday</span>
                                    </Grid> 
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <span>Shitft Begin</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <TimePicker />
                                          </Grid> 
                                    </Grid> <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                              <span>Shitft End</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                               <TimePicker />
                                          </Grid> 
                                    </Grid> 
                              </Grid>
                              
                              {/* #Tuesday */}
                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginBottom={1.5}   >
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3,  paddingBottom: .1, alignContent: 'left', backgroundColor: 'divider'}} >
                                          <span>Tuesday</span>
                                    </Grid> 
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <span>Shitft Begin</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <TimePicker />
                                          </Grid> 
                                    </Grid> <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                              <span>Shitft End</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                               <TimePicker />
                                          </Grid> 
                                    </Grid> 
                              </Grid>
                              
                              {/* #Wednesday */}
                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginBottom={1.5}  >
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, paddingBottom: .1, alignContent: 'left', backgroundColor: 'divider'}} >
                                          <span>Wednesday</span>
                                    </Grid> 
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <span>Shitft Begin</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <TimePicker />
                                          </Grid> 
                                    </Grid> <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                              <span>Shitft End</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                               <TimePicker />
                                          </Grid> 
                                    </Grid> 
                              </Grid>
                              
                              {/* #Thursday */}
                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginBottom={1.5}  >
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, paddingBottom: .1, alignContent: 'left', backgroundColor: 'divider'}} >
                                          <span>Thursday</span>
                                    </Grid> 
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <span>Shitft Begin</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <TimePicker />
                                          </Grid> 
                                    </Grid> <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                              <span>Shitft End</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                               <TimePicker />
                                          </Grid> 
                                    </Grid> 
                              </Grid>

                              {/* #Friday */}
                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginBottom={1.5} >
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, paddingBottom: .1, alignContent: 'left', backgroundColor: 'divider'}} >
                                          <span>Friday</span>
                                    </Grid> 
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <span>Shitft Begin</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <TimePicker />
                                          </Grid> 
                                    </Grid> <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                              <span>Shitft End</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                               <TimePicker />
                                          </Grid> 
                                    </Grid> 
                              </Grid>

                              {/* #Saturday */}
                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginBottom={1.5}  >
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, paddingBottom: .1, alignContent: 'left', backgroundColor: 'divider'}} >
                                          <span>Saturday</span>
                                    </Grid> 
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <span>Shitft Begin</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <TimePicker />
                                          </Grid> 
                                    </Grid> <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                              <span>Shitft End</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                               <TimePicker />
                                          </Grid> 
                                    </Grid> 
                              </Grid>

                              {/* #Sunday */}
                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginBottom={1.5}  >
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3,paddingBottom: .1, alignContent: 'left', backgroundColor: 'divider'}} >
                                          <span>Sunday</span>
                                    </Grid> 
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <span>Shitft Begin</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <TimePicker />
                                          </Grid> 
                                    </Grid> <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                              <span>Shitft End</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                               <TimePicker />
                                          </Grid> 
                                    </Grid> 
                              </Grid>



                        </Paper>

                  </Grid>


                  {/* #AM Break Enabled */}
                  <Grid item xs={2.5}  >        
                        
                        <Paper style={{ padding: 10, paddingLeft: 10,  width: 250, height: "768px", borderRadius: 10, borderColor: 'grey' }} variant="outlined" square >
                              {/* <Typography variant="h5">Default Paper</Typography> */}
                              
                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginLeft={1}   >
                                    <Grid container direction="column" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                       <CheckBox1 name='Active'  value= { 1 } label='AM Break Enabled' fontColor='#0099ff' onChange={  () => alert ('d')   } />     
                                    </Grid> 
                              </Grid>
                              
                              <Grid container direction="row" alignItems="flex-start" justifyContent ='center' item xs={12}  justify="space-between"  marginLeft={1}   >
                                    <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'center' }} >
                                         <CheckBox1 name='Active'  value= { 1 } label='W/ Pay' fontColor='#0099ff' onChange={  () => alert ('d')   } />     
                                    </Grid> 
                                    <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'center'}} >
                                         <CheckBox1 name='Active'  value= { 1 } label='W/out Pay' fontColor='#0099ff' onChange={  () => alert ('d')   } />     
                                    </Grid> 
                                    
                              </Grid>

                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginLeft={1}   >
                                    <Grid container direction="column" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                       <CheckBox1 name='Active'  value= { 1 } label='Apply to all' fontColor='#0099ff' onChange={  () => alert ('d')   } />     
                                    </Grid> 
                              </Grid>
                               
                              {/* #Monday */}
                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginBottom={1.5}   >
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, paddingBottom: .1, alignContent: 'left', backgroundColor: 'divider'}} >
                                          <span>Monday</span>
                                    </Grid> 
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <span>Shitft Begin</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <TimePicker />
                                          </Grid> 
                                    </Grid> <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                              <span>Shitft End</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                               <TimePicker />
                                          </Grid> 
                                    </Grid> 
                              </Grid>
                              
                              {/* #Tuesday */}
                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginBottom={1.5}   >
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3,  paddingBottom: .1, alignContent: 'left', backgroundColor: 'divider'}} >
                                          <span>Tuesday</span>
                                    </Grid> 
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <span>Shitft Begin</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <TimePicker />
                                          </Grid> 
                                    </Grid> <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                              <span>Shitft End</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                               <TimePicker />
                                          </Grid> 
                                    </Grid> 
                              </Grid>
                              
                              {/* #Wednesday */}
                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginBottom={1.5}  >
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, paddingBottom: .1, alignContent: 'left', backgroundColor: 'divider'}} >
                                          <span>Wednesday</span>
                                    </Grid> 
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <span>Shitft Begin</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <TimePicker />
                                          </Grid> 
                                    </Grid> <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                              <span>Shitft End</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                               <TimePicker />
                                          </Grid> 
                                    </Grid> 
                              </Grid>
                              
                              {/* #Thursday */}
                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginBottom={1.5}  >
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, paddingBottom: .1, alignContent: 'left', backgroundColor: 'divider'}} >
                                          <span>Thursday</span>
                                    </Grid> 
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <span>Shitft Begin</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <TimePicker />
                                          </Grid> 
                                    </Grid> <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                              <span>Shitft End</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                               <TimePicker />
                                          </Grid> 
                                    </Grid> 
                              </Grid>

                              {/* #Friday */}
                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginBottom={1.5} >
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, paddingBottom: .1, alignContent: 'left', backgroundColor: 'divider'}} >
                                          <span>Friday</span>
                                    </Grid> 
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <span>Shitft Begin</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <TimePicker />
                                          </Grid> 
                                    </Grid> <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                              <span>Shitft End</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                               <TimePicker />
                                          </Grid> 
                                    </Grid> 
                              </Grid>

                              {/* #Saturday */}
                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginBottom={1.5}  >
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, paddingBottom: .1, alignContent: 'left', backgroundColor: 'divider'}} >
                                          <span>Saturday</span>
                                    </Grid> 
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <span>Shitft Begin</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <TimePicker />
                                          </Grid> 
                                    </Grid> <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                              <span>Shitft End</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                               <TimePicker />
                                          </Grid> 
                                    </Grid> 
                              </Grid>

                              {/* #Sunday */}
                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginBottom={1.5}  >
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3,paddingBottom: .1, alignContent: 'left', backgroundColor: 'divider'}} >
                                          <span>Sunday</span>
                                    </Grid> 
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <span>Shitft Begin</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <TimePicker />
                                          </Grid> 
                                    </Grid> <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                              <span>Shitft End</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                               <TimePicker />
                                          </Grid> 
                                    </Grid> 
                              </Grid>



                        </Paper>

                  </Grid>
                  

                  {/* #PM Break Enabled */}
                  <Grid item xs={2.5}  >        
                        
                        <Paper style={{ padding: 10, paddingLeft: 10,  width: 250, height: "768px", borderRadius: 10, borderColor: 'grey' }} variant="outlined" square >
                              {/* <Typography variant="h5">Default Paper</Typography> */}
                              
                              
                              
                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginLeft={1}   >
                                    <Grid container direction="column" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                        <CheckBox1 name='Active'  value= { 1 } label='PM Break Enabled' fontColor='#0099ff' onChange={  () => alert ('d')   } />     
                                    </Grid> 
                              </Grid>

                              <Grid container direction="row" alignItems="flex-start" justifyContent ='center' item xs={12}  justify="space-between"  marginLeft={1}   >
                                    <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'center' }} >
                                         <CheckBox1 name='Active'  value= { 1 } label='W/ Pay' fontColor='#0099ff' onChange={  () => alert ('d')   } />     
                                    </Grid> 
                                    <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'center'}} >
                                         <CheckBox1 name='Active'  value= { 1 } label='W/out Pay' fontColor='#0099ff' onChange={  () => alert ('d')   } />     
                                    </Grid> 
                                    
                              </Grid>

                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginLeft={1}   >
                                    <Grid container direction="column" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                       <CheckBox1 name='Active'  value= { 1 } label='Apply to all' fontColor='#0099ff' onChange={  () => alert ('d')   } />     
                                    </Grid> 
                              </Grid>
                               
                              {/* #Monday */}
                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginBottom={1.5}   >
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, paddingBottom: .1, alignContent: 'left', backgroundColor: 'divider'}} >
                                          <span>Monday</span>
                                    </Grid> 
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <span>Shitft Begin</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <TimePicker />
                                          </Grid> 
                                    </Grid> <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                              <span>Shitft End</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                               <TimePicker />
                                          </Grid> 
                                    </Grid> 
                              </Grid>
                              
                              {/* #Tuesday */}
                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginBottom={1.5}   >
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3,  paddingBottom: .1, alignContent: 'left', backgroundColor: 'divider'}} >
                                          <span>Tuesday</span>
                                    </Grid> 
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <span>Shitft Begin</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <TimePicker />
                                          </Grid> 
                                    </Grid> <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                              <span>Shitft End</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                               <TimePicker />
                                          </Grid> 
                                    </Grid> 
                              </Grid>
                              
                              {/* #Wednesday */}
                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginBottom={1.5}  >
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, paddingBottom: .1, alignContent: 'left', backgroundColor: 'divider'}} >
                                          <span>Wednesday</span>
                                    </Grid> 
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <span>Shitft Begin</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <TimePicker />
                                          </Grid> 
                                    </Grid> <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                              <span>Shitft End</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                               <TimePicker />
                                          </Grid> 
                                    </Grid> 
                              </Grid>
                              
                              {/* #Thursday */}
                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginBottom={1.5}  >
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, paddingBottom: .1, alignContent: 'left', backgroundColor: 'divider'}} >
                                          <span>Thursday</span>
                                    </Grid> 
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <span>Shitft Begin</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <TimePicker />
                                          </Grid> 
                                    </Grid> <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                              <span>Shitft End</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                               <TimePicker />
                                          </Grid> 
                                    </Grid> 
                              </Grid>

                              {/* #Friday */}
                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginBottom={1.5} >
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, paddingBottom: .1, alignContent: 'left', backgroundColor: 'divider'}} >
                                          <span>Friday</span>
                                    </Grid> 
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <span>Shitft Begin</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <TimePicker />
                                          </Grid> 
                                    </Grid> <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                              <span>Shitft End</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                               <TimePicker />
                                          </Grid> 
                                    </Grid> 
                              </Grid>

                              {/* #Saturday */}
                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginBottom={1.5}  >
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, paddingBottom: .1, alignContent: 'left', backgroundColor: 'divider'}} >
                                          <span>Saturday</span>
                                    </Grid> 
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <span>Shitft Begin</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <TimePicker />
                                          </Grid> 
                                    </Grid> <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                              <span>Shitft End</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                               <TimePicker />
                                          </Grid> 
                                    </Grid> 
                              </Grid>

                              {/* #Sunday */}
                              <Grid container direction="row" alignItems="flex-start" justifyContent ='left' item xs={12}  justify="space-between"  marginBottom={1.5}  >
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3,paddingBottom: .1, alignContent: 'left', backgroundColor: 'divider'}} >
                                          <span>Sunday</span>
                                    </Grid> 
                                    <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <span>Shitft Begin</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                                <TimePicker />
                                          </Grid> 
                                    </Grid> <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left'}} >
                                              <span>Shitft End</span>
                                          </Grid> 
                                          
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                               <TimePicker />
                                          </Grid> 
                                    </Grid> 
                              </Grid>



                        </Paper>

                  </Grid>


                  {/* #Hrs Work */}
                  <Grid item xs={2}>
                          
                       <Paper style={{ padding: 10, paddingLeft: 10,  width: 200, height: "600px", borderRadius: 10, borderColor: 'grey' }} variant="contained" square >
                              
                              {/* <Typography variant="h5">Hrs Work</Typography> */}
                              {/* <h1 style= {{"background-color" : "Tomato", "color":"Yellow", "text-align" : "center"}}> Hours Work </h1> */}
                              
                              <h1 style= {{"background-color" : "Yellow", "color":"DarkBlue", "text-align" : "center"}}> Hours Work </h1>

                              <Grid container direction="column" alignItems="flex-center" justifyContent ='center' item xs={6}  justify="space-between"  marginLeft={1}   >
                                    
                                    <Grid container direction="row" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                                <h2 style={{"color" : "Tomato",  "text-align" : "center"}} > Mon:  </h2>
                                          </Grid>
                                          <Grid container direction="column" item xs={6}  alignItems="flex-end" sx={{ padding: .3, alignContent: 'left' }} >
                                                <h2 style={{"color" : "Blue",  "text-align" : "center"}} >  8 </h2>
                                          </Grid> 
                                          
                                    </Grid> 

                                    <Grid container direction="row" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                                <h2 style={{"color" : "Tomato",  "text-align" : "center"}} > Tue:  </h2>
                                          </Grid>
                                          <Grid container direction="column" item xs={6}  alignItems="flex-end" sx={{ padding: .3, alignContent: 'left' }} >
                                                <h2 style={{"color" : "Blue",  "text-align" : "center"}} >  8 </h2>
                                          </Grid> 
                                          
                                    </Grid> 

                                    <Grid container direction="row" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                                <h2 style={{"color" : "Tomato",  "text-align" : "center"}} > Wed:  </h2>
                                          </Grid>
                                          <Grid container direction="column" item xs={6}  alignItems="flex-end" sx={{ padding: .3, alignContent: 'left' }} >
                                                <h2 style={{"color" : "Blue",  "text-align" : "center"}} >  8 </h2>
                                          </Grid> 
                                          
                                    </Grid> 

                                    <Grid container direction="row" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                                <h2 style={{"color" : "Tomato",  "text-align" : "center"}} > Thu:  </h2>
                                          </Grid>
                                          <Grid container direction="column" item xs={6}  alignItems="flex-end" sx={{ padding: .3, alignContent: 'left' }} >
                                                <h2 style={{"color" : "Blue",  "text-align" : "center"}} >  8 </h2>
                                          </Grid> 
                                          
                                    </Grid> 

                                    <Grid container direction="row" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                                <h2 style={{"color" : "Tomato",  "text-align" : "center"}} > Fri:  </h2>
                                          </Grid>
                                          <Grid container direction="column" item xs={6}  alignItems="flex-end" sx={{ padding: .3, alignContent: 'left' }} >
                                                <h2 style={{"color" : "Blue",  "text-align" : "center"}} >  8 </h2>
                                          </Grid> 
                                          
                                    </Grid> 

                                    <Grid container direction="row" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                                <h2 style={{"color" : "Tomato",  "text-align" : "center"}} > Sat:  </h2>
                                          </Grid>
                                          <Grid container direction="column" item xs={6}  alignItems="flex-end" sx={{ padding: .3, alignContent: 'left' }} >
                                                <h2 style={{"color" : "Blue",  "text-align" : "center"}} >  8 </h2>
                                          </Grid> 
                                          
                                    </Grid> 

                                    <Grid container direction="row" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                          <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, alignContent: 'left' }} >
                                                <h2 style={{"color" : "Tomato",  "text-align" : "center"}} > Sun:  </h2>
                                          </Grid>
                                          <Grid container direction="column" item xs={6}  alignItems="flex-end" sx={{ padding: .3, alignContent: 'left' }} >
                                                <h2 style={{"color" : "Blue",  "text-align" : "center"}} >  8 </h2>
                                          </Grid> 
                                          
                                    </Grid> 



                                    
                                    
                               </Grid>



                        </Paper>
                  </Grid>

                  
            </Grid>
      )      
}



// #MAIN 
// const CShiftCalendar = ({UserRecordLevelRights, List, data, setData}) => {
const CShiftCalendar = ({setCSCalendarOpen}) => {
           
      const dispatch = useDispatch(); 
      
      // In order to gain access to the child component instance, you need to assign it to a `ref`, so we call `useRef()` to get one
      const refDataEntry = useRef();

      const [DialogActionsVisibility,setDialogActionsVisibility] = useState(true);

      
      const [Mode, setMode]  = useState("AddNewRecord"); // default
      const [Open, setOpen] = useState(true);
      const [validatePdfReport, setValidatePdfReport] = useState({fields: [], validateReport: false});

      
      const fStatus  = useSelector (fetchStatus);
      
      const curData = useSelector(changeShiftData) 
      const [Profile, setProfile] =  useState({...dataProfile});
      const [isGenerateNewID, setGenerateNewID] =  useState(false);    
      
      const [fetchProgressValue, setfetchProgressValue]  = useState (0);

      
      useEffect ( () => {
            dispatch (fetchDepartments( { UserRecordLevelRights: {}, setfetchProgressValue} ) );
      }, [dispatch])

      useEffect ( () => {
            dispatch (fetchEmployees( { UserRecordLevelRights: {}, setfetchProgressValue} ) );
      }, [dispatch])



      useEffect ( () => {
            dispatch(doFetch(Mode === 'AddNewRecord'? 'Init': 'Idle'))
      }, [dispatch]);  
      

      
      

        

      useEffect ( () => {
            
            if  (Mode === 'AddNewRecord') {

                  // Need a Dropdown List for multiple areacode accounts selections by the admin or coordinators based on record-level user rights.
                  setGenerateNewID (true); 
                  setProfile ( {...dataProfile} ); 

                  
            } else {
                  
                  if (fStatus === 'Idle') {
                        dispatch (fetchProfile( (typeof dataProfile.ShiftID !== 'undefined') ? dataProfile.ShiftID: curData.Profile.ShiftID   ) ) ;   
                  // setProfile ( curData );  
                  }
                  if (fStatus === 'Succeeded' && (typeof curData !== 'undefined' && curData !== '') ) {
                        setProfile ( {...curData} );    
                  }

                  setProfile ( curData );  

            }
  
      }, [Mode, fStatus, dataProfile.ShiftID, dispatch ]) 
    
      
      useEffect(() => {

            const handleEsc = (event) => {
                  
                  if (event.key === 'Escape') {
                        // CSDataEntryOpen === false ?  OnXButton(): null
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
            // setData( {Mode: '', dataProfile })
            setCSCalendarOpen(false)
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

                  setFocusToTextBox ('ShiftID');
                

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
                  <Paper >
                        
                        <Dialog id='MyDialog'
                                PaperProps={{ style: {borderRadius: 10 },  sx: {
                                            maxWidth: window.innerWidth * .98,
                                            maxHeight: window.innerHeight * .98,

                                          }  }}
                                    open = {Open} 
                                    onCLose = {false} 
                                    
                                     // fullwidth maxWidth = {''}
                                    // style={{ height: "100vh", width:  "100vw",   overflow: "hidden"  }}
                                    
                                    
                        >
                        <DialogTitle id='dialog-title' marginLeft='-10px' > {`Change Shift [ ${Mode} ]`} 
                        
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
                        <DialogContent style={{  'overflow-y': 'hidden', height: window.innerHeight * .86, width:  window.innerWidth * .95, }} >
                        {/* <DialogContent style={{ height: "100%", width:  "100%",   overflow: "hidden"  }} > */}
                        
                              <DialogContentText id='dialog-description'> 
                                    {/* Employee Profile [New] */}
                              </DialogContentText>
                              
                              
                              <DataEntry ref={refDataEntry} List={List} Profile={Profile} setProfile={setProfile} setDialogActionsVisibility = {setDialogActionsVisibility} Mode={Mode}/> 
                              

                        </DialogContent>    

                        {  DialogActionsVisibility? 
                                    // <DialogActions  sx={{marginTop: '-29px', marginBottom: '5px', marginRight: '5px',}} >
                                    //       <Button autoFocus onClick={ () => setOpen(true) } sx={{backgroundColor: 'light', color: 'darkblue', borderColor: 'darkblue', }} variant='outlined'> Save & New </Button>    
                                    //       <Button onClick={ () => OnXButton(true) } sx={{backgroundColor: 'light', color: 'darkblue', borderColor: 'darkblue', }} variant='outlined'> Save & Close </Button>    
                                    //       <Button onClick={ () => OnXButton(true) } sx={{backgroundColor: 'light', color: 'darkblue', borderColor: 'darkblue', }} variant='outlined'> Cancel </Button>    
                                    // </DialogActions>
                                    
                                    <DialogActions sx={{marginTop: '4px', marginBottom: '5px', marginRight: '25px',}} >
                                    
                                          {/* Save&New */}
                                          <Button autoFocus onClick = { (evt) => OnSaveRecord(evt, validatePdfReport, Mode, 'Save&New')  } sx={{backgroundColor: 'light', color: 'darkblue', borderColor: Mode === 'AddNewRecord'? 'darkblue': 'lightblue',  }} variant='outlined'> Save & New </Button>    
                                          

                                          {/* Save&Close */}
                                          <Button onClick = {  (evt) => OnSaveRecord(evt, validatePdfReport,  Mode,  'Save&Close') }  sx={{backgroundColor: 'light', color: 'darkblue', borderColor: Mode === 'EditRecord'? 'darkblue': 'lightblue',  }} variant='outlined'> Save & Close </Button>    
                                          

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





const DataEntry = forwardRef( ({List, Profile, setProfile, setDialogActionsVisibility, aux}, ref) => {
       
      const [value, setValue] = useState(0);
            
      
      // useEffect ( () => {
      //      dispatch ( fetchChangeShifts ({ UserRecordLevelRights: {}, setfetchProgressValue} ));
      // }, [dispatch]) 


     const fAllDepartments  = useSelector (allDepartments);  
     const fAllEmployees  = useSelector (allEmployees);
     const fChangeShifts  = useSelector (allChangeShifts);
     

      
      const handleChange = (evt) => {
            setValue (evt.target.value);
      }
      


      useImperativeHandle(ref, () => ({
            
            initData() {
                  // alert ('initData')
                  // setProfile(dataProfile)
                  setProfile(  {...dataProfile})
                  
                  // setAccountability([])

            },

            getCurrent_Data() {
                  return {...Profile};
            },
            
            getCurrent_Id() {
                 // alert (`getCurrent_Id.Profile.EmployeeID; ${Profile.EmployeeID}`)
                 return Profile.ShiftID;
            },

      
            // getEInformation() {
            // // console.log(`childEPersonalInfo ${childEPersonalInfo.current()}`)
            // return childEInfo.current.getPhotoBlob()
            // }, 

            
      }) ) ;
    

  
      return (
        
           //   <Box sx={{ borderBottom: 1, borderBottomWidth: '4px', borderColor: 'divider',  bgcolor: 'background.paper', width: '460px', height: '320px', }}   >
           <Box sx={{ borderBottom: 0, borderBottomWidth: '0px', borderColor: 'divider', margin: '0px',  bgcolor: 'background.paper', width: '100%', height: '10px', padding: '0px' }}   >
                 
                  <TabContext value = { Number(value) } >
                       
                       {/* borderColor: 'divider' */}
                       <Box sx={{height: `${window.internalHeight * .65}px`,  borderBottom: 5, borderColor: 'divider', width: '100%', marginLeft: '-12px', marginTop: '0px', marginBottom: '-22px',  }}>
                           
                           <TabList
                                aria-label='Change Shift'     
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
                               <Tab label='Details' {...a11yProps(0)}  Value='0' style={{color: 'orange', fontSize: '12px', padding: 0, margin: 1, }} onClick={()=> setDialogActionsVisibility(true)}/>
                               <Tab label='Lookup'  {...a11yProps(1)}  Value='1' style={{color: 'orange', fontSize: '12px', padding: 0, margin: 1, }} onClick = { ()=> setDialogActionsVisibility(false) } />
                               
                           </TabList>

                      </Box>

                      {/* DataEntry -> Details */}  
                      <TabPanel value={0} >  
                         <Box border={8} color='divider' padding={1} paddingBottom={5} sx={{ maxHeight: '760px', marginLeft: '-35px',  width: '100%'}}  >
                             <Details Profile={Profile} setProfile={setProfile} Depts={fAllDepartments} Emps={fAllEmployees} Shifts={ fChangeShifts } aux={aux} />  
                         </Box>
                      </TabPanel>
                      
                      {/* DataEntry -> Lookup */}
                      <TabPanel value={1}>  
                         <Box border={2} color='divider' padding={1} sx={{ marginLeft: '-35px', width: '100%' }}  >
                             {/* <Lookup List={List} />  */}
                         </Box>   
                      </TabPanel>
                    
                  </TabContext>   
              
            </Box>

      )

} );




const Details =  ({Profile, setProfile, Depts, Emps, Shifts, aux}) => {
      
      const refEmployees = useRef();
      
      const [CSDataEntryOpen, setCSDataEntryOpen] = useState(false)

      
      const onInputChange = (evt) => {
          setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )         
      }

        

      function daysInMonth(anyDateInMonth) {
            return new Date(anyDateInMonth.getFullYear(), 
                            anyDateInMonth.getMonth()+1, 
                            0).getDate();
      }

     
     
      // self-invoking function declartion        
      // (function () { 
      //      return [aux].push({...aux, CSDataEntryOpen: true})
      // })();
       
      // alert ( JSON.stringify(aux) )

      // alert ( `aux.CSDataEntryOpen ${{...aux}}` )
      





      const Calendar = () => {
                     
            const monthNames = ["January", "February", "March", "April", "May","June","July", "August", "September", "October", "November","December"];
            const curDate = new Date("2024-09-01"); // Current Date
         
         
            let _table = "<h2> Calendar </h2> ";
         
            const rows = 5;
            const cols = 6;
            const daysMonth =  daysInMonth (curDate)  
         
            
         
            let dayIdx = 1;
            
            // alert (`d ${curDate}`) 

            
         
         
            _table = "<table border='6'  BORDERCOLOR='darkgreen' BORDERCOLORLIGHT='green' BORDERCOLORDARK='orange' cellspacing='0' cellpadding='0'  style = 'width: 95%; height: 98vh;  background: skyblue;  >" 
            
            _table += `<caption> <h2><b>${monthNames[curDate.getMonth()].toUpperCase()} - ${ curDate.getFullYear() }  </b> </h2> </caption>`
         
            for(let row=0; row<rows; row+=1){
         
                  // _table += "<tr style='border: 10px'> ";
                  
                  // headers
                  if (row===0){
                     
                     _table += "<thead> <tr style='border: 10px' height='50px'> ";
                     
                     for (let th=0; th<=6; th+=1){
                          _table+= `<th style='border: 10px; font-size: 25px;' > 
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
                           // ondblclick = "alert('${dt}') "
                           // ondblclick = " CShiftDataEntry({ curDate:${dt}, data:{}, setData:null } ) "
         
                           if (col === Number(dt.getDay()))  {
                                    _table += `<td    style =  "cursor:pointer; background: skyblue;  border-color:darkgreen;
                                                                 vertical-align: middle; word-wrap: break-word;  
                                                                 padding-bottom: 0;
                                                               " 
                                                      align="center" valign="middle"
                                                > 
                                                      
                                                      <div style="position: relative; align-items: center; border: 0px dashed black;
                                                            
                                                            justify-content: center;"
                                                      >
                                                      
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

                  cell.addEventListener('dblclick', () => {

                        if (refEmployees.current.selectedEmps().length > 0) {
                            setCSDataEntryOpen (true)
                        } else {
                              
                              swAlert.fire({
                                    title: '<b>No applied employees</b>',
                                    // text:  'No employees have been selected! <br/> just select an employee name from the list and try again',
                                    html:  'No employees have been selected! <br/> Just select an employee name from the list and try again',
                                    icon:  'warning',
                                    confirmButtonText: 'OK',
                                    allowOutsideClick: "true" ,
                                    target: document.getElementById('MyDialog'),
                                    
                              });
                        }
                        
                  });
            });

         
      }, [])
     
      

     


      

     
      return (
         
       <> 

        {  
           
           // CSDataEntryOpen && refEmployees.current.selectedEmps().length && <CShiftDataEntry curDate={new Date()} AppliedList={ refEmployees.current.selectedEmps() } Emps={Emps} Profile={Profile} setProfile={setProfile} setCSDataEntryOpen={setCSDataEntryOpen} data={aux.data} setData={aux.setData}/>  
        } 


       {/* padding-top padding-bottom style={{   marginBottom: '11px'}} */}
       <Grid container direction="row" item xs={12} alignItems="flex-start" justify="space-between" padding={.5}   > 
          {/* style={{height: '10px'}} */}
         <Grid container direction="row" item xs={12} alignItems="flex-start" justify="space-between"  >
                  
                  {/* #1 */}
                  
                  <Grid container direction="column" alignItems="flex-start" item xs={2} marginTop={0} sx={{ paddingBottom: 1 }} >
                        
                        
                        <Grid container direction="row" alignItems="flex-start" item xs={1} sx={{border: '2px solid darkgreen ', borderRadius: '4px',  backgroundColor: 'darkgreen'}}>
                              <div> <font color='white' size='4'> <b> &nbsp; Departments </b>  </font> </div>
                        </Grid>
                        <Grid container direction="row" marginTop={.4}  alignItems="flex-start" item xs={1} >
                              <div >
                                  <Departments Depts={Depts}/>
                              </div>
                        </Grid>

                        

                        <Grid container direction="row" marginTop={.5}  alignItems="flex-start" item xs={1} sx={{border: '2px solid darkgreen ', borderRadius: '4px',  backgroundColor: 'darkgreen'}}>
                              <div><font color='white' size='4'> <b> &nbsp; Employees </b>  </font></div>
                        </Grid>
                        <Grid container direction="row" marginTop={.4} alignItems="flex-start" item xs={12}>
                            <Employees ref={refEmployees} Depts={Depts} Emps={Emps} />
                        </Grid>
                        
                        <Grid container direction="row" alignItems="flex-start" item xs={12}  >
                            <h4><font color='darkblue'> { `Total : ${Emps.length}` } </font></h4> 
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
                              
                               {/* ref: </Grid><Grid container direction="column" alignItems="flex-start" item xs={9} sx={{padding: 1,  border: '4px solid darkgreen ', borderRadius: '8px', backgroundColor: 'lightblue' }} >       */}
                               <Grid container direction="row" padding={.5} paddingLeft={1} paddingTop={3} alignItems="flex-center" item xs={12} style={{borderRadius: 10,}}  sx={{ height: '70vh', overflow: 'hidden'}} >
                                    
                                     <Paper id="divCalendar" elevation={10} align='center' border='0px'  sx={{width: '100%', height: '66vh', paddingTop: '30px',paddingBottom: '30px','overflow-y': 'scroll', }}> </Paper>;

                               </Grid>
                               


                        </Grid>
                        
                  </Grid>

                  
                  
         </Grid>
      
      </Grid> 
      
      </>
    
    )

};



// ====================================================================================================================================================================================
const Lookup = ({List}) => {
    
      const [page, setPage] = React.useState(0);
      const [rowsPerPage, setRowsPerPage] = React.useState(10);
    
      const handleChangePage = (event, newPage) => {
            setPage(newPage);
      };
    
      const handleChangeRowsPerPage = (event) => {
            setRowsPerPage(+event.target.value);
            setPage(0);
      };
      
      // { id: 'Description', label: 'Description'  minWidth: 170, align: 'right', format: (value) => value.toLocaleString('en-US'),},
      
      const columns = [
            { id: 'ShiftID',      label: 'ShiftID',      minWidth: 100 },
            { id: 'Department',  label: 'Department',  minWidth: 110 },
            { id: 'Description', label: 'Description', minWidth: 170 },
            { id: 'Notes',       label: 'Notes',       minWidth: 170},
          ];

      
          
      const rows = List ;  // Source: from masterlist page
     

      return (
      
            <Paper sx={{ width: '100%', overflow: 'hidden' }}>
                  
                  <TableContainer sx={{ minHeight: 217 }}>
                  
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
                                          .map((row) => {
                                                return (
                                                      <TableRow hover role="checkbox" tabIndex={-1} key={row.id}>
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
     
 

export default CShiftCalendar;

//  <TextField  InputLabelProps={{ shrink: true }} label="Lastname" placeholder='Enter Lastname' sx={{ width: '250px', height: '5px',}}/>
