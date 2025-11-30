import React from 'react';
import dayjs from 'dayjs';
import TextField from '@mui/material/TextField';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { TimePicker as MUITimePicker } from '@mui/x-date-pickers/TimePicker';

export default function TimePicker({ value, onChange, label = '', name = 'LogTime', isDisabled}) {
  
   const handleChange = (newValue) => {
      if (onChange && newValue) {
         onChange({
         target: {
            name,
            value: newValue.format('MM/DD/YYYY hh:mm A'), // or 'HH:mm' for 24-hour format
         },
         });
      }
  };

  return (
      <LocalizationProvider dateAdapter={AdapterDayjs}>
         <MUITimePicker
            label={label}
            value={value ? dayjs(value, 'MM/DD/YYYY hh:mm A') : dayjs()}
            disabled={isDisabled}
            onChange={handleChange}
            sx={{
               width: '100%',
               padding: 0,
            }}
            slotProps={{
               textField: { size: 'small' },
            }}
         />
      </LocalizationProvider>
  );

}




