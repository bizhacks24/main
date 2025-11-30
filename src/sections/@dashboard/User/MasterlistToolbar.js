
import PropTypes from 'prop-types';
import {useState, useEffect}  from 'react';
import {useDispatch, useSelector} from 'react-redux';

import swAlert from 'sweetalert2';



// adm
import { deleteRecord as deleteUsers,  } from '../../../features/users/usersSlice';
import { deleteRecord as deleteUserGroups,  } from '../../../features/users/userGroupsSlice';
import { deleteRecord as deleteUserPrivileges,  } from '../../../features/users/userPrivilegesSlice';


// @mui
import { styled, alpha } from '@mui/material/styles';
import { Toolbar, Tooltip, IconButton, Typography, OutlinedInput, InputAdornment, Grid } from '@mui/material';


// component
import Iconify from '../../../components/iconify';

import { useForm, Form,
  TxtField, 
  CheckBox as CheckBox1,
  DatePicker, 
  DateTimePicker, DateTimePickerStaticLandscape,
  Select, 
  RadioGroup
} from '../../../components/controls' 


import { fetchUserGroups, allUserGroups } from '../../../features/users/userGroupsSlice';



const StyledRoot = styled(Toolbar)(({ theme }) => ({
      height: 96,
      display: 'flex',
      justifyContent: 'space-between',
      padding: theme.spacing(0, 1, 0, 3),
}));

const StyledSearch = styled(OutlinedInput)(({ theme }) => ({
       width:         240,
       transition:    theme.transitions.create(['box-shadow', 'width'], {
       easing:        theme.transitions.easing.easeInOut,
       duration:      theme.transitions.duration.shorter,
  }),
  '&.Mui-focused': {
       width:         320,
       boxShadow:     theme.customShadows.z8,
  },
  '& fieldset': {
       borderWidth: `1px !important`,
       borderColor: `${alpha(theme.palette.grey[500], 0.32)} !important`,
  },
}));



// ----------------------------------------------------------------------------------------------------------------

MasterListToolbar.propTypes = {
                      list: PropTypes.string,
                      numSelected: PropTypes.number,
                      filterName: PropTypes.string,
                      onFilterName: PropTypes.func,
                  };





export default function MasterListToolbar({ lsType, GroupProfile, setGroupProfile, list, numSelected, filterName, onFilterName }) {
  
  
  const dispatch  = useDispatch();
  const [isSelected, setSelected] = useState(0)

  // alert (`numSelected : ${numSelected}`)

  useEffect( () => {
      setSelected(numSelected)
  }, [numSelected])
  
  

  useEffect ( () => {
    dispatch(fetchUserGroups( {UserRecordLevelRights: {}, setfetchProgressValue: 0} ) )
  }, []);  


  const UserGroups = useSelector(allUserGroups);





  function DeleteRecord() {
  
    // warning, error, success, info, question


    if (list.length === 0) {
        
              swAlert.fire({
                              title: 'Record Status',
                              text:  'Record is not yet selected! Just select the record and try again',
                              icon:  
                              'info',
                              confirmButtonText: 'OK',
                          });
    } 
    
    
    if (list.length > 0 ) {
    
              swAlert.fire({
                            title: 'Are you sure?',
                            text: "You won't be able to revert this!",
                            icon: 'warning',
                            showCancelButton: true,
                            confirmButtonColor: '#3085d6',
                            cancelButtonColor: '#d33',
                            confirmButtonText: `Yes, delete (${list.length}) it!`
                            })
                       .then((result) => {
                                            if (result.isConfirmed) {
                                                
                                                    // Users
                                                    let isRestricted = false;

                                                    switch (lsType) {  
                                                            
                                                        case "Users":
                                                            dispatch (deleteUsers(list) )
                                                            break;       
                                                        case "UserGroups":
                                                            dispatch (deleteUserGroups(list) )
                                                            break;       
                                                        case "UserPrivileges":
                                                            // dispatch (deleteUserPrivileges(list) )
                                                            alert ('Restricted!')
                                                            isRestricted = true;
                                                            break;
                                                        case "SystemPrivileges":
                                                            // dispatch (deleteSystemPrivileges(list) )
                                                            alert ('Restricted!')
                                                            isRestricted = true;
                                                            break;

                                                        default:  

                                                    }  
                                                    
                                                    if (isRestricted = true) {
                                                        return 0
                                                    } 

                                                    
                                                    setSelected(0)    

                                                    swAlert.fire(
                                                                  'Deleted!',
                                                                  `Record${list.length>1? 's':''} has been deleted.`,
                                                                  'success'
                                                    )
                                            }
                       })

    }


  }

  const onInputChange = (evt) => {
       setGroupProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )         
  }



  return (
    
              <StyledRoot
                    sx={{
                      ...(numSelected > 0 && {
                              color:   'primary.main',
                              bgcolor: 'primary.lighter',
                        }),
                    }}
              >
                    
                    <Grid container direction="row" item xs={10} alignItems="flex-start" justify="space-between"  padding-top padding-bottom padding={1.5}>
                           <Grid container direction="column" item xs={1} alignItems="flex-start" justify="space-between"  padding-top padding-bottom paddingTop={1}>
                              <span>{`Group / Role  :`}</span>
                           </Grid>
                           
                           <Grid container direction="column" item xs={3} alignItems="flex-start" justify="space-between"  padding-top padding-bottom >
                              <Select 
                                    name='GrpCode'
                                    label=''
                                    value= {GroupProfile?.GrpCode && GroupProfile.GrpCode.toUpperCase()}
                                    onChange= { onInputChange }
                                    options={ 
                                        
                                                    UserGroups.map( (item, idx) => {
                                                                    return {id: item.GrpCode.toUpperCase(), name: item.GrpName}
                                                                } )
                                          
                                      }

                                    variant="filled"  
                                    style={ {label: 'basic' } }          
                                />
                            </Grid>
                    </Grid>

                    {
                      
                      numSelected > 0 && Boolean(isSelected) ? (
                          <Typography component="div" variant="subtitle1">
                              {numSelected} selected
                          </Typography>
                      ) : (
                          <StyledSearch
                              value =          {filterName}
                              onChange =       {onFilterName}
                              placeholder =    "Search name..."
                              startAdornment = {
                                                  <InputAdornment position="start">
                                                      <Iconify icon="eva:search-fill" sx={{ color: 'text.disabled', width: 20, height: 20 }} />
                                                  </InputAdornment>
                                              }
                          />
                      )
                    }

                      


                    {
                      numSelected > 0 && Boolean(isSelected)? (
                          <Tooltip title="Delete">
                              <IconButton onClick={ () => DeleteRecord() }> 
                                  <Iconify icon="eva:trash-2-fill" />
                              </IconButton>
                          </Tooltip>
                      ) : (
                          <Tooltip title="Filter list">
                            <IconButton>
                              <Iconify icon="ic:round-filter-list" />
                            </IconButton>
                          </Tooltip>
                    )
                    }
              
              </StyledRoot>

        );


}
