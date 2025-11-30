
import {Routes, Route, useLocation, useNavigate} from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux';

import {Users, UserGroups, UserPrivileges, SystemPrivileges } from './Pages/Adm';


import { userAuthData } from './features/users/authsSlice';


import { 
    Grid, Paper
    } from '@mui/material';

import './css/all.min.css';
import './css/style.css';
import './css/tally.css';
import './css/media-queries.css';
import './img/others/favicon.png';


// import Navbar from './HrPages/HrMenu';
import BurgerMenu from './Pages/Adm/Components/AdmHamburgerMenu';

import SideBar from "./inc/vertical-nav-bar";


const Slidex = () => {
	   
    const sidebar = document.getElementById("closed") // document.getElementsByClassName("closed")[0];   //document.querySelector('.closed');    
    const hamburgerIcon = document.querySelector('.fa-bars');

    sidebar.classList.toggle("closed")

}



const Administrator = () => {
    
    const navigate = useNavigate();
    
    const tmpAuthData = useSelector (userAuthData) ;
    
    // console.log (`tmpAuthData : ${JSON.stringify(tmpAuthData)}`)

    // navigate ('/dashboard/admin')

    return (  
            <>
                <SideBar AuthData={tmpAuthData} />

                {/* <main style= {{width: `100%`, height: `100%`, border: `1px solid black`}}> */}
                <main>
                        
                                    
                        <Grid container direction="row" xs={12} sx={{  width: '130vw', overflowX: 'hidden', paddingBottom: 0, border: 0 }} >
                            <Grid container direction="column" alignItems="flex-start" paddingTop={.5} item xs={7.5} marginTop={0}  >
                                <header>
                                    <i className="fas fa-bars" onClick={  () => Slidex() }> </i>
                                    <h2 className="text">Administrator</h2>
                                </header>
                                                
                            </Grid>
                            
                        </Grid>  
                        
                        <br/>
                        <BurgerMenu />
                        
                        
                        <br/>
                        
                        { useLocation().pathname === '/admin'? <Users /> : null}
                        { useLocation().pathname === '/admin/usergroups'? <UserGroups /> : null }
                        { useLocation().pathname === '/admin/userprivileges'? <UserPrivileges /> : null }
                        { useLocation().pathname === '/admin/systemprivileges'? <SystemPrivileges /> : null }
                        

                </main>
            </> 
    )   

}




export default Administrator;