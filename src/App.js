// src/App.js (Improved for Stability)

import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Axios from 'axios';
import SideBar from "./inc/vertical-nav-bar";

import { useSelector } from 'react-redux';
import { userAuthData, AllSystemPrivileges } from './features/users/authsSlice';

import './App.css'; 

// --- 1. Utility Functions (Kept as is) ---
function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
    });
}

function ensureDeviceIdCookie() {
    const cookieName = "device_id";
    const getCookieValue = (name) => {
        const cookie = document.cookie
            .split('; ')
            .find(row => row.startsWith(name + '='));
        return cookie ? cookie.split('=')[1] : null;
    };

    let deviceId = getCookieValue(cookieName);

    if (!deviceId) {
        deviceId = generateUUID();
        document.cookie = `${cookieName}=${deviceId}; path=/; max-age=18000; SameSite=Lax`;
        console.log("🔐 New Device ID set:", deviceId);
    } else {
        // NOTE: This log will run twice in StrictMode, but the cookie is only set once.
        console.log("🔄 Existing Device ID:", deviceId); 
    }
    return deviceId;
}

// Function that checks/creates the cookie, defined outside the component or imported
const initialCookie = ensureDeviceIdCookie();

// =======================================================
// Exported App Component (Authenticated Layout)
// =======================================================

const App = () => {
    
    // AuthData and Privileges are needed for SideBar/Layout
    const tmpAuthData = useSelector(userAuthData);
    const tmpSystemPrivileges = useSelector(AllSystemPrivileges);
    
    // Cookie management local state
    const [deviceIdCookie, setDeviceIdCookie] = useState(initialCookie);
    
    // 💡 THE CRITICAL IMPROVEMENT: The empty dependency array []
    useEffect(() => {
        // 1. Get or create the device ID. This runs once (and twice in StrictMode, 
        //    but the side effect of setting the cookie only happens on the first run).
       // const cookie = ensureDeviceIdCookie(); 
        
        // 2. Set the local state to trigger the render.
        // setDeviceIdCookie(cookie);

        // 3. Post to server. This only runs once due to the empty array.
        if (deviceIdCookie) {
            Axios.post('/api-eportal/set-device', { device_id: deviceIdCookie }, {
                headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
                withCredentials: true
            })
            .then(response => console.log('✅ Server response (Device ID set):', response.data))
            .catch(error => console.error('❌ Error setting cookie:', error));
        }
        
        // Cleanup function for StrictMode (optional, but good practice)
        return () => {
            // Add cleanup if needed (e.g., cancel the Axios request)
        };

    }, []); // ⬅️ CRITICAL: Empty array ensures effects run only on initial mount/unmount cycle.

    // Show loading screen until the device ID is confirmed in local state
    if (!deviceIdCookie) {
        return <div className="App-loading">Setting up device session...</div>;
    }
    
    return (
        <div className="App">
            <SideBar AuthData={tmpAuthData} AuthSystemPrivileges={tmpSystemPrivileges} />
            
            {/* <main className="App-content"> */}
                <Outlet /> 
            {/* </main> */}
        </div>
    );
}

export default App;