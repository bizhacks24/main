
import React from 'react';
import {
  FormControl,
  InputLabel,
  Select as MUISelect,
  MenuItem,
  Checkbox,
  ListItemText,
} from '@mui/material';

export default function Select(props) {
  const {
    name,
    label,
    value,
    onChange,
    options,
    variant,
    style,
    isMultiple,
    isDisabled,
  } = props;

  const resolvedValue = isMultiple
    ? Array.isArray(value)
      ? value
      : []
    : typeof value !== 'undefined' && value !== null
    ? value
    : '';

  const renderSelected = (selected) => {
    return options
      .filter((opt) => selected.includes(opt.id))
      .map((opt) => opt.name)
      .join(', ');
  };

  return (
    <FormControl
      name={`frm${name}`}
      variant={variant || 'filled'}
      style={style?.outer || {}}
    >
      <InputLabel name={`lbl${name}`}>{label}</InputLabel>

      <MUISelect
        name={name}
        label={label}
        multiple={!!isMultiple}
        disabled={isDisabled}
        value={resolvedValue}
        onChange={onChange}
        style={
          style?.customizedX || {
            width: 246,
            height: 31,
            fontSize: '1rem',
            padding: 0,
          }
        }
        variant={variant || 'filled'}
        renderValue={isMultiple ? renderSelected : undefined}
      >
        {!isMultiple && label && (
          <option disabled value="">
            {`Select ${label}`}
          </option>
        )}

        {options.map((option) => (
          <MenuItem key={option.id} value={option.id}>
            {isMultiple && (
              <Checkbox checked={resolvedValue.includes(option.id)} />
            )}
            <ListItemText primary={option.name} />
          </MenuItem>
        ))}
      </MUISelect>
    </FormControl>
  );
}