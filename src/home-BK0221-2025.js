import {useState, useEffect, useCallback} from 'react';
import {useNavigate, useRoutes, useLocation} from 'react-router-dom';
import { useDispatch, useSelector, shallowEqual } from 'react-redux';

import Axios from 'axios';
import { FaKey, FaLock, FaUnlock } from "react-icons/fa";

import { userAuthData, AllSystemPrivileges} from './features/users/authsSlice';

import {setOnlineUserData, getOnlineUser,getXAuthData} from './api/global';

import {Grid} from '@mui/material';


import './css/all.min.css';
import './css/style.css';
import './css/styleUI.css';
import './css/tally.css';
import './css/media-queries.css';
// import './css/vertical-nav-bar.css';
import './img/others/favicon.png';
import {default as ReportGen} from './Pages/Sms/ReportGen';

import {Slidex} from './api/functions_aux';


import { allSms, SmsStats, fetchSms, fetchStatus, doFetch, statistics, getSMSinQueue } from './features/sms/smsSlice';
import { data as dataSmsSyncProfile, SmsSyncData, doProfileFetch as doSmsSyncProfileFetch, fetchSmsSyncProfile, fetchProfStatus as fetchSmsSyncProfStatus,  } from './features/sms/smsSyncSlice';


let curGateway = '';

const getDefaultGateway = async (defaultGateway, USRCode) => {
    
    let GTW = '';
    let response = '';
  
    try {
        response = await Axios.get(`/api-bernales/smssettings/data`, {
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



const Home = () => {
      
	const dispatch = useDispatch();	
	const navigate = useNavigate();
		
	const authData = useSelector (userAuthData) 
	const [IsReportGenOpen, setReportGenOpen] = useState(false);
	
	const [SyncInterval, setSyncInterval] = useState({SyncInboxTime: 1, SyncInboxFreq: 'minutes', IsSyncInbox: true});

    
	
		
	// useEffect ( () => {
	// 	dispatch(doFetch('Idle'))
	// }, [])

	// Ensure fStatus is reset on every load
	useEffect( () => {
			 dispatch(doFetch('Idle'))
	
		return () => {
			  // Cleanup logic if necessar`y
			  if (fStatus !== 'Idle') {
					dispatch(doFetch('Idle'));
			  }
		};
    } ,[]) // }, [dispatch, fStatus]);

	const fStatus  = useSelector (fetchStatus);

	// useEffect( async ()=> {
	// 	// update the Gateway of the particular active user
	//     authData.USRCode && setOnlineUserData( {USRCode: authData.USRCode, Gateway: await getDefaultGateway ("https://172.20.21.100", authData.USRCode)})
	// 	authData.USRCode && getOnlineUser(authData.USRCode)
	// 	authData.USRCode && console.log(`home::getOnlineUser() :${JSON.stringify(getOnlineUser(authData.USRCode))}`)
		
	// }, [authData.USRCode, dispatch])  // }, [authData.USRCode, curGateway, Stats, dispatch]) 
    
	
	useEffect(() => {

		const fetchData = async () => {

			if (authData.USRCode) {
              	console.log(`home.js::authData :${JSON.stringify(authData)}`)

				// Update the Gateway of the particular active user
				const defaultGateway = await getDefaultGateway("https://172.20.21.100", authData.USRCode);
				setOnlineUserData({ USRCode: authData.USRCode, Gateway: defaultGateway });
		
				// Fetch the online user data
				const onlineUser =  getOnlineUser(authData);
				console.log(`home::getOnlineUser(): ${JSON.stringify(onlineUser)}`);
			}
		};
	  
		fetchData();

	  }, [authData.USRCode, dispatch]);  // Only triggers when USRCode or dispatch changes

    

    const handleFetch = useCallback(async () => {
			try {
				  if ((fStatus === 'Idle' || fStatus === 'Init') ) {
						// setIsFetching(true);

						authData && await dispatch (fetchSms( {Status: "Inbox", QryMode: {read: true, unread: true},  authData: authData || getXAuthData(), UserRecordLevelRights: [], setfetchProgressValue: () => 0} ) );
						authData &&	await dispatch (fetchSms( {Status: "Outbox", QryMode: {read: true, unread: true}, authData: authData || getXAuthData(), UserRecordLevelRights: [], setfetchProgressValue: () => 0} ) );
						authData && await dispatch (getSMSinQueue({DateCovered: new Date(), authData}));

						};

				  
			} catch (error) {
				  console.error('Error while fetching SMS data:', error);
			} finally {
				//  setIsFetching(false);
			}
	  }, [fStatus,  dispatch, authData]);



	// useEffect ( () => {

		// const interval = setInterval ( ()=> {	
		            // if (fStatus === 'Idle') {
					// 	authData && dispatch (fetchSms( {Status: "Inbox", QryMode: {read: true, unread: true},  authData: authData || getXAuthData(), UserRecordLevelRights: [], setfetchProgressValue: () => 0} ) );
					// 	authData &&	dispatch (fetchSms( {Status: "Outbox", QryMode: {read: true, unread: true}, authData: authData || getXAuthData(), UserRecordLevelRights: [], setfetchProgressValue: () => 0} ) );
					// 	authData && dispatch (getSMSinQueue({DateCovered: new Date(), authData}));
					// } 
	    // }, 180000)	 // 3 minutes			
		
		// return () => {
		// 	clearInterval(interval);
		// }
					
	//}, [fStatus])  // }, [fStatus, Status, dispatch, UserRecordLevelRights]) 

   
	
     // const Stats = {TotalInbox: 0,TotalOutbox: 0, TotalSMSInQueue: 0 }
	 const Stats = useSelector (statistics); 
	 let {InboxStats, OutboxStats, QueboxStats} = useSelector((state) => SmsStats(state, getOnlineUser(authData)), shallowEqual);  // 
	  
     // return {TotalInbox, TotalOutbox, TotalQue};
	
	// useEffect ( () => {
		// const interval = setInterval ( ()=> {
			// dispatch (getSMSinQueue({DateCovered: new Date()}));
     	// authData && dispatch (getSMSinQueue({DateCovered: new Date(), authData}));
		// }, 60000) // 1 minutes
		
		// return () => {
		// 	clearInterval(interval);
		// }

	// }, [dispatch])  //    // }, [fStatus, Status, dispatch, UserRecordLevelRights]) 

	
	
	// alert (`Stat : ${JSON.stringify(Stats)}`)
	// console.log (`InboxStats`, InboxStats)

	const TotalInbox  =  InboxStats?.TotalInbox || 0; 
	const TotalOutbox  =  OutboxStats?.TotalOutbox || 0;
	const TotalSMSInQueue  = QueboxStats?.TotalQue || Stats?.TotalSMSInQueue || 0;  // Stats.TotalSMSInQueue;
    
	// alert (`authData.USRCode : ${authData.USRCode}`)
    
	
	



	



    
	// Trigger fetch when time is up
	useEffect(() => { 
		// if (!SyncInterval) return; // Don't schedule if sync time is undefined
		
		handleFetch(); // Run immediately on mount
		
		const timer = setInterval(() => {
			  console.log ('// Trigger fetch on schedule: handleFetch, SyncInterval: ', SyncInterval)
			  dispatch(doFetch('Idle'))
			  handleFetch(); // Trigger fetch on schedule
		}, SyncInterval.SyncInboxTime);

		return () => clearTimeout(timer); // Cleanup previous timer
    }, [SyncInterval, handleFetch]);


	
	const curSmsSyncData = useSelector(SmsSyncData, shallowEqual) 
	const [smsSyncProfile, setSmsSyncProfile] = useState({...dataSmsSyncProfile});
	
	let fetchSmsSyncProfStat = useSelector(fetchSmsSyncProfStatus, shallowEqual);    

	useEffect(() => {
	
		dispatch(doSmsSyncProfileFetch("Idle"));
		
		return () => {
				// Cleanup logic if necessar`y
				if (fetchSmsSyncProfStat !== 'Idle') {
					dispatch(doSmsSyncProfileFetch("Idle"));
				}
		};
	}, [])    

	
	// Fetch the sync schedule and update state
	useEffect(() => {
	
		const fetchSSyncProfile = async () => {
				try {
					const syncProfile = await dispatch(fetchSmsSyncProfile(""));  
					console.log('syncProfile as promise', syncProfile);
					
					if (syncProfile?.payload?.IsSyncInbox) {
					console.log('syncProfile?.payload?.IsSyncInbox', syncProfile.payload.IsSyncInbox)
					console.log('syncProfile?.payload?.SyncInboxFreq', syncProfile.payload.SyncInboxFreq)
						
						const syncFreq = syncProfile.payload.SyncInboxFreq || 'minutes'; // Default to 'minute'
						
						const syncTimeMap = {
							minutes: (60 * 1000) * syncProfile.payload.SyncInboxTime,
							hours: (60 * 60 * 1000) * syncProfile.payload.SyncInboxTime,
							daily: (24 * 60 * 60 * 1000) * syncProfile.payload.SyncInboxTime,
							weekly: (7 * 24 * 60 * 60 * 1000) * syncProfile.payload.SyncInboxTime,
							monthly: (30 * 24 * 60 * 60 * 1000) * syncProfile.payload.SyncInboxTime // Fixed month calculation
						};
			
						setSyncInterval({ 
							SyncInboxTime: syncTimeMap[syncFreq],  // Lookup correct interval
							SyncInboxFreq: syncFreq,  
							IsSyncInbox: syncProfile.payload.IsSyncInbox ?? true 
						}); 
					}
				} catch (error) {
					console.error("Error fetching profile:", error.message || error);
				}
		};
		
	
		if (fetchSmsSyncProfStat === "Idle") {
				fetchSSyncProfile(); // Fetch only when status is 'idle'
		} else if (fetchSmsSyncProfStat === "Succeeded" && curSmsSyncData) {
				setSmsSyncProfile(curSmsSyncData); // Set only when Profile is available
		}

	}, [fetchSmsSyncProfStat, curSmsSyncData, dispatch]); // [fetchSmsSyncProfStat, dispatch]); 
	
	
		  console.log('SyncInterval: ', SyncInterval)
	

	

  
	
	
	
	
	{/* <div className='divMain'>	  <SideBar AuthData={AuthData} /> */}	 
	
	return (
       <>
	     { IsReportGenOpen && <ReportGen isOpen={IsReportGenOpen} onClose={ setReportGenOpen } /> }
		    		
		<main  style={{ height: '100vh', overflowY: 'auto' }}>
                       

					   <Grid container direction="row" xs={12} sx={{  width: '130vw', marginTop: 0,  overflowX: 'hidden', paddingTop: 0, paddingBottom: 0, border: 0 }} >
							<Grid container direction="column" alignItems="flex-start" paddingTop={.5} item xs={7.5} marginTop={0}  >
							   <header>
									<i className="fas fa-bars" onClick={  () => Slidex() }> </i>
									{/* <i id="fa-bars" className="fas fa-bars"></i> */}
									{/* <Grid container direction="column" alignItems="flex-start" paddingTop={.5} item xs={3.5} marginTop={0} sx={{ paddingBottom: 1 }} > */}
									<h2 className="text">Home</h2>
								</header>
												
							</Grid>
							{/*  */}
							<Grid container direction="column" alignItems="flex-end" paddingTop={.5} item  xs={4} marginTop={0} q sx={{ paddingTop: 5}} >
								{/* <font size={5}  style={ Boolean(authData.isAdminAccess) === false? {"color": "gray", "pointer-events": "none", "text-decoration": "line-through"} : {cursor: 'pointer'} } onClick={ () => navigate ('/admin', { replace: true }) }  > <b> Administrator </b></font>	 */}
								    <div>
										<font size={5}  style={{"color": "darkgreen"}} > <b> {`Gateway: ${curGateway}`} </b></font>	
									</div>
									<div>
										{/* <font size={5} style={ Boolean(authData.isAdminAccess) === false? {"color": "gray", "pointer-events": "none", "text-decoration": "line-through"} : {cursor: 'pointer'} } onClick={ () => navigate ('/admin', { replace: true }) }  > <b> Administrator </b></font>	 */}
										<font size={5} style={ Boolean(authData.isAdminAccess) === false? {"color": "gray", "pointer-events": "none", } : {cursor: 'pointer'} } onClick={ () => navigate ('/admin', { replace: true }) }  > 
										   <b> 
											 Administrator {!authData.isAdminAccess && <FaLock style={{ color: "red" }} /> }
										   </b>
										</font>	
									</div>
							</Grid>
						</Grid>  

						
              
			
					<div container >
					
						<section id="dashboard">

							<h3>Dashboard</h3>
							
							<div className="tally grid-wrapper">
								<div className="grid-item">
									<div className="tally-label">
										<div className="fas fa-user-tie"></div>
										<h4>SMS Inbox</h4>
									</div>
									{/* <p> <?php echo $guarantor->getTotalCurrentGuarantors(); ?></p> */}
									{/* <p> {`${statistic.TotalEmps}`}</p> */}
									<p> <font size='5'><b>{`${TotalInbox}`}</b></font></p> 

									
								
								</div> {/* .grid-item */}

								<div className="grid-item">
									<div className="tally-label">
										<div className="fas fa-user-tag"></div>
										<h4>SMS Outbox</h4>
										{/* <span> 180 days</span> */}
									</div>
									{/* <p><?php echo $borrower->getTotalCurrentBorrowers(); ?></p> */}
									<p> <font size='5'><b>{`${TotalOutbox}`}</b></font></p> 
								
								</div> {/* grid-item  */}

								<div className="grid-item" >
									<div className="tally-label">
										<div className="fas fa-wallet"></div>
										<h4>SMS In Queue</h4>
									</div>
									{/* <p><span>&#8369;</span> <?php echo number_format($cash_on_hand, 2, ".", ","); ?></p> */}
									{/* <p> <font size='5'><b>{`All (500), Today (10)`}</b></font></p>  */}
									<p> <font size='5'><b>{`${TotalSMSInQueue}`}</b></font></p> 
								</div>  

								
								{/* <div className="grid-item disabled" >
									<div className="tally-label">
										<div className="fas fa-wallet"></div>
										<h4>Incoming Calls</h4>
									</div>
									<p> <font size='5'><b>Not yet Available</b></font></p> 
								</div>   */}

								{/* <div className="grid-item disabled">
									<div className="tally-label">
										<div className="fas fa-file-invoice"></div>
										<h4>Outgoing Calls</h4>
									</div>
									<p> <font size='5'><b>Not yet Available</b></font></p> 
								</div>  */}

								{/* <div className="grid-item disabled">
									<div className="tally-label">
										<div className="fas fa-vote-yea"></div>
										<h4>Blocked list</h4>
									</div>
									<p> <font size='5'><b>Not yet Available</b></font></p> 
								</div>   */}
								

								<div className="grid-item disabled">
									<div className="tally-label">
										<div className="fas fa-crosshairs"></div>
										<h4>Email Sent</h4>
									</div>
									{/* <p><span>&#8369;</span> <?php echo number_format($total_uncollected_loans, 2, ".", ","); ?></p> */}
									{/* <p> <font size='5'><b>{`Received (1,500), Today (10)`}</b></font></p>  */}
									<p> <font size='5'><b>Not yet Available</b></font></p> 
								</div> {/* .grid-item  */}
								
								
								
								<div className="grid-item disabled">
									<div className="tally-label">
										<div className="fas fa-sign-language"></div>
										<h4> Email Received </h4>
									</div>
									{/* <p><?php echo $loan->getTotalLoansToday(); ?></p> */}
									{/* <p> <font size='5'><b>{`Received (1,500), Today (10)`}</b></font></p>  */}
									<p> <font size='5'><b>Not yet Available</b></font></p> 
								</div> {/* .grid-item  */}
								
								<div className="grid-item disabled">
									<div className="tally-label">
									<div className="fas fa-user-tie"></div>
										<h4>Contacts</h4>
									</div>
									{/* <p><span>&#8369;</span> <?php echo number_format($savings, 2, ".", ","); ?></p> */}
									<p> <font size='5'><b>Not yet Available</b></font></p> 
								</div>  {/* .grid-item  */}
								
								
								
								<div className="grid-item disabled">
									<div className="tally-label">
										<div className="fas fa-exclamation-triangle"></div>
										<h4>Memos</h4>
									</div>
									<p>
										{/* <span>&#8369;</span> */}
										<p> <font size='5'><b>Not yet Available</b></font></p> 
										{/* <?php echo number_format(($to_be_recovered < 0 ? 0 : $to_be_recovered), 2, ".", ","); ?> */}
									</p>
								</div>  {/* .grid-item  */}

								<div className="grid-item">
									<div className="tally-label" style={{cursor: 'pointer'}} onClick={ () => setReportGenOpen(true) } >
										<div className="fas fa-exclamation-triangle"></div>
										<h4>Reports</h4>
									</div>
									<p>
										{/* <span>&#8369;</span> */}
										<p> <font size='3'><b> ...</b></font></p> 
										{/* <?php echo number_format(($to_be_recovered < 0 ? 0 : $to_be_recovered), 2, ".", ","); ?> */}
									</p>
								</div>  {/* .grid-item  */}
								
						
							</div> {/* .grid-wrapper */}
						
						</section> {/* #dashboard  */}

						
						<section id="charts" className='disabled'>

							<h3>Charts</h3>
						
						</section> {/* #charts  */}	

					</div> 
			
		</main>

      </>	   
	
 
  )


}	


export default Home;


