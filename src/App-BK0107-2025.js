
import React , {useState, useRef, useEffect, useMemo} from 'react';
import {useNavigate} from 'react-router-dom';

import { useSelector, useDispatch } from 'react-redux';

import { authenticateUser,fetchUserPrivileges, fetchUserRecordLevelRights, fetchProfileStatus, fetchSystemPrivileges,AllSystemPrivileges,fetchSystemPrivilegesStatus, validateUser, getValidate, userAuthData } from './features/users/authsSlice';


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

            setAuthData(tmpAuthData);

    }, [tmpAuthData, dispatch])

    
    const [isValidatePass, setValidatePass] = useState(false);




    const OnValidatePass = (evt) => {
        
        
        evt.preventDefault();

        
        dispatch ( authenticateUser ( {Username: User, Password: Pwd, isAdminAccess: AccessType === 'ADMIN',  isValidate: false}  ) )      
    
       //  alert (`authData.isValidate : ${authData.isValidate}`)
        // alert (`authData : ${JSON.stringify(authData)}`)
        // if (isValidate === true ) { && fetchProfileStatus === 'Succeeded'
        
        if ( Boolean(authData.isValidate) === true ) {
                        
                    // dispatch ( fetchUserPrivileges({GrpCode: authData.GrpCode, setfetchProgressValue}) ) ;     
                    // dispatch ( fetchUserRecordLevelRights(USRCode) ) ;     
                    setUser('');
                    setPwd('');
                    setValidatePass(true);
                    
        } else {
                    // alert('not valid')
                    setValidatePass(false);
                    setErrMsg('Invalid User!');
                    return 0;
        }

    }

    useEffect ( () => {

            if ( Boolean(authData.isValidate) === true ) {
                setUser('');
                setPwd('');
                setValidatePass(true);
            }
                   
            
   }, [authData.isValidate])

    
    useEffect ( () => {
        
        if (Boolean(authData.isValidate) === true && isValidatePass === true ) {
            dispatch ( fetchUserPrivileges({GrpCode: authData.GrpCode, setfetchProgressValue}) ) ; 
            //dont run: not required:  dispatch ( fetchUserRecordLevelRights({USRCode: authData.USRCode, setfetchProgressValue}) ) ; 
            dispatch ( fetchSystemPrivileges({GrpCode: authData.GrpCode}) ) ; 
        }  

    }, [authData.isValidate,authData.GrpCode, dispatch])

    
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
                
                <div className="headline-0"  > 
                    Bernales
                </div>
                <div className="headline-1"  > 
                    SMS Blasting System Ver. 1.0
                </div>

                <div  className="login">
                   
                        
                    {/* <form action="src/process-login.php" method="post"> */}
                    
                    <div className ='login-form'>

                            <div className="Title-Login"  > 
                                <font size='10' color='darkblue'><b>Login</b> </font>
                            </div> 

                            <form onSubmit={ (evt) => OnValidatePass (evt) }>
                                
                                <div className="form-group">
                                    {/* <input type="email" name="email" ref={userRef} placeholder="email" value={User} onChange = { (evt) => setUser(evt.target.value) }  required /> */}
                                    <input type="text" name="email" ref={userRef} placeholder="Enter username" value={User} onChange = { (evt) => setUser(evt.target.value) }  required />
                                </div>  
                                
                                <div className="form-group">
                                    <input type="password" id="password" name="password" placeholder="Enter password" value={Pwd} className="password"  onChange={ (evt) => setPwd (evt.target.value) } required />
                                </div>  

                                <div className="show-password">
                                    <input id="show-password" type="checkbox" onClick= {showPassword }/>
                                    <label htmlFor="show-password" > show password </label>
                                </div> 

                                <button type="submit" name="submit" className="btn"  color='darkblue' > login </button>

                                {
                                    Boolean(isValidatePass) ===  false? <p ref = {errRef} aria-live='assertive'> <b><font size={6} color='red'> {errMsg} </font> </b> </p> : null
                                }
                                
                            </form>
                    </div>

                    <div className='login-banner'>
                        <div className='logo'>
                        
                        </div>
                        <div className="social">
                            <a href="https://www.facebook.com" target="_blank" className="facebook"></a>
                            <a href="https://www.linkedin.com" target="_blank" className="linkedin"></a>
                            <a href="https://www.youtube.com" target="_blank" className="youtube"></a>
                            <a href="https://www.instagram.com" target="_blank" className="instagram"></a>
                        </div>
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
