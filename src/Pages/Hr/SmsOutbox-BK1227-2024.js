import { Helmet } from 'react-helmet-async';
import { filter } from 'lodash';
import { sentenceCase } from 'change-case';
import { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import Axios from 'axios';

// const dotenv = require("dotenv").config({ path: "../../../client/.env" }); 

import moment from 'moment';
import swAlert from 'sweetalert2';

// @mui
import { Card, Stack, Paper, Avatar, Button, Popover, Checkbox, 
         TableContainer, Table, TableHead, TableBody, TableRow, TableCell, TablePagination, Container, MenuItem, Typography, 
         IconButton, 

         Grid

       } from '@mui/material';


// components
import Label from '../../components/label';
import Iconify from '../../components/iconify';
import Scrollbar from '../../components/scrollbar';

// sections
import { ListHeaders, MasterListToolbar } from '../../sections/@dashboard/Hr';

// import  { getAllStorageSyncData } from '../../api-uprising/functions';

// import SendSms from './sendSMS';
import { dataOutbox, allSms, fetchSms, fetchStatus, doFetch, deleteRecord} from '../../features/sms/smsSlice';
// import { userAuthData } from '../../features/users/authsSlice';

import {Slidex} from '../../api/functions_aux';



import { useForm, Form,
  TxtField, 
  CheckBox as CheckBox1,
  DatePicker, 
  DateTimePicker, DateTimePickerStaticLandscape,
  Select, 
  RadioGroup
} from '../../components/controls' 



let eventSource; 

// Function to listen to server-sent events and update the progress bar
function startProgress() {

  const progressBar = document.getElementById('progbar');
  const progressText = document.getElementById('lblProgbarText');
  
  // Close any existing connection if open
  if (eventSource) {
       eventSource.close();
       eventSource = null;
  }
  
  eventSource = new EventSource('/api-bernales-sms/progress');

  eventSource.onmessage = function(event) {
        if (event.data === 'complete') {
              
              progressBar.value = 100;
              progressText.textContent = '100% complete';
              
              document.body.style.cursor = 'default'; // Revert cursor back to default

              swAlert.fire({
                    title: 'Send SMS',
                    text: 'Send Complete !!!',
                    icon: 'info',
                    confirmButtonText: 'OK', // Text for the "OK" button
                    // Applying inline style to set z-index higher than Material-UI Dialog
                    customClass: {
                                    container: 'my-swal'
                                 },
                    }).then((result) => {
                    if (result.isConfirmed) {
                          console.log('OK button clicked');
                    }
                    });

              eventSource.close(); // Close the connection when done

        } else if (event.data === 'error') {
              
              progressText.textContent = 'An error occurred during message sending';
              eventSource.close(); // Close the connection on error
        
        } else {
              
              // Change cursor to hourglass
              document.body.style.cursor = 'wait'; // Set cursor to hourglass

              const progress = parseFloat(event.data);
              progressBar.value = progress;
              progressText.textContent = `${Math.round(progress)}% complete`;

        }
  };

  
  eventSource.onerror = function(event) {
        console.error('EventSource failed:', event);
        progressText.textContent = 'Error connecting to server for progress updates';
        eventSource.close(); // Close on error
  };


}



const styles = {
    button: {
              width:    30, 
              height:   30,
              padding:  3,
            },
    icon:   {
              width:   5, 
              height:  5,
            },
};



const TABLE_HEAD = [
                      { id: '',                label: 'No.s',             alignCenter: true },
                      { id: 'port',            label: 'Port',             alignRight: false },
                      { id: 'imsi',            label: 'Imsi',             alignRight: false },
                      { id: 'time,',           label: 'Send Date',        alignRight: false },
                      { id: 'number',          label: 'Number',           alignRight: false },
                      { id: 'status, ',        label: 'Status',           alignRight: false },
                      { id: 'user_id',         label: 'UserID',           alignRight: false },
                      { id: 'count',           label: 'Count',            alignRight: false },
                      { id: 'succ_count',      label: 'Success Count',    alignRight: false },
                      { id: 'ref_id',          label: 'Ref_Id',           alignRight: false },
                      { id: 'slot',            label: 'Slot',             alignRight: false },
                      { id: ''},
];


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
  
     
    // if (Array.isArray(array) === true) {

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
    
    //    } 
    
    
   // return []
    
}

 
const SMSOutbox = ({Status = 'Outbox'} ) =>  {
      
      const dispatch = useDispatch();
      const hprogress = useRef();
      // 

      const dataProfile =  { ...dataOutbox };
      const [Profile, setProfile] = useState( {Mode: '', dataProfile, } );
    

      // const [open, setOpen] = useState(null);
      const [open, setOpen] = useState({selected: null, id: ''});

      const [page, setPage] = useState(0);

      const [order, setOrder] = useState('asc');

      const [selected, setSelected] = useState([]);

      const [orderBy, setOrderBy] = useState('ref_id');

      const [filterName, setFilterName] = useState('');

      const [rowsPerPage, setRowsPerPage] = useState(25);
     
      const [SMSSend, setSMSSend] = useState(false);
      
      const [fetchProgressValue, setfetchProgressValue]  = useState (0);
           
     
      const [isSMSRead, setIsSMSRead]     = useState(false);
      const [isSMSUnread, setIsSMSUnread] = useState(true);
      
      const [selectedDateFrom, setSelectedDateFrom] = useState(new Date());
      const [selectedDateTo, setSelectedDateTo] = useState(new Date());
      
    
      useEffect ( () => {
            dispatch(doFetch('Idle'))
      }, [isSMSRead,isSMSUnread])   // }, [])

      const fStatus  = useSelector (fetchStatus);


      

      
      useEffect ( () => {
      
                    if (fStatus === 'Idle') {
                        dispatch (fetchSms( {Status, QryMode: {read: isSMSRead, unread: isSMSUnread}, UserRecordLevelRights: [], setfetchProgressValue} ) );
                    } 
      }, [fStatus, Status,isSMSRead,isSMSUnread,dispatch])  // }, [fStatus, Status, dispatch, UserRecordLevelRights]) 

          
      // ====================================================================================================================================  
    
      // const fetchProgressValue  = useSelector (fetchProgress);


      // useEffect(() => {
      //   document.addEventListener("storage", localStorage.getItem("fetchProgress"));
      //   return () => {
      //     fetchProgressValue = localStorage.getItem("fetchProgress");
      //   };
      // }, [fetchProgressValue]);


      // useEffect(() => {
         
      //    if(fStatus === 'Loading') {
      //      setfetchProgressValue(localStorage.getItem('fetchProgress') )
      //    }  

      // }, fetchProgressValue)
      
      // setfetchProgressValue(localStorage.getItem('fetchProgress') )

     // const fetchProgressValue = localStorage.getItem("fetchProgress");
      // hprogress.textContent  = `Waiting ... ${ Number.isNaN(fetchProgressValue)? 0: fetchProgressValue   }%`
      // document.getElementById("hprogress").innerHTML = `Waiting ... $ { Number(fetchProgressValue , 0)  }%`
      //  hprogress.textContent  = `Waiting ... ${ fetchProgressValue } %`


      // document.addEventListener('DOMContentLoaded', e => {
      //   const h1 = document.querySelector("h1")
  
      //   h1.innerText = "Correct Text"
      // })


    // ====================================================================================================================================

      const List  =  useSelector (allSms); 

      // const tmpList  =  useSelector (allSms); 
      // const [List, setList]  =  useState ([]); 

      // useEffect ( () => {
      //         setList (tmpList)
      // }, [tmpList])
      
      
      
     

      const handleOpenMenu = (evt, ID) => setOpen({selected: evt.currentTarget, id: ID});
      const handleCloseMenu = () => setOpen({selected: null, id: ''});
    


      const handleRequestSort = (event, property) => {
            
            const isAsc = orderBy === property && order === 'asc';
            
            setOrder(isAsc ? 'desc' : 'asc');
            setOrderBy(property);

      };

      const handleSelectAllClick = (event) => {
         
            if (event.target.checked) {
                const newSelecteds = List.map((n) => n.ref_id);
                setSelected(newSelecteds);
                return;
            }

         setSelected([]);
         
      };

    //  const s =  selected.map ( (item, idx) => {
    //       return console.log(`selected: ${idx +1} : item ${item}`)      
    //   } )
      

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
  

      
      
    // const obj = getAllStorageSyncData('fetchProgress');

   
  


  return (

      
    <main>
      
      <Grid container direction="row" xs={12} sx={{  width: '130vw', marginTop: 0,  overflowX: 'hidden', paddingTop: 0, paddingBottom: 0, border: 0 }} >
          <Grid container direction="column" alignItems="flex-start" paddingTop={.5} item xs={7.5} marginTop={0}  >
              <header>
              <i className="fas fa-bars" onClick={  () => Slidex() }> </i>
              {/* <i id="fa-bars" className="fas fa-bars"></i> */}
              {/* <Grid container direction="column" alignItems="flex-start" paddingTop={.5} item xs={3.5} marginTop={0} sx={{ paddingBottom: 1 }} > */}
              <h2 className="text">Sms (Outbox)</h2>
            </header>
                    
          </Grid>
      </Grid>  


       
       {/* <div id="divEms" style={{ width: '100%', height: '80vh', border: 10, overflow: 'hidden'  }} >  */}
       <div id="divEms" style={{ width: '100%', height: '100%', border: 10, overflow: 'hidden'  }} > 
  

          {
              // Profile.Mode === 'AddNewRecord' &&  <EmpProfile data={Profile} setProfile = { (prev) => setProfile({...prev, Mode: '', dataProfile: {...data} } )  } /> 
          //    Profile.Mode === 'AddNewRecord' &&  <EmpProfile UserRecordLevelRights={UserRecordLevelRights} data={Profile} setData = { (prev) => setProfile({...prev, Mode: '', dataProfile: {...data} } )  } /> 
          }
          
          {
              // Profile.Mode === 'EditRecord' &&  <EmpProfile data={Profile} setProfile = { (prev) => setProfile({...prev, Mode: ''} )  } /> 
              // SMSSend  &&  <SendSms setSMSSend={setSMSSend} /> 
              
          }

          {
            // ModalPDF()
          }


          <Helmet>
            <title> Sms (Outbox) </title>
          </Helmet>

          {/* <Container sx={{ minWidth: '95%', minHeight: '55%', overflow: 'hidden', border: 2, borderColor: 'red'}}  > */}
          <Container sx={{ minWidth: '95%', minHeight: '95%', overflow: 'hidden', border: 0, borderColor: 'red'}}  >
          {/* <Container sx={{ minWidth: '95%', height: '55vh', border: 0, borderColor: 'red'}}  > */}
            
            <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1}>
            
                  <Grid container spacing={1} item xs={12} alignItems="flex-start" justifyContent="space-between" padding={1} marginBottom={1}>

                        {/* Button and Outbox Count Section */}
                        <Grid container item xs={12} alignItems="flex-start" justifyContent="space-between" paddingLeft={0} marginBottom={0}>
                            
                              {/* Export Button */}
                              <Grid item xs={12} sm={8} display="flex" justifyContent="flex-start" paddingRight={1}>
                                <Button
                                        variant="outlined"
                                        sx={{ border: 'none', color: 'darkblue' }}
                                        startIcon={<Iconify icon="vscode-icons:file-type-excel2" />}
                                        color="secondary"
                                        onClick={() => alert('No action yet!')}
                                      >
                                        <font size="3"><b> Export </b></font>
                                </Button>
                              </Grid>

                              {/* Outbox Count */}
                              <Grid item xs={12} sm={4} display="flex" justifyContent="flex-end" sx={{ paddingTop: 1, paddingBottom: 1 }}>
                                <span align="right">
                                  <font size={4} color="darkblue"><b>Outbox: ({List?.length || 0})</b></font>
                                </span>
                              </Grid>

                        </Grid>

                         {/* Select Date Label */}
                         <Grid container direction="row" item xs={12} sm={3} alignItems="flex-start" justifyContent="space-between" paddingLeft={{ xs: 0, sm: 2 }}>
                                          <label style={{ cursor: 'pointer' }}>
                                             <font size={3}> <b>Select Date: </b></font>
                                          </label>
                                    </Grid>
                                    
                                    {/* Date Selection Section */}
                                    <Grid id="grdDateSelection" container border={0} direction="row" item xs={12} sm={12} alignItems="flex-start" justifyContent="space-between" paddingLeft={{ xs: 0, sm: 2 }}>
                                          {/* Date From Section */}
                                          <Grid container item xs={12} alignItems="center" sx={{ padding: 0.3, paddingTop: 0.5 }} >
                                          
                                                {/* From Date Label */}
                                                <Grid item xs={6} sm={.5} paddingBottom={.3} >
                                                      <label style={{ cursor: 'pointer' }}>
                                                         <font size={3}> From </font>
                                                      </label>
                                                </Grid>
                                                
                                                {/* From Date Picker */}
                                                <Grid item xs={6} sm={1}  >
                                                      <DatePicker
                                                                  name="dtpDateFrom"
                                                                  label=""
                                                                  value={selectedDateFrom}
                                                                  onChange={(e) => setSelectedDateFrom(e.target.value)}
                                                                  fullWidth
                                                      />
                                                </Grid>

                                          </Grid>

                                          {/* Date To Section */}
                                          <Grid container item xs={12} alignItems="center" sx={{ padding: 0.3, paddingTop: 1.8 }} >
                                             
                                                   {/* To Date Label */}
                                                   <Grid item   xs={2}  sm={0.5} 
                                                      // display="flex" 
                                                      justifyContent="center" 
                                                      alignItems="center"  // Vertically center the label
                                                   >
                                                         <label id='lblTo' style={{ cursor: 'pointer' }}>
                                                            <font size={3}> To </font>
                                                         </label>
                                                   </Grid>
                                                   
                                                   {/* To Date Picker */}
                                                   <Grid item xs={12} sm={1}>
                                                         <DatePicker
                                                                  name="dtpDateTo"
                                                                  label=""
                                                                  value={selectedDateTo}
                                                                  onChange={(e) => setSelectedDateTo(e.target.value)}
                                                                  fullWidth
                                                         />
                                                   </Grid>
                                          </Grid>

                                    </Grid>

                  </Grid>

            </Stack>
            

            {/* <Card sx={{ minWidth: '95%', minHeight: '10%' }}> */}
            {/* <Card sx={{ minWidth: '95px', maxHeight: '960px' }}> */}
            <Card>

                    {/* Search name ... and filter box */}
                    <MasterListToolbar list={selected} numSelected = {selected.length} filterName = {filterName} onFilterName = { handleFilterByName } />


                    <Scrollbar>
                            
                            {/* <TableContainer component = {Paper} style={{ height: '55vh', maxBodyHeight: '600px',   }} sx={{ border: 0,  maxWidth: '100%', overflow: 'scroll', 'flex-grow': 0, }} > */}
                            {/* <TableContainer component = {Paper} style={{ height: '55vh'   }} sx={{ border: 0,  maxWidth: '100%', overflow: 'scroll', 'flex-grow': 0, }} > */}
                            <TableContainer component = {Paper} style={{ height: '55vh', maxBodyHeight: '600px',   }} sx={{ border: 0,  maxWidth: '100%', overflow: 'vscroll', }} >
                            {/* <TableContainer component = {Paper} style={{ height: '10%' , maxBodyHeight: '600px', }} sx={{ border: 0,  maxWidth: '100%', maxBodyHeight: 55, overflow: 'vscroll' }} > */}
                            

                                {/* <Table stickyHeader aria-label="sticky table" style={{ height: '100%', maxBodyHeight: 100,  }} sx={{ border: 10,  maxWidth: '100%',  }} > */}
                                <Table stickyHeader aria-label="sticky table"  sx={{ maxWidth: '100%', maxHeight: '80%',  border: 0,  }} >
                                {/* <Table stickyHeader aria-label="sticky table"  > */}
                                  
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
                                      
                                        (    filteredList.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((row, idx) => {
                                            

                                                    const { port, user_id, number, time, status, count, succ_count, ref_id, imsi, slot } = row;
                                                    const selectedRecord = selected.indexOf(ref_id) !== -1;


                                                    return (
                                                    
                                                          <TableRow hover key={ref_id} tabIndex={-1} role="checkbox" selected={selectedRecord} style={{cursor: 'pointer'}} onDoubleClick  = { 
                                                                    () =>  { 
                                                                              // setProfile( (prev) => ({...prev, Mode: 'EditRecord',  dataProfile: {...prev.dataProfile, imsi}  }) );
                                                                               // setSMSSend (true)
                                                                               alert ('No form module to show!')  // form module is not available here!
                                                                            } }
                                                            
                                                          >
                                                        
                                                              <TableCell padding="checkbox" size='small'>
                                                                  {/* <Checkbox checked={selectedRecord} onChange={(event) => handleClick(event, imsi)} /> */}
                                                                  <Checkbox checked={selectedRecord} onChange={(event) => handleClick(event, ref_id)} />
                                                              </TableCell>

                                                              <TableCell align="left"  size='small'  padding="none"> { idx+1 } </TableCell>


                                                              <TableCell component="th" scope="row" padding="none"  size='small' >
                                                                  <Stack direction="row" alignItems="center" spacing={1}>
                                                                      {/* <Avatar alt={imsi} src={avatarUrl} /> */}
                                                                      <Typography variant="subtitle2" noWrap>
                                                                          {port}
                                                                      </Typography>
                                                                  </Stack>
                                                              </TableCell>

                                                              <TableCell align="left"  size='small' padding="none">{imsi}</TableCell>
                                                              <TableCell align="left"  size='small'  padding="none"> { moment(time).format('MM/DD/YYYY hh:mm:ss A') } </TableCell>
                                                              <TableCell align="left"  size='small'  padding="none"> {number} </TableCell>
                                                              <TableCell align="left"  size='small'  padding="none"> {status} </TableCell>
                                                              
                                                              <TableCell align="left"  size='small'  padding="none">{user_id}</TableCell>
                                                              <TableCell align="left"  size='small'  padding="none">{count}</TableCell>
                                                              <TableCell align="left"  size='small'  padding="none">{succ_count}</TableCell>
                                                              <TableCell align="left"  size='small'  padding="none">{ref_id}</TableCell>
                                                              <TableCell align="left"  size='small'  padding="none">{slot}</TableCell>
                                                              
                                                              {/* <TableCell align="left" size='small' padding="none">
                                                                  <Label color={ (SendStatus === 'Sent' && 'success') || 'error'} > {sentenceCase(SendStatus)} </Label>
                                                              </TableCell>     */}

                                                              
                                                              
                                                              <TableCell align="right" size='small' padding="none">
                                                                  <IconButton style={styles.button } iconStyle={styles.icon} color="inherit" onClick = { (evt) => handleOpenMenu (evt, ref_id) }>
                                                                      <Iconify icon={'eva:more-vertical-fill'}  />
                                                                  </IconButton>
                                                              </TableCell>
                                                          
                                                          </TableRow>
                                                        

                                                    ); // return (
                                            }) // filteredList.slice(page

                                        )  // (    filteredList.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((row, idx) => {

                                      : 
                                        
                                        // fStatus === 'Loading'?   <h1> Wait, Loading ... </h1> : <h1> Error has been encountered !!! </h1>
                                        // fStatus === 'Loading'? <div>  <h1 id='hprogress' ref={hprogress}> {`Waiting ... ${fetchProgressValue}%`} </h1>  <progress value={ fetchProgressValue } max="100" >  </progress>  </div>: <h1> Error has been encountered !!! </h1>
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
          
          

          {/* <Popover
              open =            {Boolean(open)}
              anchorEl =        {open}
              onClose =         {handleCloseMenu} */}
        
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
                                              setProfile( (prev) => ({...prev, Mode: 'EditRecord',  dataProfile: {...prev.dataProfile, imsi: open.id}  }) );
                                              
                                              setOpen ({selected: null, id: ''});
                                            }
                                  } 
                >
                    <Iconify icon={'eva:edit-fill'} sx={{ mr: 2 }} /> { `Edit ${open.id}` }
                </MenuItem>

                <MenuItem sx={{ color: 'error.main' }}  
                          onClick={ () => { 
                                        // setProfile( (prev) => ({...prev, Mode: 'DeleteRecord',  dataProfile: {...prev.dataProfile, imsi: open.id}  }) ) 
                                        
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

     </main>

     


  );
}





export default SMSOutbox;


