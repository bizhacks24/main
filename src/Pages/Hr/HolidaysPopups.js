// MemosNoticesPopup.jsx
import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import dayjs from 'dayjs';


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
  ListItemText, Box
} from '@mui/material';

import GavelIcon from '@mui/icons-material/Gavel';
import ReportProblemIcon from '@mui/icons-material/ReportProblem';
import BlockIcon from '@mui/icons-material/Block';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';


import {fetchHolidays} from '../../features/hr/holidaysSlice';
import {getCurrentMonthRange } from '../../api/functions';

const HolidaysPopup = ({data, type, isOpen, onClose }) => {
  
      const dispatch = useDispatch();
      
      let [Holidays, setHolidays] = React.useState([]);
      

      // Close on ESC key
      useEffect(() => {
        const escListener = (e) => {
          if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', escListener);
        return () => window.removeEventListener('keydown', escListener);
      }, [onClose]);


      // Fetch Holidays
      useEffect(() => {
          dispatch(fetchHolidays({
                              EmployeeID: data.eProfile.EmployeeID,
                              DateRange: getCurrentMonthRange(),
                              UserRecordLevelRights: [],
                              setfetchProgressValue: () => 100
          }))
          .unwrap()
          .then(data => {
              console.log('Holidays Fetched:', data);
              // alert('Fetched:\n' + JSON.stringify(data, null, 2));
 
              setHolidays(data);
            })
            .catch(error => {
              console.error('Error Fetching Holidays Applications:', error);
            });
        }, [dispatch, data, type]);

        
        



  return (

      <Dialog open={isOpen} onClose={onClose} fullWidth maxWidth="sm">
          
          <DialogTitle>📢 ${type} Holidays </DialogTitle>

          <DialogContent dividers>
            {
              type === 'All' &&  
                  <>
                      <Typography variant="h6" gutterBottom>📝 Recent Memos</Typography>
                      
                      <List dense>
                        {memos.length === 0 && <Typography variant="body2">No memos available.</Typography>}
                        {memos.map((memo, index) => (
                          <ListItem key={index}>
                            <ListItemText
                              primary={memo.title}
                              secondary={`To: ${memo.target}`}
                            />
                          </ListItem>
                        ))}
                      </List>

                      <Divider sx={{ my: 2 }} />
                  </> 
            }     

              <Typography variant="h6" gutterBottom>
                  <GavelIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                         {type === "All"? "Warnings / Suspensions": type }
                </Typography>
              
              
              <List dense>

                { warningSuspensions.length === 0 && <Typography variant="body2">No { type === "All"? "warnings/suspensions": type }.</Typography>}
                
                { warningSuspensions.map((warnings, index) => (
                  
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
                        primary=  {type === "All"? warnings.WSName: "" }
                        secondary={
                                    <>
                                        <Typography component="span" variant="body5" color="text.secondary">
                                          TransID: {warnings.RecID}
                                        </Typography>
                                        <br />
                                        <Typography component="span" variant="body4" color="text.primary">
                                          Date Range: {
                                                        warnings.LDFrom
                                                          ? `${dayjs(warnings.LDFrom).format('DD MMM YYYY')} - ${dayjs(warnings.LDTo).format('DD MMM YYYY')}`
                                                          : 'N/A'
                                                      }
                                        </Typography>
                                        <br />
                                        <Typography component="span" variant="body5" color="text.secondary">
                                          Remarks: {warnings.Remarks}
                                        </Typography>
                                    </>
                                  }

                      />
                    </ListItem>
                ))}

              </List>


            {
             
             type === 'All' &&  
                <>
                    <Divider sx={{ my: 2 }} />

                    <Typography variant="h6" gutterBottom>📌 Other Notices</Typography>
                    
                    <List dense>
                      {sampleNotices.length === 0 && <Typography variant="body2">No notices available.</Typography>}
                      {sampleNotices.map((notice, index) => (
                        <ListItem key={index}>
                          <ListItemText
                            primary={notice.WSTypeID}
                            secondary={`Department: ${notice.department}`}
                          />
                        </ListItem>
                      ))}
                    </List>
                </>
           }

          
          </DialogContent>

          <DialogActions>
              <Button onClick={onClose} variant="contained" color="primary">
                Close
              </Button>
          </DialogActions>

      </Dialog>
  );

};


export default HolidaysPopup;
