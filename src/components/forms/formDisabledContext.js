import React, { createContext, useContext } from 'react';

// Create the context with a default value (false means not disabled)
const FormDisabledContext = createContext(false);

// Custom hook to access the disabled state
export const useFormDisabled = () => useContext(FormDisabledContext);

// Provider component to wrap around any form that needs context-based disabling
export const FormDisabledProvider = ({ disabled, children }) => (
  <FormDisabledContext.Provider value={disabled}>
    {children}
  </FormDisabledContext.Provider>
);




// *** Practical usage example ***

// import React, { useState } from 'react';
// import { TextField, Button } from '@mui/material';
// import { FormDisabledProvider, useFormDisabled } from './FormDisabledContext';

// // Custom components that respect the context
// const CustomTextField = (props) => {
//   const disabled = useFormDisabled();
//   return <TextField {...props} disabled={disabled} />;
// };

// const CustomButton = (props) => {
//   const disabled = useFormDisabled();
//   return <Button {...props} disabled={disabled} />;
// };

// export default function MyForm() {
//   const [isDisabled, setIsDisabled] = useState(true);

//   return (
//     <FormDisabledProvider disabled={isDisabled}>
//       <form>
//         <CustomTextField label="Username" />
//         <CustomTextField label="Email" />
//         <CustomButton>Submit</CustomButton>
//         <Button onClick={() => setIsDisabled(!isDisabled)}>
//           Toggle Disabled
//         </Button>
//       </form>
//     </FormDisabledProvider>
//   );
// }