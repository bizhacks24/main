import React from 'react';

import { TextField } from '@mui/material';

export default function TxtField (props) {
    
   const {name, label, value, onChange} = props;
   
   return (
             <TextField 
                 name=        {name}    
                 label =      {label}
                 inputProps = {{ style: { height: '35px', padding: '0 10px',}, }} 
                 size=        'small'
                 variant=     'outlined'
                 value=       {value}
                 onChange=    {onChange}
             />

              

         )

}