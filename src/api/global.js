
// List of all Global Variables !!!

let glOnlineUsers = [];
let glAuthData = {USRCode: '', Username: '', Gateway: '', };


export function setXAuthData (authData) {
   console.log('setAuthData called with:', authData);
   glAuthData = {...authData}
}

export function getXAuthData () {
   console.log('global.js::getXAuthData called with:', glAuthData);
   
   if (!glAuthData) {
        console.warn('Warning: glAuthData is undefined or null!');
        return null;
   }

    return { ...glAuthData }; // Return a safe copy
   
}


export function setOnlineUserData (authData) {

   console.log('setOnlineUserData called with:', authData);
   
   // Find the index of the object
   const index = glOnlineUsers.findIndex(
                (usr) => usr.USRCode === authData.USRCode     //&& usr.Gateway === authData.Gateway
   );
 
   // Check if the object is found
   if (index >= 0) {
       // Update properties
       glOnlineUsers[index] = {
                                 ...glOnlineUsers[index],                                            // Keep existing properties
                                 USRCode:  authData?.USRCode   || glOnlineUsers[index].USRCode,      // Overwrite/modify
                                 Username: authData?.Username  || glOnlineUsers[index].Username,     // Add new property
                                 Gateway:  authData?.Gateway   || glOnlineUsers[index].Gateway       // Add new property
                              };
   } else {
       // If not found, add a new object (New Item / User)
      glOnlineUsers.push({
                                 USRCode:  authData.USRCode   || null,         // Overwrite/modify
                                 Username: authData.Username  || null,         // Add new property
                                 Gateway:  authData.Gateway   || null          // Add new property
                           });
   }
   
   console.log(`global.js::glOnlineUsers: glOnlineUsers.length: ${glOnlineUsers.length } ${JSON.stringify(glOnlineUsers)}`)
}


export function getOnlineUserData () {  // All Active Users online
    return glOnlineUsers;
}

export function getOnlineUser (authData) {
   let userData = {};
   // alert(`global.js::authData: ${JSON.stringify(authData)}`)
   userData = glOnlineUsers.find((usr) => usr.USRCode === authData.USRCode ) || {USRCode: '1000', Username: '2000', Gateway: '3000', };
   
   setXAuthData (userData);
   return userData;
}


