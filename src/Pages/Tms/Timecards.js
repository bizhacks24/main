import { Helmet } from 'react-helmet-async';
import { filter } from 'lodash';
import { sentenceCase } from 'change-case';

import { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';


import Axios from 'axios';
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


import { data, allTimecards, fetchTimecards, fetchStatus, doFetch} from '../../features/tms/timecardsSlice';
import Timecard from './Timecard';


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
                       { id: '',                label: 'No.s',               alignRight: true },
                       { id: 'TRID',            label: 'TRID',               alignRight: false },
                       { id: 'EmployeeID',      label: 'EmployeeID',         alignRight: false },
                       { id: 'EnrollNo',        label: 'EnrollNo',           alignRight: false },
                       { id: 'EmployeeName',    label: 'Employee Name',       alignRight: false },
                       { id: 'LogDate',         label: 'LogDate',            alignRight: false },
                       { id: 'LogTime',         label: 'LogTime',            alignRight: false },
                       { id: 'InOutMode',       label: 'InOutMode',          alignRight: false },
                       { id: 'VerifyMode',      label: 'VerifyMode',         alignRight: false },
                       { id: 'Department',      label: 'Department',         alignRight: false },
                       { id: 'Notes',           label: 'Notes',              alignRight: false },
                       { id: 'UserName',        label: 'UserName',           alignRight: false },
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
             return filter(array, (_user) => _user.Fullname.toLowerCase().indexOf(query.toLowerCase()) !== -1);
     }

     return stabilizedThis.map((el) => el[0]);

}




 
const Timecards =  ({eProfile}) =>  {
     
      const dispatch = useDispatch();
      const hprogress = useRef();
      // 

      const dataTProfile =  { ...data };

      // const [List, setList] = useState([]);
      const [TProfile, setTProfile] = useState( {Mode: '', dataTProfile: {...dataTProfile, ...eProfile, EmployeeID: eProfile.EmployeeID }, } );

      // alert ( `Timecards::TProfile: ${JSON.stringify(TProfile)}` );

      const [open, setOpen] = useState({selected: null, employeeID: '', TRID: ''});

      const [page, setPage] = useState(0);

      const [order, setOrder] = useState('asc');

      const [selected, setSelected] = useState([]);

      const [orderBy, setOrderBy] = useState('TRID');

      const [filterName, setFilterName] = useState('');

      const [rowsPerPage, setRowsPerPage] = useState(25);

      const [fetchProgressValue, setfetchProgressValue]  = useState (0);
     
      // alert ( `Timecards: ${eProfile.EmployeeID} (${eProfile.EmployeeName})` ); 
      

      useEffect ( () => {
          dispatch(doFetch('Idle'))
      }, [])

      
      const fStatus  = useSelector (fetchStatus);
  
      
      useEffect ( () => {
  
                if (fStatus === 'Idle') {
                    dispatch (fetchTimecards({eProfile, setfetchProgressValue}) );
                } 
      }, [fStatus, eProfile, fetchTimecards, dispatch]) 

     
      const List  =  useSelector (allTimecards); 


      // const handleOpenMenu = (event) => {
      //   setOpen(event.currentTarget);
      // };

      // const handleCloseMenu = () => {
      //       setOpen(null);
      // };

      const handleOpenMenu = (evt, EmployeeID, TRID) => setOpen({selected: evt.currentTarget, EmployeeID, TRID});
      const handleCloseMenu = () => setOpen({selected: null, TRID: ''});



      const handleRequestSort = (event, property) => {
            
            const isAsc = orderBy === property && order === 'asc';
            
            setOrder(isAsc ? 'desc' : 'asc');
            setOrderBy(property);

      };

      const handleSelectAllClick = (event) => {
         
            if (event.target.checked) {
                const newSelecteds = List.map((n) => n.TRID);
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
    
          <main>   
                  <div 
                  
                  style={{
                    width: '100%',
                    minHeight: '100vh',
                    maxHeight: '100vh',
                    border: 0,
                    overflow: 'auto',
                    boxSizing: 'border-box',
                    padding: '1rem',
                    paddingTop: 35,
                    
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-start', // aligns content to the top
                    alignItems: 'flex-start',     // ensures left alignment

                    overflowY: 'hidden', // enables vertical scrolling
                    overflowX: 'hidden', // optional: disables horizontal scroll


                    //  border: '2px solid #2196f3', // blue border
                    borderRadius: '4px', // optional: rounded corners

                    //  backgroundImage: `
                    //                       repeating-conic-gradient(
                    //                       #4caf50 0% 25%, 
                    //                       #2196f3 0% 50%,
                    //                       #4caf50 0% 75%, 
                    //                       #2196f3 0% 100%
                    //                       )
                    // `,
                    // backgroundSize: "20px 20px",
                    // backgroundRepeat: "repeat",
                    // backgroundColor: "#1b5e20", 
                    backgroundImage: `
                        repeating-conic-gradient(
                        #9e9e9e 0% 25%, 
                        #b0bec5 0% 50%,
                        #9e9e9e 0% 75%, 
                        #b0bec5 0% 100%
                                            )
                                          `,
                    backgroundSize: '168px 168px',
                    backgroundRepeat: 'repeat',
                    backgroundColor: '#424242',    
          }}

      >
          
                      {  
                            TProfile.Mode === 'AddNewRecord'  &&  <Timecard data={ {...TProfile}} setTProfile = { (prev) => setTProfile({...prev, Mode: '', dataTProfile: {...data, ...eProfile} } )  } /> 
                      } 
                      {
                            TProfile.Mode === 'EditRecord'   &&   <Timecard data={ {...TProfile}} setTProfile = { (prev) => setTProfile({...prev, Mode: ''} )  } /> 
                      }

            
                    <Helmet>
                      <title> Timecards </title>
                    </Helmet>

                    {/* <Container sx={{ minWidth: '95%', minHeight: '55%', overflow: 'hidden', border: 2, borderColor: 'red'}}  > */}
                    {/* <Container sx={{ minWidth: '95%', minHeight: '25%', overflow: 'hidden', border: 1, borderColor: 'red'}}  > */}
                    <Container 
                      //  sx={{ minWidth: '95%', height: '95vh', border: 0, borderColor: 'red'}}  
                    >
                    
                      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={5}>
                        
                            <Typography variant="h4" gutterBottom sx={{ color: 'darkblue' }}>
                                Timecards
                            </Typography>

                            <Button variant="contained" startIcon={<Iconify icon="eva:plus-fill" />} color='secondary' 
                                    onClick={ () =>  setTProfile( (prev) => ( {...prev, Mode: 'AddNewRecord' } ) ) } 
                            >
                                {/* <Button variant="contained" startIcon={<Iconify icon="eva:plus-fill" />} color='secondary' onClick={ () =>  setTProfile({IsAddNewTProfile: true, Mode: 'New'}) }> */}
                                {/* <Button variant="contained" startIcon={<Iconify icon="eva:plus-fill" />} color='secondary' onClick={ () => openTProfile() }> */}
                                Timecard
                            </Button>
                        
                      </Stack>

                      {/* <Card sx={{ minWidth: '95%', minHeight: '10%' }}> */}
                      <Card>

                              <MasterListToolbar lsType="Timecards" list={selected}  numSelected = {selected.length} filterName = {filterName} onFilterName = { handleFilterByName } />
                              
                              <Scrollbar>
                                      
                                      {/* <TableContainer component = {Paper} style={{ height: '55vh', maxBodyHeight: '600px',   }} sx={{ border: 0,  maxWidth: '100%', overflow: 'scroll', 'flex-grow': 0, }} > */}
                                      <TableContainer component = {Paper} 
                                      style={{ height: '55vh', maxBodyHeight: '600px',   }} sx={{ border: 0,  maxWidth: '100%', overflow: 'vscroll', }} >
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
                                                      

                                                              const { TRID, EmployeeID, EnrollNo, EmployeeName, LogDate, LogTime, InOutMode, VerifyMode, Department, Notes, UserName } = row;
                                                              const selectedRecord = selected.indexOf(TRID) !== -1;



                                                              return (
                                                              
                                                                    <TableRow hover key={TRID} tabIndex={-1} role="checkbox" selected={selectedRecord}  dataTProfile
                                                                              // onClick = { () => setCurEmpID(TRID) } 
                                                                              // onDoubleClick = { () => setTProfile( (prev) => ({...prev, Mode: 'EditRecord',  dataTProfile: {...prev.dataTProfile, TRID}  }) ) }
                                                                             // onClick = {() => setTProfile( (prev) => ({...prev, Mode: 'EditRecord', TRID  }) )  } 
                                                                              onDoubleClick = { () => setTProfile( (prev) => ({...prev, Mode: 'EditRecord', dataTProfile: {...prev.dataTProfile, TRID}  }) ) }
                                                                    >
                                                                  
                                                                        <TableCell padding="checkbox" size='small'>
                                                                            <Checkbox checked={selectedRecord} onChange={(event) => handleClick(event, TRID)} />
                                                                        </TableCell>

                                                                        <TableCell align="left"  size='small'  padding="none"> { idx+1 } </TableCell>


                                                                        <TableCell component="th" scope="row" padding="none"  size='small' >
                                                                            <Stack direction="row" alignItems="center" spacing={1}>
                                                                                {/* <Avatar alt={ID} src={avatarUrl} /> */}
                                                                                <Typography variant="subtitle2" noWrap>
                                                                                    {TRID}
                                                                                </Typography>
                                                                            </Stack>
                                                                        </TableCell>

                                                                        <TableCell align="left"  size='small' padding="none"> { EmployeeID } </TableCell>
                                                                        <TableCell align="left"  size='small' padding="none"> { EnrollNo } </TableCell>
                                                                        <TableCell align="left"  size='small' padding="none"> { EmployeeName } </TableCell>
                                                                        <TableCell align="left"  size='small' padding="none"> { moment(LogDate).format('MM/DD/YYYY') } </TableCell>
                                                                        <TableCell align="left"  size='small' padding="none"> { moment(LogTime).format('MM/DD/YYYY hh:mm A') } </TableCell>
                                                                        <TableCell align="left"  size='small' padding="none"> { InOutMode } </TableCell>
                                                                        <TableCell align="left"  size='small' padding="none"> { VerifyMode } </TableCell>
                                                                        <TableCell align="left"  size='small' padding="none"> { Department } </TableCell>
                                                                        <TableCell align="left"  size='small' padding="none"> { Notes } </TableCell>
                                                                        <TableCell align="left"  size='small' padding="none"> { UserName } </TableCell>



                                                                        {/* <TableCell align="left">{isVerified ? 'Yes' : 'No'}</TableCell> */}

                                                                        
                                                                        <TableCell align="right" size='small' padding="none">
                                                                            <IconButton style={styles.button } iconStyle={styles.icon} color="inherit" onClick = { (evt) => handleOpenMenu (evt, EmployeeID, TRID) }>
                                                                                <Iconify icon={'eva:more-vertical-fill'}  />
                                                                            </IconButton>
                                                                        </TableCell>
                                                                  
                                                                  </TableRow>

                                                              ); // return (
                                                    })  // (    filteredList.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((row, idx) => {
                                                
                                                )
                                                
                                                :
                                                
                                                  fStatus === 'Loading'? <div>  <h1 id='hprogress' ref={hprogress}> {`Waiting ... ${fetchProgressValue}%`} </h1>  <progress value={ fetchProgressValue } max="100" >  </progress>  </div>: <h1> Error has been encountered !!! </h1> 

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
                            
                            <span style={{ display: 'block', height: '0.5em' }}></span>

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
                                          width: 180,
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
                                                        setTProfile( {Mode: 'EditRecord', Id: open.id} );
                                                        setOpen ({selected: null, id: ''})
                                                      })() */}

                          <MenuItem  onClick={ () =>  { 
                                                        setTProfile( (prev) => ({...prev, Mode: 'EditRecord', TRID: open.TRID}) );
                                                        setOpen ({selected: null, TRID: ''});
                                                      }
                                            } 
                          >
                              <Iconify icon={'eva:edit-fill'} sx={{ mr: 2 }} /> { `Edit ${open.EmployeeID} (TRID: ${open.TRID})` }
                          </MenuItem>

                          <MenuItem sx={{ color: 'error.main' }}  onClick={ () => alert ('Delete') } >
                              <Iconify icon={'eva:trash-2-outline'} sx={{ mr: 2 }} /> { `Del ${open.EmployeeID} (TRID: ${open.TRID})` }
                          </MenuItem>

                    </Popover>
              
                

                  </div>
            
            </main>   
            
      );

 // }  

}










export default Timecards;


