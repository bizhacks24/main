import { useState, useEffect, useMemo, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { Helmet } from 'react-helmet-async';
import { filter } from 'lodash';

import swAlert from 'sweetalert2';
import { sentenceCase } from 'change-case';
import moment from 'moment';


// @mui
import { Card, Stack, Paper, Avatar, Button, Popover, Checkbox, 
         TableContainer, Table, TableHead, TableBody, TableRow, TableCell, TablePagination, Container, MenuItem, Typography, 
         IconButton
       } from '@mui/material';


// components
import Label from '../../components/label';
import Iconify from '../../components/iconify';
import Scrollbar from '../../components/scrollbar';


// sections
import { ListHeaders, MasterListToolbar } from '../../sections/@dashboard/Hr';


import User from './User';
import { data, allUsers, fetchUsers, fetchStatus, fetchProfileStatus, doFetch, deleteRecord} from '../../features/users/usersSlice';
import { userAuthData } from '../../features/users/authsSlice';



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



const TABLE_HEAD = [
                       { id: '',                             label: 'No.s',                            alignRight: false },
                       { id: 'USRCode',                      label: 'USRCode',                         alignRight: false },
                       { id: 'Username',                     label: 'Username',                        alignRight: false },
                       { id: 'Password',                     label: 'Password',                        alignRight: false },
                       { id: 'Photo',                        label: 'Photo',                           alignRight: false },
                       { id: 'isRecordLevelRightsAccess',    label: 'Is RecordLevel Rights Access',     alignRight: false },
                       { id: 'isLimitedAccess',              label: 'Is Limited Access',               alignRight: false },
                       { id: 'isAdminAccess',                label: 'Is Full Access',                  alignRight: false },
                       { id: 'GrpName',                      label: 'Group / Role',                    alignRight: false },
                       { id: ''},
                   ];
// ----------------------------------------------------------------------


function descendingComparator(a, b, orderBy) {
  if (b[orderBy] < a[orderBy]) {
    return -1;
  }
  if (b[orderBy] > a[orderBy]) {
    return 1;
  }
  return 0;
}


function getComparator(order, orderBy) {
  
      return order === 'desc' ? (a, b) => descendingComparator(a, b, orderBy) : (a, b) => -descendingComparator(a, b, orderBy);

}


function applySortFilter(array, comparator, query) {
  
     const stabilizedThis = array.map((el, index) => [el, index]);
  
     stabilizedThis.sort((a, b) => {
                 const order = comparator(a[0], b[0]);
                 if (order !== 0) return order;
                     return a[1] - b[1];
            });
     if (query) {
             return filter(array, (_user) => _user.Username.toLowerCase().indexOf(query.toLowerCase()) !== -1);
     }

     return stabilizedThis.map((el) => el[0]);

}

 
const Users = () =>  {
      
      const dispatch = useDispatch();
      const hprogress = useRef();

   
      // const [List, setList] = useState([]);
      
      const dataProfile =  { ...data };
      const [Profile, setProfile] = useState( {Mode: '', dataProfile, } );


      const [open, setOpen] = useState({selected: null, id: ''}); // const [open, setOpen] = useState(null);

      const [page, setPage] = useState(0);

      const [order, setOrder] = useState('asc');

      const [selected, setSelected] = useState([]);

      const [orderBy, setOrderBy] = useState('USRCode');

      const [filterName, setFilterName] = useState('');

      const [rowsPerPage, setRowsPerPage] = useState(25);
     
      const [fetchProgressValue, setfetchProgressValue]  = useState (0);


    
      useEffect ( () => {
          dispatch(doFetch())
      }, [dispatch, Profile])  

      const fStatus  = useSelector (fetchStatus);
      const fProfileStatus  = useSelector (fetchProfileStatus);
    
      const {UserRecordLevelRights}  = useSelector (userAuthData);
    
    
    //   useEffect ( () => {
    
    //               if (fStatus === 'Idle') {
    //                   dispatch (fetchUsers( {UserRecordLevelRights, setfetchProgressValue} ) );
    //               } 
    //  }, [fStatus, fProfileStatus,  dispatch, UserRecordLevelRights])  // }, [fStatus, Status, dispatch]) 
    
    useMemo ( () => {
    
      if (fStatus === 'Idle') {
          dispatch (fetchUsers( {UserRecordLevelRights, setfetchProgressValue} ) );
      } 
    }, [fStatus, fProfileStatus,  dispatch, UserRecordLevelRights])  // }, [fStatus, Status, dispatch])  


      const List  =  useSelector (allUsers); 

      const handleOpenMenu = (evt, ID) => setOpen({selected: evt.currentTarget, id: ID});
      const handleCloseMenu = () => setOpen({selected: null, id: ''});


      const handleRequestSort = (event, property) => {
            
            const isAsc = orderBy === property && order === 'asc';
            
            setOrder(isAsc ? 'desc' : 'asc');
            setOrderBy(property);

      };

      const handleSelectAllClick = (event) => {
         
            if (event.target.checked) {
                const newSelecteds = List.map((n) => n.USRCode);
                setSelected(newSelecteds);
                return;
            }

            setSelected([]);
         
      };


      const handleClick = (event, ID) => {
            
            const selectedIndex = selected.indexOf(ID);
           
            let newSelected = [];
      
            if (selectedIndex === -1) {
                newSelected = newSelected.concat(selected, ID);
            } else if (selectedIndex === 0) {
                newSelected = newSelected.concat(selected.slice(1));
            } else if (selectedIndex === selected.length - 1) {
                newSelected = newSelected.concat(selected.slice(0, -1));
            } else if (selectedIndex > 0) {
                newSelected = newSelected.concat(selected.slice(0, selectedIndex), selected.slice(selectedIndex + 1));
            }
      
            setSelected(newSelected);
      
      };


      const handleChangePage = (event, newPage) => {
            setPage(newPage);
      };

      const handleChangeRowsPerPage = (event) => {
            setPage(0);
            setRowsPerPage(parseInt(event.target.value, 10));
      };

      const handleFilterByName = (event) => {
            setPage(0);
            setFilterName(event.target.value);
            // alert(event.target.value)
      };

 


      const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - List.length) : 0;

      const filteredList =  applySortFilter(List, getComparator(order, orderBy), filterName);   

      const isNotFound = !filteredList.length && !!filterName; 
  


  return (
    
    // <div style={{ align: 'center', width: '95%', height: '80vh', border: 0, overflow: 'hidden'  }} >
    // <div container style={{'display': 'flex', 'justify-content': 'center', 'align-items': 'center', 'height': '60vh', }}></div>
    <div container style={{'display': '', 'justify-content': 'center', 'align-items': 'center', 'height': '60vh', }}>


          {
              // Profile.Mode === 'AddNewRecord' &&  <EmpProfile data={Profile} setProfile = { (prev) => setProfile({...prev, Mode: '', dataProfile: {...data} } )  } /> 
              Profile.Mode === 'AddNewRecord' &&  <User UserRecordLevelRights={UserRecordLevelRights} List={List} data={Profile} setData = { (prev) => setProfile({...prev, Mode: '', dataProfile: {...data} } )  } /> 
          }
          
          {
              // Profile.Mode === 'EditRecord' &&  <EmpProfile data={Profile} setProfile = { (prev) => setProfile({...prev, Mode: ''} )  } /> 
              Profile.Mode === 'EditRecord' &&  <User UserRecordLevelRights={UserRecordLevelRights} List={List} data={Profile} setData = { (prev) => setProfile({...prev, Mode: ''} )  } /> 
              
          }
            
      
      <Helmet>
         <title> Users </title>
      </Helmet>

      {/* <Container sx={{ minWidth: '95%', minHeight: '55%', overflow: 'hidden', border: 2, borderColor: 'red'}}  > */}
      {/* <Container sx={{ minWidth: '95%', minHeight: '25%', overflow: 'hidden', border: 1, borderColor: 'red'}}  > */}
      <Container sx={{ paddingTop: 2, minWidth: '95%', height: '55vh', border: 0, borderColor: 'red'}}  >
      
        <Stack direction="row" alignItems="center" justifyContent="space-between" mb={5}   sx={{marginBottom: 3.5}}>
          
              <Typography variant="h4" gutterBottom>
                  Users
              </Typography>

              {/* <Button variant="contained" startIcon={<Iconify icon="eva:plus-fill" />} color='secondary' onClick={ () =>  setProfile({IsAddProfile: !Profile.IsAddProfile, Mode: 'New' })  }> */}
              {/* <Button variant="contained" startIcon={<Iconify icon="eva:plus-fill" />} color='secondary' onClick={ () =>  setProfile({IsAddProfile: true, Mode: 'New'}) }> */}
              {/* <Button variant="contained" startIcon={<Iconify icon="eva:plus-fill" />} color='secondary' onClick={ () => openProfile() }> */}
              <Button variant="contained" startIcon={<Iconify icon="eva:plus-fill" />} sx={{ width: 100, padding: '6px', backgroundColor: 'darkblue', color: '#ffffff' }} onClick={ () =>  setProfile( {Mode: 'AddNewRecord', dataProfile }) }>
                   New User
              </Button>
          
        </Stack>

        {/* <Card sx={{ minWidth: '95%', minHeight: '10%' }}> */}
        <Card>

          
                {/* <EmployeeListToolbar numSelected = {selected.length} filterName = {filterName} onFilterName = { handleFilterByName } /> */}
                <MasterListToolbar lsType="Users" list={selected} numSelected = {selected.length} filterName = {filterName} onFilterName = { handleFilterByName } />


                <Scrollbar>
                        
                        {/* <TableContainer component = {Paper} style={{ height: '55vh', maxBodyHeight: '600px',   }} sx={{ border: 0,  maxWidth: '100%', overflow: 'scroll', 'flex-grow': 0, }} > */}
                        <TableContainer component = {Paper} style={{ height: '55vh', maxBodyHeight: '600px',   }} sx={{ border: 0,  maxWidth: '100%', overflow: 'vscroll', }} >
                        {/* <TableContainer component = {Paper} style={{ height: '10%'  }} sx={{ border: 0,  maxWidth: '100%', maxBodyHeight: 80, }} > */}
                        

                            {/* <Table stickyHeader aria-label="sticky table" style={{ height: '10%', maxBodyHeight: 80,  }} sx={{ border: 0,  maxWidth: '100%',  }} > */}
                            {/* <Table stickyHeader aria-label="sticky table"  sx={{ maxWidth: '100%', maxHeight: '55px',  border: 2,  }} > */}
                            <Table stickyHeader aria-label="sticky table"  >
                               
                                <ListHeaders 
                                      order=             {order}
                                      orderBy=           {orderBy}
                                      headLabel=         {TABLE_HEAD}
                                      rowCount=          {List.length}
                                      numSelected=       {selected.length}
                                      onRequestSort=     {handleRequestSort}
                                      onSelectAllClick=  {handleSelectAllClick}
                                />
                                

                                <TableBody>
                                  { 
                                      fStatus === 'Succeeded'?

                                            (  filteredList.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((row, idx) => {
                                            

                                                    const {USRCode, Username, Password, Photo, isRecordLevelRightsAccess, GrpName, isLimitedAccess, isAdminAccess } = row;
                                                    const selectedRecord = selected.indexOf(USRCode) !== -1;



                                                    return (
                                                    
                                                          // <TableRow hover key={USRCode} tabIndex={-1} role="checkbox" selected={selectedRecord}  >
                                                          <TableRow hover key={USRCode} tabIndex={-1} role="checkbox" selected={selectedRecord} style={{cursor: 'pointer'}} 
                                                                    onDoubleClick  = { () =>  { 
                                                                                                setProfile( (prev) => ({...prev, Mode: 'EditRecord',  dataProfile: {...prev.dataProfile, USRCode}  }) );
                                                                                      } }
                                                                                
                                                          >
                                                        
                                                              <TableCell padding="checkbox" size='small'>
                                                                  <Checkbox checked={selectedRecord} onChange={(event) => handleClick(event, USRCode)} />
                                                              </TableCell>

                                                              <TableCell align="left"  size='small'  padding="none"> { idx+1 } </TableCell>


                                                              <TableCell component="th" scope="row" padding="none"  size='small' >
                                                                  <Stack direction="row" alignItems="center" spacing={1}>
                                                                      {/* <Avatar alt={ID} src={avatarUrl} /> */}
                                                                      <Typography variant="subtitle2" noWrap>
                                                                          {USRCode}
                                                                      </Typography>
                                                                  </Stack>
                                                              </TableCell>

                                                              <TableCell align="left"  size='small' padding="none"> { Username } </TableCell>
                                                              <TableCell align="left"  size='small' padding="none"> { Password.replace(/./g,'*') } </TableCell>
                                                              <TableCell align="left"  size='small' padding="none"> { Photo } </TableCell>
                                                              
                                                              
                                                              <TableCell align="left" size='small' padding="none">
                                                                <Label color={ (isRecordLevelRightsAccess === 1 && 'success') || 'error'} > {sentenceCase( isRecordLevelRightsAccess === 1? 'Yes' : 'No')} </Label>
                                                              </TableCell>

                                                              <TableCell align="left" size='small' padding="none">
                                                                <Label color={ (isLimitedAccess === 1 && 'success') || 'error'} > {sentenceCase( isLimitedAccess === 1? 'Yes' : 'No')} </Label>
                                                              </TableCell>

                                                              <TableCell align="left" size='small' padding="none">
                                                                <Label color={ (isAdminAccess === 1 && 'success') || 'error'} > {sentenceCase( isAdminAccess === 1? 'Yes' : 'No')} </Label>
                                                              </TableCell>

                                                              <TableCell align="left"  size='small' padding="none"> { GrpName } </TableCell>

                                                              
                                                              <TableCell align="right" size='small' padding="none">
                                                                  <IconButton style={styles.button } iconStyle={styles.icon} color="inherit" onClick = { (evt) => handleOpenMenu (evt, USRCode) }>                                                                      
                                                                      <Iconify icon={'eva:more-vertical-fill'}  />
                                                                  </IconButton>
                                                              </TableCell>

                                                        
                                                        </TableRow>

                                                    ); // return (
                                          }) // filteredList.slice(page
                                        ) :
                                    
                                          fStatus === 'Loading'? <div>  <h1 id='hprogress' ref={hprogress}> {`Waiting ... ${fetchProgressValue}%`} </h1>  <progress value={ fetchProgressValue } max="100" >  </progress>  </div> : <h1> {`Error has been encountered !!! ${fStatus}` } </h1> 

                                  }


                                  
                                  {
                                      emptyRows > 0 && (
                                        <TableRow style={{ height: 53 * emptyRows }}>
                                          <TableCell colSpan={12} />
                                        </TableRow>
                                        )
                                  }
                                
                                </TableBody>


                                { isNotFound && (
                                
                                      <TableBody>
                                            
                                          <TableRow>
                                            
                                              <TableCell align="center" colSpan={24} sx={{ py: 3 }}>
                                                    <Paper
                                                      sx={{
                                                        textAlign: 'center',
                                                      }}
                                                    >
                                                        <Typography variant="h6" paragraph>
                                                            Not found !!!
                                                        </Typography>

                                                        <Typography variant="body2">
                                                            No results found for &nbsp;
                                                            <strong>&quot;{filterName}&quot;</strong>.
                                                            <br /> Try checking for typos or using complete words.
                                                        </Typography>
                                                    </Paper>
                                              </TableCell>
                                            
                                          </TableRow>

                                      </TableBody>

                                )}

                          </Table>

                        </TableContainer>

                </Scrollbar>

              <TablePagination
                  rowsPerPageOptions = {[5, 10, 25, 50, 75, 100]}
                  component=           "div"
                  count=               {List.length}
                  rowsPerPage=         {rowsPerPage}
                  page=                {page}
                  onPageChange=        {handleChangePage}
                  onRowsPerPageChange= {handleChangeRowsPerPage}
              />

        </Card>

      </Container>

      <Popover
          open =            {Boolean(open.selected)}
          anchorEl =        {open.selected}
          onClose =         {handleCloseMenu}
          anchorOrigin =    {{ vertical: 'top', horizontal: 'left' }}
          transformOrigin = {{ vertical: 'top', horizontal: 'right' }}
          PaperProps = {{
                          sx: {
                            p: 1,
                            width: 140,
                            '& .MuiMenuItem-root': {
                              px: 1,
                              typography: 'body2',
                              borderRadius: 0.75,
                            },
                          },
                      }}
      >
            {/* Mode: 'AddNewRecord' */}
            
            { // alternate code:
            /* <MenuItem  onClick={ () =>  (function (){ 
                                          setProfile( {Mode: 'EditRecord', Id: open.id} );
                                          setOpen ({selected: null, id: ''})
                                        })() */}

            <MenuItem  onClick={ () =>  { 
                                          // setProfile( (prev) => ({...prev, Mode: 'EditRecord',  Id: open.id}) );
                                          setProfile( (prev) => ({...prev, Mode: 'EditRecord',  dataProfile: {...prev.dataProfile, USRCode: open.id}  }) );
                                          
                                          setOpen ({selected: null, id: ''});
                                        }
                               } 
            >
                <Iconify icon={'eva:edit-fill'} sx={{ mr: 2 }} /> { `Edit ${open.id}` }
            </MenuItem>

            <MenuItem sx={{ color: 'error.main' }}  
                      onClick={ () => { 
                                    // setProfile( (prev) => ({...prev, Mode: 'DeleteRecord',  dataProfile: {...prev.dataProfile, EmployeeID: open.id}  }) ) 
                                    
                                    // Ref: https://bobbyhadz.com/blog/javascript-edit-alert-title#:~:text=It%20is%20not%20possible%20to,module%20using%20NPM%20or%20YARN.

                                    if (selected.length === 0) {
                                      // alert ("Record is not yet selected!, Just select the record and try again", "Record is not yet selected")
                                      swAlert.fire({
                                        title: 'Record Status',
                                        text: 'Record is not yet selected! Just select the record and try again',
                                        icon: 'info',
                                        confirmButtonText: 'OK',
                                      });
                                   }  
                                    
                                    // if (selected.length > 0 && window.confirm(`Are you sure you want to delete this record?`, `Delete Record (${selected.length})`) === true ) {
                                    //     dispatch (deleteRecord(selected) )
                                    // }

                                    if (selected.length > 0 ) {
                                    
                                              swAlert.fire({
                                                            title: 'Are you sure?',
                                                            text: "You won't be able to revert this!",
                                                            icon: 'warning',
                                                            showCancelButton: true,
                                                            confirmButtonColor: '#3085d6',
                                                            cancelButtonColor: '#d33',
                                                            confirmButtonText: `Yes, delete (${selected.length}) it!`
                                                            })
                                                       .then((result) => {
                                                                            if (result.isConfirmed) {
                                                                                dispatch (deleteRecord(selected) )    
                                                                                swAlert.fire(
                                                                                              'Deleted!',
                                                                                              `Record${selected.length>1? 's':''} has been deleted.`,
                                                                                              'success'
                                                                                )
                                                                            }
                                                       })

                                    }
                        }} 
            >

                <Iconify icon={'eva:trash-2-outline'} sx={{ mr: 2 }} /> { `Delete ${open.id}` }
            </MenuItem>

      </Popover>
 
   

    </div>
  );

}


export default Users;


