import React, {useState} from 'react';

import { LocalizationProvider, DateTimePicker as MUIDateTimePicker, StaticDateTimePicker }  from '@mui/x-date-pickers'; 

import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';


// import { TextField, Stack } from '@mui/material';
// import  AdapterDateFns from '@mui/lab/AdapterDateFns'; 




export default function DateTimePicker (props) {
      
      const {name, label, value, onChange}  = props;

      const convertToDefaultParam = (name, value) => (
            { 
               target:  { name, value },
            }
      )

      return (
               <LocalizationProvider dateAdapter={AdapterDayjs}>
                   < MUIDateTimePicker
                        label='Select Date & Time'
                        // value={dayjs('2022-04-17T15:30')}
                        views={['year', 'day', 'hours', 'minutes', 'seconds']}
                   />
               </LocalizationProvider>  
                  
            
      )
     
}


export function DateTimePickerStaticLandscape (props) {
      
   const {name, label, value, onChange}  = props;

   const convertToDefaultParam = (name, value) => (
         { 
            target:  { name, value },
         }
   )

   return (
            <LocalizationProvider dateAdapter={AdapterDayjs}>
                < StaticDateTimePicker
                     label='Select Date & Time'
                     orientation='landscape'
                />
            </LocalizationProvider>  
               
         
   )
  
}

