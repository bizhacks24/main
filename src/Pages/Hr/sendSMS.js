// https://mui.com/material-ui/material-icons/
// import CommentIcon from '@mui/icons-material/Comment';
// import ScheduleSendIcon from '@mui/icons-material/ScheduleSend';



import React, {useState, useEffect, useMemo, useRef, forwardRef, useImperativeHandle} from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, Navigate, useRoutes, useLocation, Outlet, useNavigate} from 'react-router-dom'; 
import Axios from 'axios';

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

import {getXAuthData} from '../../api/global';


import { styled as styledX } from '@mui/material/styles';
import styled from '@emotion/styled'


import swAlert from 'sweetalert2';
import moment from 'moment';

import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import CloseIcon from '@mui/icons-material/Close';


// import { styled as styledMui } from '@mui/material/styles';
// import { tableCellClasses } from '@mui/material/TableCell';



import {TabContext, TabList,TabPanel} from '@mui/lab';
// import Stack from '@mui/material/Stack';


// import FavoriteIcon from '@mui/icons-material/Favorite' 
// import Typography from 'src/theme/overrides/Typography';
 

import Iconify from '../../components/iconify';

import { useForm, Form,
          TxtField, 
          CheckBox as CheckBox1,
          DatePicker, TimePicker,
          DateTimePicker, DateTimePickerStaticLandscape,
          Select, 
          RadioGroup
        } from '../../components/controls' 


// import PhotoX from "./Photo/Laura.jpg";  // launch-101.png
import {ModalDisplay} from '../../api/functions';



// import { data as dataProfile,  fetchProfile, otAuthorizationData, fetchOTAuthorizations, allOTAuthorizations, doFetch, fetchStatus, addNewRecord, editRecord,  
//          fetchOTs, details
//        } from '../../features/tms/otAuthorizationsSlice';

// import { allEmployees, fetchEmployees } from '../../features/hr/employeesSlice';
// import { fetchDepartments, allDepartments } from '../../features/hr/departmentsSlice';
// import {ReceiveIncomingSMS} from '../../server/serveSMS'


import UploadSMSCampaign from './UploadSMSCampaign'
import { PermPhoneMsgRounded } from '@mui/icons-material';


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

    
  
const ImportCSV = () => {

      

      // // Function to read CSV file and list data
      // fs.readFileSync('data.csv', 'utf8', (err, data) => {
            
      //       if (err) {
      //          console.error('Error reading the file:', err);
      //          return;
      //       }

      //       // Split the data by new lines to separate rows
      //       const rows = data.split('\n');

      //       // Map through rows and split by commas to separate columns
      //       rows.forEach((row, index) => {
            
      //           const columns = row.split(',');

      //            // Log each row's data
      //           if (index === 0) {
      //                 console.log(`Headers: ${columns}`);
      //           } else {
      //                console.log(`Row ${index}: ${columns}`);
      //           }
            
      //       });

      // });


}
    

 const csvToJson = (csvString) => {
      
      const rows = csvString.split("\n");
  
      const headers = rows[0].split(",");
  
      const jsonData = [];

      for (let i = 1; i < rows.length; i++) {
  
          const values = rows[i].split(",");
  
          const obj = {};
  
          for (let j = 0; j < headers.length; j++) {
  
              const key = headers[j].trim();
              const value = values[j].trim();
  
              obj[key] = value;
          }
  
          jsonData.push(obj);
      }
  
      return JSON.stringify(jsonData);
  }


//   const csvData = "name,age,city\nAlice,30,New York\nBob,25,London";
//   const jsonData = csvToJson(csvData);
//   console.log(jsonData); 




      //   // Start progress when the page loads
      //   window.onload = startProgress;
let eventSource; 

      // Function to listen to server-sent events and update the progress bar
function startProgress_OLD1210_2024() {
    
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

const SendSMSNow_BKOrig1118_2024 = async (Recipients, BlstMessage, isSendViaAPI) => {
      
      // const Recipients = document.getElementById('')
      // const BlstMsg = document.getElementById('Msg').value 
      
      // console.log(`SendSMSNow: Recipients ${JSON.stringify(Recipients)}`)
      // console.log(`SendSMSNow: BlstMessage(All String): ${JSON.stringify(BlstMessage)}`)

      
      // // Change cursor to hourglass
      // document.body.style.cursor = 'wait'; // Set cursor to hourglass

      
      let response = null;

      try {
            // VIA API
            if (isSendViaAPI) {
                  
                  const progressBar = document.getElementById('progbar');
                  const progressText = document.getElementById('lblProgbarText');

                  response = await Axios.post('/api-bernales-sms/send-sms-via-api', 
                        {Recipients, BlstMessage} ,
                        {onUploadProgress: (progressEvent) => {
                                            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                                            // setProgress(percentCompleted); // Update progress
                                            progressBar.value = percentCompleted;
                                            progressText.textContent = `${Math.round(percentCompleted)}% complete`;
                                          },
                        }                  

                  );
                  
                  console.log(`SendSMSNow: Has been successfully sent the message via API.`);

            } else {

                  // VIA SMPP
                  startProgress();
                  response = await Axios.post('/api-bernales-sms/send-sms', {Recipients, BlstMessage} );
                  console.log(`SendSMSNow: Has been successfully sent the message via SMPP.`);
            }
            
            
            // console.log(`SendSMSNow: Has been successfully sent the message : ${response.data}`);
            console.log(`SendSMSNow: Has been successfully sent the message.`);

            // alert ('The message has been sent with success!')
            // response.data && alert (`Message Status: ${JSON.stringify(response.data)}`)
            


      } catch (error) {
            
            console.error('Error sending SMS:', error);

      } finally {
            // Reset cursor back to default after the process is complete
             document.body.style.cursor = 'default'; // Revert cursor back to default
      }
      
}

const SendSMSNow_BKOrig1210_2024  = async (setSMSSend, Recipients, BlstMessage, isSendViaAPI, setProgressCtr, setShowProgressBar) => {
      
      // Select progress bar and label elements
      // let progressBar = document.getElementById('progbar');
      // let progressText = document.getElementById('lblProgbarText');
    
      // Initialize progress bar
      const initializeProgress = () => {

            // if (progressBar && progressText) {
            //       progressBar.style.display = 'block'; // Ensure the progress bar is visible
            //       progressText.style.display = 'block'; // Ensure the progress bar is visible
            //       progressBar.value = 0;
            //       progressText.textContent = '0% Complete';
                  setProgressCtr(0)
            // }
            
      };
    
      // Update progress bar
      const updateProgress = (percentCompleted) => {
            // alert(`percentCompleted : ${percentCompleted}`)
            // if (progressBar && progressText) {
                 // alert(`percentCompleted 11: ${percentCompleted}`)
                 // progressBar.value = percentCompleted;
                 //  progressText.textContent = `${percentCompleted}% Complete`;
                  setProgressCtr(percentCompleted)
            // }      
      };
    
      // Reset progress bar
      const resetProgress = () => {
            // if (progressBar && progressText) {
            //       progressBar.style.display = 'none'; // Hide the progress bar
            //       progressText.textContent = '';
            // }
            setProgressCtr(0)
      };
    
      // if (!(progressBar && progressText)) {setShowProgressBar(true)}
      setShowProgressBar(true)
      
      initializeProgress();

    
      let response = null;
    
      try {

        document.body.style.cursor = 'wait'; // Change cursor to hourglass
    
        // Determine API endpoint based on `isSendViaAPI`
        const endpoint = isSendViaAPI
                         ? '/api-bernales-sms/send-sms-via-api'
                         : '/api-bernales-sms/send-sms';
    
        // Send the request with Axios
        response = await Axios.post(
          endpoint,
          { Recipients, BlstMessage },
          {
            onUploadProgress: (progressEvent) => {
              if (progressEvent.total) {
                 const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                 updateProgress(percentCompleted);
              }
            },
          }
        );
    
            console.log('SMS sent successfully:', response.data);
            alert('The message has been sent successfully!');
            setSMSSend(false)
            

      } catch (error) {
            console.error('Error sending SMS:', error.response ? JSON.stringify(error.response.data) : error.message);
            alert(`Failed to send the message. Please try again. ${error.response ? JSON.stringify(error.response.data) : error.message}`);
      } finally {
            resetProgress();
            setShowProgressBar(false)
            document.body.style.cursor = 'default'; // Revert cursor back to default
      }

};
    


let eventLogs = [];

// Utility function to manage cursor
const setCursor = (style) => {
    document.body.style.cursor = style || 'default';
};

// Start listening to server-sent events for progress updates
// const startProgress_old = (setProgressCtr, setShowProgressBar) => {
     
//     const progressBar = document.getElementById('progbar');
//     const progressText = document.getElementById('lblProgbarText');

//     const logContainer = document.getElementById('log-container');
    


//     if (eventSource) {
//         eventSource.close();
//         eventSource = null;
//     }

    
//     eventSource = new EventSource('/api-bernales-sms/progress');
  
     
//      eventSource.onopen = () => {
//         console.log('%c' + 'Connection to server established.', 'color: green; font-weight: bold;');
//      };


     
  
//       eventSource.onmessage = (event) => {
         
//            //  alert(`eventSource onmessage:${JSON.stringify(event)}`)
//             try {

//                   console.log('%c' + 'eventSource onmessage', 'color: green; font-weight: bold;');
                 
//                   const data = JSON.parse(event.data);

//                   if (data.type === 'Heartbeat') {
//                         eventLogs.push("...")  
//                   }

//                   if (data.type === 'log') {
                        
//                         // alert (`data.message ${data.message}`)
//                         console.log(`Log: ${data.message}`);
                        
                        
//                         // const logItem = document.createElement('div');
                        
//                         // logItem.textContent = logItem.textContent + data.message + '\n';
//                         eventLogs.push(data.message) 
//                         const logItem = document.createElement('div'); 
//                         logItem.textContent = eventLogs.join("\n")  //  data.message
//                         logContainer.appendChild(logItem);          // Append log to UI
                        
//                         progressText.textContent = `${Math.round(parseFloat(data.progressInPercent))}% complete`;  // progressText.textContent = `${Math.round(parseFloat(data.message))}% complete`;

//                   } else if (data.type === 'progress') {
                        
//                         eventLogs.push(data.message)  
                        
//                         const logItem = document.createElement('div'); 
//                         logItem.textContent = eventLogs.join("\n")  //  data.message
//                         logContainer.appendChild(logItem);          // Append log to UI


//                         const progress = Math.round(parseFloat(data.progressInPercent)); // parseFloat(data.message);
//                         progressBar.value = progress;
//                         progressText.textContent = `${progress}% complete`;
//                   }




//                   if (data.type === 'progress' && data.message === 'complete') {
//                         setProgressCtr(100);
//                         setCursor('default');

//                         eventLogs.push(data.message)  
//                         logItem.textContent = eventLogs.join("\n")  //  data.message

//                         swAlert.fire({
//                         title: 'Send SMS',
//                         text: 'Send Complete!',
//                         icon: 'info',
//                         confirmButtonText: 'OK',
//                         customClass: { container: 'my-swal' },
//                         });

//                         eventSource.close();

//                   } else if (data.type === 'progress' && data.message === 'error') {
//                         setProgressCtr(0);

//                         eventLogs.push(data.message)  
//                         logItem.textContent = eventLogs.join("\n")  //  data.message
                        
//                         swAlert.fire({
//                         title: 'Error',
//                         text: 'An error occurred during message sending.',
//                         icon: 'error',
//                         confirmButtonText: 'Retry',
//                         customClass: { container: 'my-swal' },
//                         });
//                         eventSource.close();

//                   } else {
//                         eventLogs.push(data.message)  
//                         logItem.textContent = eventLogs.join("\n")  //  data.message
                        
//                         setCursor('wait');
//                         setProgressCtr(Math.round(parseFloat(data.progressInPercent)));
//                   }

//             }  catch (error) {
//                   console.error('Error parsing message:', error);
//             }

//     };

//     eventSource.onerror = (event) => {
//         console.error('EventSource failed:', event);
//         setProgressCtr(0);
//         swAlert.fire({
//             title: 'Error',
//             text: 'Error connecting to server for progress updates.',
//             icon: 'error',
//             customClass: { container: 'my-swal' },
//         });
//         eventSource.close();
//     };
    
// };

// Create a new style element for customizing the scrollbar and setting up scrolling behavior
const style = document.createElement('style');

style.innerHTML = `
                        #log-container {
                              width: 100%; /* Full width */
                              height: 500px; /* Set height for scrolling */
                              overflow: auto; /* Enable scrolling if content overflows */
                              padding: 8px; /* Padding for readability */
                              background-color: black; /* Dark background for logs */
                              color: lightgreen; /* Light green text for better visibility */
                              font-family: monospace; /* Monospace font for log readability */
                        }

                        /* Custom scrollbar styles */
                        #log-container::-webkit-scrollbar {
                              width: 8px; /* Thin scrollbar */
                              height: 8px; /* Horizontal scrollbar height */
                        }

                        #log-container::-webkit-scrollbar-track {
                              background: #333; /* Dark track */
                              border-radius: 5px; /* Rounded corners for the track */
                        }

                        #log-container::-webkit-scrollbar-thumb {
                              background: lightgreen; /* Light green thumb */
                              border-radius: 5px; /* Rounded corners for the thumb */
                        }

                        #log-container::-webkit-scrollbar-thumb:hover {
                              background: green; /* Darken thumb color on hover */
                        }
                  `;

// Append the style to the document head
document.head.appendChild(style);

// Start listening to server-sent events for progress updates
const startProgress = (setProgressCtr, setShowProgressBar) => {

      const progressBar = document.getElementById('progbar');
      const progressText = document.getElementById('lblProgbarText');
      const logContainer = document.getElementById('log-container');
      
      // Clear any existing event source
      if (eventSource) {
          eventSource.close();
          eventSource = null;
      }
  
      function logContent (msg) {
            const logItem = document.createElement('div');
            
            // Check if the message has 413 characters or contains "413"
            if (msg.includes('413')) {
                  logItem.style.color = 'red'; // Change text color to red for 413 characters or "413"
            } else {
                  logItem.style.color = 'lightgreen'; // Default text color
            }

            logItem.style.whiteSpace = 'pre' // 'pre-wrap'; // Preserve line breaks
            // logItem.style.overflowX = 'auto'; // Horizontal scroll
            // logItem.style.overflowY = 'auto'; // Vertical scroll
            logItem.style.width = '100%'; // Set width to avoid default wrapping
            logItem.style.maxWidth = '100%'; // Ensure it doesn't exceed container width
            logItem.style.fontFamily = 'monospace'; // Use monospace font for better readability
            logItem.textContent = msg;
            logContainer.appendChild(logItem); // Append new log

            // Check if the container is already at the bottom
            // const isAtBottom = logContainer.scrollHeight - logContainer.scrollTop === logContainer.clientHeight;

            // If the container is at the bottom, scroll to the bottom after adding the new log
            // if (isAtBottom) {
            //       logContainer.scrollTop = logContainer.scrollHeight;
            // }
            
            // Always scroll to the bottom when a new log is added
            logContainer.scrollTop = logContainer.scrollHeight;

      }
      
      // Initialize EventSource
      eventSource = new EventSource('/api-bernales-sms/progress');
  
      eventSource.onopen = () => {
          console.log('%cConnection to server established.', 'color: green; font-weight: bold;');
      };
  
      eventSource.onmessage = (event) => {
            try {
          
                  const data = JSON.parse(event.data);

      
                  if (data.type === 'log') {
                        
                        // Append new log message
                        logContent(data.message)
                        
                  } else if (data.type === 'progress') {
                        const progress = Math.round(parseFloat(data.progressInPercent || 0));
                        progressBar.value = progress;
                        progressText.textContent = `${progress}% complete`;
      
                        // Optionally, append progress updates to the log
                        logContent(data.message)
                  }
      
                  if (data.type === 'progress' && data.message === 'complete') {
                        setProgressCtr(100);
                        setCursor('default');
      
                        swAlert.fire({
                        title: 'Send SMS',
                        text: 'Send Complete!',
                        icon: 'info',
                        confirmButtonText: 'OK',
                        customClass: { container: 'my-swal' },
                        }).then(()=> {
                              eventSource.close();
                        });
      
                  } else if (data.type === 'progress' && data.message === 'error') {
                        setProgressCtr(0);
      
                        swAlert.fire({
                        title: 'Error',
                        text: 'An error occurred during message sending.',
                        icon: 'error',
                        confirmButtonText: 'Retry',
                        customClass: { container: 'my-swal' },
                        });
      
                        eventSource.close();
                  }

            } catch (error) {
                  console.error('Error parsing message:', error);
            }
      };
  
      eventSource.onerror = (event) => {
          console.error('EventSource failed:', event);
          setProgressCtr(0);
  
          swAlert.fire({
              title: 'Error',
              text: 'Error connecting to server for progress updates.',
              icon: 'error',
              customClass: { container: 'my-swal' },
          });
  
          eventSource.close();
      };
  };

  
// Main function to send SMS
const SendSMSNow = async (setSMSSend, Recipients, BlstMessage, isSendViaAPI, setProgressCtr, setShowProgressBar) => {

    const initializeProgress = () => setProgressCtr(0);
    const resetProgress = () => setProgressCtr(0);
    const updateProgress = (percentCompleted) => setProgressCtr(percentCompleted);

    setShowProgressBar(true);
    initializeProgress();
    setCursor('wait');

    
    startProgress (setProgressCtr, setShowProgressBar)
    

    const endpoint = isSendViaAPI
        ? '/api-bernales-sms/send-sms-via-api'
        : '/api-bernales-sms/send-sms';

    let attempts = 0;
    const maxRetries = 3;

    // alert (`getXAuthData: ${JSON.stringify(getXAuthData())}`)
    while (attempts < maxRetries) {
        try {
            const response = await Axios.post(
                endpoint,
                { Recipients, BlstMessage, gAuthData: getXAuthData()},
                {
                    onUploadProgress: (progressEvent) => {
                        if (progressEvent.total) {
                            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                            updateProgress(percentCompleted);
                        }
                    },
                }
            );

            console.log('SMS sent successfully:', response.data);
            swAlert.fire({
                title: 'Success',
                text: 'The message has been sent successfully!',
                icon: 'success',
                confirmButtonText: 'OK',
                customClass: { container: 'my-swal' },
            }).then(() => {
                  setSMSSend(false);
            })    

            break; // Exit loop on success

        } catch (error) {
            attempts += 1;

            if (attempts > maxRetries) {
                console.error('Error sending SMS:', error.response ? error.response.data : error.message);
                swAlert.fire({
                    title: 'Failed',
                    text: `Failed to send the message. ${error.message}`,
                    icon: 'error',
                    confirmButtonText: 'Retry',
                    customClass: { container: 'my-swal' },
                });
                break;
            } else {
                console.warn(`Retry attempt ${attempts}...`);
                await new Promise((resolve) => setTimeout(resolve, 3000)); // Retry after 3 seconds
            }
        }
    }

//     resetProgress();
//     setShowProgressBar(false);
//     setCursor('default');

};



const Filters = () => {

      return (
              // alert (`Departments${Departments}`)
                  <Select
                        name='FilterID'
                        label='' // Type of shift'
                        // value = {Profile.DeptID}
                        // onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) }
                        options={ 
                              [{Id: 1, Name: 'One'},{Id: 2, Name: 'Two'},{Id: 3, Name: 'Three'}].map( (item, idx) => {
                                                return {id: item.Id, name: item.Name}
                                          } )
                                        
                              }
                        variant="filled"  
                        style={ { label: 'basic', customizedX: {width: '240px', height: 31, fontSize: ".8", padding: 0} } }
                  /> 
          );

}


const Candidates =  forwardRef( ({Recipients, setRecipients}, ref)  => {
      
      
      const [checked, setChecked] = React.useState([]);
     
      
      const handleToggle = (value) => () => {
      
            const currentIndex = checked.indexOf(value);
            const newChecked = [...checked];

            if (currentIndex === -1) {
                  newChecked.push(value);
            } else {
                  newChecked.splice(currentIndex, true);
            }

            setChecked(newChecked);
      };


      useEffect ( ()=> {
            setChecked(Recipients.map( Profile => Profile.MobileNumber))
      },[Recipients])
      
      
     
      useImperativeHandle(ref, () => ({

            getSelectedRecipients() {
                  
                  return checked
      
            },

      
      }) )  ;




      return (
            
            <Paper sx={{
                     height: "560px",
                     width: "410px",
                     overflow: "auto",
                     paddingTop: 4,
                     paddingBottom: 4,
                    }} 
                  style={{ padding: 10, paddingLeft: 10,  borderRadius: 11, borderColor: 'divider', 'overflow-y': 'scroll' }} 
                  variant="outlined" 
                  square 
            >
                  
                  <List dense sx={{  maxWidth: '410px', bgcolor: 'background.paper' }}>
                        
                        {/* {console.log (`Emps ${Emps} `)} */}

                         

                        {
    
                     
                        Recipients.map( (Profile, idx) => {
                                    
                                    const labelId = `checkbox-list-secondary-label-${Profile.MobileNumber}`;
                                    
                                    
                                    return (
                                          <ListItem
                                                key={Profile.MobileNumber}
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
                                                            onChange={handleToggle(Profile.MobileNumber)}
                                                            checked={checked.includes(Profile.MobileNumber)}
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
                                                <ListItemText id={labelId} primary={`${idx+1}.) [ ${Profile.MobileNumber} ] - ${Profile.Recipient}`} />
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



const USSD = ({Profile, setProfile}) => {
         

      const onInputChange = (evt) => {
            setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )         
      }
      
      
      return (
      
                  <Grid container direction="row" item xs={12} alignItems="flex-start" justify="space-between"  padding-top padding-bottom padding={1} >
            
                        <Grid container direction="column" item xs={12} alignItems="flex-start" justify="space-between"  padding-top padding-bottom >
                  
                              <Grid container direction="row" alignItems="flex-start" item xs={6} marginTop={0}>
                                    <Grid container direction="column" alignItems="flex-start" item xs={6}>
                                        <H1><font color='darkblue'>Data Entry</font></H1> 
                                    </Grid>
                              </Grid>
                                    
                                    
                                    
                        </Grid>
                  
                  </Grid> 
      
      )

}

const SMSStandard = ({showProgressBar, setShowProgressBar,  selectedFile, setSelectedFile, Recipients, setRecipients, BlstMessage, setBlstMessage,  setProgressCtr}) => {
         
      const inputFileRef = useRef();
      const refUniqueRecipientNumbers = useRef(false);
      // const [msg, setMsg] = useState('');    
     
      
      const [IsInputNumber, setIsInputNumber] = useState(0)
      const [MobileNumbers, setMobileNumbers] = useState("")

      
      const [SMSTemplate, setSMSTemplate] = useState({CID: '', BlastMessage: '',  isLoad: false, isSMSSelected: false});
      const [CharCount, setCharCount] = useState(0)

      
      
      
      const showOpenFileDlg = () => {
         
            inputFileRef.current.click()

      }

      const Clear = () => {
            document.getElementById('InputCSVFile').value = "";
            setSelectedFile("No File")
            setRecipients([]);
            setMobileNumbers ("")
            setBlstMessage("");
            setCharCount(0)
            setProgressCtr(0)
      }

      const onInputChange = (evt) => {

            if (IsInputNumber) {

                  setMobileNumbers (evt.target.value)
                  
                  // alert (`MobileNumbers : ${MobileNumbers}`)

                  
                  let arrNumbers = "".concat(MobileNumbers).replace(/\s+/g, '').split(",")
                  // let recipients = arrNumbers.map( (mobile) => ({ID: 0, MobileNumber: mobile, Recipient: 'X' }) )
                  let recipients = arrNumbers.map( (mobile) => ({ID: 0, MobileNumber: mobile, Recipient: 'X' }) ).filter (mob => mob.MobileNumber !== '')
                  setRecipients (recipients)

                  // alert (`arrNumbers : ${ JSON.stringify(recipients)}`)

                  

                  

                  // setRecipients ( () => {
                  //                   let arrNumbers = "".concat(MobileNumbers).split(",")
                  //                   arrNumbers.map( (mobile) => ({ID: 0, MobileNumber: mobile[0] , Recipient: 'X' }) )
                  //              })         

            }else {
                  setRecipients ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )         
            }
            
      }

      
      const onInputChangeMessages = (evt) => {
            // setBlstMessage ( (prev) => ( {...prev, [evt.target.name]: evt.target.value } ) )       
            try{
                  setBlstMessage (evt.target.value)
                  setSMSTemplate( (prev)=> ({...prev, BlastMessage: evt.target.value}) )
                  setCharCount(evt.target.value.length); // Update the character count           
            } catch(err){

            }
            
      }

      const handleTextFieldChange = (evt) => {
            setCharCount(evt.target.value.length); // Update the character count           
      };

      
      let mobNumber = document.getElementById('MobileNumbers');

      useEffect(() => {
          
            // alert (`12`)
            
            setBlstMessage(SMSTemplate.BlastMessage)
            
            // alert (`arrNumbers : ${mobNumber.value}`)
             // alert (`arrNumbers : ${ JSON.stringify(Recipients)}`)

            // if (''.concat(mobNumber.value).replace(/\s+/g, '') !== '') {
            //     let arrNumbers = "".concat(MobileNumbers).split(",")
            //     let recipients = arrNumbers.map( (mobile) => ({ID: 0, MobileNumber: ''.concat(mobile).replace(/\s+/g, ''), Recipient: 'X' }) )
            //     setRecipients (recipients)
            //     alert (`arrNumbers : ${ JSON.stringify(Recipients)}`)
            // } 

            

      },[SMSTemplate])



      

      // const checkbox = document.getElementById("chkUniqueRecipientNumbers");
      const recipient = [];

      const handleFileImport = (evt) => {
                  
          //  if (evt.target.name !== "InputCSVFile") {return} 
            
            setRecipients([]);   // Clear existing data
            setBlstMessage("");
            

            const fileInput = evt.target.files[0] //const fileInput = document.getElementById('inputCSVFile]');            
            
            // .concat(MobileNumbers).replace(/\s+/g, '').split(",")

            if (fileInput) {

                  setSelectedFile(`File Name: ${fileInput.name},   File Size: ${fileInput.size},   File Type: ${fileInput.type}`)
                  
                  const reader = new FileReader();
            
                  
                  reader.onload = function (evt) {
                        
                        const data = evt.target.result;     // The file content
                        const rows = data.split('\r\n')
                        
                        // const recipient = [];
                        let msgX = [];

                        // start at row 1, because row 0 is being reserved as header!
                        rows.slice(1).forEach( (row, idx) => {
                              
                              // *** Process each row here !
                              
                              // Delimiter for basic info is ","
                              const Columns = row.split(',');
                              // alert(`Columns : ${JSON.stringify(Columns)}`)
                             
                              if (Columns[1] !== undefined && Columns[1] !== '') {
                                  
                                  // Columns[1] !== undefined && recipient.push({ID: Columns[0], MobileNumber: ''.concat(Columns[1]).replace(/\s+/g, ''), Recipient: Columns[2]})
                                  // input.replace(/[^+\d]/g, ''); // Removes all characters except digits and the plus sign
                                  Columns[1] !== undefined && recipient.push({ID: Columns[0], MobileNumber: ''.concat(Columns[1]).replace(/[^+\d]/g, ''), Recipient: Columns[2]})  
                                    
                                  // Delimiter for Blast Message is "[Blst]"
                                  const blstColumns = row.split('[Blst]');
                                  blstColumns[1] !== undefined && msgX.push(blstColumns[1])
                                  
                              }

                              // console.log(`recipient : ${JSON.stringify(recipient)}`)
                              
                        });
                        
                        
                        setBlstMessage(msgX.join("")) // Join without any separator (concatenation):
                        setCharCount (msgX.join("").length)
                        
   
                  };

                  
                  // Update the progress bar as the file is read
                  reader.onprogress = (evt) => {
                        if (evt.lengthComputable) {
                           const percentLoaded = Math.round((evt.loaded / evt.total) * 100);
                           setProgressCtr(percentLoaded )
                        }
                  };
            
                  // Reset progress when starting a new upload
                  reader.onloadstart = () => {
                        setProgressCtr(0)
                  };
            
                  // Complete progress when reading is done
                  reader.onloadend = () => {
                       
                        // Check if the checkbox exists and is checked
                        const isUnique = refUniqueRecipientNumbers.current?.checked;
                       //  alert (`refUniqueRecipientNumbers.current?.checked;: ${refUniqueRecipientNumbers.current?.checked} `)
                        if (isUnique === true) { 
                              // Create a unique list of recipients by MobileNumber
                              const uniqueRecipients = Array.from(new Set(recipient.map(r => r.MobileNumber)))
                                                            .map(number => recipient.find(r => r.MobileNumber === number));

                              // Update the Recipients state with unique recipients
                              uniqueRecipients.length > 0 && setRecipients(uniqueRecipients);

                        } else {
                             setRecipients(recipient) 
                        } 
                        
                        // alert (`Recipients: ${JSON.stringify(recipient)}`)

                        
                        setProgressCtr(100) // progressBar.textContent = 'Upload Complete';
                        
                  };

     

                  reader.readAsText(fileInput);


            } else {

                  setSelectedFile('No File')
                  
            }
      
      }



      useEffect( () => {
            
            // document.addEventListener('change', (evt) => handleFileImport(evt), );
            const inputRef = inputFileRef.current;
            inputRef && inputRef.addEventListener('change', handleFileImport);

            return () => {
                  inputRef && inputRef.removeEventListener('change', handleFileImport);
            };

      }, [selectedFile, Recipients, BlstMessage])


      


      
      return (
            <>
            
                  {/* {alert (`SMSTemplate : ${JSON.stringify(SMSTemplate)}`)} */}

                  {
                      
                       SMSTemplate.isLoad && < UploadSMSCampaign SMSTemplate={SMSTemplate} setSMSTemplate={setSMSTemplate} /> 

                  }

                  {
                         //test1: SMSTemplate.isSMSSelected && alert (`SMSTemplate.isSelected: ${JSON.stringify(SMSTemplate)}`)
                  }


                  <Grid container direction="row" item xs={12} alignItems="flex-start" justify="space-between"  padding-top padding-bottom padding={.5} >
            
                        <Grid container direction="column" item xs={12} alignItems="flex-start" justify="space-between"  padding-top padding-bottom >
                                   
                                    {/* recipient Mobile Numbers */}
                                    
                                    <Grid container direction="row" alignItems="flex-start" item xs={12} marginTop={0} marginBottom={.3}  >
                                          <Grid container direction="column" alignItems="left"  item xs={12} padding={.5} paddingLeft={1}  margin={0}  border={0}  marginBottom={0} marginTop={.5} sx={{backgroundColor: 'tomato', borderRadius: '4px',}} >
                                              <font size='3.5' color='darkblue'><b> {`Numbers (${IsInputNumber? "Manual":"Import"})`} </b></font> 
                                          </Grid>
                                    </Grid>      

                                    <Grid container direction="row" alignItems="flex-start" item xs={6} marginTop={.2} sx={{ border: '.5px dashed divider; border-width: 10 1px 1px 0', backgroundColor: 'divider'  }} > 
                                          
                                          <Grid container direction="row" item xs={12}  marginLeft={1} marginBottom={0} alignItems="flex-start" sx={{ padding: .3, paddingTop: .5, alignContent: 'left'}} >
                                               
                                                <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, paddingTop: .5, paddingLeft: 0, alignContent: 'left',   }} >
                                                   <TextField id='MobileNumbers' name='MobileNumbers' disabled={ !IsInputNumber } label={ IsInputNumber? "Enter mobile numbers in a list formatted as comma-separated values." : ""} 
                                                              value= { !IsInputNumber && Recipients.length>0 ? JSON.stringify(Recipients) : MobileNumbers  } 
                                                              onChange={onInputChange}  
                                                              onBlur={onInputChange}  // Handles lost focus event
                                                              inputProps={{ style: { fontSize: ".8", height: '15px', padding: '0 5px',}, }}  size="medium"  multiline rows={5} autoComplete="off" variant="filled" fullWidth/>
                                                </Grid>
                                                
                                                <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, paddingTop: .5, paddingLeft: 0, alignContent: 'left',   }} >
                                                     <Grid container direction="column" alignItems="flex-start"paddingRight={0}  item xs={1}>
                                                          <input type="checkbox" ref={refUniqueRecipientNumbers} id="chkUniqueRecipientNumbers" name="chkUniqueRecipientNumbers" style={{"transform" : 'scale(.35)'}} />      
                                                     </Grid>
                                                     <Grid container direction="column" alignItems="flex-start"  paddingTop={1.3}  paddingRight={.3}  item xs={10}>
                                                           <label for="chkUniqueRecipientNumbers"><font size={3}>Ignore Duplicate Numbers </font></label>
                                                     </Grid> 
                                                </Grid>

                                          </Grid>

                                          <Grid container direction="row" item xs={12}  marginLeft={1} marginBottom={1} alignItems="flex-start" sx={{ padding: 0, paddingTop: 0, paddingBottom: .3, alignContent: 'left'}} >
                                               
                                               <Grid  container direction="column" alignItems="flex-start" paddingLeft={.1}  item xs={6}>
                                                     
                                                     <Button variant="contained" color='secondary' 
                                                           //   style={{maxWidth: '96px', maxHeight: '30px', minWidth: '96px', minHeight: '30px'}}  
                                                             sx={{
                                                                        //      whiteSpace: 'normal',    // Allows text to wrap
                                                                        //      wordWrap: 'break-word',  // Breaks long words
                                                                        //      textAlign: 'center',     // Centers the text
                                                                        //      width: '110px',          // Optional: Set a max width for the button
                                                                        width: 100, // Fixed width
                                                                        height: 35, // Fixed height
                                                                        textAlign: 'center',     // Centers the text
                                                                        fontSize: 'clamp(0.8rem, 2vw, .8)', // Responsive font size
                                                                        whiteSpace: 'nowrap', // Prevents text from breaking onto multiple lines
                                                                        overflow: 'hidden', // Hides any overflowed text
                                                                        textOverflow: 'ellipsis', // Adds "..." if text is too long
                                                               }}
                                                             onClick={ () =>  { 
                                                                              Clear() 
                                                                              setIsInputNumber (!IsInputNumber)
                                                                        } 
                                                                     }>
                                                           
                                                             Input Numbers

                                                     </Button>    

                                               </Grid>

                                                <Grid container direction="column" alignItems="flex-end" paddingRight={.3}  item xs={3}>
                                                     
                                                      <input id='InputCSVFile' name='InputCSVFile' ref={inputFileRef} type="file" accept=".csv" style={{ display: "none" }}   />
                                                      <Button variant="contained" color='secondary' 
                                                            //   style={{maxWidth: '96px', maxHeight: '30px', minWidth: '96px', minHeight: '30px'}}  
                                                              sx={{
                                                                        //      whiteSpace: 'normal',    // Allows text to wrap
                                                                        //      wordWrap: 'break-word',  // Breaks long words
                                                                        //      textAlign: 'center',     // Centers the text
                                                                        //      width: '110px',          // Optional: Set a max width for the button
                                                                        width: 100, // Fixed width
                                                                        height: 35, // Fixed height
                                                                        textAlign: 'center',     // Centers the text
                                                                        fontSize: 'clamp(0.8rem, 2vw, .8)', // Responsive font size
                                                                        whiteSpace: 'nowrap', // Prevents text from breaking onto multiple lines
                                                                        overflow: 'hidden', // Hides any overflowed text
                                                                        textOverflow: 'ellipsis', // Adds "..." if text is too long
                                                                }}
                                                              onClick={ 
                                                                         () => { 
                                                                                 ( setIsInputNumber (false), showOpenFileDlg )();
                                                                               }
                                                                      }
                                                      >
                                                            
                                                            Import 

                                                      </Button>    

                                                </Grid>
                                                <Grid container direction="column" alignItems="flex-end" item xs={3} paddingRight={.5} >
                                                      <Button variant="contained" color='secondary' 
                                                            //   style={{maxWidth: '96px', maxHeight: '30px', minWidth: '96px', minHeight: '30px'}} 
                                                              sx={{
                                                                  //      whiteSpace: 'normal',    // Allows text to wrap
                                                                  //      wordWrap: 'break-word',  // Breaks long words
                                                                  //      textAlign: 'center',     // Centers the text
                                                                  //      width: '110px',          // Optional: Set a max width for the button
                                                                  width: 100, // Fixed width
                                                                  height: 35, // Fixed height
                                                                  textAlign: 'center',     // Centers the text
                                                                  fontSize: 'clamp(0.8rem, 2vw, .8)', // Responsive font size
                                                                  whiteSpace: 'nowrap', // Prevents text from breaking onto multiple lines
                                                                  overflow: 'hidden', // Hides any overflowed text
                                                                  textOverflow: 'ellipsis', // Adds "..." if text is too long
                                                                }}
                                                             onClick={ 
                                                                        () => Clear()
                                                                     }  
                                                      >
                                                            
                                                            Clear

                                                      </Button> 

                                                </Grid> 
                                          </Grid> 
                                    </Grid>
                                   

                                    {/* Reason */}

                                    <Grid container direction="row" alignItems="flex-start" item xs={12} marginTop={1} marginBottom={.3}  >
                                          <Grid container direction="column" alignItems="left"  item xs={12} padding={.5} paddingLeft={1}  margin={0}  border={0}  marginBottom={0} marginTop={.5} sx={{backgroundColor: 'green', borderRadius: '4px',}} >
                                              <font size='3.5' color='darkblue'><b> {`Message (Char Counts: ${CharCount})`} </b></font> 
                                          </Grid>
                                    </Grid> 

                                    <Grid container direction="row" alignItems="flex-start" item xs={6} marginTop={.2} sx={{ border: '.5px dashed divider; border-width: 10 1px 1px 0', backgroundColor: 'divider'  }} > 
                                          
                                          <Grid container direction="row" item xs={12}  marginLeft={1} alignItems="flex-start" sx={{ padding: .3, paddingTop: .5, alignContent: 'left'}} >
                                                
                                                <Grid container direction="row" item xs={12}  alignItems="flex-start" sx={{ padding: .3, paddingTop: .5, paddingLeft: 0, alignContent: 'left',   }} >
                                                   <TextField id='Msg' name='Msg' label='Enter your message here ...' 
                                                              value = { SMSTemplate.isSMSSelected? SMSTemplate.BlastMessage: BlstMessage} 
                                                              onChange = {onInputChangeMessages}
                                                              onFocus={handleTextFieldChange}      

                                                              inputProps={{ style: { fontSize: ".8", height: '32px', padding: '0 5px',}, }}  size="medium"  multiline rows={5} autoComplete="off" variant="filled" fullWidth/>
                                                </Grid>
      
                                          </Grid> 

                                    </Grid>

                                    <Grid container direction="row" alignItems="flex-start" item xs={12} marginTop={.2} sx={{ border: '.5px dashed divider; border-width: 10 1px 1px 0', backgroundColor: 'divider'  }} > 
                                          
                                          <Grid container border={0} direction="row" item xs={12}  marginLeft={1} alignItems="flex-end" sx={{ padding: .3, paddingTop: .5, }} >
                                                
                                                <Button variant="contained" color='secondary' 
                                                            //   style={{maxWidth: '96px', maxHeight: '30px', minWidth: '96px', minHeight: '30px'}} 
                                                              sx={{
                                                                  whiteSpace: 'normal',    // Allows text to wrap
                                                                  wordWrap: 'break-word',  // Breaks long words
                                                                  textAlign: 'center',     // Centers the text
                                                                  width: '98%',          // Optional: Set a max width for the button
                                                                }}
                                                             onClick={ 
                                                                         () => {
                                                                              
                                                                              // document.getElementById('InputCSVFile').value = "";
                                                                              // setSelectedFile("No File")
                                                                              // setRecipients([]);
                                                                              // setBlstMessage("");
                                                                              // setProgressCtr( 0 )
                                                                              setSMSTemplate ( (prev) => ( {...prev, isLoad: !prev.isLoad , isSMSSelected: false } ) )
                                                                              // setBlstMessage (SMSTemplate.BlastMessage)
                                                                              // setCharCount( "".concat(SMSTemplate).length); // Update the character count           
                                                                              
                                                                              

                                                                         } 
                                                                     }  
                                                      >
                                                            
                                                            Load SMS Message Here

                                                </Button> 
      
                                          </Grid> 

                                    </Grid>
                                   
                                    
                        </Grid>
                  
                  </Grid> 
            
            </>  
      
      )

}



const Tabs = ({showProgressBar, setShowProgressBar, selectedFile, setSelectedFile, Recipients, setRecipients, BlstMessage, setBlstMessage, setProgressCtr}) => {
    
    // const SMSStandardRef = useRef();
      

    const [value, setValue] = useState(0);
    const [DialogActionsVisibility,setDialogActionsVisibility] = useState(true);


    const handleChange = (evt) => {
       setValue (evt.target.value);
    }

    
    
    


    return (

            // <Box sx={{ borderBottom: 0, borderBottomWidth: '0px', borderColor: 'red', margin: '0px',  bgcolor: 'background.paper', width: '460px', height: '320px', padding: '0px' }}   >
                 
                  <TabContext value = { Number(value) } >
                       {/* borderColor: 'divider' */}
                       <Box sx={{borderBottom: 5, borderColor: 'darkblue', 
                        width: '503px', paddingBottom: '1px', marginLeft: '-12px', marginTop: '0px', marginBottom: '-23px',  }}>
                        
                           
                           <TabList
                                aria-label='OTs'     
                                onClick={ handleChange }
                                indicatorColor="primary"
                                TabIndicatorProps={{ sx: {backgroundColor: 'blue', height: 4} }}
                                textColor='inherit' 
                              
                                variant='scrollable'
                                
                                sx={{  "& button": { border: "3px solid darkblue", borderTopLeftRadius: 10, borderTopRightRadius: 10, borderBottomRightRadius: 0, backgroundColor: 'darkblue'}, 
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

                               <Tab label='SMS'   {...a11yProps(0)}  Value='0'  style={{color: 'orange', fontSize: '12px', padding: 0, margin: 1, }} onClick = { ()=> setDialogActionsVisibility(true)  } />
                               <Tab label='USSD'  {...a11yProps(1)}  Value='1'  style={{color: 'orange', fontSize: '12px', padding: 0, margin: 1, }} onClick = { ()=> setDialogActionsVisibility(false) } />
                               
                           </TabList>

                      </Box>

                      {/* DataEntry -> Details */}
                      <TabPanel value={0} >  
                         <Box border={2} color='darkblue' padding={1} sx={{ marginLeft: '-36px', width: '502px',  }}  >
                               {/* ref={SMSStandardRef}  */}
                              <SMSStandard showProgressBar={showProgressBar} setShowProgressBar={setShowProgressBar} selectedFile={selectedFile} setSelectedFile={setSelectedFile} Recipients={Recipients} setRecipients={setRecipients}  BlstMessage={BlstMessage} setBlstMessage={setBlstMessage} setProgressCtr={setProgressCtr}/>  
                         </Box>
                      </TabPanel>
                      
                      {/* DataEntry -> Lookup */}
                      <TabPanel value={1}>  
                         <Box border={2} color='darkblue' padding={1} sx={{ marginLeft: '-36px', width: '502px'}}  >
                             <USSD List={List} /> 
                         </Box>   
                      </TabPanel>
                    
                  </TabContext>   
              
            // </Box>



    )  
}



// #MAIN 

const SendSms = ({setSMSSend}) => {
           
      const dispatch = useDispatch(); 
      
      // const navigate = useNavigate();

      const refDataEntry  = useRef();
      const refSendViaAPI = useRef();
      const [Recipients, setRecipients] = useState([]);
      const [BlstMessage, setBlstMessage] = useState("");
      const [isSendViaAPI, setSendViaAPI] = useState(true);

      const [progressCtr, setProgressCtr] = useState(0);
      const [showProgressBar, setShowProgressBar] = useState(false);
      


      const [DialogActionsVisibility,setDialogActionsVisibility] = useState(true);

      
      const [Open, setOpen] = useState(true);
      

      
      
      // useEffect( () => {
            
      //       ReceiveIncomingSMS();

      // }, []);

    
      const tmrID = useRef(null);

      useEffect(() => {
            function myTimer() {
                  const now = new Date();
                  const datetimeElement = document.getElementById("datetime");
                  if (datetimeElement) {
                        // datetimeElement.innerHTML = now.toLocaleString(); // now.toLocaleTimeString();
                        const formattedDate = now.toLocaleString('en-US', {
                              weekday: 'long', // Adds the full name of the day (e.g., Monday)
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit',
                              hour12: true, // Use 12-hour format
                            });
                            datetimeElement.innerHTML = formattedDate;
                  }
            }

            // Set up the interval
            tmrID.current = setInterval(myTimer, 1000);

            // Cleanup the interval when the component unmounts
            return () => {
                  clearInterval(tmrID.current);
                  console.log('Interval cleared');
            };
      }, []);

      




      // document.addEventListener("DOMContentLoaded", () => setInterval(myTimer, 1000))

      // window.addEventListener('beforeunload', () => {
      //    // console.log('Page is being closed or navigated away');
      //    clearInterval(tmrID);  // Clearing interval on page unload
      // });
     


      
      useEffect(() => {

            const handleEsc = (event) => {
                  
                  if (event.key === 'Escape') {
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
           
            

            document.addEventListener('keyup',    handleEsc, );
            document.addEventListener('keydown',  handleEnterButton, );
            
            

            return () => {
                 document.removeEventListener('keyup',    handleEsc);
                 document.removeEventListener('keydown',  handleEnterButton);
               
            };

      }, []);


      
      


      function OnXButton() {
            setOpen(false); 
            setSMSSend(false)
            // navigate('/home');
      }  
      
      function setFocusToTextBox(id){
            // ref.current.focus();
            document.getElementById(id).focus();  // bad practice for accessing DOM Element directly !!!, but we allow it to do shortcuts accessing the child component's element directly!
      }
      
 
      function OnSaveRecord (evt = null, validatePdfReport, Mode = 'AddNewRecord', Btn = 'Save&New') {
            
            if (Btn === 'Save&New') {
                  // Save&New

                  if (Mode === 'AddNewRecord') { 
                  
                     // dispatch ( addNewRecord (refDataEntry.current.getCurrent_Data()) )

                  }

                  if (Mode === 'EditRecord') { 
                   
                     // dispatch ( editRecord (refDataEntry.current.getCurrent_Data()) )
                        
                  }

                  
                  
                  setFocusToTextBox ('OTCode');
                

            } else {
                  // Save&Close


                  if (Mode === 'AddNewRecord') { 
                  
                      // dispatch ( addNewRecord (refDataEntry.current.getCurrent_Data()) )

                  }

                  if (Mode === 'EditRecord') { 

                      // dispatch ( editRecord (refDataEntry.current.getCurrent_Data()) )  

                  }
                  
                  
                  OnXButton();
              
            }      

      }


      


      return (
      
                  <Paper >
                        
                        <Dialog id='' PaperProps={{ style: {borderRadius: 10 },  sx: {
                                            maxWidth: window.innerWidth * .68,
                                            maxHeight: window.innerHeight * .93,
                                            overflow: "hidden"  

                                          }  }}
                                    open = {Open} 
                                    onCLose = {false} 
                                    
                                     // fullwidth maxWidth = {''}
                                    // style={{ height: "100vh", width:  "100vw",   overflow: "hidden"  }}
                                    
                                    
                        >
                        <DialogTitle id='dialog-title' marginLeft='-10px' > {`Send SMS`} 
                        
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
                        <DialogContent style={{  'overflow-y': 'hidden', height: window.innerHeight * .92, width:  window.innerWidth * .46, }} >
                        {/* <DialogContent style={{ height: "100%", width:  "100%",   overflow: "hidden"  }} > */}
                        
                              <DialogContentText id='dialog-description'> 
                                    {/* Employee Profile [New] */}
                              </DialogContentText>
                              
                              
                              {/* <DataEntry ref={refDataEntry} Emps={Emps} Depts={Depts} Applied={Details} Profile={Profile} setProfile={setProfile} setDialogActionsVisibility = {setDialogActionsVisibility} />  */}
                              <DataEntry setDialogActionsVisibility = {setDialogActionsVisibility}  Recipients={Recipients} setRecipients={setRecipients} BlstMessage={BlstMessage} setBlstMessage={setBlstMessage} progressCtr={progressCtr} setProgressCtr={setProgressCtr} showProgressBar={showProgressBar} setShowProgressBar={setShowProgressBar} /> 
                                             

                        </DialogContent>    

                        {  DialogActionsVisibility? 
                                    
                                    <DialogActions sx={{marginTop: '0px', marginBottom: '.5px', marginRight: '25px',}} >
                                                                              
                                          
                                          <Grid container direction="row" item xs={12}  marginLeft={1} marginBottom={0} alignItems="flex-start" sx={{ border: 0, padding: .3, paddingTop: 0, alignContent: 'left'}} >
                                               
                                               <Grid container direction="row" item xs={8}  
                                                               // justifyContent="center"    // Centers horizontally
                                                               alignItems="center"        // Centers vertically 
                                                               // alignItems="flex-start"
                                                               sx={{  border: 0, padding: .3, paddingTop: .5, paddingLeft: 0, alignContent: 'left',   }} >
                                                    
                                                    <Grid container direction="column"   alignItems="flex-start" border={0} marginTop={0} paddingTop={0} paddingBottom={0} paddingRight={0}  item xs={1}>
                                                          <input type="checkbox" ref={refSendViaAPI} id="chkSendViaAPI" name="chkSendViaAPI" style={{"transform" : 'scale(.35)', cursor: 'pointer'}}  checked = {isSendViaAPI} onChange={ ()=> setSendViaAPI ( !isSendViaAPI )  }/>      
                                                    </Grid>
                                                    <Grid container direction="column" alignItems="flex-start"  border={0} paddingTop={0} paddingBottom={0} paddingRight={.1}  item xs={6} style={{cursor: 'pointer'}} >
                                                          <label for="chkSendViaAPI" style={{cursor: 'pointer'}} ><font size={3}>Send SMS Via API </font></label>
                                                    </Grid> 

                                               </Grid>

                                               <Grid container direction="row" item xs={4}  alignItems="flex-end" sx={{ border: 0,  padding: .3, paddingTop: .5, paddingLeft: .5, alignContent: 'left',   }} >
                                                     
                                                     <Grid container direction="column" alignItems="flex-end"  border={0} paddingTop={0} paddingRight={.5}  item xs={8.0}>
                                                           {/* Send Now */}
                                                           <Button variant='contained'  autoFocus  disabled = { Recipients.length === 0 }
                                                                  //  style={{
                                                                  //       width: '100px',   // Set width
                                                                  //       height: '35px',    // Set height
                                                                        // backgroundColor: 'blue',
                                                                        // color: 'white',
                                                                        // borderRadius: '8px',
                                                                    //  }}
                                                                   onClick = { () => { 
                                                                        
                                                                        swAlert.fire({
                                                                              title: 'Are you sure?',
                                                                              text: "Send SMS Now",
                                                                              icon: 'warning',
                                                                              showCancelButton: true,
                                                                              confirmButtonColor: '#3085d6',
                                                                              cancelButtonColor: '#d33',
                                                                              confirmButtonText: `Yes, Recipients (${Recipients.length}).`,

                                                                              // Applying inline style to set z-index higher than Material-UI Dialog
                                                                              customClass: {
                                                                                    container: 'my-swal'
                                                                              },
                                                                              
                                                                        })
                                                                        .then((result) => {
                                                                                          if (result.isConfirmed) {
                                                                                                      SendSMSNow(setSMSSend, Recipients, BlstMessage, isSendViaAPI, setProgressCtr, setShowProgressBar) 
                                                                                                
                                                                                                //   swAlert.fire(
                                                                                                //                 'Deleted!',
                                                                                                //                 `Record${selected.length>1? 's':''} has been deleted.`,
                                                                                                //                 'success'
                                                                                                //   )
                                                                                          }
                                                                        })
                                                                        
                                                                  
                                                                  } } 


                                                                  sx={{ 
                                                                        width: 100, // Fixed width
                                                                        height: 35, // Fixed height
                                                                        fontSize: 'clamp(0.8rem, 2vw, .8)', // Responsive font size
                                                                        whiteSpace: 'nowrap', // Prevents text from breaking onto multiple lines
                                                                        overflow: 'hidden', // Hides any overflowed text
                                                                        textOverflow: 'ellipsis', // Adds "..." if text is too long
                                                                        
                                                                        backgroundColor: 'light', color: 'darkblue', borderColor: "Mode" === 'AddNewRecord'? 'darkblue': 'lightblue',  }} > <font size='4' color='orange'><b>Send Now</b> </font> </Button>    
                                                     </Grid>

                                                     <Grid container direction="column" alignItems="flex-end" border={0} paddingTop={0}  paddingRight={.3}  item xs={4}>
                                                            {/* Cancel */}
                                                            <Button variant='contained'  
                                                                  //   style={{
                                                                  //       width: '100px',   // Set width
                                                                  //       height: '35px',    // Set height
                                                                  //       // backgroundColor: 'blue',
                                                                  //       // color: 'white',
                                                                  //       // borderRadius: '8px',
                                                                  //  }}
                                                                   onClick = { () => OnXButton() } 
                                                                   sx={{ 
                                                                        width: 100, // Fixed width
                                                                        height: 35, // Fixed height
                                                                        fontSize: 'clamp(0.8rem, 2vw, .8)', // Responsive font size
                                                                        whiteSpace: 'nowrap', // Prevents text from breaking onto multiple lines
                                                                        overflow: 'hidden', // Hides any overflowed text
                                                                        textOverflow: 'ellipsis', // Adds "..." if text is too long
                                                                       
                                                                        backgroundColor: 'light', color: 'darkblue', borderColor: 'lightblue', }} > <font size='4' ><b>Cancel</b> </font> </Button>     
                                                     </Grid>
                                                      
                                               </Grid>

                                         </Grid> 

                                          
                                      
                                    </DialogActions>

                            : null        
                        }
                        </Dialog>

                  </Paper>        
            
      );
};




const DataEntry = forwardRef( ({setDialogActionsVisibility, Recipients, setRecipients, BlstMessage, setBlstMessage, progressCtr, setProgressCtr, showProgressBar, setShowProgressBar}, ref) => {
       
      
      
      
      const [value, setValue]   = useState(0);
      
      
      
      const [selectedFile, setSelectedFile] = useState('No File');
      
      // const [Recipients, setRecipients] = useState([]);
      
      // useEffect ( () => {
      //      dispatch ( fetchOTAuthorizations ({ UserRecordLevelRights: {}, setfetchProgressValue} ));
      // }, [dispatch]) 


     
     // const fAllEmployees  = useSelector (allEmployees);
     // const fChangeShifts  = useSelector (allOTAuthorizations);
     // const AShifts  = useSelector (allShifts);

     

      
      const handleChange = (evt) => {
            setValue (evt.target.value);
      }
      
  
      



      useImperativeHandle(ref, () => ({
            
            initData() {
                  // alert ('initData')
                  // setProfile(data.dataProfile)
                  // setProfile(  {...dataProfile})
                  
                  // setAccountability([])

            },

            getCurrent_Data() {
                  // return {...Profile};
            },
            
            getCurrent_Id() {
                 // alert (`getCurrent_Id.Profile.EmployeeID; ${Profile.EmployeeID}`)
                 // return Profile.OTCode;
            },

      
            // getEInformation() {
            // // console.log(`childEPersonalInfo ${childEPersonalInfo.current()}`)
            // return childEInfo.current.getPhotoBlob()
            // }, 

            
      }) ) ;
    

      
      return (
        
        
            <Paper  style={{ height: "100%", width:  "100%", 'overflow-x': 'hidden', 'overflow': 'hidden' }}
                    elevation={5} 
                    sx={{backgroundColor: 'divider'}}
            >


                  <Grid container direction="row" item xs={12} alignItems="flex-start" justify="space-between" padding={1} sx={{'overflow': 'hidden'}} > 
                        {/* style={{height: '10px'}} */}
                        <Grid container direction="row" item xs={12} alignItems="flex-start" justify="space-between" paddingleft={1}  >
                                    
                                    {/* #1 */}
                                    
                                    <Grid container direction="column" alignItems="flex-start" paddingTop={.5} item xs={3.5} marginTop={0} sx={{ paddingBottom: 1 }} >
                                          
                                          {/* Departments */}
                                          {/* <Grid container direction="row" alignItems="flex-start" item xs={1} sx={{border: '2px solid darkgreen ', borderRadius: '4px',  backgroundColor: 'darkgreen'}}>
                                                <div> <font color='white' size='4'> <b> &nbsp; Filter </b>  </font> </div>
                                          </Grid> */}

                                          <Grid
                                          container
                                          direction="row"
                                          alignItems="flex-start"
                                          item
                                          xs={12} // Full width on extra small screens
                                          sm={6}  // Half width on small screens
                                          md={4}  // One-third width on medium screens
                                          lg={3}  // One-fourth width on large screens
                                          sx={{
                                          border: '2px solid darkgreen',
                                          borderRadius: '4px',
                                          backgroundColor: 'darkgreen',
                                          padding: {
                                                xs: '4px',  // Small padding for extra small screens
                                                sm: '6px',  // Slightly larger padding for small screens
                                                md: '8px',  // Default padding for medium screens and above
                                          },
                                          textAlign: {
                                                xs: 'center', // Center-align text on smaller screens
                                                sm: 'left',   // Align text to the left on larger screens
                                          },
                                          }}
                                          >
                                          <div>
                                          <font color="white" size="4">
                                                <b>&nbsp; Filter</b>
                                          </font>
                                          </div>
                                          </Grid>

                                          <Grid container direction="row" marginTop={.4}  alignItems="flex-start" item xs={1} >
                                                <div >
                                                    <Filters />
                                                </div>
                                          </Grid>

                                          
                                          {/* Employees */}
                                          {/* <Grid container direction="row" alignItems="flex-start" marginTop={.5} item xs={1} sx={{border: '2px solid darkgreen ', borderRadius: '4px',  backgroundColor: 'darkgreen'}}>
                                                <div> <font color='white' size='4'> <b> &nbsp; Employees </b>  </font> </div>
                                          </Grid>
                                          <Grid container direction="row" marginTop={.4}  alignItems="flex-start" item xs={1} >
                                                <div >
                                                    <Employees Emps={Emps}/>
                                                </div>
                                          </Grid> */}

                                          {/* Buttons */}
                                          <Grid container direction="row" alignItems="flex-start" marginTop={.5} item xs={12}>
                                                <Grid container direction="column" alignItems="flex-end" paddingRight={.5}  item xs={9}>
                                                      {/* <Button variant="contained" startIcon={<Iconify icon="eva:plus-fill" />} color='secondary' style={{maxWidth: '30px', maxHeight: '30px', minWidth: '30px', minHeight: '30px'}}  onClick={ () =>  setProfile( {Mode: 'AddNewRecord', dataProfile }) }> */}
                                                      <Button variant="contained" color='secondary' style={{maxWidth: '60px', maxHeight: '30px', minWidth: '60px', minHeight: '30px'}}  onClick={ () =>  alert ('no action yet...') }>
                                                            All
                                                      </Button>    
                                                </Grid>
                                                <Grid container direction="column" alignItems="flex-end" item xs={3} >
                                                      <Button variant="contained" color='secondary' style={{maxWidth: '60px', maxHeight: '30px', minWidth: '60px', minHeight: '30px'}} onClick={ () =>  alert ('no action yet...')   }>
                                                            Select
                                                      </Button>    
                                                </Grid> 
                                          </Grid>

                                          {/* Applied Employees */}
                                          <Grid container direction="row" alignItems="flex-start" marginTop={.5} marginBottom={.5}  item xs={.5} sx={{border: '2px solid darkgreen ', borderRadius: '4px',  backgroundColor: 'darkgreen'}}>
                                                 <div>
                                                     <font color='white' size='4'> <b> &nbsp; Recipients </b>  </font>
                                                </div>
                                          </Grid>
                                          <Grid container direction="row" alignItems="flex-start" item xs={12}>
                                                
                                                {/* <Candidates Depts={[]} Emps={Applied.length>0? Applied: Emps.slice(0,50)} /> */}
                                                
                                                {/* Hold this code, to speeding-up the loading process. on 10.09.2024
                                                    <Candidates Recipients={Recipients} setRecipients={setRecipients} />  
                                                */}

                                          </Grid>
                                          <Grid container direction="row" alignItems="flex-start" item xs={12}  sx={{paddingLeft: 1, paddingTop: 1}} >
                                                {/* <span><font color='darkblue'> <b> { `Total : ${Emps.length>0? Emps.length: Emps.length}`} </b></font></span>  */}
                                                 <span><font color='darkblue'> <b> { `Total : ${Recipients.length}`} </b></font></span> 
                                          </Grid>
                                          <Grid container direction="row" alignItems="flex-start" marginTop={.5} marginBottom={.5}  item xs={.5} sx={{border: '2px solid darkgreen ', borderRadius: '4px',  backgroundColor: 'darkgreen'}}>
                                                 <div>
                                                     <font color='white' size='4'> <b> &nbsp; Logs </b>  </font>
                                                </div>
                                          </Grid>
                                          <Grid container direction="row" alignItems="flex-start" marginTop={.5} marginBottom={.5}  item xs={.5} sx={{border: '2px solid darkgreen ', borderRadius: '4px',  backgroundColor: 'darkgreen'}}>
                                                 <Box id='log-container'  sx={{
                                                                                    height: '500px',    // Or any fixed height, or '100%' if parent has a fixed height
                                                                                    width: '100%',
                                                                                    overflowY: 'auto',  // This will make the container scrollable
                                                                                    overflowX: 'auto',  // This will make the container scrollable
                                                                                    padding: '8px',     // Adds padding for better readability
                                                                                    backgroundColor: 'black', // Light background color for the logs
                                                                                    border: '1px solid #ddd', // Border to define the area
                                                                                    fontFamily: 'monospace',  // Monospace font for better log readability
                                                                                    color: 'lightgreen', // Example for a light variant from the theme palett
                                                                                    fontSize: { xs: '12px', sm: '12px', md: '12px' }, // Responsive font size   
                                                                              }} 
                                                                              
                                                >
                                                      
                                                {/* <div id ='log-item' sx={{
                                                                                    height: '100%',    // Or any fixed height, or '100%' if parent has a fixed height
                                                                                    width: '100%vw',
                                                                                    overflowY: 'auto',  // This will make the container scrollable
                                                                                    // padding: '8px',     // Adds padding for better readability
                                                                                    // backgroundColor: 'black', // Light background color for the logs
                                                                                    // border: '1px solid #ddd', // Border to define the area
                                                                                    fontFamily: 'monospace',  // Monospace font for better log readability
                                                                                    fontSize: { xs: '4px', sm: '5px', md: '6px' } ,
                                                                                    // color: 'primary.light' // Example for a light variant from the theme palett
                                                                                    color: 'lightgreen' // Example for a light variant from the theme palett
                                                                              }} 
                                                />  */}
                                                </Box>
                                          </Grid>


                                    </Grid>

                                    
                                    {/* #2 */}
                                    
                                    {/* <Grid container direction="column" alignItems="flex-start" item xs={9} sx={{padding: 2, backgroundColor: 'divider'}} > */}
                                    <Grid container direction="column" alignItems="flex-start" item xs={8.5} sx={{padding: 2, paddingTop: .5 , height: '78vh', 'overflow-y': 'scroll'}} >

                                          <Grid container direction="column" alignItems="flex-start" item  xs={1} sx={{padding: 1, height: '100vh%', width: '100%', border: '4px solid darkgreen ', borderRadius: '8px', backgroundColor: 'lightblue', }} >      
                                                      
                                                <Grid container direction="row" alignItems="flex-start" item xs={1} marginTop={.5}  marginBottom={1.5} >

                                                      <Paper variant="outlined" square elevation={5} sx={{  width: "100%", height: "auto", borderRadius: 1, backgroundColor: "#091425",  borderColor: "#000", padding: 0.3, }} >
                                                            <Grid container   direction="row"  alignItems="center"   justifyContent="space-between"  sx={{
                                                                  padding: 1, gap: 1, // Adds spacing between Grid items for smaller screens
                                                                  }}
                                                            >
                                                                  {/* Current Date Label */}
                                                                  <Grid
                                                                        item xs={12} // Full width on mobile screens
                                                                        sm={4} // Occupies 4/12 width on small screens
                                                                        sx={{
                                                                        padding: 0.5,
                                                                        textAlign: {
                                                                        xs: "center", // Center-align text for smaller screens
                                                                        sm: "left", // Left-align text for larger screens
                                                                        },
                                                                        }}
                                                                  >
                                                                        <div>
                                                                        <font color="lightyellow" size="3">
                                                                        Current Date:
                                                                        </font>
                                                                        </div>
                                                                  </Grid>

                                                                  {/* Current Date Value */}
                                                                  <Grid
                                                                        item
                                                                        xs={12} // Full width on mobile screens
                                                                        sm={8} // Occupies 8/12 width on small screens
                                                                        sx={{
                                                                        padding: 0.5,
                                                                        textAlign: {
                                                                        xs: "center", // Center-align text for smaller screens
                                                                        sm: "left", // Left-align text for larger screens
                                                                        },
                                                                        }}
                                                                  >
                                                                        <div>
                                                                        <font id="datetime" size="3" color="lightyellow">
                                                                        {/* Dynamically generated current date */}
                                                                        {new Date().toLocaleString()}
                                                                        </font>
                                                                        </div>
                                                                  </Grid>
                                                            </Grid>
                                                      </Paper>
                                                      
                                                      
                                                            
                                                      {/* Select Date Range: */}

                                                      <Grid container direction="row" border={0} alignItems="flex-start" item xs={12} marginTop={.5}  sx={{ height: '80px'}}>
                                                            
                                                            <Grid container direction="row" padding={.5} paddingLeft={1}  marginBottom='1px' item xs={12} style={{backgroundColor: 'lightgreen', borderRadius: 4,  align: 'center'}}   >
                                                                  <font><b> Available Ports: </b></font>
                                                            </Grid> 

                                                            <Grid container direction="row" padding={.5} paddingLeft={1}  marginTop='2px' marginBottom='1px' item xs={12} style={{backgroundColor: 'lightblue', borderRadius: 4,  align: 'center'}}   >
                                                                  
                                                                  <Grid container direction="column" item xs={12}  sx={{ padding: .3, paddingTop: 1.3, alignContent: 'center', justify: "center" }} >
                                                                       <font size='4'><b> Auto-select (Random) </b></font>
                                                                  </Grid> 
                                                                  
                                                                  
                                                            </Grid>

                                                      </Grid>

                                                      <Grid container direction="row" border={0} alignItems="flex-start" item xs={12} marginTop={1.5}  marginBottom={2.5} sx={{ height: selectedFile !== '' && selectedFile !== 'No File'? '80px': '40px' }}>
                                                            
                                                            <Grid container direction="row" padding={.5} paddingLeft={1}  marginBottom='1px' item xs={12} style={{backgroundColor: 'lightgreen', borderRadius: 4,  align: 'center'}}   >
                                                                  <font><b> Filename: </b></font>
                                                            </Grid> 

                                                            <Grid container direction="row" padding={.5} paddingLeft={1}  marginTop='2px' marginBottom='1px' item xs={12} style={{backgroundColor: 'lightblue', borderRadius: 4,  align: 'center'}} sx={{border: '1px dashed darkgreen '}}  >
                                                                  
                                                                  <Grid container direction="column" item xs={12}  sx={{ padding: .3, paddingTop: 1.3, paddingBottom: .3, alignContent: 'center', justify: "center" }} >
                                                                       <font id='nofile' size='3'><b> {`${selectedFile!==''? selectedFile: 'No File' } `} </b></font>
                                                                  </Grid> 
                                                                  <Grid container direction="column" item xs={12}  sx={{ padding: .3, paddingTop: 0, paddingBottom: .5, alignContent: 'center', justify: "center" }} >
                                                                        
                                                                        {/* {  alert(`(showProgressBar !==false && selectedFile !== '' && selectedFile !== 'No File') : ${ (showProgressBar !==false || ( selectedFile !== '' && selectedFile !== 'No File') )}`) } */}
                                                                        
                                                                        {/* { 
                                                                             (showProgressBar !==false || ( selectedFile !== '' && selectedFile !== 'No File') )  && 

                                                                                      
                                                                                    <>   
                                                                                          <label id='lblProgbarText' for="progress-bar" align='center'>In progress ... <font size='5' color='green'> {`${progressCtr>100? 100: progressCtr}%`} </font>   </label>
                                                                                          <progress id='progbar' min={0} max={100} value = { progressCtr>100? 100: progressCtr } style={{ width: '100%', height: '.8', 'background-color': 'ffffff' }} /> 
                                                                                    </> 
                                                                                  
                                                                           
                                                                        } */}
                                                                        { 
                                                                              ( selectedFile !== '' && selectedFile !== 'No File')  ?  
                                                                                    <>   
                                                                                          <label id='lblProgbarText' for="progress-bar" align='center'><font size='5' color='green'> {`${progressCtr >= 100? 'Complete 100': `In progress ... ${progressCtr}`} %`} </font>   </label>
                                                                                          <progress id='progbar' min={0} max={100} value = { progressCtr>100? 100: progressCtr } style={{ width: '100%', height: '.8', 'background-color': 'ffffff' }} /> 
                                                                                    </> 
                                                                                :  showProgressBar === true && 
                                                                                     <>   
                                                                                          <label id='lblProgbarText' for="progress-bar" align='center'><font size='5' color='green'> {`${progressCtr >= 100? 'Complete 100': `In progress ... ${progressCtr}`} %`} </font>   </label>
                                                                                          <progress id='progbar' min={0} max={100} value = { progressCtr>100? 100: progressCtr } style={{ width: '100%', height: '.8', 'background-color': 'ffffff' }} /> 
                                                                                     </>                                                                                          
                                                                                      //          alert(`showProgressBar :${showProgressBar}`)

                                                                                  
                                                                                                
                                                                        }


                                                                        
                                                                  </Grid> 
                                                                  
                                                            </Grid>

                                                      </Grid>       
                                                          
                                                          
                                                </Grid>


                                                {/* <Grid container direction="row" alignItems="flex-start" item xs={1} marginTop={.5}  sx={{ height: '20px', paddingTop: .5,}}>
                                                       <font><b> File name: </b></font>

                                                </Grid>       */}

                                                {/* Tabs */}

                                                <Grid container direction="row" alignItems="flex-start" item xs={1} marginTop={2}  sx={{ height: '240px', paddingTop: .5,}}>
                                                            
                                                      <Grid container direction="row" padding={.5} paddingLeft={2}  marginTop={1} marginBottom='1px' item xs={12} style={{backgroundColor: 'divider', borderRadius: 4,  align: 'center'}}   >
                                                      
                                                            {/* <Tabs Profile={Profile} setProfile={setProfile} Depts={Depts}/> */}
                                                            <Tabs showProgressBar={showProgressBar} setShowProgressBar={setShowProgressBar} selectedFile={selectedFile} setSelectedFile={setSelectedFile} Recipients={Recipients} setRecipients={setRecipients}  BlstMessage={BlstMessage}  setBlstMessage={setBlstMessage}  setProgressCtr={setProgressCtr} />

                                                      </Grid>


                                                      {/* Starts to log-in for the next shift schedule */}
                                                      {/* <Grid container direction="row" padding={.5} paddingLeft={1} marginBottom='10px' marginTop='4px' item xs={12}  style={{borderRadius: 0,  align: 'center'}} sx={{ border: '3px dashed orange; border-width: 10 1px 1px 0'}}  >
                                                                  
                                                                  <Grid container direction="row" padding={.5} paddingLeft={2}  marginBottom='1px' item xs={6} style={{backgroundColor: 'tomato', borderRadius: 4,  align: 'center'}}   >
                                                                        
                                                                        <CheckBox1 name='RequiredMinAllowedBeforeNextShifttoStartEnabled'  value= { Profile.RequiredMinAllowedBeforeNextShifttoStartEnabled } label='Starts to log-in for the next shift schedule' fontColor='darkblue' onChange={ 
                                                                                    (evt) => { 
                                                                                          setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value  }))
                                                                                    }
                                                                              } 
                                                                        />

                                                                  </Grid>

                                                                  <Grid container direction="row" alignItems="left"  item xs={4} marginLeft={1}  border={0}  marginBottom={2} marginTop={1} >
                                                                        
                                                                        <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, paddingTop: 1,  alignContent: 'center' }} >
                                                                              <span>As early as</span>
                                                                        </Grid> 
                                                                        <Grid container direction="column" item xs={4}  alignItems="flex-start" sx={{ padding: .3}} >
                                                                              <TextField name='RequiredMinAllowedBeforeNextShifttoStart'  inputProps={{ style: { fontSize: ".8", height: '31px', padding: '0 8px',}, }}   value={Profile.RequiredMinAllowedBeforeNextShifttoStart} onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) )  } size="medium" variant="outlined" fullWidth required/>
                                                                        </Grid>
                                                                        <Grid container direction="column" item xs={2}  alignItems="flex-start" sx={{ padding: .3, paddingTop: 1,  alignContent: 'right' }} >
                                                                              <span>Min(s)</span>
                                                                        </Grid> 
                                    
                                                                  </Grid>
                                                                  
                                                      </Grid> */}


                                                      {/* Remark / Notes */}
                                                      {/* <Grid container direction="row" padding={.5} paddingLeft={1}  marginBottom='10px' item xs={12}  style={{borderRadius: 0,  align: 'center'}} sx={{ border: '2px dotted darkgreen; border-width: 3 1px 1px 0'}}  >
                                                                  
                                                            <Grid container direction="row" alignItems="left"  item xs={4} marginLeft={1}  border={0}  marginBottom={2} marginTop={1} >
                                                                  
                                                                  <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3, paddingTop: 1,  alignContent: 'center' }} >
                                                                        <span>Reasons</span>
                                                                  </Grid> 
                                                                  <Grid container direction="column" item xs={6}  alignItems="flex-start" sx={{ padding: .3}} >
                                                                        <TextField name='DODReasons'  inputProps={{ style: { fontSize: ".8", height: '30px', width: '340px', padding: '0 10px',}, }}  size="medium"  multiline rows={3} autoComplete="off" variant="filled" value={Profile.DODReasons} onChange={ (evt) => setProfile ( (prev) => ({...prev, [evt.target.name]: evt.target.value }) ) }  />
                                                                  </Grid>
                                                            
                                                            </Grid>
                                                                  
                                                      </Grid> */}







                                                            
                                                </Grid>
                                                
                                         
                                         </Grid>


                                    </Grid>
                                    
                        </Grid>
                        
                  </Grid> 

               
            </Paper>
        
        
      //   </Box>


              
             

      )

} );




export default SendSms;

