import {useState, useEffect, useRef, useCallback, useReducer } from 'react';
import {useNavigate, useRoutes, useLocation} from 'react-router-dom';
import { useDispatch, useSelector, shallowEqual } from 'react-redux';

import Axios from 'axios';
import dayjs from 'dayjs';
import { FaKey, FaLock, FaUnlock } from "react-icons/fa";

import { userAuthData, AllSystemPrivileges} from './features/users/authsSlice';

import {setOnlineUserData, getOnlineUser,getXAuthData} from './api/global';
import {getCurrentMonthRange } from './api/functions';

import { Grid, List, ListItem, ListItemText, Box, Typography } from '@mui/material';


import { Bar } from 'react-chartjs-2';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';




import './css/all.min.css';
import './css/style.css';
import './css/styleUI.css';
import './css/tally.css';
import './css/media-queries.css';
import './chart.css';
// import './css/vertical-nav-bar.css';
import './img/others/favicon.png';

// import './hexBackground.css'; // make sure the path is correct
import HexPattern from './HexagonalPattern';


// import {default as ReportGen} from './Pages/Sms/ReportGen';

import {Slidex} from './api/functions_aux';

import { fetchProfile, } from './features/hr/employeesSlice';
// import { setEmployee, } from './features/reduxGlobal';

import {fetchLeaveCredits, getLeaveApplicationStatus, leaveCredits } from './features/hr/leavesSlice';
import {fetchOTApplicationStatus} from './features/tms/otAuthorizationsSlice';
import {fetchHolidays} from './features/hr/holidaysSlice';

import MemosPopup from './Pages/Hr/MemosPopup';
import LeavesRequestPopup  from './Pages/Hr/LeavesRequestPopup';
import OvertimeRequestPopup   from './Pages/Hr/OvertimeRequestPopup';
// import HolidaysPopup from './Pages/Hr/HolidaysPopup';


import { Class, DateRange } from '@mui/icons-material';


// import { data as dataSmsSyncProfile, SmsSyncData, doProfileFetch as doSmsSyncProfileFetch, fetchSmsSyncProfile, fetchProfStatus as fetchSmsSyncProfStatus,  } from './features/sms/smsSyncSlice';

// import { useWebSocket } from "./inc/WebSocketContext";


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

// let autoSyncCtr = 0; 

const Home = ({data}) => {
      
	
	console.log('***data***', data)
	
	const dispatch = useDispatch();
  	const navigate = useNavigate();

	const [IsReportGenOpen, setReportGenOpen] = useState(false);

	const authData = useSelector(userAuthData);
	//  const fStatus = useSelector(fetchStatus);
	
	const [showMemos , setShowMemos] = useState({isOpen: false, type: ''});
	const [showLeaveRequest , setShowLeaveRequest] = useState(false);
	const [showOvertimeRequest , setShowOvertimeRequest] = useState(false);
	// const Stats = useSelector(statistics);
	// const [VacationLeave, setVacationLeave] = useState(0);
	// const [SickLeave, setSickLeave] = useState(0);
    // const [ServiceIncentiveLeave, setServiceIncentiveLeave] = useState(0);
    
	const [TotalLeaves, setTotalLeaves] = useState(0);
    const [ApprovedLeaves, setApprovedLeaves] = useState(0);
    const [PendingLeaves, setPendingLeaves] = useState(0);

	const [MonthlyOvertimeReqTotal, setMonthlyOvertimeReqTotal] = useState(0);
	const [EarlyOvertimeTotal, setEarlyOvertimeTotal] = useState(0);
    const [StandardOvertimeTotal, setStandardOvertimeTotal] = useState(0);

	const [WarningTotal, setWarningTotal] = useState(1);
	const [SuspensionTotal, setSuspensionTotal] = useState(0);
	const [OtherNotices, setOtherNotices] = useState(10);
	const [LateFreq, setLateFreq] = useState(6);	
	const [UTFreq, setUTFreq] = useState(3);	
	const [AbsentFreq, setAbsentFreq] = useState(7);
	const [LeaveWithPay, setLeaveWithPay] = useState(10);
    const [LeaveWithoutPay, setLeaveWithoutPay] = useState(2);

	const [CurrentMonthHolidays, setCurrentMonthHolidays] = useState([]);
    const [NextMonthHolidays, setNextMonthHolidays] = useState([]);
	
    const [showHolidays, setShowHolidays] = useState({isOpen: false, type: 'Current-Month'});

    
	ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

	// State for the current time
	const [time, setTime] = useState('');

	useEffect(() => {
			// Helper to format as HH:MM:SS (24‑hour)
			const updateTime = () => {
				const now = new Date();
				const datex = String(dayjs().format('ddd, MM-DD-YY'));
				const hh = String(now.getHours()).padStart(2, '0');
				const mm = String(now.getMinutes()).padStart(2, '0');
				const ss = String(now.getSeconds()).padStart(2, '0');
				// const timeStr = `${hh}:${mm}:${ss}`.padStart(30)
				setTime(`${datex} \u00A0\u00A0 ${hh}:${mm}:${ss}`);
				// setTime(`${datex} ${timeStr}`);
			};

			updateTime();

			const intervalId = setInterval(updateTime, 1000);
			
			return () => clearInterval(intervalId);
	}, []);


   // console.log(`Home: data.eProfile.EmployeeID: ${data.eProfile.EmployeeID}`);
    
    console.log (`Home::data?.eProfile?.EmployeeID`, data?.eProfile?.EmployeeID)
	
 
	// Fetch Leave Credit Balances
	// useEffect(() => {
	// 	// if (!data?.eProfile?.EmployeeID) return;

	// 	const fetchCredits = async () => {
	// 		try {
	// 			const result = await dispatch(
	// 				fetchLeaveCredits({
	// 					EmployeeID: data.eProfile.EmployeeID,
	// 					UserRecordLevelRights: authData.UserRecordLevelRights,
	// 				})
	// 			).unwrap();

	// 			console.log('Leave credits fetched:', result);
                
	// 			// if( result.length === 0) {
	// 			// 	alert('You have no leave credits available. Please contact your HR department for assistance.');
	// 			// 	return;	
	// 			// }
	// 			// const { VLCredits = 1000, SLCredits = 1000, SILCredits = 1000 } = result || {};
				


	// 			// if (VLCredits==0 && SLCredits==0 && SILCredits==0) {
	// 			//    alert('You have no leave credits available. Please contact your HR department for assistance.');	
	// 			// }
				
	// 			// setVacationLeave(VLCredits);
	// 			// setSickLeave(SLCredits);
	// 			// setServiceIncentiveLeave(SILCredits);
				

	// 		} catch (error) {
	// 			console.error('❌ Error fetching leave credits:', error);
	// 			alert('❌ Error fetching leave credits:' + error.message);
					
	// 		}
	// 	};

	// 	fetchCredits();

	// }, [data?.eProfile?.EmployeeID, JSON.stringify(authData?.UserRecordLevelRights), dispatch]);
	// }, []);
    
	

	useEffect(() => {
        // Condition: Only proceed if EmployeeID is available
        if (!data?.eProfile?.EmployeeID) {
            console.log('Skipping fetchCredits: EmployeeID is not yet available.');
            alert('EmployeeID is not yet available. Please wait a moment and try again.');
			return;
        }

        const fetchCredits = async () => {
            console.log('Starting fetchLeaveCredits...');
            try {
                // The dispatched action should store the result in the Redux state ('leaveCredits')
                // which is then picked up by the useSelector hook above.
                await dispatch(
                    fetchLeaveCredits({
                        EmployeeID: data.eProfile.EmployeeID,
                        UserRecordLevelRights: authData.UserRecordLevelRights,
                    })
                ).unwrap();

				console.log('✅ Leave credits fetched and stored in Redux.');

            } catch (error) {
                console.error('❌ Error fetching leave credits:', error);
                // Optionally, dispatch an action to clear/reset the credits in Redux on failure
                // dispatch(resetLeaveCredits()); 
            }
        };

        fetchCredits();
        
    // 3. Crucial Dependency Array change:
    // Re-run the effect ONLY when the EmployeeID or RLR changes.
    // Ensure all necessary dependencies are included.
    }, [data?.eProfile?.EmployeeID, JSON.stringify(authData?.UserRecordLevelRights), dispatch]);
	
    console.log(`Home: data?.eProfile?.EmployeeID`, data?.eProfile?.EmployeeID)

    const { VLCredits=0, SLCredits=0, SILCredits=0 } =  useSelector(leaveCredits) ?? {};
	
	
	 
	// Fetch Leave Application Statuses
	useEffect(() => {

		    if (!data?.eProfile?.EmployeeID) return;

			const fetchLeaveApplicationStatus = async () => {
				try {
					const result = await dispatch(
						getLeaveApplicationStatus({
							EmployeeID: data.eProfile.EmployeeID,
							UserRecordLevelRights: authData.UserRecordLevelRights,
						})
					).unwrap();

					console.log('getLeaveApplicationStatus fetched:', result);

					const {
						TotalLeaves = 0,
						ApprovedLeaves = 0,
						PendingLeaves = 0
					} = result || {};

					setTotalLeaves(TotalLeaves);
					setApprovedLeaves(ApprovedLeaves);
					setPendingLeaves(PendingLeaves);

				} catch (error) {
					console.error('❌ Error fetching leave application statuses:', error);
				}
			};

			fetchLeaveApplicationStatus();

//    }, [data?.eProfile?.EmployeeID, JSON.stringify(authData?.UserRecordLevelRights), dispatch]);
}, []);

    
	// Fetch Overtime Application Statuses
	useEffect(() => {
		if (!data?.eProfile?.EmployeeID) return;

		const fetchOvertimeStatus = async () => {
			try {
				const result = await dispatch(
					fetchOTApplicationStatus({
						EmployeeID: data.eProfile.EmployeeID,
						DateRange: getCurrentMonthRange(),
						UserRecordLevelRights: authData.UserRecordLevelRights,
					})
				).unwrap();

				console.log('fetchOvertimeApplicationStatus fetched:', result);

				const {
					TotalOTRequests = 0,
					TotalStandardOT = 0,
					TotalAdvanceOT = 0,
				} = result || {};

				setEarlyOvertimeTotal(TotalOTRequests);
				setStandardOvertimeTotal(TotalStandardOT);
				setMonthlyOvertimeReqTotal(TotalAdvanceOT);
				
			} catch (error) {
				console.error('❌ Error fetching overtime applications:', error);
			}
		};

		fetchOvertimeStatus();

	// }, [data?.eProfile?.EmployeeID, JSON.stringify(authData?.UserRecordLevelRights), dispatch]);
	}, []);




	// Fetch Holidays
	useEffect(() => {
		if (!data?.eProfile?.EmployeeID) return;

		const { firstDate, lastDate } = getCurrentMonthRange();
		const futureDate = dayjs().add(3, 'month').endOf('month').format('YYYY-MM-DD');

		const fetchHolidayList = async () => {
			try {
				const result = await dispatch(
					fetchHolidays({
						DateRange: { firstDate, lastDate },
						UserRecordLevelRights: authData?.UserRecordLevelRights || [],
						setfetchProgressValue: () => 100,
					})
				).unwrap();

				console.log('📆 Holidays Fetched:', result);

				setCurrentMonthHolidays(
					result.filter(
						(holiday) => holiday.DateFrom >= firstDate && holiday.DateTo <= lastDate
					)
				);

				setNextMonthHolidays(
					result.filter(
						(holiday) => holiday.DateFrom > lastDate && holiday.DateTo <= futureDate
					)
				);
			} catch (error) {
				console.error('❌ Error Fetching Holiday Applications:', error);
			}
		};

		fetchHolidayList();

	// }, [data?.eProfile?.EmployeeID, JSON.stringify(authData?.UserRecordLevelRights), dispatch]);
	}, []);


   console.log(`data: `, data)


	
	return (
		
       <>
	    {/* { IsReportGenOpen && <ReportGen isOpen={IsReportGenOpen} onClose={ setReportGenOpen } /> } */}

		{ 
			 <MemosPopup data={data} isOpen={showMemos.isOpen} type={showMemos.type} onClose={() => setShowMemos(prev => ({...prev, isOpen: false} ))} />
		}
		{ 
			 <LeavesRequestPopup data={data} isOpen={showLeaveRequest} onClose={() => setShowLeaveRequest(false)} />
		}
        { 
			 <OvertimeRequestPopup  data={data} isOpen={showOvertimeRequest} onClose={() => setShowOvertimeRequest(false)} />
		}
		{ 
			 // <HolidaysPopup data={data} isOpen={showHolidays.isOpen} type={showHolidays.type} onClose={() => setShowHolidays(prev => ({...prev, isOpen: false} ))} />
		}
		
		<main  
		   style={{ height: '100vh', overflowY: 'auto',  zIndex:1 }}
		 
		>
		               <HexPattern />
					  
					   <Grid container direction="row" xs={12} sx={{  width: '130vw', marginTop: 0,  overflowX: 'hidden', paddingTop: 0, paddingBottom: 0, border: 0 }} >
							<Grid container direction="column" alignItems="flex-start" paddingTop={.5} item xs={7.5} marginTop={0}  >
							   <header>
									<i className="fas fa-bars" style={{ color: '#f0f0f0' }}   onClick={  () => Slidex() }> </i>
									{/* <i id="fa-bars" className="fas fa-bars"></i> */}
									{/* <Grid container direction="column" alignItems="flex-start" paddingTop={.5} item xs={3.5} marginTop={0} sx={{ paddingBottom: 1 }} > */}
									<h2 className="text" style={{ color: 'lightblue' }} >Home </h2>
									
								</header>
												
							</Grid>
							{/*  */}
							<Grid container direction="column" alignItems="flex-end" paddingTop={.5} item  xs={4} marginTop={0} q sx={{ paddingTop: 5}} >
								{/* <font size={5}  style={ Boolean(authData.isAdminAccess) === false? {"color": "gray", "pointer-events": "none", "text-decoration": "line-through"} : {cursor: 'pointer'} } onClick={ () => navigate ('/admin', { replace: true }) }  > <b> Administrator </b></font>	 */}
								    <div>
										{/* <font size={5}  style={{"color": "darkblue"}} > <b> {`User: ${authData.Username}`} </b></font>	 */}
										<span
												style={{
													fontFamily: '"Orbitron", sans-serif',
													fontSize: '1.25rem',      // ~ size={5}
													fontWeight: 700,          // bold
													color: 'lime',
												}}
												>
												{`User: ${authData.Username}`}
										</span>
										

									</div>
									{/* Digital clock below */}
									
									<div
											style={{
											fontFamily: '"Orbitron", sans-serif',
											fontSize: '1rem',
											color: 'lightblue',
											fontWeight: 500,          // bold
											marginTop: '0.01rem',
											}}
										>
											{time}
										</div>
									<div>
									
									
										{/* <font size={5} style={ Boolean(authData.isAdminAccess) === false? {"color": "gray", "pointer-events": "none", "text-decoration": "line-through"} : {cursor: 'pointer'} } onClick={ () => navigate ('/admin', { replace: true }) }  > <b> Administrator </b></font>	 */}
										{/* <font size={5} style={ Boolean(authData.isAdminAccess) === false? {"color": "gray", "pointer-events": "none", } : {cursor: 'pointer'} } onClick={ () => navigate ('/admin', { replace: true }) }  > 
										   <b> 
											 Administrator {!authData.isAdminAccess && <FaLock style={{ color: "red" }} /> }
										   </b>
										</font>	 */}
									</div>
							</Grid>
						</Grid>  

						
              
                      
						<div container 
						// style={{ opacity: .8}} 
						>

							
							 
						
							<section id="dashboard" style={{ padding: '1rem' }}>
								<h2 style={{ fontSize: '1.75rem', marginBottom: '1rem', color: '#003366' }}>📊 Dashboard</h2>

								{/* 1-3: Key HR Metrics */}
								<div className="dashboard-grid">

									{/* 1. Leave Balance */}
									<div className="card">
										<i className="fas fa-calendar-check icon"></i>
										<h4>Leave Credit Balances</h4>
										<ul style={{ listStyle: 'none', paddingLeft: 0, marginTop: '5px', fontSize: '16px', lineHeight: '1.6' }}>
											<li><strong>VL:</strong> {VLCredits}</li>
											<li><strong>SL:</strong> {SLCredits}</li>
											<li><strong>SIL:</strong> {SILCredits}</li> 
										</ul>
									</div>


									{/* 4. Leave Requests */}
									<div className="card">
										<i className="fas fa-hourglass-half icon"></i>
										<h4>Leave Requests</h4>
										<ul style={{ listStyle: 'none', paddingLeft: 0, marginTop: '5px', fontSize: '16px', lineHeight: '1.6' }}>
											<li><strong>Total:</strong> {TotalLeaves}</li>
											<li><strong>✅ Approved:</strong> {ApprovedLeaves}</li>
											<li><strong>🕒 Pending:</strong> {PendingLeaves}</li>
										</ul>

										<button
											style={{
											marginTop: '10px',
											fontSize: '12px',
											padding: '6px 12px',
											backgroundColor: '#007bff',
											color: 'white',
											border: 'none',
											borderRadius: '4px',
											cursor: 'pointer'
											}}
											onClick={ () => 
												setShowLeaveRequest(true)
											}
										>
											View All
										</button>
									</div>



									<div className="card">
										<i className="fas fa-hourglass-start icon"></i>
										<h4>Overtime This Month</h4>
										<ul style={{ listStyle: 'none', paddingLeft: 0, fontSize: '15px', marginTop: '8px' }}>
											<li><strong>Total:</strong> {MonthlyOvertimeReqTotal}</li>
											<li><strong>Early OT:</strong> {EarlyOvertimeTotal}</li>
											<li><strong>Standard OT:</strong> {StandardOvertimeTotal}</li>
										</ul>
										<button
											style={{
											marginTop: '10px',
											fontSize: '12px',
											padding: '6px 12px',
											backgroundColor: '#007bff',
											color: 'white',
											border: 'none',
											borderRadius: '4px',
											cursor: 'pointer'
											}}
											onClick = { () => 
											       setShowOvertimeRequest(true)
											}
										>
											View All
										</button>
									</div>


								</div>

								{/* Memos & Notices Section */}
								<h3 className="section-header">📢 Memos & Notices</h3>
								<div className="dashboard-grid">
									
									<div className="card">
										<i className="fas fa-exclamation-triangle icon"></i>
										<h4>Warnings</h4>
										<p><b>{WarningTotal}</b></p>
										<button
											style={{
											marginTop: '10px',
											fontSize: '12px',
											padding: '6px 12px',
											backgroundColor: '#007bff',
											color: 'white',
											border: 'none',
											borderRadius: '4px',
											cursor: 'pointer'
											}}
											onClick={() => 
												setShowMemos(prev => ({...prev, isOpen: true, type: 'Warnings' })	)
												// navigate('/leave-requests')
												}
										>
											View All
										</button>
									</div>

									<div className="card">
										<i className="fas fa-ban icon"></i>
										<h4>Suspensions</h4>
										<p><b>{SuspensionTotal}</b></p>
										<button
											style={{
											marginTop: '10px',
											fontSize: '12px',
											padding: '6px 12px',
											backgroundColor: '#007bff',
											color: 'white',
											border: 'none',
											borderRadius: '4px',
											cursor: 'pointer'
											}}
											onClick={() => 
												setShowMemos(prev => ({...prev, isOpen: true, type: 'Suspensions' })	)
												// navigate('/leave-requests')
												}
										>
											View All
										</button>
									</div>

									<div className="card">
										<i className="fas fa-sticky-note icon"></i>
										<h4>Others</h4>
										<p><b>{OtherNotices}</b></p> {/* Replace 0 with a real state variable if available */}
										
										<button
											style={{
											marginTop: '10px',
											fontSize: '12px',
											padding: '6px 12px',
											backgroundColor: '#007bff',
											color: 'white',
											border: 'none',
											borderRadius: '4px',
											cursor: 'pointer'
											}}
											onClick={() => 
												
												setShowMemos(prev => ({...prev, isOpen: true, type: 'All' })	)
												// navigate('/leave-requests')
											}
												 
										>
											View A
										</button>
									</div>
								</div>



								{/* 6-8: Attendance Summary */}
								<h3 className="section-header">📝 Attendance Summary</h3>
								<div className="dashboard-grid">
									<div className="card">
										<i className="fas fa-clock icon"></i>
										<h4>Lates</h4>
										<p><b>{LateFreq}</b></p>
									</div>

									<div className="card">
										<i className="fas fa-compress-arrows-alt icon"></i>
										<h4>Undertime</h4>
										<p><b>{UTFreq}</b></p>
									</div>

									<div className="card">
										<i className="fas fa-user-slash icon"></i>
										<h4>Absences</h4>
										<p><b>{AbsentFreq}</b></p>
									</div>

									<div className="card">
										<i className="fas fa-check-circle icon"></i>
										<h4>Leave With Pay (LWP)</h4>
										<p><b>{LeaveWithPay}</b></p> {/* Replace 0 with your real LWP state variable */}
									</div>

									<div className="card">
										<i className="fas fa-times-circle icon"></i>
										<h4>Leave Without Pay (LWOP)</h4>
										<p><b>{LeaveWithoutPay}</b></p> {/* Replace 0 with your real LWOP state variable */}
									</div>
								</div>




								{/* 9: Upcoming Holidays */}
								<h3 className="section-header">🎉 Holidays </h3>
								<div className="dashboard-grid">
									<div className="card holiday">
										<i className="fas fa-calendar-day icon"></i>
										
										<h4>{`Holidays for the Current Month - ${dayjs().format('MMMM, YYYY')}`}</h4>
										{
											CurrentMonthHolidays.length > 0 
											    ? 
													<List sx={{ fontSize: '15px', mt: 1 }}>
														
														{CurrentMonthHolidays.map((holiday, index) => (
															<ListItem key={index} sx={{ display: 'flex', alignItems: 'center' }}>
															<Box
																sx={{
																minWidth: 18,
																height: 18,
																bgcolor: holiday.HolidayType ==='LHP'? 'red': 'primary.main',
																color: 'white',
																borderRadius: '50%',
																display: 'flex',
																alignItems: 'center',
																justifyContent: 'center',
																fontWeight: 'bold',
																mr: 1,
																fontSize: 14,
																}}
															>
																{index + 1}
															</Box>

															<ListItemText
																primary={`${holiday.HolidayName} (${holiday.HolidayType}), ${dayjs(holiday.DateFrom, 'YYYY-MM-DD').format('MM/DD/YYYY')} - ${dayjs(holiday.DateTo, 'YYYY-MM-DD').format('MM/DD/YYYY')} `}
																primaryTypographyProps={{ fontSize: 15 }}
															/>
															</ListItem>
														))}

														</List>

												:   <> 
											          <p style={{ fontSize: '20px', color: '#555', fontWeight: 'bold' }}>No Holidays,</p> 
											        </>
										}
									 
									</div>
									
									<div className="card">
										<i className="fas fa-flag icon"></i>
										<h4>{ `Upcoming Holidays ${NextMonthHolidays>0? (NextMonthHolidays): ''}` } </h4>
										{
											NextMonthHolidays.length > 0 
											    ? 
													<List sx={{ fontSize: '15px', mt: 1 }} >
														{NextMonthHolidays.map((holiday, index) => (
															<ListItem key={index} disablePadding>
																<Box
																sx={{
																minWidth: 18,
																height: 18,
																bgcolor: holiday.HolidayType ==='LHP'? 'red': 'primary.main',
																color: 'white',
																borderRadius: '50%',
																display: 'flex',
																alignItems: 'center',
																justifyContent: 'center',
																fontWeight: 'bold',
																mr: 1,
																fontSize: 14,
																}}
																>
																	{index + 1}
																</Box>

																<ListItemText
																	primary={`${holiday.HolidayName} (${holiday.HolidayType}), ${dayjs(holiday.DateFrom, 'YYYY-MM-DD').format('MM/DD/YYYY')} - ${dayjs(holiday.DateTo, 'YYYY-MM-DD').format('MM/DD/YYYY')} `}
																	primaryTypographyProps={{ fontSize: 15 }}
																/>
															</ListItem>
														))}
													</List>
											
												:  <> 
													<p style={{ fontSize: '20px', color: '#555', fontWeight: 'bold' }}>No Holidays,</p> 
													<p style={{ fontSize: '14px', color: '#555', fontWeight: 'bold' }}>for the next 3 months.</p> 
												</>
										}
										 

									</div>

								</div>
								

								

								{/* 10: Clock-in Status */}
								<h3 className="section-header">⏱️ Daily Time Log</h3>
								<div className="dashboard-grid single">
									<div className="card time-status">
									<i className="fas fa-sign-in-alt icon"></i>
									<h4>Today's Clock-in</h4>
									<p><b>08:03 AM</b></p>
									<h4>Clock-out</h4>
									<p><b>--:-- PM</b></p>
									</div>
								</div>

                            </section>

							<section id="dashboard" style={{ padding: '1rem' }}>
							
								<h3 style={{ marginTop: '2rem' }}>Monthly Attendance & Overtime Overview</h3>
								<Bar
									data={{
									labels: ['Present','Overtime', 'Lates', 'Undertime', 'Absent', 'LWP', 'LWOP'],
									datasets: [
										{
										label: 'Days / Requests',
										data: [
											26,                    // Example: hardcoded present days (you can replace this with a variable)
											MonthlyOvertimeReqTotal,
											LateFreq,
											UTFreq,
											AbsentFreq,
											LeaveWithPay,
											LeaveWithoutPay
											
										],
										backgroundColor: [
											'#4caf50', // Present - Green
											'#00bcd4',  // Overtime - Cyan
											'#ff9800', // Lates - Orange
											'#ffc107', // Undertime - Amber
											'#f44336', // Absent - Red
											'#2196f3', // LWP - Blue
											'#9c27b0', // LWOP - Purple
										]
										}
									]
									}}
									options={{
									responsive: true,
									plugins: {
										legend: { position: 'top' },
										title: {
										display: true,
										text: 'Staff Monthly Breakdown: Attendance & Overtime'
										}
									},
									scales: {
										y: {
										beginAtZero: true,
										ticks: {
											stepSize: 1
										}
										}
									}
									}}
								/>
						 
                         </section>

						</div>

						


						
			

			
		</main>

      </>	   
	
 
  )


}	


export default Home;


