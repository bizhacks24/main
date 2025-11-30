import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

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
  ListItemText
} from '@mui/material';

import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import Box from '@mui/material/Box';
import PendingIcon from '@mui/icons-material/HourglassEmpty';
import { green, red, grey,deepOrange } from '@mui/material/colors';

import {fetchLeaves} from '../../features/hr/leavesSlice';
import {getCurrentMonthRange } from '../../api/functions';


const LeavesRequestPopup = ({data, isOpen, onClose }) => {
  
      const dispatch = useDispatch();
      
      let [lstLeaves, setLstLeaves] = React.useState([]);
      
      useEffect(() => {
        const handleEsc = (e) => {
          if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleEsc);
        return () => window.removeEventListener('keydown', handleEsc);
      }, [onClose]);

      
      // Fetch Leaves Application Statuses
      useEffect(() => {
        dispatch(fetchLeaves({
                        EmployeeID: data.eProfile.EmployeeID,
                        DateRange	: getCurrentMonthRange(),	
                        UserRecordLevelRights: [],
            }))
        .unwrap()
        .then(data => {
            console.log('fetchLeaves fetched:', data);		
            setLstLeaves(data)  
          })
        .catch(error => {
            console.error('Error fetching leaves applications:', error);
          })
        }, [dispatch, data]);




  
  
  return (

      <Dialog open={isOpen} onClose={onClose} fullWidth maxWidth="sm">
        <DialogTitle>📄 Leave Requests</DialogTitle>

        <DialogContent dividers>
          <Typography variant="h6" gutterBottom>
            🗂️ Latest Leave Applications
          </Typography>
          {lstLeaves.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
               No leave requests available.
            </Typography>
          ) : (
            <List dense>
              {lstLeaves.map((leave, index) => {
                const status = leave.IsApprovedLeave
                               ? 'Approved'
                               : leave.IsDisapprovedLeave
                                    ? 'Disapproved'
                                    : 'Pending';

                const statusIcon = leave.IsApprovedLeave ? (
                  <CheckCircleIcon sx={{ color: green[500], mr: 2 }} />
                ) : leave.IsDisapprovedLeave ? (
                  <CancelIcon sx={{ color: red[500], mr: 2 }} />
                ) : (
                  <HourglassEmptyIcon sx={{ color: deepOrange[500], mr: 2 }} />

                );

                return (
                  <ListItem key={index} alignItems="flex-start">
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      {statusIcon}
                      <ListItemText
                        primary={`${leave.LVType} - ${leave.LVDesc}`}
                        secondary={`Dates: ${leave.LDFrom} • Status: ${status}`}
                      />
                    </Box>
                  </ListItem>
                );
              })}
            </List>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={onClose} variant="contained" color="primary">
            Close
          </Button>
        </DialogActions>
      </Dialog>
    );

}


export default LeavesRequestPopup;
