import React from 'react';
import {
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Checkbox,
  ListItemText,
  Tooltip
} from '@mui/material';


export default function SelectCheckbox({
            name,
            label,
            options = [],
            value,
            onChange,
            disabled = false,
            style = {},
            variant = 'outlined',
            valueKey = 'id',         // ⬅️ key for value (e.g. 'EmployeeID')
            labelKey = 'name',       // ⬅️ key for label (e.g. 'Fullname')
            }) 
{
  
    const resolvedValue = Array.isArray(value) ? value : ['dfdfdf'];
    
    const selectedIDs = resolvedValue.join(', ');
    
    const selectedNames = options
                            .filter((opt) => resolvedValue.includes(opt[valueKey]))
                            .map((opt) => opt[labelKey])
                            .join(', ');

    return (
        <FormControl variant={variant} style={style}>
            <InputLabel>{label}</InputLabel>
            
            <Tooltip title={selectedNames || 'No selection'} arrow placement="top">
                
                <Select
                    label={label}
                    name={name}
                    multiple
                    value={resolvedValue}
                    onChange={onChange}
                    disabled={disabled}
                    renderValue={ (selected) =>
                                  options
                                    .filter((opt) => selected.includes(opt[valueKey]))
                                    .map((opt) => opt[labelKey])
                                    .join(', ')
                                }
                >
                    {options.map((option) => (
                    <MenuItem key={option[valueKey]} value={option[valueKey]}>
                        <Checkbox checked={resolvedValue.includes(option[valueKey])} />
                        <ListItemText
                            primary={`${option[valueKey]} - ${option[labelKey]}`}
                        />
                    </MenuItem>
                    ))}
                </Select>
            </Tooltip>

        </FormControl>
    );

}