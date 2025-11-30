
// App.js // JAN.07, 2025

import React , {useState, useRef, useEffect, useMemo} from 'react';
import {useNavigate} from 'react-router-dom';

import { useSelector, useDispatch } from 'react-redux';
import { useMediaQuery } from '@mui/material';


import { authenticateUser,fetchUserPrivileges, fetchUserRecordLevelRights, fetchProfileStatus, fetchSystemPrivileges,AllSystemPrivileges,fetchSystemPrivilegesStatus, validateUser, getValidate, userAuthData } from './features/users/authsSlice';

import {setXAuthData, setOnlineUserData, getOnlineUser} from './api/global';


// import logo from './logo.svg';
import './App.css';
import './css/style.css';
import './css/forms.css';
import './css/login.css';

// // routes
// import Router from './routes';

// import  "./inc/jquery-3.6.0.min";
import SideBar from "./inc/vertical-nav-bar";


// import "./inc/jquery-3.6.0.min"
// import Slide from "./inc/vertical-nav-bar-slide";




const showPassword = (evt) =>  {
  
      let x = document.getElementById("password");
  
      if (x.type === "password" && evt.target.value === "on") {
          x.type = "text";
      } else {
          x.type = "password";
      }

}






const Login = ()=> {
    
    const dispatch = useDispatch();
    
    const userRef = useRef();
    const errRef = useRef();

    const [User, setUser] = useState('');
    const [Pwd, setPwd] = useState('');
    const [errMsg, setErrMsg] = useState('');

    const [AccessType, setAccessType] = useState("ADMIN");
    const [AccessCode, setAccessCode] = useState("");
    const [fetchProgressValue, setfetchProgressValue]  = useState (0);
    
    const navigate = useNavigate();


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




    // const OnValidatePass = async (evt) => {
    //     evt.preventDefault();
    
    //     try {
    //         const result = await dispatch(
    //             authenticateUser({ Username: User, Password: Pwd, isAdminAccess: AccessType === 'ADMIN', isValidate: false })
    //         ).unwrap(); // Unwraps the result or throws if rejected
    
    //         if (result.isValidate) {
                
    //             authData && setOnlineUserData ({USRCode: authData.USRCode, Username: authData.Username, Gateway: authData.Gateway});
    //             authData && getOnlineUser ({USRCode: authData.USRCode});

    //             setValidatePass(true);
    //             setErrMsg('');
    //             setUser('');
    //             setPwd('');
    //         } else {
    //             setValidatePass(false);
    //             setErrMsg('Invalid credentials, please try again.');
    //         }
    //     } catch (error) {
    //         // Handle rejectedWithValue error here
    //         console.error('Error during login:', error.message || error);
    //         setErrMsg(error.message || 'Something went wrong. Please try again.');
    //     }
    // };
    
    const OnValidatePass = async (evt) => {
        evt.preventDefault();
        
        try {
            // Dispatch the authentication action
            const result = await dispatch(
                authenticateUser({ Username: User, Password: Pwd, isAdminAccess: AccessType === 'ADMIN', isValidate: false })
            ).unwrap(); // Unwraps the result or throws if rejected
    
            if (result.isValidate) {
                // Set online user data using values from `result` instead of `authData`
                await setOnlineUserData({
                    USRCode:  result.USRCode,
                    Username: result.Username,
                    Gateway:  result.Gateway || null  //Gateway is not yet exist here!
                });
    
                // Get the online user details
                getOnlineUser({USRCode: result.USRCode});
    
                // Clear form fields and show success
                setValidatePass(true);
                setErrMsg('');
                setUser('');
                setPwd('');
            } else {
                // Handle invalid login attempt
                setValidatePass(false);
                setErrMsg('Invalid credentials, please try again.');
            }
        } catch (error) {
            // Handle rejectedWithValue error here
            console.error('Error during login:', error.message || error);
            setErrMsg(error.message || 'Something went wrong. Please try again.');
        }
    };

    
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

    useEffect( () => {
         
        // "".concat(AuthData.GrpCode).toUpperCase() === 'GRP03' && window.location.replace('/sms')
        Boolean(authData.isValidate) === true && "".concat(authData.GrpCode).toUpperCase() === 'GRP03' && navigate('/sms')

     }

    ,[authData.isValidate])  //,[authData])


     
    return ( 
           
        
        Boolean(authData.isValidate) === true && isValidatePass === true ? 
         
            // <Router AuthData={tmpAuthData} />
            
            // <Home AuthData={tmpAuthData} />
            // window.location.replace('/sms'); // or window.location.href = '/sms';
              <>
              
              < SideBar AuthData={tmpAuthData} AuthSystemPrivileges={tmpSystemPrivileges}/>
              
              {/* { tmpAuthData.GrpCode.toUpper() === 'GRP03' && navigate ('/SMS', { replace: true })  } */}
              
              
              </>

        
        : 
       
           <div className="login-container">
             <>
                
                {/* <div className="headline-0"  > 
                     Bernales
                </div>
                <div className="headline-1"  > 
                     SMS Blasting System Ver. 1.0
                </div> */}

                <div  className="login">
                   
                        
                    {/* <form action="src/process-login.php" method="post"> */}
                    
                    <div className ='login-form'>

                            <div className="Title-Login"  > 
                                <font size='9' color='darkblue'><b>Authentication</b> </font>
                            </div> 

                            <form onSubmit={ (evt) => OnValidatePass (evt) } >
                                
                                <div className="form-group">
                                    {/* <input type="email" name="email" ref={userRef} placeholder="email" value={User} onChange = { (evt) => setUser(evt.target.value) }  required /> */}
                                    <input type="text" name="email" ref={userRef} placeholder="Enter username" 
                                           value={User} 
                                           onChange = { (evt) => { 
                                                                    setUser(evt.target.value)
                                                                    setErrMsg('');
                                                        } 
                                           }  
                                           required />
                                </div>  
                                
                                <div className="form-group">
                                    <input type="password" id="password" name="password" placeholder="Enter password" 
                                           value={Pwd} className="password"  
                                           onChange={ (evt) => { 
                                                                setPwd (evt.target.value) 
                                                                setErrMsg('');
                                                       }
                                           } 
                                           required />
                                </div>  

                                <div className="show-password">
                                    <input id="show-password" type="checkbox" onClick= {showPassword }/>
                                    <label htmlFor="show-password" > show password </label>
                                </div> 

                                <button type="submit" name="submit" className="btn"  color='darkblue' > login </button>
                                
                                {/* Debugging outputs */}
                                {console.group("Debug Info")}
                                {console.log(`isValidatePass: ${isValidatePass}`)}
                                {console.log(`authData.isValidate: ${authData.isValidate}`)}
                                {console.log(`errMsg: ${errMsg}`)}
                                {console.groupEnd()}
                                
                                {
                                    Boolean(isValidatePass) ===  false && User !== '' && Pwd !== ''
                                                   ? <p ref = {errRef} aria-live='assertive'> <b><font size={6} color='red'> {errMsg} </font> </b> </p> 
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
                    </div>

                </div> 
            </>  
         
           </div> // <!-- login-container -->
   )


   

}




const App = () =>  {
    
  return (
          <div className="App">
               < Login />
          </div>
         );
}


export default App;
