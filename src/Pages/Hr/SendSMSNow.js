
// nice one !!!
//----------------------------------------------------------------


const smpp = require ('smpp');


const sendSMSNow = () => { 


      // SMPP Connection Configuration
      const smppHost = '172.20.21.83';     // Dinstar gateway IP address
      const smppPort = 2775;               // SMPP port (default is 2775)
      const systemId = 'admin';           // SMPP system ID (username)
      const password = 'admin';           // SMPP password
                        
      // Create SMPP Session
      const session = smpp.connect({
            url: `smpp://${smppHost}:${smppPort}`,
         auto_enquire_link_period: 86400, // Optional: keep the session alive with enquire link every 10 seconds
      });



      // Function to Send SMS
      function sendSMS(sourceAddr, destinationAddr, message) {
         session.submit_sm ( {
                                 source_addr: sourceAddr,             // Sender ID or phone number
                                 destination_addr: destinationAddr,   // Receiver's phone number
                                 short_message: message,              // Message text
                                 data_coding: 8                       // Use UCS2 encoding for Unicode messages
                           }, (pdu) => {
                              if (pdu.command_status === 0) {
                                 console.log('Message successfully sent with message ID:', pdu.message_id);
                              } else {
                                 console.error('Failed to send message:', pdu.command_status);
                              }
                        });
      }

      // Handle Session Errors
      session.on('error', (err) => {
      console.error('SMPP session error:', err);
      });


      // Handle Session Close
      session.on('close', () => {
      console.log('SMPP session closed.');
      });




      // Handle Session Events
      session.on('connect', () => {
         
         console.log('Connected to SMPP server.');

         // Bind to the SMPP server
         session.bind_transceiver({ system_id: systemId, password: password},  (pdu) => {
                     if (pdu.command_status === 0) {
                        console.log('Successfully bound to SMPP server');
                  
                        // Send SMS once bound
                        // sendSMS('ABC. CORP', '+639322836159', 'Hello from SMPP! Dinstart 83');

                        sendSMS('SenderID', '09688752961', 'Hello from SMPP! Dinstart 83- 1st');
                        sendSMS('SenderID', '09688752961', 'Hello from SMPP! Dinstart 83');
                        sendSMS('SenderID', '09688752961', 'Hello from SMPP! Dinstart 83 Dinstart 83');
                        sendSMS('SenderID', '09688752961', 'Hello from SMPP! Dinstart 83 1000-th');


                     } else {
                        console.error('Failed to bind to SMPP server:', pdu.command_status);
                     }

         });

      });



}


export default sendSMSNow;
