import { useState, useEffect, useRef, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { Helmet } from 'react-helmet-async';
import { filter } from 'lodash';
import { sentenceCase } from 'change-case';


import swAlert from 'sweetalert2';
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


import Leave from './Leave';
import { data, allLeaves, fetchLeaves, fetchStatus, doFetch, deleteRecord} from '../../features/hr/leavesSlice';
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
                       { id: '',                  label: 'No.s',                alignRight: false },
                       { id: 'LeaveID',           label: 'LeaveID',             alignRight: false },
                       { id: 'EntryDate',         label: 'EntryDate',           alignRight: false },
                       { id: 'EmployeeID',        label: 'EmployeeID',          alignRight: false },
                       { id: 'LDFrom',            label: 'LDFrom',              alignRight: false },
                       { id: 'LDTo',              label: 'LDTo',                alignRight: false },
                       { id: 'TimeIn',            label: 'TimeIn',              alignRight: false },
                       { id: 'TimeOut',           label: 'TimeOut',             alignRight: false },
                       { id: 'CntLVas',           label: 'CntLVas',             alignRight: false },
                       { id: 'LvWPay',            label: 'LvWPay',              alignRight: false },
                       { id: 'LvWoPay',           label: 'LvWoPay',             alignRight: false },
                       { id: 'LVType',            label: 'Type',                alignRight: false },
                       { id: 'Reason',            label: 'Reason',              alignRight: false },
                       { id: 'IsApprovedLeave',   label: 'Is Approved-Leave',     alignRight: false },
                       { id: 'PreparedBy',        label: 'PreparedBy',          alignRight: false },
                       { id: 'CheckedBy',         label: 'CheckedBy',           alignRight: false },
                       { id: 'ApprovedBy',        label: 'ApprovedBy',          alignRight: false },
                       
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

 
const Leaves = ({eProfile}) =>  {
   
      const dispatch = useDispatch();
      const hprogress = useRef();

     // alert(`eProfile" ${JSON.stringify(eProfile)}`)
      
      const [CurEmpID, setCurEmpID] = useState();

      // const dataProfile =  {...data, ...eProfile, EmployeeID: eProfile?.EmployeeID || ""};
      const dataProfile = useMemo(() => ({
              ...data,
              ...eProfile,
              EmployeeID: eProfile?.EmployeeID || "",
      }), [eProfile]);

      const [Profile, setProfile] = useState( ()=> ({Mode: '', dataProfile}));

      // alert (`Leaves::Profile ${JSON.stringify(Profile)}`)

      const [open, setOpen] = useState({selected: null, id: ''}); 
      
      const [page, setPage] = useState(0);

      const [order, setOrder] = useState('asc');

      const [selected, setSelected] = useState([]);

      const [orderBy, setOrderBy] = useState('ID');

      const [filterName, setFilterName] = useState('');

      const [rowsPerPage, setRowsPerPage] = useState(25);

      const [fetchProgressValue, setfetchProgressValue]  = useState (0);
     
      
      useEffect ( () => {
          dispatch(doFetch('Idle'))
      }, [Profile, dispatch])  

      const fStatus  = useSelector (fetchStatus);

  
      const {UserRecordLevelRights}  = useSelector (userAuthData);
  
  
      useEffect ( () => {
  
                if (fStatus === 'Idle') {
                    dispatch (fetchLeaves( {EmployeeID: eProfile.EmployeeID, DateRange: "", UserRecordLevelRights, setfetchProgressValue} ) );
                } 
      }, [fStatus, allLeaves, UserRecordLevelRights, dispatch])  // }, [fStatus, Status, dispatch]) 

     


      const List  =  useSelector (allLeaves); 
  
      useEffect(() => {
            console.log('Leaves:: Redux List length', List?.length);
      }, [List]);

      const handleOpenMenu = (evt, ID) => setOpen({selected: evt.currentTarget, id: ID});
      const handleCloseMenu = () => setOpen({selected: null, id: ''});
      
     
      

      const handleRequestSort = (event, property) => {
            
            const isAsc = orderBy === property && order === 'asc';
            
            setOrder(isAsc ? 'desc' : 'asc');
            setOrderBy(property);

      };

      const handleSelectAllClick = (event) => {
         
            if (event.target.checked) {
                const newSelecteds = List.map((n) => n.LeaveID);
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
            Profile.Mode === 'AddNewRecord' &&  <Leave UserRecordLevelRights={UserRecordLevelRights} List={List} data={Profile} setData = { (prev) => setProfile({...prev, Mode: '', dataProfile: {...data} } )  } /> 
        }
        
        {                                             
            Profile.Mode === 'EditRecord' &&  <Leave List={ List.map(lst => lst).filter( (ls) => ls.EmployeeID===CurEmpID) } data={Profile} setData = { (prev) => setProfile({...prev, Mode: ''} )  } UserRecordLevelRights={UserRecordLevelRights}  /> 
        }
          
        
        <Helmet>
          <title> Leaves </title>
        </Helmet>

        <Container 
              // sx={{ minWidth: '95%', height: '55vh', border: 0, borderColor: 'red'}}  
              // sx={{
              //     width: '100%',
              //     maxWidth: '95vw',
              //     minHeight: '93vh',
              //     padding: 2,
              //     boxSizing: 'border-box',
              //     overflow: 'auto',
              //     backgroundColor: 'rgba(255, 255, 255, 0.5)',  // 50% opacity

              //     // backgroundColor: 'rgba(255, 255, 255, 0.85)', // translucent white
              //     borderRadius: '20px',
              //     boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
              //     backdropFilter: 'blur(4px)', // optional: mimics glass effect

              //     WebkitBackdropFilter: 'blur(4px)',

              //     // Prevent scrollbar from sitting flush with rounded edges
              //     paddingRight: '10px', // Adds room between scrollbar and container edge
              //     paddingTop: '8px',    // Prevents thumb from touching rounded top
              //     paddingBottom: '20px',

              //     // Smooth scrollable area
              //     '&::-webkit-scrollbar': {
              //       width: '12px',
              //     },
              //     '&::-webkit-scrollbar-track': {
              //       background: 'transparent',
              //       marginTop: '12px',    // Pushes track down to expose top radius
              //       marginBottom: '12px', // Exposes bottom radius too
              //       borderRadius: '10px',
              //     },
              //     '&::-webkit-scrollbar-thumb': {
              //       background: 'linear-gradient(145deg, rgba(255,255,255,0.4), rgba(160,160,160,0.5))',
              //       borderRadius: '10px',
              //       backdropFilter: 'blur(2px)',
              //       border: '1px solid rgba(255,255,255,0.6)',
              //       boxShadow: `
              //         inset 0 0 4px rgba(0,0,0,0.1),
              //         0 1px 1px rgba(255,255,255,0.6)
              //       `,
              //     },
              //     '&::-webkit-scrollbar-thumb:hover': {
              //       background: 'linear-gradient(145deg, rgba(200,200,200,0.5), rgba(150,150,150,0.5))',
              //     },

                  
              //   }}

                  
        >
        
          <Stack direction="row" alignItems="center" justifyContent="space-between" mt={2                                                     } mb={3}>
            
                <Typography variant="h4" gutterBottom sx={{ color: 'darkblue' }}>
                      Leaves
                </Typography>

                <Button variant="contained" startIcon={<Iconify icon="eva:plus-fill" />} color='secondary' onClick={ () =>  setProfile( {Mode: 'AddNewRecord', dataProfile }) }>
                     New Leave
                </Button>
            
          </Stack>

          {/* <Card sx={{ minWidth: '95%', minHeight: '10%' }}> */}
          <Card 
                  // sx={{
                  //       width: '100%',           // fills the width of its parent
                  //       minHeight: '100%',          // fills the height of its parent
                  //       maxWidth: '100vw',       // prevents overflow on very wide screens
                  //       maxHeight: '100vh',      // prevents stretching too far vertically
                  //       boxSizing: 'border-box',
                  //       overflow: 'auto',        // allows content inside to scroll if needed
                  //       padding: 2,              // optional: internal spacing
                  //       display: 'flex',         // optional: use flexbox if you’re aligning content inside
                  //       flexDirection: 'column', // align content vertically
                  //       borderRadius: '15px',
                  //     }}
          >

            

                 <MasterListToolbar lsType="Leaves" list={selected} numSelected = {selected.length} filterName = {filterName} onFilterName = { handleFilterByName } />

                 <span style={{ display: 'block', height: '25px' }}></span>

                  {/* <Scrollbar> */}
                          
                          {/* <TableContainer component = {Paper} style={{ height: '55vh', maxBodyHeight: '600px',   }} sx={{ border: 0,  maxWidth: '100%', overflow: 'scroll', 'flex-grow': 0, }} > */}
                          <TableContainer component = {Paper} 
                          
                            // style={{ minHeight: '100%', maxBodyHeight: '600px',   }} 
                            // sx={{ border: 0,  maxWidth: '100%', overflow: 'vscroll', }} 
                            style={{ height: '55vh', maxBodyHeight: '600px',   }} sx={{ border: 0,  maxWidth: '100%', overflow: 'vscroll', }} 
                            // sx={{
                            //       width: '100%',
                            //       minHeight: '100%',
                            //       maxHeight: '100%',
                            //       overflow: 'auto',
                                  
                            //       border: '3px Outset',
                            //       borderColor: 'divider',       // Uses MUI theme's divider color
                            //       borderRadius: '10px',          // Optional: smooth corners
                            //       padding: 1,
                            //       boxSizing: 'border-box',
                            //       backgroundColor: '#f9f9f9', // Light background for contrast

                                  // WebKit 3D Scrollbar Styling
//    '&::-webkit-scrollbar': {
//       width: '12px',
//       height: '12px',
//     },
//     '&::-webkit-scrollbar-track': {
//       background: 'linear-gradient(to bottom, #cfd8dc, #eceff1)',
//       borderRadius: '10px',
//       boxShadow: 'inset 1px 1px 2px rgba(255,255,255,0.5), inset -1px -1px 2px rgba(0,0,0,0.05)',
//     },
//     '&::-webkit-scrollbar-thumb': {
//       background: 'linear-gradient(145deg, rgba(255,255,255,0.4), rgba(160,160,160,0.5))',
//       borderRadius: '10px',
//       backdropFilter: 'blur(2px)',
//       border: '1px solid rgba(255,255,255,0.7)',
//       boxShadow: 'inset 0 0 4px rgba(0,0,0,0.1), 0 1px 1px rgba(255,255,255,0.6)',
//     },
//     '&::-webkit-scrollbar-thumb:hover': {
//       background: 'linear-gradient(145deg, rgba(200,200,200,0.5), rgba(150,150,150,0.5))',
//     },

//     '&::-webkit-scrollbar-thumb': {
//   background: 'linear-gradient(145deg, rgba(255,255,255,0.4), rgba(160,160,160,0.5))',
//   borderRadius: '10px',
//   backdropFilter: 'blur(2px)',
//   border: '1px solid rgba(255,255,255,0.7)',
//   boxShadow: `
//     inset 0 0 4px rgba(0,0,0,0.1),     /* depth inside */
//     0 1px 1px rgba(255,255,255,0.6)    /* light edge glow */
//   `,
// },
// '&::-webkit-scrollbar-thumb:hover': {
//   background: 'linear-gradient(145deg, rgba(200,200,200,0.5), rgba(150,150,150,0.5))',
// }



                                
                            
                          >

                          
                          
                          {/* <TableContainer component = {Paper} style={{ height: '10%'  }} sx={{ border: 0,  maxWidth: '100%', maxBodyHeight: 80, }} > */}
                          

                              {/* <Table stickyHeader aria-label="sticky table" style={{ height: '10%', maxBodyHeight: 80,  }} sx={{ border: 0,  maxWidth: '100%',  }} > */}
                             {/* // <Table stickyHeader aria-label="sticky table"  sx={{ maxWidth: '100%', minHeight: '2965px',  border: 2,  }} > */}
                              <Table stickyHeader aria-label="sticky table"   
                                  
                            
                              >
                                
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
                                        // fStatus === 'Succeeded'?

                                            // ( 
                                              filteredList.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((row, idx) => {
                                              

                                                      const {LeaveID, EntryDate, EmployeeID, LDFrom, LDTo,  TimeIn, TimeOut, CntLVas, LvWPay, LvWoPay, Type, Reason, PreparedBy, CheckedBy, ApprovedBy,  IsApprovedLeave  } = row;
                                                      const selectedRecord = selected.indexOf(LeaveID) !== -1;



                                                      return (
                                                      
                                                            <TableRow hover key={LeaveID || `${EmployeeID}-${Math.random()}`} 
                                                                      tabIndex={-1} role="checkbox" selected={selectedRecord} style={{cursor: 'pointer'}}
                                                                        onClick = { () => setCurEmpID(EmployeeID) } 
                                                                  onDoubleClick = { () => setProfile( (prev) => ({...prev, Mode: 'EditRecord',  dataProfile: {...prev.dataProfile, LeaveID, EmployeeID}  }) ) }
                                                            >
                                                          
                                                                <TableCell padding="checkbox" size='small'>
                                                                    <Checkbox checked={selectedRecord} onChange={(event) => handleClick(event, LeaveID)} />
                                                                </TableCell>

                                                                <TableCell align="left"  size='small'  padding="none"> { idx+1 } </TableCell>


                                                                <TableCell component="th" scope="row" padding="none"  size='small' >
                                                                    <Stack direction="row" alignItems="center" spacing={1}>
                                                                        {/* <Avatar alt={ID} src={avatarUrl} /> */}
                                                                        <Typography variant="subtitle2" noWrap>
                                                                            {LeaveID}
                                                                        </Typography>
                                                                    </Stack>
                                                                </TableCell>

                                                                
                                                                <TableCell align="left"  size='small' padding="none"> { moment(EntryDate).format('MM/DD/YYYY') } </TableCell>
                                                                <TableCell align="left"  size='small' padding="none"> { EmployeeID } </TableCell>

                                                                <TableCell align="left"  size='small' padding="none"> { moment(LDFrom).format('MM/DD/YYYY') } </TableCell>
                                                                <TableCell align="left"  size='small' padding="none"> { moment(LDTo).format('MM/DD/YYYY') } </TableCell>
                                                                <TableCell align="left"  size='small' padding="none"> { TimeIn !== null? moment(TimeIn).format('MM/DD/YYYY HH:NN'): '--' } </TableCell>
                                                                <TableCell align="left"  size='small' padding="none"> { TimeOut !== null? moment(TimeOut).format('MM/DD/YYYY HH:NN'): '--'} </TableCell>
                                                                <TableCell align="left"  size='small' padding="none"> { CntLVas } </TableCell>

                                                                <TableCell align="left" size='small' padding="none">
                                                                    <Label color={ (LvWPay === 1 && 'success') || 'error'} > {sentenceCase( LvWPay === 1? 'Yes' : 'No')} </Label>
                                                                </TableCell>    
                                                                <TableCell align="left" size='small' padding="none">
                                                                    <Label color={ (LvWoPay === 1 && 'success') || 'error'} > {sentenceCase( LvWoPay === 1? 'Yes' : 'No')} </Label>
                                                                </TableCell>    

                                                                <TableCell align="left"  size='small' padding="none"> { Type } </TableCell>  
                                                                <TableCell align="left"  size='small' padding="none"> { Reason } </TableCell>  

                                                                <TableCell align="left" size='small' padding="none">
                                                                  <Label color={ (IsApprovedLeave === 1 && 'success') || 'error'} > {sentenceCase( IsApprovedLeave === 1? 'Yes' : 'No')} </Label>
                                                                </TableCell> 
                                                                
                                                                <TableCell align="left"  size='small' padding="none"> { PreparedBy } </TableCell>  
                                                                <TableCell align="left"  size='small' padding="none"> { CheckedBy } </TableCell>  
                                                                <TableCell align="left"  size='small' padding="none"> { ApprovedBy } </TableCell>  


                                                                {/* <TableCell align="left">{isVerified ? 'Yes' : 'No'}</TableCell> */}

                                                                
                                                                <TableCell align="right" size='small' padding="none">
                                                                    <IconButton style={styles.button } iconStyle={styles.icon} color="inherit" onClick = { (evt) => handleOpenMenu (evt, LeaveID) }>                                                                      
                                                                        <Iconify icon={'eva:more-vertical-fill'}  />
                                                                    </IconButton>
                                                                </TableCell>
                                                          
                                                          </TableRow>

                                                      ); // return (
                                          }) // filteredList.slice(page
                                          // ) :
                                          
                                          //   fStatus === 'Loading'? <div>  <h1 id='hprogress' ref={hprogress}> {`Waiting ... ${fetchProgressValue}%`} </h1>  <progress value={ fetchProgressValue } max="100" >  </progress>  </div> : <h1> {`Error has been encountered !!! ${fStatus}` } </h1> 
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

                {/* </Scrollbar> */}
                
                 <span style={{ display: 'block', height: '0.5em' }}></span>
                
                <TablePagination
                    rowsPerPageOptions = {[5, 10, 25, 50, 75, 100]}
                    component=           "div"
                    count=               {List.length}
                    rowsPerPage=         {rowsPerPage}
                    page=                {page}
                    onPageChange=        {handleChangePage}
                    onRowsPerPageChange= {handleChangeRowsPerPage}
                  
                    sx={{
                                  // width: '100%',
                                  // height: '100%',
                                  // maxHeight: '100%',
                                   overflow: 'hidden',
                                }} 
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
                                            setProfile( (prev) => ({...prev, Mode: 'EditRecord',  dataProfile: {...prev.dataProfile, LeaveID: open.id, EmployeeID: CurEmpID}  }) );
                                            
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
    </main>  

  );
}




export default Leaves;


