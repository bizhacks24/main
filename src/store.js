
import {configureStore} from '@reduxjs/toolkit';

import userAuthReducer from './features/users/authsSlice';
import userReducer from './features/users/usersSlice';
import userGroupReducer from './features/users/userGroupsSlice';
import userPrivilegeReducer from './features/users/userPrivilegesSlice';
import systemPrivilegeReducer from './features/users/systemPrivilegesSlice';

// import smsReducer from './features/sms/smsSlice';
// import smsSyncReducer from './features/sms/smsSyncSlice';
// import smsCampaignReducer from './features/sms/smsCampaignSlice';
// import smsSettingReducer from './features/sms/smsSettingsSlice';


import employeeReducer from './features/hr/employeesSlice';
import departmentReducer from './features/hr/departmentsSlice';
import statusReducer from './features/hr/statusesSlice';
import positionReducer from './features/hr/positionsSlice';
import shiftReducer from './features/hr/shiftsSlice';
import separationCodesReducer from './features/hr/separationCodesSlice';
import signatoryReducer from './features/hr/signatoriesSlice';


import timecardReducer from './features/tms/timecardsSlice';

// TMS
import otAuthorizationReducer from './features/tms/otAuthorizationsSlice';
import changeShiftReducer from './features/tms/changeShiftsSlice';
import changeRestdayReducer from './features/tms/changeRestdaysSlice';


// HR
import typeofLeaveReducer from './features/hr/typeofLeavesSlice';
import leaveReducer from './features/hr/leavesSlice';

//Global
import reduxGlobalReducer from './features/reduxGlobal';
import sessionReducer from './features/session/sessionSlice';





export const store = configureStore ({
      reducer: {
                  session:                sessionReducer,

                  userAuthentication:     userAuthReducer,
                  users:                  userReducer,
                  usergroups:             userGroupReducer,
                  userprivileges:         userPrivilegeReducer,
                  systemPrivileges:       systemPrivilegeReducer,
                  
                  // sms:                    smsReducer,
                  // smsCampaign:            smsCampaignReducer,
                  // smsSync:                smsSyncReducer,
                  // smsSettings:            smsSettingReducer,

                  employees:              employeeReducer,
                  departments:            departmentReducer,
                  status:                 statusReducer,
                  positions:              positionReducer,
                  shifts:                 shiftReducer,
                  separationCodes:        separationCodesReducer,
                  signatories:            signatoryReducer,


                  // tms
                  timecards:                timecardReducer,
                  otAuthorizations:         otAuthorizationReducer,
                  changeShifts:             changeShiftReducer,
                  changeRestdays:           changeRestdayReducer,
                  

                  // HR
                  typeofLeaves:             typeofLeaveReducer,
                  leaves:                   leaveReducer,

                  // Global
                  reduxGlobal:              reduxGlobalReducer,



 
               
               },
               middleware: getDefaultMiddleware => getDefaultMiddleware({
                  serializableCheck: false
                })
});

