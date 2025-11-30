// https://www.w3schools.com/icons/fontawesome5_icons_communication.asp

import { useState, useEffect, useMemo, useCallback, useReducer } from 'react';
import { Link, Navigate, useRoutes, useLocation, Outlet, useNavigate} from 'react-router-dom';
import { useDispatch, useSelector, shallowEqual } from 'react-redux';

import Axios from 'axios';
import { FaKey, FaLock, FaUnlock } from "react-icons/fa";

// @mui
import { Tooltip, IconButton, } from '@mui/material';

import Iconify from '../components/iconify';

import swAlert from 'sweetalert2';

import '../css/media-queries.css';
import  "../css/vertical-nav-bar.css";
import '../css/style.css';
//  import  "./jquery-3.6.0.min.js";

import { userAuthData } from '../features/users/authsSlice';
import ChangePassword from '../Pages/Adm/ChangePassword';
// import {default as ReportGen} from '../Pages/Sms/ReportGen';
import {default as eProfile}  from '../Pages/Hr/EmployeeProfile';


import {setOnlineUserData, getOnlineUser,getXAuthData} from '../api/global';
// import {allSms, SmsStats, fetchSms, fetchStatus, doFetch, statistics, getSMSinQueue } from '../features/sms/smsSlice';
// import { data as dataSmsSyncProfile, SmsSyncData, doProfileFetch as doSmsSyncProfileFetch, fetchSmsSyncProfile, fetchProfStatus as fetchSmsSyncProfStatus,  } from '../features/sms/smsSyncSlice';


let curGateway = '';

const getDefaultGateway = async (defaultGateway, USRCode) => {
    
    let GTW = '';
    let response = '';
  
    try {
        response = await Axios.get(`/api-eportal/smssettings/data`, {
                                    params: { id: USRCode},
                                    withCredentials: true
                                });
        
        response = response.data.map( gtw => gtw.IsAssign && gtw)
                                .filter(gtw => Boolean(gtw.IsDefault) === true);

        GTW = response[0].Gateway;

    } catch (err) {
        GTW = defaultGateway;
    }

    console.log(`home.js::GTW: ${GTW}`);
    curGateway = GTW;
    return GTW;

};


const Slidex = () => {
	   
	const sidebar = document.getElementById("closed") // document.getElementsByClassName("closed")[0];   //document.querySelector('.closed');    
	const hamburgerIcon = document.querySelector('.fa-handshake');  // fa-handshake , fa-bars
    // const hamburgerIcon = document.querySelector('.fa-satellite-dish');  // fa-handshake , fa-bars
   
	// fas 
	sidebar.classList.toggle("closed") 

}


const Slide = () => {
	
	const handleEvent = (evt) => {
		let arrowParent = evt.target.parentElement.parentElement; //selecting main parent of arrow
		arrowParent.classList.toggle("showMenu")
	}


	let arrows = document.querySelectorAll(".fa-chevron-down"); 
		
		for (let i = 0; i < arrows.length; i++) {
		   arrows[i].addEventListener("click", evt => {handleEvent(evt)} , {once: false}) 
		}
}



const HandleonDropdownMenu = (evt) => {
	   
	   let arrowParent = evt.target.parentElement.parentElement; //selecting main parent of arrow
	   arrowParent.classList.toggle("showMenu")

}

const HandleonDropdownMenu_inner = (evt) => {
	   
	let arrowParent = evt.target.parentElement.parentElement; //selecting main parent of arrow
	arrowParent.classList.toggle("showMenu")

}

const initialState = {
	
	isFetching: false,
	allFetched: false,
	
	syncInterval: {
		SyncDbaseTime: 1,
		SyncDbaseFreq: 'minutes',
		IsSyncDbase: true,
	}
};

function reducer(state, action) {
	switch (action.type) {
		case 'SET_FETCHING':
			return { ...state, isFetching: action.payload };
		case 'SET_ALL_FETCHED':
			return { ...state, allFetched: action.payload };
		case 'SET_SYNC_INTERVAL':
			return { ...state, syncInterval: { ...state.syncInterval, ...action.payload } };
		default:
		return state;
	}
}




 const SideBar = ({AuthData, AuthSystemPrivileges}) => {
	
	const [state, dispatchState] = useReducer(reducer, initialState);
	const dispatch = useDispatch();
	const navigate = useNavigate();
	
	
	const authData = useSelector (userAuthData) 
    const [ChangePass, setChangePass] = useState(0);
    const [isOpenDialog, setOpenDialog] = useState(false);

	const [IsReportGenOpen, setReportGenOpen] = useState(false);

    



   return (
      
		<>
             	
				 
				 { ChangePass &&  < ChangePassword data={AuthData} setData={setChangePass} /> }
				 {/* { IsReportGenOpen && <ReportGen isOpen={IsReportGenOpen} onClose={ setReportGenOpen } /> } */}
				  
				  
				  <nav id="closed" className="closed" >

							<h1>
								{/* <i className="fas fa-handshake" onClick={()=> Slidex() }> </i> */}
								{/* <i className="fas fa-broadcast-tower"  onClick={()=> Slidex() }> </i> */}
								{/* fas fa-satellite-dish */}
								<i className="fas fa-handshake" onClick={()=> Slidex() }> </i>
								 
								<span> <Link to="/home" style={{ color: 'white',  textDecoration: 'none' }} > HR-ePortal </Link></span>
								
									{/* <span> <Link to={{ 
										                path: "/home", 
								                      state: {AuthData, AuthSystemPrivileges}
									                }}
								            style={{ color: 'white',  textDecoration: 'none' }} > B-SMS Blast 
										   </Link>
									</span>	 */}
									{/* <span> <Link to="/home" state={ {AuthData, AuthSystemPrivileges} }
									         style={{ color: 'white',  textDecoration: 'none' }} > B-SMS Blast 
										   </Link>
									</span> */}

							</h1>
			

							<ul className="nav-links">
									
									<li>
											<Link to='/home'>
												<i className="fas fa-home"></i>
												<span className="link-name">Home</span>
											</Link>
											
											<ul className="sub-menu blank">
												<li><Link className="link-name" to='/home'> Home </Link> </li>
											</ul>
									</li>

									<li>
											<Link to='/eprofile'>
												<i className="fas fa-user"></i>
												<span className="link-name">Profile</span>
											</Link>
											
											<ul className="sub-menu blank">
												<li><Link className="link-name" to='/eprofile'> Profile </Link> </li>
											</ul>
									</li>


									
									<li>
											<div className="parent-menu">
											    <Link to={{pathname: '/tms/timecards', state: {Status: 'Inbox'} }}> 
													<i className="fas fa-calendar-alt"></i>
													<span className="link-name">Time & Attendance</span>
												</Link>
												<i className="fas fa-chevron-down" onClick={HandleonDropdownMenu}></i>
											</div> {/* .parent-menu */}
			
											<ul className="sub-menu">
												<li><Link to={{pathname: '/tms/timecards', state: {Status: 'Inbox'} }}>Timecard</Link></li>
												<li className='disabled' ><Link to={{pathname: '/tms/o.b', state: {Status: 'Inbox'} }}>O.B</Link></li>
												<li><Link to={{pathname: '/tms/o.t-authorizations'}}>Apply Overtime</Link></li>
												<li><Link to='/tms/change-shifts'>Change Shift</Link></li>
												<li><Link to='/tms/change-restdays'>Change Restday</Link></li>
												
												{/* <li style={{
																display: "flex",
																alignItems: "center",
																gap: "5px",
																pointerEvents: !authData.isAdminAccess ? "none" : "auto",
																cursor: authData.isAdminAccess ? "pointer" : "default"
															}}
											    > */}
												    
													
													{/* <Link style={{
																	pointerEvents: !authData.isAdminAccess ? "none" : "auto",
																	textDecoration: "none",
																	color: !authData.isAdminAccess ? "gray" : "white"
																}}
													      to='/SmsSync'>SMS Sync
													</Link> */}
												
													{/* {!authData.isAdminAccess ? <FaLock style={{ color: "red" }} /> : <FaUnlock style={{ color: "green" }} />}	 */}
													{/* {!authData.isAdminAccess && <FaLock style={{ color: "red" }} /> }	
												
												</li> */}
												
												{/* <li style={{
																display: "flex",
																alignItems: "center",
																gap: "5px",
																pointerEvents: !authData.isAdminAccess ? "none" : "auto",
																cursor: authData.isAdminAccess ? "pointer" : "default"
															}}
											    >
												
													<Link   style={{
																	pointerEvents: !authData.isAdminAccess ? "none" : "auto",
																	textDecoration: "none",
																	color: !authData.isAdminAccess ? "gray" : "white"
																}}
													       to='/sms-settings'>SMS Settings
													</Link>
													
												    {!authData.isAdminAccess && <FaLock style={{ color: "red" }} /> }	

												</li> */}
												
											</ul> {/* .sub-menu */}
			
									</li>




									
									{/* ={ {isOpenDialog: true, setOpenDialog } } */}
			
									<li>
											<div className="parent-menu">
											   <Link to='/hr/leaves' >
													<i className="fas fa-calendar-check"></i>
													<span className="link-name">Leaves & Request</span>
												</Link>
												<i className="fas fa-chevron-down" onClick={HandleonDropdownMenu}></i>
											</div> {/* .parent-menu */}
			
											<ul className="sub-menu">
												<li><Link to='/hr/leaves'>Leaves</Link></li>
												<li className='disabled'><Link to='/outbox'>Travel</Link></li>
											</ul> {/* .sub-menu */}
			
									</li>
			
									
									{/* <li className='disabled'>
											<div className="parent-menu">
												<a href="payroll.php">
													<i className="fas fa-tools"></i>
													<span className="link-name">Tools</span>
												</a>
												<i className="fas fa-chevron-down" onClick={HandleonDropdownMenu}></i>
											</div>  
			
											<ul className="sub-menu">
												<li><a className="link-name" href="payroll.php">Payroll</a></li>
												<li><a href="payroll.php#profits">Profits</a></li>
												<li><a href="payroll.php#principal-summation">Principal Summation</a></li>
												<li><a href="payroll.php#interest-summation">Interest Summation</a></li>
												<li><a href="payroll.php#shares">Shares</a></li>
												<li><a href="payroll.php#honorarium">Honorarium</a></li>
											</ul> 
			
									</li> */}

									
									{/* <li className='disabled'> */}
									<li onClick={ () => setReportGenOpen(true) } >
											<a href="#" >
												<i className="fas fa-print"></i>
												<span className="link-name">Reports</span>
											</a>
											{/* <ul className="sub-menu blank">
												<li><a className="link-name" href="cycle.php">Reports</a></li>
											</ul> */}
									</li>

									<li onClick={ 
												() => {
															
															swAlert.fire({
																				title: 'Logoff',
																				text: "Are you Logging off from this application?",
																				icon: 'question',
																				showCancelButton: true,
																				confirmButtonColor: '#3085d6',
																				cancelButtonColor: '#d33',
																				confirmButtonText: `Yes`,
																				// background: '#0ca3f5',
																				})
																		.then( async (result) => {
																			if (result.isConfirmed) {
																				// Construct the full URL
																				const fullUrl = '/';  // Redirect path
																		
																				try {
																					// Send logout request
																					const response = await Axios.get('/api-eportal/logout', {
																						params: { path: fullUrl },
																						
																					});
																		
																					// Check if the response is successful
																					if (response.status === 200 && response.data.success) {
																						// Redirect the user to the defined path
																						window.location.href = response.data.redirectPath || '/'; // Use default fallback '/' if empty
																					}
																				} catch (error) {
																					if (error.response) {
																						// Server error: Handle error details
																						console.error('Error Status:', error.response.status); // 404, 500, etc.
																						console.error('Error Message:', error.response.data.message);  // Show the server error message
																						alert('Logout failed: ' + error.response.data.message); // User-friendly error message
																					} else if (error.request) {
																						// Network or no response from server
																						console.error('No response received', error.request);
																						alert('Network error: Unable to contact the server.');
																					} else {
																						// Unknown error
																						console.error('Error:', error.message); // General error
																						alert('An unexpected error occurred.');
																					}
																				}
																			}
																		})
												}
			
														}>
												<a href="#">
													{/* <i  className="fas fa-power-off" */}
													<i  className="fas fa-door-open"></i>
													<span className="link-name">Logoff</span>
												</a>
												{/* <ul className="sub-menu blank">
													<li><a className="link-name" href="cycle.php">Logoff</a></li>
												</ul> */}
									</li>
			
			
									<li>
											<div className="profile-details">
													{/*  </><href="user-settings.php"> */}
													<>
														<div className="profile-content">
															{/* <img src=" {` ${echo $profile_picture`}" alt="Avatar"> */}
															
															<Tooltip title="User Account" arrow placement='bottom'>
															    <img src="../../bernales-logo.png" alt="Avatar" style={{ 'cursor': 'pointer'}}  onClick={ () => setChangePass(true)} />
															</Tooltip>

														</div> {/* .profile-content */}
			
			
			
														<div className="name-position">
															<div className="username"> { AuthData?.Username ? `Username: ${AuthData.Username}` : null } </div>
															<div className="position"> { AuthData?.GrpCode ? `Group / Role: ${AuthData.GrpName}` : null } </div>
														</div> {/* .name-position */}
			
													</>
													
													<i className="fas fa-sign-out-alt" 
													     onClick={ 
																		() => {
																					// const ans = ()=> swAlert.fire({
																					// 						title: 'Required',
																					// 						text: 'Are you Logging off from this application?',
																					// 						icon: 'question',
																					// 						// confirmButtonText: 'OK',
																					// 						showCancelButton: true,
																					// 						confirmButtonText: 'Yes, proceed',
																					// 						showCloseButton: true,
																					// 						// timer: 3000,
																					// 						padding: '1em',
																					// 						confirmButtonColor: '#3085d6',
																					// 						cancelButtonColor: '#d33',
																					// 						background: 'darkblue',
																					// 						backdrop: true,
																					// 						footer: '<a href="https://example.com">Why do I have this issue?</a>',
																											
																					// 						// Applying inline style to set z-index higher than Material-UI Dialog
																					// 						customClass: {
																					// 								container: 'my-swal'
																					// 					},
																					// }) 
																					
																					swAlert.fire({
																										title: 'Logoff',
																										text: "Are you Logging off from this application?",
																										icon: 'question',
																										showCancelButton: true,
																										confirmButtonColor: '#3085d6',
																										cancelButtonColor: '#d33',
																										confirmButtonText: `Yes`,
																										// background: '#0ca3f5',
																										})
																								.then( async (result) => {
																									if (result.isConfirmed) {
																										// Construct the full URL
																										const fullUrl = '/';  // Redirect path
																								
																										try {
																											// Send logout request
																											const response = await Axios.get('/api-eportal/logout', {
																												params: { path: fullUrl },
																												
																											});
																								
																											// Check if the response is successful
																											if (response.status === 200 && response.data.success) {
																												// Redirect the user to the defined path
																												window.location.href = response.data.redirectPath || '/'; // Use default fallback '/' if empty
																											}
																										} catch (error) {
																											if (error.response) {
																												// Server error: Handle error details
																												console.error('Error Status:', error.response.status); // 404, 500, etc.
																												console.error('Error Message:', error.response.data.message);  // Show the server error message
																												alert('Logout failed: ' + error.response.data.message); // User-friendly error message
																											} else if (error.request) {
																												// Network or no response from server
																												console.error('No response received', error.request);
																												alert('Network error: Unable to contact the server.');
																											} else {
																												// Unknown error
																												console.error('Error:', error.message); // General error
																												alert('An unexpected error occurred.');
																											}
																										}
																									}
																								})
																		}

														}>

														</i>
													{/* <i className="fas fa-sign-out-alt" onClick={ ()=> document.getElementById("navX").classList.toggle("closed")  }></i> */}
											</div>  {/* .profile-details */}
			
									</li>
			
							</ul> {/* .nav-links  */}
			

				   </nav>
               
			
					
					  
					
				{/* < Outlet /> */}

			

		</> 
  
   
		 			
	)
	 
} ;


export {Slide};
export default SideBar;

