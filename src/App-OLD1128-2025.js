// App.js // JAN.07, 2025

import React , {useState, useRef, useEffect, useMemo} from 'react';
import {useNavigate} from 'react-router-dom';

import { useSelector, useDispatch } from 'react-redux';

import Axios from 'axios';
import {store} from './store';
import {setSession, clearSession} from './features/session/sessionSlice';

import { Grid, useMediaQuery } from '@mui/material';


import { authenticateUser,fetchUserPrivileges, fetchUserRecordLevelRights, fetchProfileStatus, fetchSystemPrivileges,AllSystemPrivileges,fetchSystemPrivilegesStatus, validateUser, getValidate, userAuthData } from './features/users/authsSlice';

import {setXAuthData, setOnlineUserData, getOnlineUser} from './api/global';
import UserRegister from './Pages/Adm/UserRegister'; // Import the popup modal

import { setUser as setReduxUser, setEmployee as setReduxEmployee} from './features/reduxGlobal';



// @mui
import { Card, Stack, Paper, Avatar, Button, Popover, Checkbox, 
         TableContainer, Table, TableHead, TableBody, TableRow, TableCell, TablePagination, Container, MenuItem, Typography, 
         IconButton, Tooltip, Box 
       } from '@mui/material';

import Iconify from './components/iconify';


// import logo from './logo.svg';
import './App.css';
import './css/style.css';
import './css/forms.css';
import './css/login.css';

import '@fontsource/orbitron';
import LockIcon from '@mui/icons-material/Lock';  // Padlock icon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLock } from '@fortawesome/free-solid-svg-icons';

// // routes
// import Router from './routes';

// import  "./inc/jquery-3.6.0.min";
import SideBar from "./inc/vertical-nav-bar";
import ChangePasswordModal from './Pages/Adm/ChangePasswordModal';
import { ImageOutlined } from '@mui/icons-material';

import AuthHeader from './components/Login/AuthHeader'; // Import the AuthHeader component

// import "./inc/jquery-3.6.0.min"
// import Slide from "./inc/vertical-nav-bar-slide";



function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
    });
}



function ensureDeviceIdCookie() {
    const cookieName = "device_id";

    // Helper to parse cookie value
    const getCookieValue = (name) => {
        const cookie = document.cookie
            .split('; ')
            .find(row => row.startsWith(name + '='));
        return cookie ? cookie.split('=')[1] : null;
    };

    let deviceId = getCookieValue(cookieName);

    if (!deviceId) {
        deviceId = generateUUID();

        // Set the cookie (1 hour = 3600 seconds × 5 = 18000 for testing)
        document.cookie = `${cookieName}=${deviceId}; path=/; max-age=18000; SameSite=Lax`;

        console.log("🔐 New Device ID set:", deviceId);
    } else {
        console.log("🔄 Existing Device ID:", deviceId);
    }

    return deviceId;
}


const showPassword = (evt) =>  {
  
      let x = document.getElementById("password");
  
      if (x.type === "password" && evt.target.value === "on") {
          x.type = "text";
      } else {
          x.type = "password";
      }

}




export const Login = () => {
    
    const dispatch = useDispatch();
    
    const userRef = useRef();
    const pwdRef = useRef(null);
    const showPwdRef = useRef(null);
    const buttonRef = useRef(null);
    const errRef = useRef();
    
    const [showPwdState, setShowPwdState] = useState(false); // New state


    const [User, setUser] = useState('');
    const [Pwd, setPwd] = useState('');
    const [errMsg, setErrMsg] = useState('');

    const [AccessType, setAccessType] = useState("ADMIN");
    const [AccessCode, setAccessCode] = useState("");
    const [fetchProgressValue, setfetchProgressValue]  = useState (0);
    
    const [isRegisterOpen, setRegisterOpen] = useState(false); // Controls popup visibility
    const [isChangePwdOpen, setChangePwdOpen] = useState(false);


    const [enterCount, setEnterCount] = useState(0); // Counter for Enter key presses




    const handleKeyDown = (event, currentRef, nextRef) => {
        if (event.key === "Enter" || event.key === "Tab") {
            event.preventDefault(); // Prevent default tab behavior
           
            // Skip focus shift if the current element is the "Register Employee" button
             if (document.activeElement.classList.contains("btnRegister")) return;

            nextRef.current?.focus(); // Move focus to the next input or button
        }
    };

    const handleFocus = () => {
        if (buttonRef.current) {
            buttonRef.current.style.outline = "2px solid blue";
            buttonRef.current.style.boxShadow = "0 0 5px rgba(0, 0, 255, 0.5)"; // Subtle glow effect
        }
    };

    const handleBlur = () => {
        if (buttonRef.current) {
            buttonRef.current.style.outline = "none";
            buttonRef.current.style.boxShadow = "none";
        }
    };

    
    // const handleKeyDownButton = (event) => {
    //     if (event.key === "Enter") {
    //         event.preventDefault();
    
    //         // Ensure the button reference exists before triggering click
    //         if (buttonRef.current) {
    //             buttonRef.current.click();
    //         }
    //     }
    // };

    const handleKeyDownButton = (event) => {
        if (event.key === "Enter") {
            event.preventDefault();
    
            // Ensure the active element is NOT the "Register Employee" button
            if (document.activeElement.classList.contains("btnRegister")) return;
    
            // Trigger the login button's click event
            buttonRef.current?.click();
        }
    };


    useEffect(() => {
        userRef?.current?.focus && userRef.current.focus();
    }, []); 

    useEffect(() => {
        setErrMsg(''); 
    }, [User, Pwd]) 


    useEffect(() => {

        const handleEsc = (event) => {
            
                if (event.key === 'Escape') {
                    setUser("")
                    setPwd("")
                    setErrMsg("")

                    // document.getElementsByName('AccessCode').value = ""
                    // document.getElementsByName('Username').value = ""
                    // document.getElementsByName('Password').value = ""
                };
                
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

        document.addEventListener('keyup',  handleEsc, );
        document.addEventListener('keydown',  handleEnterButton, );
        

        return () => {
            document.removeEventListener('keyup', handleEsc);
            document.removeEventListener('keydown', handleEnterButton);
        };

    }, []);

    
    
    const tmpAuthData = useSelector (userAuthData);
    const tmpSystemPrivileges = useSelector (AllSystemPrivileges) ;

    const [authData, setAuthData] = useState({isValidate: false, USRCode: '', GrpCode: '', GrpName: ''}); // useSelector (userAuthData) ;

    

    useEffect ( () => {

        tmpAuthData && setAuthData(tmpAuthData);

    }, [tmpAuthData, dispatch])

    
    const [isValidatePass, setValidatePass] = useState(false);

    
    const OnValidatePass = async (evt) => {

        evt.preventDefault();
        
         // Clear form fields and show success
        //  setValidatePass(false);
        //  setErrMsg('');
         

        try {
            // Dispatch the authentication action
            const result = await dispatch(
                authenticateUser({ Username: User, Password: Pwd, isAdminAccess: AccessType === 'ADMIN', isValidate: false })
            ).unwrap(); // Unwraps the result or throws if rejected
    
            
            if (result.isValidate && result.message.trim() === 'Access granted!') {
            
                // Set online user data using values from `result` instead of `authData`
                await setOnlineUserData({
                    USRCode:  result.USRCode,
                    Username: result.Username,
                    Gateway:  result.Gateway || null  //Gateway is not yet exist here!
                });
    
                // Get the online user details
                getOnlineUser({USRCode: result.USRCode});
    
                
                
                await dispatch(setReduxUser({ USRCode: result.USRCode, EmployeeID: result.EmployeeID }));
                await dispatch(setReduxEmployee({ EmployeeID:  result.EmployeeID}));

                 

                // Clear form fields and show success
                setValidatePass(true);
                setErrMsg('');
                setUser('');
                setPwd('');


            } else {
                // Handle invalid login attempt
                setValidatePass(false);
                setErrMsg( result? result.message : 'Invalid credentials, please try again.');
            }


        } catch (error) {
            // Handle rejectedWithValue error here
            console.error('Error during login:', error.message || error);
            setErrMsg(error.message || 'Something went wrong. Please try again.');
            setValidatePass(false);
        }
    };

    // useEffect(() => {
    //     const checkSession = async () => {
    //         if (!store.getState().session.user) {
    //             try {
    //                 const res = await fetch("/api-eportal/session", { credentials: "include" });
    //                 if (!res.ok) throw new Error("Session not found");
    //                 const data = await res.json();
    //                 if (data?.session) {
    //                     dispatch(setSession(data.session));
    //                 }
    //             } catch (err) {
    //                 console.warn("Session check failed:", err);
    //             }
    //         }
    //     };
    //     checkSession();
    // }, []);

    
    useEffect ( () => {

            if ( Boolean(authData.isValidate) === true ) {
                
                setValidatePass(true);
                setUser('');
                setPwd('');
            }  
                   
            
   }, [authData.isValidate])

    
    useEffect ( () => {
        
        if (Boolean(authData.isValidate) === true && isValidatePass === true ) {
            authData && dispatch ( fetchUserPrivileges({GrpCode: authData.GrpCode, setfetchProgressValue}) ) 
            authData && dispatch ( fetchSystemPrivileges({GrpCode: authData.GrpCode}) ) ; 
            
        }  

    }, [authData.isValidate, isValidatePass, authData.GrpCode, dispatch])

    
    // {
    //     alert (`tmpAuthData :${JSON.stringify(tmpAuthData)}`)
    // }

    // useEffect( () => {
    //     Boolean(authData.isValidate) === true && "".concat(authData.GrpCode).toUpperCase() === 'GRP03' && navigate('/sms')
    // } ,[authData.isValidate])  //,[authData])


     

    return ( 
           
        
        Boolean(authData.isValidate) === true && isValidatePass === true ? 
         
            // <Router AuthData={tmpAuthData} />
            
            // <Home AuthData={tmpAuthData} />
            // window.location.replace('/sms'); // or window.location.href = '/sms';
              <>
                {/* {alert (`tmpAuthData :${JSON.stringify(tmpAuthData)}`)    }  */}
              < SideBar AuthData={tmpAuthData} AuthSystemPrivileges={tmpSystemPrivileges}/>
              
              {/* { tmpAuthData.GrpCode.toUpper() === 'GRP03' && navigate ('/SMS', { replace: true })  } */}
              
              
              </>

        
        : 
       
           <div className="login-container" >
            
             <>
                { 
                    isRegisterOpen ? <UserRegister onClose={() => setRegisterOpen(false)} /> : null
                }

                {
                    <ChangePasswordModal isOpen={isChangePwdOpen} onClose={() => setChangePwdOpen(false)} />  
                }

                
                {console.log(`isRegisterOpen: ${isRegisterOpen}`)}
                


                <div className="login-HOLD"  >
                   
               

                    {/* <form action="src/process-login.php" method="post"> */}
                    
                    <div className ='login-form'>

                        {/* <div className="Title-Login-HOLD"> */}
                        <Box
                                sx={{
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    minHeight: '45%',
                                    minWidth: '100%',
                                    flexDirection: 'column',
                                    padding: 1,
                                    boxSizing: 'border-box',
                                    overflow: 'hidden',
                                    marginBottom: 6,
                                    // backgroundColor: '#000022'
                                }}
                                >
                                
                                {/* <span
                                    // style={{
                                    //     color: '#00e6e6',                         // Neon cyan color
                                    //     fontSize: 25,
                                    //     fontWeight: 1000,
                                    //     fontFamily: 'Orbitron, sans-serif',      // Make sure Orbitron is loaded
                                    //     letterSpacing: '4px',
                                    //     textTransform: 'uppercase',
                                    //    // textShadow: '0 0 5px #00ffff, 0 0 10px #00ccff, 0 0 20px #0099cc', // glowing effect
                                    //     background: 'linear-gradient(to right, #00e6e6, #0099ff)',
                                    //     WebkitBackgroundClip: 'text',
                                    //     WebkitTextFillColor: 'transparent',
                                    //     display: 'inline-block',
                                    // }}
                                    // style={{
                                    //     fontFamily: 'Orbitron, sans-serif',
                                    //     color: 'navy',
                                    //     fontWeight: 700,
                                    //     fontSize: 35,
                                    // }}
                                        
                                >           */}
                                        {/* <LockIcon
                                            style={{
                                                fontSize: 'clamp(1.5rem, 5vw, 2.5rem)',
                                                color: '#00ccff',
                                                filter: 'drop-shadow(0 0 4px #0077ff)',
                                            }}
                                        />                */}
                                        {/* <FontAwesomeIcon icon={faLock} size="lg" style={{ color: 'yellow' }} /> */}
                                        {/* <FontAwesomeIcon icon={faLock} size="sm" style={{ color: 'inherit' }} />
                                    Authentication */}
                                {/* </span> */}

                                <AuthHeader />

                        </Box>
                         
                        <form onSubmit={ (evt) => OnValidatePass (evt) } >
                            
                            
                            <div className="form-group">
                                {/* <input type="email" name="email" ref={userRef} placeholder="email" value={User} onChange = { (evt) => setUser(evt.target.value) }  required /> */}
                                <input ref={userRef} 
                                        type="text" 
                                        name="email" 
                                        placeholder="Enter username" 
                                        onFocus={() => userRef.current.style.outline = "2px solid blue"} 
                                        onBlur={() => userRef.current.style.outline = "none"} // Remove outli
                                        required
                                        value={User} 
                                        onChange = { (evt) => { 
                                                                setUser(evt.target.value)
                                                                setValidatePass(false);
                                                                setErrMsg('');
                                                                
                                                    }    
                                        }
                                    //    onKeyDown={(event) => handleKeyDown(event, userRef, pwdRef)} // Handle Enter key  
                                />
                            </div>  
                            
                            <div className="form-group">
                                <input ref={pwdRef} 
                                        // type="password" 
                                        id="password" name="password" placeholder="Enter password" 
                                        type={showPwdState ? "text" : "password"}
                                        onFocus={() => pwdRef.current.style.outline = "2px solid blue"} 
                                        onBlur={() => pwdRef.current.style.outline = "none"} // Remove outli
                                        required
                                        value={Pwd} className="password"  
                                        onChange={ (evt) => { 
                                                            setPwd (evt.target.value) 
                                                            setValidatePass(false);
                                                            setErrMsg('');
                                                    }
                                        }
                                        // onKeyDown={(event) => handleKeyDown(event, pwdRef, showPwdRef)} // Handle Enter key 
                                />
                            </div>  

                            <div className="show-password">
                                <input ref={showPwdRef} id="show-password" type="checkbox"
                                        onFocus={() => showPwdRef.current.style.outline = "2px solid blue"} 
                                        onBlur={() => showPwdRef.current.style.outline = "none"} // Remove outline on blur 
                                        // onClick= {showPassword }
                                        onClick={() => setShowPwdState(prev => !prev)}
                                        onKeyDown={(event) => handleKeyDown(event, showPwdRef, buttonRef)} // Handle Enter key 
                                />
                                <label htmlFor="show-password" > show password </label>
                            </div> 
                            
                            

                            <button className="btn"  
                                    ref={buttonRef} 
                                    type="submit" name="submit"
                                    onFocus={handleFocus}
                                    onBlur={handleBlur}
                                    style={{ backgroundColor: "darkblue", color: "white", padding: "0px 10px", cursor: "pointer" }}
                                    
                                    color='darkblue' 
                                    onKeyDown={handleKeyDownButton} // Applies only to this button
                                > 
                                    login 
                            </button>
                            {/* <button  className="btnRegister" onClick={() => setRegisterOpen(true)}>Register Employee</button> */}
                            
                            <div 
                                style={{
                                        display: 'flex',
                                        flexDirection: 'row',
                                        justifyContent: 'space-between',
                                        alignItems: 'flex-start',
                                        flexWrap: 'wrap',
                                        paddingTop: '0',
                                        paddingBottom: '16px',
                                        width: '100%',
                                   }}
                                >
                                        {/* Left Column */}
                                        <div
                                            style={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'flex-start',
                                            justifyContent: 'space-between',
                                            flex: '1 1 50%', // Acts like xs={6}
                                            padding: '3px',
                                            }}
                                        >
                                            <Tooltip title="Register Employee">
                                            <Button
                                                variant="fill"
                                                startIcon={<Iconify icon="mdi:account-plus" />}
                                                color="secondary"
                                                onClick={() => setRegisterOpen(true)}
                                                style={{
                                                        height: '41px',
                                                        fontSize: '.86rem',
                                                        padding: '0 10px',
                                                        borderRadius: '8px',
                                                        textTransform: 'none'
                                                    }}
                                            >
                                                Register Employee
                                            </Button>
                                            </Tooltip>
                                        </div>

                                        {/* Right Column */}
                                        <div
                                            style={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'flex-start',
                                            justifyContent: 'space-between',
                                            flex: '1 1 50%', // Acts like xs={6}
                                            padding: '3px',
                                            }}
                                        >
                                            <Tooltip title="Change password">
                                            <Button
                                                variant="fill"
                                                startIcon={<Iconify icon="mdi:lock-reset" />}
                                                color="secondary"
                                                onClick={() => setChangePwdOpen(true)}
                                                style={{
                                                        height: '41px',
                                                        fontSize: '.86rem',
                                                        padding: '0 10px',
                                                        borderRadius: '8px',
                                                        textTransform: 'none'
                                                    }}
                                            >
                                                Change Password
                                            </Button>
                                            </Tooltip>
                                        </div>
                            </div>




                            
                            {/* Debugging outputs */}
                            {console.group("Debug Info")}
                            {console.log(`isValidatePass: ${isValidatePass}`)}
                            {console.log(`authData.isValidate: ${authData.isValidate}`)}
                            {console.log(`errMsg: ${errMsg}`)}
                            {console.groupEnd()}
                            
                            {/* {
                                Boolean(isValidatePass) ===  false && User !== '' && Pwd !== ''
                                                ? <p ref = {errRef} aria-live='assertive'> <b><font size={6} color='red'> {errMsg} </font> </b> </p> 
                                                : null
                            } */}
                            {
                                Boolean(isValidatePass) ===  false 
                                                ? <p ref = {errRef} aria-live='assertive'> <b><font size={3} color='red'> {errMsg} </font> </b> </p> 
                                                : null
                            }
                            
                        </form>

                        
                    </div>

                    <div className='login-banner'>

                        <div className='logo'>
                        
                        </div>
                        {/* <div className="social">
                            <a href="https://www.facebook.com" target="_blank" className="facebook"></a>
                            <a href="https://www.linkedin.com" target="_blank" className="linkedin"></a>
                            <a href="https://www.youtube.com" target="_blank" className="youtube"></a>
                            <a href="https://www.instagram.com" target="_blank" className="instagram"></a>
                        </div> */}

                        {/* <button type="button" 
                                className="btnRegister" 
                                onClick={() => setRegisterOpen(true)}
                                style={{ marginBottom: '.3px' }} // Adds vertical spacing

                        >           
                                Register Employee
                        </button>  

                        <button type="button" 
                                className="btnChangePasword" 
                                onClick={() => setChangePwdOpen(true)}>Change Password
                        </button> */}


                    </div>

                </div> 
            </>  
         
           </div> // <!-- login-container -->
   )


   

}




const App = () =>  {

    const [deviceIdCookie, setDeviceIdCookie] = useState(null);
    
    useEffect(() => {
    
        const cookie = ensureDeviceIdCookie();
        setDeviceIdCookie(cookie);

        if (cookie) {
            Axios.post('/api-eportal/set-device',
                { device_id: cookie },
                {
                headers: {
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest'
                },
                withCredentials: true
                }
            )
            .then(response => {
                console.log('✅ Server response:', response.data);
            })
            .catch(error => {
                console.error('❌ Error setting cookie:', error);
            });
        }
    }, []);

    
   return (
        <div className="App">
            {deviceIdCookie && <Login DeviceID={deviceIdCookie} />}
        </div>
    );

}



export default App;
