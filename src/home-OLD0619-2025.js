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
                            <section id="dashboard">
                                <h3>Dashboard</h3>

                                <div className="tally grid-wrapper">
                                    {/* Dashboard Metrics */}
                                    <div className="grid-item">
                                        <div className="tally-label">
                                            <div className="fas fa-user-tie"></div>
                                            <h4>Leave Balance</h4>
                                        </div>
                                        <p>
                                            <font size="5">
                                                <b>{`${LeaveCreditBalance}`}</b>
                                            </font>
                                        </p>
                                    </div>

                                    <div className="grid-item">
                                        <div className="tally-label">
                                            <div className="fas fa-user-tag"></div>
                                            <h4>Pending Request</h4>
                                        </div>
                                        <p>
                                            <font size="5">
                                                <b>{`${PendingRequestTotal}`}</b>
                                            </font>
                                        </p>
                                    </div>

                                    <div className="grid-item">
                                        <div className="tally-label">
                                            <div className="fas fa-wallet"></div>
                                            <h4>Monthly Overtime Requests</h4>
                                        </div>
                                        <p>
                                            <font size="5">
                                                <b>{`${MonthlyOvertimeReqTotal}`}</b>
                                            </font>
                                        </p>
                                    </div>

                                    {/* Memos & Notices Section */}
                                    <div className="category">
                                        <h3>Memos & Notices</h3>
                                        <div className="grid-item">
                                            <div className="tally-label">
                                                <div className="fas fa-wallet"></div>
                                                <h4>Warnings</h4>
                                            </div>
                                            <p>
                                                <font size="5">
                                                    <b>{WarningTotal}</b>
                                                </font>
                                            </p>
                                        </div>

                                        <div className="grid-item">
                                            <div className="tally-label">
                                                <div className="fas fa-file-invoice"></div>
                                                <h4>Suspension</h4>
                                            </div>
                                            <p>
                                                <font size="5">
                                                    <b>{SuspensionTotal}</b>
                                                </font>
                                            </p>
                                        </div>
                                    </div>

                                    {/* Summary Section */}
                                    <div className="category">
                                        <h3>Summary</h3>
                                        <div className="grid-item">
                                            <div className="tally-label">
                                                <div className="fas fa-vote-yea"></div>
                                                <h4>Lates</h4>
                                            </div>
                                            <p>
                                                <font size="5">
                                                    <b>{LateFreq}</b>
                                                </font>
                                            </p>
                                        </div>

                                        <div className="grid-item">
                                            <div className="tally-label">
                                                <div className="fas fa-crosshairs"></div>
                                                <h4>Undertime</h4>
                                            </div>
                                            <p>
                                            <font size="5">
                                                    <b>{UTFreq}</b>
                                                </font>
                                            </p>
                                        </div>

                                        <div className="grid-item">
                                            <div className="tally-label">
                                                <div className="fas fa-sign-language"></div>
                                                <h4>Absent</h4>
                                            </div>
                                            <p>
                                                <font size="5">
                                                    <b>{AbsentFreq}</b>
                                                </font>
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </section>
                        </div>

            

            
        </main>

      </>	   
    
 
  )


}	


export default Home;


