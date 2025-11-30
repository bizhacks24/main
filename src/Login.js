// src/Login.js
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

// Import all necessary utilities, slices, and components for LOGIN
import { authenticateUser, userAuthData } from './features/users/authsSlice';
import { setXAuthData, setOnlineUserData, getOnlineUser } from './api/global';
import { setUser as setReduxUser, setEmployee as setReduxEmployee} from './features/reduxGlobal';

// Import Components for Login Page
import UserRegister from './Pages/Adm/UserRegister'; 
import ChangePasswordModal from './Pages/Adm/ChangePasswordModal';
import AuthHeader from './components/Login/AuthHeader'; 

// Import MUI/Icons (Only keep the ones needed for Login's JSX)
import { Button, Tooltip, Box } from '@mui/material';
import Iconify from './components/iconify';

// CSS Imports (Keep these relative to the Login component)
import './App.css'; 
import './css/style.css';
import './css/forms.css';
import './css/login.css';

// =======================================================
// Exported Login Component
// =======================================================

export default function Login() {
    
    const dispatch = useDispatch();
    const navigate = useNavigate();
    
    const userRef = useRef();
    const pwdRef = useRef(null);
    const showPwdRef = useRef(null);
    const buttonRef = useRef(null);
    const errRef = useRef();
    
    const [showPwdState, setShowPwdState] = useState(false); 
    const [User, setUser] = useState('');
    const [Pwd, setPwd] = useState('');
    const [errMsg, setErrMsg] = useState('');
    const [AccessType, setAccessType] = useState("ADMIN"); // Not used in this snippet but kept
    const [isRegisterOpen, setRegisterOpen] = useState(false);
    const [isChangePwdOpen, setChangePwdOpen] = useState(false);

    // Redux State/Selectors used ONLY for Login logic
    const tmpAuthData = useSelector (userAuthData);
    const [authData, setAuthData] = useState({isValidate: false, USRCode: '', GrpCode: '', GrpName: ''});
    const [isValidatePass, setValidatePass] = useState(false);

    // --- Utility Handlers ---

    // Cleaned up KeyDown handlers for better focus management
    const handleKeyDown = (event, nextRef) => {
        if (event.key === "Enter" || event.key === "Tab") {
            event.preventDefault(); 
            if (document.activeElement.classList.contains("btnRegister")) return;
            nextRef.current?.focus(); 
        }
    };

    const handleKeyDownButton = (event) => {
        if (event.key === "Enter") {
            event.preventDefault();
            if (document.activeElement.classList.contains("btnRegister")) return;
            buttonRef.current?.click();
        }
    };
    
    const handleFocus = (ref) => ref.current && (ref.current.style.outline = "2px solid blue", ref.current.style.boxShadow = "0 0 5px rgba(0, 0, 255, 0.5)");
    const handleBlur = (ref) => ref.current && (ref.current.style.outline = "none", ref.current.style.boxShadow = "none");


    // --- Login Logic ---

    const OnValidatePass = async (evt) => {
        evt.preventDefault();
        
        try {
            const result = await dispatch(
                authenticateUser({ Username: User, Password: Pwd, isAdminAccess: AccessType === 'ADMIN', isValidate: false })
            ).unwrap(); 
            
            if (result.isValidate && result.message.trim() === 'Access granted!') {
                
                await setOnlineUserData({
                    USRCode: result.USRCode,
                    Username: result.Username,
                    Gateway: result.Gateway || null 
                });

                getOnlineUser({USRCode: result.USRCode});
                await dispatch(setReduxUser({ USRCode: result.USRCode, EmployeeID: result.EmployeeID }));
                await dispatch(setReduxEmployee({ EmployeeID: result.EmployeeID }));

                setValidatePass(true);
                setErrMsg('');
                setUser('');
                setPwd('');

                // ✅ CRITICAL FIX: Navigate to the protected root route ('/')
                navigate('/', { replace: true });

            } else {
                setValidatePass(false);
                setErrMsg( result ? result.message : 'Invalid credentials, please try again.');
            }

        } catch (error) {
            console.error('Error during login:', error.message || error);
            setErrMsg(error.message || 'Something went wrong. Please try again.');
            setValidatePass(false);
        }
    };
    
    // --- Effects ---

    // Focus on username on mount
    useEffect(() => {
        userRef?.current?.focus();
    }, []); 

    // Clear error message when user or password changes
    useEffect(() => {
        setErrMsg(''); 
    }, [User, Pwd]) 

    // Update local authData from Redux selector
    useEffect(() => {
        tmpAuthData && setAuthData(tmpAuthData);
    }, [tmpAuthData, dispatch])

    // Handle authentication success and fetch privileges (This logic might be better placed in Router or a wrapper, but keeping it for now)
    useEffect ( () => {
        if ( Boolean(authData.isValidate) === true ) {
            setValidatePass(true);
            setUser('');
            setPwd('');
        }
    }, [authData.isValidate])

    // --- JSX Rendering (The part that was previously the else block in App.js return) ---
    return ( 
        <div className="login-container">
            { isRegisterOpen && <UserRegister onClose={() => setRegisterOpen(false)} /> }
            { isChangePwdOpen && <ChangePasswordModal isOpen={isChangePwdOpen} onClose={() => setChangePwdOpen(false)} /> }
            
            <div className="login-HOLD">
                <div className='login-form'>

                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '45%', minWidth: '100%', flexDirection: 'column', padding: 1, boxSizing: 'border-box', overflow: 'hidden', marginBottom: 6 }}>
                        <AuthHeader />
                    </Box>
                    
                    <form onSubmit={OnValidatePass}>
                        
                        <div className="form-group">
                            <input ref={userRef} 
                                type="text" 
                                name="email" 
                                placeholder="Enter username" 
                                onFocus={() => handleFocus(userRef)} 
                                onBlur={() => handleBlur(userRef)} 
                                required
                                value={User} 
                                onChange = { (evt) => { 
                                    setUser(evt.target.value)
                                    setValidatePass(false);
                                    setErrMsg('');
                                } } 
                            />
                        </div> 
                        
                        <div className="form-group">
                            <input ref={pwdRef} 
                                id="password" name="password" placeholder="Enter password" 
                                type={showPwdState ? "text" : "password"}
                                onFocus={() => handleFocus(pwdRef)} 
                                onBlur={() => handleBlur(pwdRef)} 
                                required
                                value={Pwd} className="password" 
                                onChange={ (evt) => { 
                                    setPwd (evt.target.value) 
                                    setValidatePass(false);
                                    setErrMsg('');
                                } }
                            />
                        </div> 

                        <div className="show-password">
                            <input ref={showPwdRef} id="show-password" type="checkbox"
                                onFocus={() => handleFocus(showPwdRef)} 
                                onBlur={() => handleBlur(showPwdRef)}
                                onClick={() => setShowPwdState(prev => !prev)}
                                onKeyDown={(event) => handleKeyDown(event, buttonRef)}
                            />
                            <label htmlFor="show-password" > show password </label>
                        </div> 
                        
                        <button className="btn" 
                                ref={buttonRef} 
                                type="submit" name="submit"
                                onFocus={() => handleFocus(buttonRef)}
                                onBlur={() => handleBlur(buttonRef)}
                                style={{ backgroundColor: "darkblue", color: "white", padding: "0px 10px", cursor: "pointer" }}
                                onKeyDown={handleKeyDownButton}
                            > 
                                login 
                        </button>
                        
                        <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', paddingTop: '0', paddingBottom: '16px', width: '100%', }}>
                            {/* Register Button */}
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'space-between', flex: '1 1 50%', padding: '3px', }}>
                                <Tooltip title="Register Employee">
                                <Button variant="fill" startIcon={<Iconify icon="mdi:account-plus" />} color="secondary" onClick={() => setRegisterOpen(true)} style={{ height: '41px', fontSize: '.86rem', padding: '0 10px', borderRadius: '8px', textTransform: 'none'}}>
                                        Register Employee
                                    </Button>
                                </Tooltip>
                            </div>

                            {/* Change Password Button */}
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'space-between', flex: '1 1 50%', padding: '3px', }}>
                                <Tooltip title="Change password">
                                    <Button variant="fill" startIcon={<Iconify icon="mdi:lock-reset" />} color="secondary" onClick={() => setChangePwdOpen(true)} style={{ height: '41px', fontSize: '.86rem', padding: '0 10px', borderRadius: '8px', textTransform: 'none'}}>
                                        Change Password
                                    </Button>
                                </Tooltip>
                            </div>
                        </div>

                        {/* Error Message */}
                        { Boolean(isValidatePass) === false && errMsg && (
                            <p ref={errRef} aria-live='assertive'> <b><font size={3} color='red'> {errMsg} </font> </b> </p> 
                        )}
                        
                    </form>
                    
                </div>
                <div className='login-banner'>
                    <div className='logo'></div>
                </div>
            </div> 
        </div>
    );
}