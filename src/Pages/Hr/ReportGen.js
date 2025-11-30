import React, { useState, useEffect, useMemo, useRef } from "react";
import { useDispatch, useSelector, shallowEqual } from 'react-redux';

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  TextField,
} from "@mui/material";


import moment from 'moment';
import { retrieveInboxRecords, retrieveOutboxRecords } from '../../features/sms/smsSlice';

import {PdfReport} from '../../api/generatePdf';
import ReportGenerator from '../../api/reportGenerator';
import PdfReportModal from '../../api/pdfReportModal'; // Ensure correct path to PdfReportModal
import {exportExcel} from '../../api/functions'; // Ensure correct path to PdfReportModal


const onPreview = (smsInbox) => {
      
    // Retrieve Inbox Records
    // alert(`inbox: ${JSON.stringify(smsInbox)}`  )
    // PdfReport(smsInbox);
     return < PdfReport fields={smsInbox} />;

}



const ReportGen = ({ isOpen, onClose }) => {

    const dispatch = useDispatch();
    const popupRef = useRef(null);

    const [exportProgress, setExportProgress] = useState(null);
    
    const [isShowRpt, setShowRpt] = useState(false);   
    const [reportType, setReportType] = useState("inbox");
    const [startPort, setStartPort] = useState("0");
    const [endPort, setEndPort] = useState("31");
    const [startDate, setStartDate] = useState(new Date().toISOString().split("T")[0]);   // Current Date
    const [endDate, setEndDate] = useState(new Date().toISOString().split("T")[0]);       // Current Date     
    


    const [smsInbox, setSmsInbox] = useState([]);
    const [smsOutbox, setSmsOutbox] = useState([]);

    // const smsInbox = useSelector(dbList, shallowEqual);

    // Generate Port List (0 to 31)
    const portOptions = Array.from({ length: 32 }, (_, i) => String(i));
    
    const closePopup = () => {
        onClose(false)
    };


    useEffect(() => {
        const handleEsc = (evt) => {
          if (isOpen && evt.key === 'Escape') {
            closePopup();
          }
        };
    
        window.addEventListener('keydown', handleEsc);
    
        return () => {
          window.removeEventListener('keydown', handleEsc);
        };
      }, [isOpen]); // Add `isOpen` dependency to run the effect when popup is opened


    return (
        <> 
               
            {
                    
                (isShowRpt && smsInbox?.length) 
                ?  
                
                        <PdfReportModal
                                        open={isShowRpt}
                                        onClose={() => setShowRpt(false)}
                                        headers={{...smsInbox[0]}}
                                        rows={smsInbox}
                                    />
                :                 
                    
                    (
                        <Dialog  open={isOpen} onClose={onClose} fullWidth maxWidth="sm">
                        
                            {isShowRpt && <ReportGenerator fields={smsInbox} />}

                            <DialogTitle>Report Generator</DialogTitle>
                            
                            <DialogContent dividers>
                                {/* Report Type Selection */}
                                <FormControl fullWidth margin="dense">
                                    <InputLabel>Type of Report</InputLabel>
                                    <Select value={reportType} onChange={(e) => setReportType(e.target.value)}>
                                        <MenuItem value="inbox">Inbox</MenuItem>
                                        <MenuItem value="outbox">Outbox</MenuItem>
                                    </Select>
                                </FormControl>

                                {/* Port Range Selection */}
                                <FormControl fullWidth margin="dense">
                                    <InputLabel>Start Port</InputLabel>
                                    <Select value={startPort} onChange={(e) => setStartPort(e.target.value)}>
                                        {portOptions.map((port) => (
                                        <MenuItem key={port} value={port}>
                                            PORT {port}
                                        </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>

                                <FormControl fullWidth margin="dense">
                                    <InputLabel>End Port</InputLabel>
                                    <Select value={endPort} onChange={(e) => setEndPort(e.target.value)}>
                                        {portOptions.map((port) => (
                                        <MenuItem key={port} value={port}>
                                            PORT {port}
                                        </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>

                                {/* Date Range Selection */}
                                <TextField
                                    fullWidth
                                    margin="dense"
                                    label="Start Date"
                                    type="date"
                                    InputLabelProps={{ shrink: true }}
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                />
                                <TextField
                                    fullWidth
                                    margin="dense"
                                    label="End Date"
                                    type="date"
                                    InputLabelProps={{ shrink: true }}
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                />
                            </DialogContent>


                            {/* Action Buttons */}
                            <DialogActions>
                                    <Button
                                        onClick={async () => {
                                            
                                            try {
                                                
                                                const result = await dispatch(
                                                    reportType === "inbox" 
                                                          ? retrieveInboxRecords({payload: { reportType, startPort, endPort, startDate, endDate }})
                                                          : retrieveOutboxRecords({payload: { reportType, startPort, endPort, startDate, endDate }})
                                                );

                                                const stats = await exportExcel(
                                                    result.payload,
                                                    `${reportType}-Exported(${moment(startDate).format('MMDDYY')}-${moment(endDate).format('MMDDYY')})`,
                                                    setExportProgress // Pass the progress updater
                                                );

                                                if (stats) {
                                                    console.log('✅ Exported to Excel:', stats);
                                                } else {
                                                    console.warn('⚠️ Failed to export to Excel.');
                                                }

                                                setExportProgress(null); // Reset progress
                                            } catch (err) {
                                                console.warn('⚠️ Failed to export to Excel.', err);
                                                setExportProgress(null); // Reset progress
                                            }




                                        }}
                                        color="secondary"
                                    >
                                        {exportProgress !== null ? `(${exportProgress}%) Export To Excel` : 'Export To Excel'}

                                    </Button>

                                    <Button
                                        onClick={async () => {
                                            try {
                                                const result = await dispatch(
                                                    reportType === "inbox" 
                                                         ? retrieveInboxRecords({ payload: { reportType, startPort, endPort, startDate, endDate }} )
                                                         : retrieveOutboxRecords({ payload: { reportType, startPort, endPort, startDate, endDate }} )
                                                );
                                                console.log('result: ', result);

                                                if (result.payload && result.payload.length > 0) {
                                                    console.log('Fetched Result:', result);
                                                    
                                                    reportType === "inbox" && setSmsInbox(result.payload);
                                                    reportType === "outbox" && setSmsOutbox(result.payload);

                                                    setShowRpt(true);

                                                } else {
                                                    console.warn('⚠️ No records found.');
                                                }
                                            } catch (error) {
                                                console.error('❌ Unexpected ERROR:', error);
                                            }
                                        }}
                                        color="primary"
                                    >
                                        Preview

                                    </Button>

                                    <Button onClick={() => onClose(false)} color="secondary">
                                        Cancel
                                    </Button>

                           </DialogActions>
        


                        </Dialog>
                    )  
            }      
            
        </>
 
    );

};

export default ReportGen;
