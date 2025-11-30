import {useState, useEffect, useRef, useCallback, useReducer } from 'react';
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
// import {default as ReportGen} from './Pages/Sms/ReportGen';

import {Slidex} from './api/functions_aux';


// import {allSms, SmsStats, fetchSms, fetchStatus, doFetch, statistics, getSMSinQueue } from './features/sms/smsSlice';
// import { data as dataSmsSyncProfile, SmsSyncData, doProfileFetch as doSmsSyncProfileFetch, fetchSmsSyncProfile, fetchProfStatus as fetchSmsSyncProfStatus,  } from './features/sms/smsSyncSlice';

// import { useWebSocket } from "./inc/WebSocketContext";




const initialState = {
    
    isFetching: false,
    allFetched: false,
    
    syncInterval: {
        SyncInboxTime: 1,
        SyncInboxFreq: 'minutes',
        IsSyncInboxStats: true,
        SyncOutboxTime: 1,
        SyncOutboxFreq: 'minutes',
        IsSyncOutboxStats: true,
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

// let autoSyncCtr = 0; 

const Home = () => {
      
    const [state, dispatchState] = useReducer(reducer, initialState);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const [IsReportGenOpen, setReportGenOpen] = useState(false);

    const authData = useSelector(userAuthData);
    //  const fStatus = useSelector(fetchStatus);
    
    // const Stats = useSelector(statistics);
    const [LeaveCreditBalance, setLeaveCreditBalance] = useState(0);
    const [PendingRequestTotal, setPendingRequestTotal] = useState(0);
    const [MonthlyOvertimeReqTotal, setMonthlyOvertimeReqTotal] = useState(0);
    const [WarningTotal, setWarningTotal] = useState(0);
    const [SuspensionTotal, setSuspensionTotal] = useState(0);
    const [LateFreq, setLateFreq] = useState(0);	
    const [UTFreq, setUTFreq] = useState(0);	
    const [AbsentFreq, setAbsentFreq] = useState(0);

    

    
    
    {/* <div className='divMain'>	  <SideBar AuthData={AuthData} /> */}	 
    
    return (
       <>
         {/* { IsReportGenOpen && <ReportGen isOpen={IsReportGenOpen} onClose={ setReportGenOpen } /> } */}
                    
        <main  style={{ height: '100vh', overflowY: 'auto' }}>
                       

                       <Grid container direction="row" xs={12} sx={{  width: '130vw', marginTop: 0,  overflowX: 'hidden', paddingTop: 0, paddingBottom: 0, border: 0 }} >
                            <Grid container direction="column" alignItems="flex-start" paddingTop={.5} item xs={7.5} marginTop={0}  >
                               <header>
                                    <i className="fas fa-bars" onClick={  () => Slidex() }> </i>
                                    {/* <i id="fa-bars" className="fas fa-bars"></i> */}
                                    {/* <Grid container direction="column" alignItems="flex-start" paddingTop={.5} item xs={3.5} marginTop={0} sx={{ paddingBottom: 1 }} > */}
                                    <h2 className="text">Home </h2>
                                    
                                </header>
                                                
                            </Grid>
                            {/*  */}
                            <Grid container direction="column" alignItems="flex-end" paddingTop={.5} item  xs={4} marginTop={0} q sx={{ paddingTop: 5}} >
                                {/* <font size={5}  style={ Boolean(authData.isAdminAccess) === false? {"color": "gray", "pointer-events": "none", "text-decoration": "line-through"} : {cursor: 'pointer'} } onClick={ () => navigate ('/admin', { replace: true }) }  > <b> Administrator </b></font>	 */}
                                    <div>
                                        <font size={5}  style={{"color": "darkblue"}} > <b> {`User: ${authData.Username}`} </b></font>	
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

                        
              
                        <div container>
                            
                            <section id="dashboard" style={{ padding: '1rem' }}>
                            <h2 style={{ fontSize: '1.75rem', marginBottom: '1rem', color: '#003366' }}>📊 Dashboard</h2>

                            {/* KPI Section */}
                            <div className="dashboard-grid">
                                <div className="card">
                                <i className="fas fa-user-tie icon"></i>
                                <h4>Leave Balance</h4>
                                <p><b>{LeaveCreditBalance}</b></p>
                                </div>

                                <div className="card">
                                <i className="fas fa-user-tag icon"></i>
                                <h4>Pending Request</h4>
                                <p><b>{PendingRequestTotal}</b></p>
                                </div>

                                <div className="card">
                                <i className="fas fa-wallet icon"></i>
                                <h4>Monthly OT Requests</h4>
                                <p><b>{MonthlyOvertimeReqTotal}</b></p>
                                </div>
                            </div>

                            {/* Memos & Notices */}
                            <h3 className="section-header">📑 Memos & Notices</h3>
                            <div className="dashboard-grid">
                                <div className="card warning">
                                <i className="fas fa-exclamation-circle icon"></i>
                                <h4>Warnings</h4>
                                <p><b>{WarningTotal}</b></p>
                                </div>

                                <div className="card suspension">
                                <i className="fas fa-ban icon"></i>
                                <h4>Suspensions</h4>
                                <p><b>{SuspensionTotal}</b></p>
                                </div>
                            </div>

                            {/* Attendance Summary */}
                            <h3 className="section-header">📝 Attendance Summary</h3>
                            <div className="dashboard-grid">
                                <div className="card">
                                <i className="fas fa-clock icon"></i>
                                <h4>Lates</h4>
                                <p><b>{LateFreq}</b></p>
                                </div>

                                <div className="card">
                                <i className="fas fa-hourglass-half icon"></i>
                                <h4>Undertime</h4>
                                <p><b>{UTFreq}</b></p>
                                </div>

                                <div className="card">
                                <i className="fas fa-user-slash icon"></i>
                                <h4>Absent</h4>
                                <p><b>{AbsentFreq}</b></p>
                                </div>
                            </div>
                            </section>

                        </div>

            

            
        </main>

      </>	   
    
 
  )


}	


export default Home;


