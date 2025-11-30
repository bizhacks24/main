import React, { useState, useEffect } from "react";
import { useDispatch } from "react-redux";

import "./CSS/UserRegister.css"; // External CSS

import { fetchProfile } from "../../features/hr/employeesSlice";
import { fetchNewGeneratedID, addNewRecord, checkUserPassword, checkPasswordExistStatus, checkUsernameExistsStatus } from "../../features/users/usersSlice";


const UserRegister = ({ onClose }) => {
  
  const dispatch = useDispatch();

  const refUsername = React.createRef();
  const refPassword = React.createRef();
  const refConfirmPassword = React.createRef();
  const [employeeID, setEmployeeID] = useState("");
  const [employeeData, setEmployeeData] = useState(null);
  const [error, setError] = useState("");

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [successReg, setSuccessReg] = useState(false); // State to track registration success


  useEffect(() => {
      const handleKeyDown = (event) => {
          if (event.key === "Escape") {
            onClose(); // Close on ESC press
          }
      };
      
      document.addEventListener("keydown", handleKeyDown);
      return () => {
        document.removeEventListener("keydown", handleKeyDown);
      };
  }, [onClose]);

  
  const handleSearch = async () => {
    try {
        const response = await dispatch(fetchProfile(employeeID));
        if (response.payload.EmployeeID) {
          setEmployeeData(response.payload);
          setError("");
        } else {
          setEmployeeData(null);
          setError("Employee not found. Please enter a valid ID.");
        }
    } catch (err) {
        setEmployeeData(null);
        setError("Employee not found. Please enter a valid ID.");
    }
  };

  const handlePasswordChange = (e) => {
      setPassword(e.target.value);
      setPasswordError(e.target.value !== confirmPassword ? "Passwords do not match." : "");
  };

  const handleConfirmPasswordChange = (e) => {
      setConfirmPassword(e.target.value);
      setPasswordError(e.target.value !== password ? "Passwords do not match." : "");
  };


  // const handleRegister = async (event) => {
    
  //    event.preventDefault(); // Stops default form submission

  //    // Validation#1: Check if employeeData is available 
  //    if (!username || !password || !confirmPassword) {
  //       setPasswordError("Please fill in all fields.");
  //       return;
  //     }
  //     if (password !== confirmPassword) {
  //       setPasswordError("Passwords do not match.");
  //       return;
  //     }
    
  //     // Validation#2: Check if password is strong enough (at least 8 characters, 1 uppercase, 1 lowercase, 1 number)
  //     // Validation#3: Check if username is already taken (this should be done in the backend ideally)
  //     // validation#4: Check if username is valid (no special characters, etc.)
  //     // validation#5: Check if username is not empty
  //     // validation#6: Check if username is not too long (max 20 characters)
  //     // validation#7: Check if username is not too short (min 3 characters)


  //     const hasPassword = await dispatch(checkUserPassword(employeeData.EmployeeID)).unwrap(); // Function to check if the user has a password
      
  //     alert(`User has a password: ${hasPassword}`); // Alert for password check
      
  //     if (hasPassword) {
  //         console.log('User has a password!');
  //     } else {
  //        console.log('User does not have a password!');
  //     }

  //     // alert(`User has a password: ${hasPassword}`); // Alert for password check

  //     if (hasPassword) {
  //        setPasswordError("User already has a password. Please check the user profile.");    
  //        return;
  //     }


  //     try {
        
  //           const {NewID} = await dispatch (fetchNewGeneratedID()).unwrap(); // Fetching new generated ID for the employee
            
  //          // alert(`New ID 102: ${JSON.stringify(NewID)}`); // Alert for new ID generation
         
  //           if (!NewID) {
  //             throw new Error("Failed to generate new ID.");
  //           }
          
  //           const employeeDataWithUsername = {
  //                 ...employeeData,  // Spread operator to copy existing employee data
  //                 USRCode:  NewID,  // Adding new user code
  //                 Username: refUsername.current.value,  // Adding username from the input field     
  //                 Password: refPassword.current.value,  // Adding password from the input field
  //                 GrpCode: "Grp07", //User group code
  //                 isRecordLevelRightsAccess: true, // Record level access
  //                 isLimitedAccess: true, // Record level access
  //                 isAdminAccess: false, // Admin access
  //                 Photo: null,
  //           };
            
  //           // alert (`Registration in progress... ${JSON.stringify(employeeDataWithUsername)}`); // Alert for registration in progress  
  //           const response = await dispatch(addNewRecord(employeeDataWithUsername)); // Dispatching the action to add a new record  
            
  //           if (response.payload.EmployeeID) {
  //             alert("Registration successful!");  
  //           } 
            


  //     } catch (err) {
  //          console.error("Error adding new record:", err);
           
  //     }

  // };

  
  const handleRegister = async (event) => {
        event.preventDefault(); // Stops default form submission

        setPasswordError ("")
        setSuccessReg(false) // Reset success state
        // Trim inputs to avoid extra spaces
        const trimmedUsername = refUsername.current.value.trim();
        const trimmedPassword = refPassword.current.value.trim();
        const trimmedConfirmPassword = confirmPassword.trim();

        // Validation#1: Ensure fields are filled
        if (!trimmedUsername || !trimmedPassword || !trimmedConfirmPassword) {
            setPasswordError("Please fill in all fields.");
            return;
        }

        // Validation#2: Ensure password strength (8+ chars, uppercase, lowercase, number)
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
        if (!passwordRegex.test(trimmedPassword)) {
            setPasswordError("Password must have at least 8 characters, 1 uppercase, 1 lowercase, and 1 number.");
            return;
        }

        // Validation#3: Ensure passwords match
        if (trimmedPassword !== trimmedConfirmPassword) {
            setPasswordError("Passwords do not match.");
            return;
        }

        // Validation#4: Ensure username contains only letters and numbers (no special characters)
        const usernameRegex = /^[a-zA-Z0-9]+$/;
        if (!usernameRegex.test(trimmedUsername)) {
            setPasswordError("Username must only contain letters and numbers.");
            return;
        }

        // Validation#5: Ensure username is not empty (already checked above)
        
        // Validation#6: Ensure username is not too long (max 20 characters)
        if (trimmedUsername.length > 20) {
            setPasswordError("Username must not exceed 20 characters.");
            return;
        }

        // Validation#7: Ensure username is not too short (min 3 characters)
        if (trimmedUsername.length < 3) {
            setPasswordError("Username must be at least 3 characters long.");
            return;
        }

        // Validation#8 (Backend): Check if username is already taken
        try {
            const usernameExists = await dispatch(checkUsernameExistsStatus({userId: employeeData.EmployeeID, userName: trimmedUsername})).unwrap();
            console.log(`usernameExists`,usernameExists)
            if (usernameExists) {
                setPasswordError("Username is already taken. Please choose another.");
                return;
            }
        } catch (error) {
            console.error("Error checking username availability:", error);
            setPasswordError("Failed to check username availability.");
            return;
        }

         // Validation#9 (Backend): Check if username is already taken
         try {
            const passwordExists = await dispatch(checkPasswordExistStatus({userName: trimmedUsername, password: trimmedConfirmPassword})).unwrap();
            if (passwordExists) {
                setPasswordError("Password is already taken. Please choose another.");
                return;
            }
        } catch (error) {
          console.error("Error checking password availability:", error);
          setPasswordError("Failed to check password availability.");
          return;
        }



        // Validation#10 Check if user already has a password (API call)
        const hasPassword = await dispatch(checkUserPassword(employeeData.EmployeeID)).unwrap();
        
        if (hasPassword) {
            setPasswordError("User already has a password. Please check the user profile.");
            return;
        }




        try {
            // Fetch new generated ID
            const { NewID } = await dispatch(fetchNewGeneratedID()).unwrap();
            if (!NewID) {
                throw new Error("Failed to generate new ID.");
            }

            // Prepare employee data
            const employeeDataWithUsername = {
                ...employeeData,
                USRCode: NewID,
                Username: trimmedUsername,
                Password: trimmedPassword,
                GrpCode: "Grp07",
                isRecordLevelRightsAccess: true,
                isLimitedAccess: true,
                isAdminAccess: false,
                Photo: null,
            };

            // Submit registration
            const response = await dispatch(addNewRecord(employeeDataWithUsername));

            if (response.payload?.EmployeeID) {
                alert("Registration successful!");
                onClose();  
            } else {
                throw new Error("Failed to register user.");
            }

        } catch (err) {
            console.error("Error adding new record:", err);
            setError(`Error: ${err.message}`);
        }

        
        setSuccessReg(true); // Set success state to true


 };





  return (
      <div className="popup-overlay">
        
        <div className={`popup-content ${employeeData ? "expanded" : ""}`}>
         
         {!employeeData ? (
              <>
                  <h3>Employee Registration</h3>
                  
                  <input
                    type="text"
                    placeholder="Enter Employee ID"
                    value={employeeID}
                    onChange={(e) => setEmployeeID(e.target.value)}
                    style={{ marginBottom: "12px" }}
                  />
                  
                  <button className="search-button" onClick={handleSearch} style={{ marginRight: "12px" }}>
                    Search
                  </button>

                  <button className="cancel-button" onClick={onClose}>Cancel</button>
                  {error && <p className="error-text">{error}</p>}
              
              </>

          ) : (
            
            <form onSubmit={handleRegister}>
                <h3>Employee Profile</h3>
                
                <p><strong>Employee ID:</strong> {employeeData.EmployeeID}</p>
                
                <div className="employee-details">
                  <p><strong>Last Name:</strong> {employeeData.Lastname}</p>
                  <p><strong>First Name:</strong> {employeeData.Firstname}</p>
                  <p><strong>Middle Name:</strong> {employeeData.Middlename}</p>
                  <p><strong>Position:</strong> {employeeData.Position}</p>
                  <p><strong>Employment Status:</strong> {employeeData.Status}</p>
                  
                  {/* <p><strong>Assigned User code:</strong> {employeeData.Status}</p> */}


                  {/* Additional Registration Fields */}
                  <input ref={refUsername}         type="text"     placeholder="Enter Username" style={{ marginBottom: "6px", marginTop: "12px" }} value={username} onChange={(e) => setUsername(e.target.value)} />
                  <input ref={refPassword}         type="password" placeholder="Enter Password" style={{ marginBottom: "6px" }}  value={password} onChange={handlePasswordChange} />
                  <input ref={refConfirmPassword}  type="password" placeholder="Confirm Password" style={{ marginBottom: "8px" }} value={confirmPassword} onChange={handleConfirmPasswordChange} />

                  {
                     passwordError &&  <p className="error-text">{passwordError}</p>
                  }  
                  {
                     successReg && <p className="success-text">Registration successful!</p>
                  }
                  {
                      error && <p className="error-text">{error}</p>
                  }

                  {/* Register and Cancel Buttons */}
                  <div className="button-group">
                    <button type="submit" className="register-button" > Register </button>
                    <button type="button" className="cancel-button" onClick={onClose}>Cancel</button>
                     
                    
                    
                  </div>

                </div>
            </form>

          )}

        </div>

      </div>

  );
};

export default UserRegister;