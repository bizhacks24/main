import React, { useEffect } from 'react';
import { useDispatch, useSelector, shallowEqual } from 'react-redux';

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Divider,
  List,
  ListItem,
  ListItemText,
  Box
} from '@mui/material';

import dayjs from 'dayjs';  

import {fetchOTAuthorizationByProfile} from '../../features/tms/otAuthorizationsSlice';
import {getCurrentMonthRange } from '../../api/functions';


const OvertimeRequestPopup = ({ isOpen, data, onClose }) => {
  
     const dispatch = useDispatch();
     const [OvertimeRequestsStd, setOvertimeRequestsStd] = React.useState([]);
     const [OvertimeRequestsAdv, setOvertimeRequestsAdv] = React.useState([]);

    
     useEffect(() => {
          const handleEsc = (e) => {
            if (e.key === 'Escape') onClose();
          };
          window.addEventListener('keydown', handleEsc);
          return () => window.removeEventListener('keydown', handleEsc);
     }, [onClose]);

    // Fetch Overtime Application Statuses
      useEffect(() => {
            dispatch(fetchOTAuthorizationByProfile({
                            EmployeeID: data.eProfile.EmployeeID,
                            DateRange	: getCurrentMonthRange(),	
                            UserRecordLevelRights: [],
                  }))
            .unwrap()
            .then(data => {
                console.log('fetchOvertimeApplication  fetched:', data);		
                
                // alert('Fetched:\n' + JSON.stringify(data,  null, 2));
                // Set the fetched overtime requests

                  setOvertimeRequestsStd(data.filter(item => {
                                  return item.Type === 'OTStandard' 
                              }));

                  setOvertimeRequestsAdv(data.filter(item => {
                                  return item.Type === 'OTAdvanced' 
                              }));           

            })
            .catch(error => {
                console.error('Error fetching overtime applications:', error);
            })

        }, [dispatch, data]);


  return (
          <Dialog open={isOpen} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>⏱️ Overtime Requests </DialogTitle>

            <DialogContent dividers>
              
              <Typography variant="h6" gutterBottom>⏰ Advanced / Early Overtime</Typography>
              
              <List dense>

                { OvertimeRequestsAdv.length === 0 && <Typography variant="body2">No Advanced/Early Overtime.</Typography>}
                
                { OvertimeRequestsAdv.map((ots, index) => (
                  
                  <ListItem key={index}>
                     <Box
                        sx={{
                          minWidth: 32,
                          height: 32,
                          bgcolor: 'primary.main',
                          color: 'white',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 'bold',
                          mr: 2,
                          fontSize: 14,
                        }}
                      >
                        {index + 1}
                      </Box>

                      <ListItemText
                        // primary=  "Standard Overtime"
                        secondary={
                                    <>
                                        <Typography component="span" variant="body5" color="text.secondary">
                                          TransID: {ots.OTcode}
                                        </Typography>
                                        <br />
                                        <Typography component="span" variant="body4" color="text.primary">
                                          Date Range: {
                                                        ots.DateFrom
                                                          ? `${dayjs(ots.DateFrom).format('MM/DD/YYYY')} - ${dayjs(ots.DateTo).format('MM/DD/YYYY')}`
                                                          : 'N/A'
                                                      }
                                        </Typography>
                                        <br />
                                        <Typography component="span" variant="body4" color="text.primary">
                                          Time Range: {  // ? `${dayjs(ots.TimeBegin).format('MM/DD/YYYY hh:mm A')} - ${dayjs(ots.TimeEnd).format('MM/DD/YYYY hh:mm A')}`
                                                        ots.TimeBegin
                                                          ? `${ots.TimeBegin} - ${ots.TimeEnd}`
                                                          : 'N/A'
                                                      }

                                        </Typography>
                                        <br />
                                        <Typography component="span" variant="body5" color="text.secondary">
                                          Reason: {ots.Reason}
                                        </Typography>
                                    </>
                                  }

                      />
                    </ListItem>
                ))}

              </List>

              <Divider sx={{ my: 2 }} />
              
              <Typography variant="h6" gutterBottom>📅 Standard Overtime</Typography>
              
              <List dense>

                { OvertimeRequestsStd.length === 0 && <Typography variant="body2">No Standard Overtime.</Typography>}
                
                { OvertimeRequestsStd.map((ots, index) => (
                  
                  <ListItem key={index}>
                     <Box
                        sx={{
                          minWidth: 32,
                          height: 32,
                          bgcolor: 'primary.main',
                          color: 'white',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 'bold',
                          mr: 2,
                          fontSize: 14,
                        }}
                      >
                        {index + 1}
                      </Box>

                      <ListItemText
                        // primary=  "Standard Overtime"
                        secondary={
                                    <>
                                        <Typography component="span" variant="body5" color="text.secondary">
                                          TransID: {ots.OTcode}
                                        </Typography>
                                        <br />
                                        <Typography component="span" variant="body4" color="text.primary">
                                          Date Range: {
                                                        ots.DateFrom
                                                          ? `${dayjs(ots.DateFrom).format('MM/DD/YYYY')} - ${dayjs(ots.DateTo).format('MM/DD/YYYY')}`
                                                          : 'N/A'
                                                      }
                                        </Typography>
                                         <br />
                                        <Typography component="span" variant="body4" color="text.primary">
                                          Time Range: {
                                                        ots.TimeBegin
                                                          ? `${ots.TimeBegin} - ${ots.TimeEnd}`
                                                          : 'N/A'
                                                      }
                                        </Typography>
                                        <br />
                                        <Typography component="span" variant="body5" color="text.secondary">
                                          Reason: {ots.Reason}
                                        </Typography>
                                    </>
                                  }

                      />
                    </ListItem>
                ))}

              </List>


              


            </DialogContent>




            <DialogActions>
              <Button onClick={onClose} variant="contained" color="primary">
                Close
              </Button>
            </DialogActions>
          </Dialog>
  );

};

export default OvertimeRequestPopup;
