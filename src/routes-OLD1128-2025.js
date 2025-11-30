import { useState, useEffect, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { Navigate, useRoutes, useLocation } from 'react-router-dom';

import {selectUser, selectEmployee} from './features/reduxGlobal';
import {fetchSession } from './features/session/sessionSlice';

import App from './App';
import {store} from './store';


// layouts


import Home from './home';
import { setEmployee, } from './features/reduxGlobal';

// HR Modules (Setup)
import {default as EProfile} from './Pages/Hr/EmployeeProfile';

import Departments from './Pages/Hr/Departments';
import Status from './Pages/Hr/Status';
import TypeofLeaves from './Pages/Hr/Typeofleaves';
import Employees from './Pages/Hr/Employees';

import Leaves from './Pages/Hr/Leaves';


// TMS Modules (Setup)
import Timecards from './Pages/Tms/Timecards';
import TimeAttendance from './Pages/Tms/TimeAttendance';
import Shifts from './Pages/Hr/Shifts';
import ChangeShifts from './Pages/Tms/ChangeShifts';
import ChangeRestdays from './Pages/Tms/ChangeRestdays';
import OTAuthorizations from './Pages/Tms/OTAuthorizations';


// ADMINISTRATOR
import AdmPage from './AdmPage';
import Users from './Pages/Adm/Users';
import UserGroups from './Pages/Adm/UserGroups';
import UserPrivileges from './Pages/Adm/UserPrivileges';
import SystemPrivileges from './Pages/Adm/SystemPrivileges';


import { AllSystemPrivileges } from './features/users/authsSlice';
import { fetchProfile } from './features/hr/employeesSlice';
// ----------------------------------------------------------------------

const GetLastPartoftheUrl = () => ( useLocation().pathname.split('/').at(-1) )




export default function Router() {
   
   const dispatch = useDispatch();

   const [isOpenDialog, setOpenDialog] = useState(false);
   
   const user = useSelector(selectUser);
   const profile = useSelector(selectEmployee);
   

   console.log ('Router:: user?.EmployeeID: ', user?.EmployeeID )   
   


   // Fetch current Employee Info.
   // useEffect(() => {
   //    if (user?.EmployeeID) {
   //       dispatch(fetchProfile({ Id: user.EmployeeID }))
   //          .unwrap()
   //          .then(result => {
   //             // console.log(`result:`, result)
   //             dispatch(setEmployee(result));
   //          })
   //          .catch(err => {
   //             console.log('home::Fetch current Employee info.', err);
   //          });
   //    }
   // // }, [user?.EmployeeID, dispatch]);
   // }, []);

   // Proposed New useEffect in Router.js (or a high-level wrapper)
   useEffect(() => {
      // Only check the server if we haven't already verified the session status
      if (store.getState().session.status === 'idle') { 
         dispatch(fetchSession());
      }
   }, [dispatch]); // Run once on mount

   const profileData = {eProfile: {...user, ...profile, EmployeeID: user?.EmployeeID || profile?.EmployeeID }};
   console.log('*** routes::profileData ***', JSON.stringify(profileData))

   

   
   const routes = useRoutes([
      {
         path: '/',
         element:  <App />,
         
         children: [
                        
                        { element: <Navigate to="/home" />, index: true },
                        
                        { path: 'home', element: <Home data={ profileData } /> },
 
                        { path: 'eprofile' ,    element:  <EProfile Active={true} eProfile={profileData.eProfile} eMode='EditRecord' /> ,

                                      children: [
                                                      { element: <Navigate to="/eprofile" />, index: true },
                                                      // { path: 'employees/inactive',         element:    <Employees status='inactive' /> },
                                                      // { path: 'employees/all',              element:    <Employees status='all' /> },
                                                ]
                  
                        },

                        // { path: 'inbox',                   element:       <SmsInbox Status='Inbox' /> },
                        // { path: 'outbox',                  element:       <SmsOutbox Status='Outbox' /> },
                        

                        { path: 'hr',  
                           children: [
                                          { element: <Navigate to="/hr" />, index: true },
                                          // { path: 'leaves',           element:    <Leaves eProfile={ {...profileData} } /> },
                                          { path: 'leaves',           element:    <Leaves eProfile={ profileData.eProfile } /> },
                                    ]
         
                        },

                        // { path: 'tms',  element:    <TmsPage /> ,  
                        { path: 'tms',  
                                          children: [
                                                         { element: <Navigate to="/tms" />, index: true },
                                                         
                                                         { path: 'timecards',               element:    <Timecards eProfile={ profileData.eProfile } /> },
                                                       //  { path: 'time-attendance',         element:    <TimeAttendance /> },
                                                         // { path: 'shifts',               element:    <Shifts /> },
                                                         { path: 'change-shifts',           element:    <ChangeShifts eProfile={profileData.eProfile} /> },
                                                         { path: 'change-restdays',          element:    <ChangeRestdays eProfile={profileData.eProfile} /> },
                                                         { path: 'o.t-authorizations',      element:    <OTAuthorizations eProfile={profileData.eProfile} type='std' /> },
                                                         // { path: 'ot-authorizations/adv',   element:    <OTAuthorizations /> },

                                                         // { path: 'leaves',           element:    <Leaves eProfile={profileData.eProfile} /> },
                                                         { path: 'leaves',           element:   profileData.eProfile?.EmployeeID ? (
                                                                                                      <Leaves eProfile={profileData.eProfile} />
                                                                                                   ) : (
                                                                                                      <div>Loading profile...</div>
                                                                                                   ) 
                                                         },
                                                         

                                                   ]
                        
                        },  


                        // { path: 'pms',  element:    <PmsPage /> , 
                        //                   children: [
                        //                                  { element: <Navigate to="/pms" />, index: true },
                                                         
                        //                                  // { path: 'type-of-allowance',         element:    <TypeofAllowance /> },
                        //                                  // { path: 'type-of-incentive',         element:    <TypeofIncentive /> },
                        //                                  // { path: 'type-of-deduction',         element:    <TypeofDeduction /> },
                        //                                  // { path: 'type-of-loan',              element:    <TypeofLoan /> },
                
                        //                         ]
                        // },


                        // { path: 'mgmt',          element:    <MgmtPage /> },
                        // { path: 'products',      element:    <ProductsPage /> },
                        // { path: 'messages',      element:    <MessagesPage /> },
                        // { path: 'reminders',     element:    <RemindersPage /> },
                        // { path: 'admin',         element:    <AdminPage /> },
                        // { path: 'blog',          element:    <BlogPage /> },
                        // { path: 'reports',       element:    <HrPage /> },
                        // { path: 'logoff',        element:    <LogoffPage /> },
                   ], 
      },

     
      {
         path: 'login',
         // element: <LoginPage />,
      },

      {  
         path: 'logoff', 
         // element: <LogoffPage /> 
      },


      {
         path: '*',
         element: <Navigate to="/404" replace />,
      },
      
      

  ]);



  return routes;


}
