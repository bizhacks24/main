
// https://kalapun.com/posts/working-with-sms-via-smpp-in-nodejs/
// https://melroselabs.com/docs/reference/smpp/smpp-v5/



// server.js
const express = require('express');
const smpp = require('smpp');
const cors = require('cors');
const bodyParser = require('body-parser');

const appSms = express();
const port = 8888;


const corsOptions = {
    origin: `${process.env.REACT_APP_PUBLIC_URL}`, 
    credentials:true,            
    'access-control-allow-credentials': 'X-Requested-With, content-type',
    optionSuccessStatus:200
}


appSms.use(cors(corsOptions));
appSms.use(express.json({limit: '1024mb'}));  //  Failed to load resources: the server responded with a status of 413 (Payload Too Large)
appSms.use(bodyParser.json());
appSms.use(bodyParser.urlencoded({extended: true}));

// appSms.use(bodyParser.json());  // very important so we can pass json object as req object data during post/get request


// SMPP Connection Configuration
const smppHost  =  '172.20.21.83';     // Dinstar gateway IP address
const smppPort  =  2775;                // SMPP port (default is 2775)
const systemId  =  'admin';            // SMPP system ID (username)
const password  =  'admin';            // SMPP password

const datCoding = 0;                  // My Default Data Encoding : GSM 7-bit (data coding == 0), UCS-2 (data coding === 8)      





appSms.listen(port, () => {
    console.log(`SMPP Server running on http://localhost:${port}`);
});

// session.bind_transmitter({
//     system_id: 'your_system_id',
//     password: 'your_password'
// }, (p) => {
//     if (p.cmd_status == 0) {
//         console.log('SMPP bound successfully');
//     } else {
//         console.error('Error binding to SMPP:', p);
//     }
// });

// API to send SMS
// appSms.post('/send-sms', (req, res) => {
//     const { to, message } = req.body;

//     session.submit_sm({
//         destination_addr: to,
//         short_message: message,
//     }, (p) => {
//         if (p.cmd_status == 0) {
//             res.status(200).send('Message sent');
//         } else {
//             res.status(500).send('Failed to send message');
//         }
//     });
// });


function ReceiveIncomingSMS () {
    
    // Create SMPP Session
    const sessionInc = smpp.connect({
                            url:                         `smpp://${smppHost}:${smppPort}`,
                            system_id:                   systemId,              // Your SMPP system ID (username)
                            password:                    password,                 // Your SMPP password
                            auto_enquire_link_period:    30000, // Optional: keep the session alive with enquire link every 10 seconds (in milliseconds: is equal to 10,000 milisec.)
    });



    // Event handler when the session is connected
    sessionInc.on('connect', () => {
        console.log('Connected to SMPP server');

        // Bind as a receiver or transceiver
        sessionInc.bind_transceiver({
                                    system_id:          systemId,          // Your system ID (SMPP username)
                                    password:           password             // Your SMPP password
        }, (pdu) => {
            if (pdu.command_status === 0) {
                console.log('Successfully bound to SMPP server');
            } else {
                console.error('Failed to bind:', pdu.command_status);
            }
        });
    });

    // Listen for incoming SMS (deliver_sm)
    sessionInc.on('pdu', (pdu) => {
        if (pdu.command === 'deliver_sm') {
            // Extract message details
            const sender = pdu.source_addr;            // Sender's phone number
            const message = pdu.short_message.message; // The SMS message

            console.log(`Received SMS from ${sender}: ${message}`);

            // Send an acknowledgment (ESME_R_OK)
            session.send(pdu.response({
                command_status: 0  // ESME_R_OK (success)
            }));
        }
    });

    // Handle session errors
    sessionInc.on('error', (err) => {
        console.error('SMPP session error:', err);
    });

    // Handle session closure
    sessionInc.on('close', () => {
        console.log('SMPP session closed');
    });


}

// ReceiveIncomingSMS();

// Function to Send SMS
function sendSMS_sample(sourceAddr, destinationAddr, message) {
 
    session.submit_sm ({
        source_addr:        sourceAddr,             // Sender ID or phone number
        destination_addr:   destinationAddr,       // Receiver's phone number
        short_message:      message,               // Message text
        data_coding: 8                            // Use UCS2 encoding for Unicode messages
    }, (pdu) => {
                     if (pdu.command_status === 0) {
                         
                            console.log('Message successfully sent with message ID:', pdu.message_id);
                            return {MobileNumber: destinationAddr, transDate: new Date(), Status: 'Message sent'}
                            // res.status(200).send('Message sent');

                     } else {

                            console.error('Failed to send message:', pdu.command_status);
                            return {MobileNumber: destinationAddr, transDate: new Date(), Status: 'Failed to send message'}
                            // res.status(500).send('Failed to send message');
                        }
    });
}

function getMaxMessageLength(dataCoding) {
    // Determine max length based on data coding
    if (dataCoding === 0) {    // GSM 7-bit
        return {
            single: 160,       // Max characters for single SMS
            multipart: 153     // Max characters per part for concatenated SMS
        };
    } else if (dataCoding === 8) { // UCS-2 (Unicode)
        return {
            single: 70,        // Max characters for single SMS
            multipart: 67      // Max characters per part for concatenated SMS
        };
    } else {
        // Handle other encodings, e.g., 8-bit binary
        return {
            single: 140,       // Max bytes for 8-bit binary
            multipart: 134     // Max bytes per part for concatenated binary message
        };
    }
}

const sendSMSNow = ({SMPP, Recipients, BlstMessage }, res) => { 
       
        // SMPP Connection Configuration
    // const smppHost = '172.20.21.83';     // Dinstar gateway IP address
    // const smppPort = 2775;               // SMPP port (default is 2775)
    // const systemId = 'admin';           // SMPP system ID (username)
    // const password = 'admin';           // SMPP password
    
        const smppHost = SMPP.Host;           // Dinstar gateway IP address
        const smppPort = SMPP.Port;           // SMPP port (default is 2775)
        const systemId = SMPP.User;           // SMPP system ID (username)
        const password = SMPP.Password;       // SMPP password
     
        
                      
        // Create SMPP Session
        const session = smpp.connect({
            url: `smpp://${smppHost}:${smppPort}`,
            auto_enquire_link_period: 30000, // Optional: keep the session alive with enquire link every 10 seconds (in milliseconds: is equal to 10,000 milisec.)
        });
        
        // Function to Send SMS
        function sendSMS(sourceAddr, destinationAddr, message) {
        
            let msgMaxLen = 0;

            if (message.length > getMaxMessageLength(datCoding).single ) {
                
                    msgMaxLen = getMaxMessageLength(datCoding).multipart;

                    for (let idx = 1; idx <= BlstMessage.length; idx += msgMaxLen) {    
                
                                session.submit_sm ({
                                            source_addr:        sourceAddr,                       // Sender ID or phone number
                                            destination_addr:   destinationAddr,                  // Receiver's phone number
                                            short_message:      message.substr(idx, msgMaxLen),   // Message text
                                            data_coding:        datCoding                         // Use UCS2 encoding for Unicode messages
                                        }, (pdu) => {
                                                        if (pdu.command_status === 0) {
                                                            console.log('Message successfully sent with message ID:', pdu.message_id);
                                                        } else {
                                                            console.error('Failed to send message:', pdu.command_status);
                                                        }
                                })
                    }            

            } else {

                                session.submit_sm ({
                                            source_addr:       sourceAddr,                     // Sender ID or phone number
                                            destination_addr:  destinationAddr,                // Receiver's phone number
                                            short_message:     message,                        // Message text
                                            data_coding:       datCoding                       // Use UCS2 encoding for Unicode messages
                                        }, (pdu) => {
                                                        if (pdu.command_status === 0) {
                                                            console.log('Message successfully sent with message ID:', pdu.message_id);
                                                        } else {
                                                            console.error('Failed to send message:', pdu.command_status);
                                                        }
                                });

            }    
 
        }

    

        // Handle Session Events
        session.on('connect', () => {
       
                console.log('Connected to SMPP server.');
        
                // Bind to the SMPP server
                session.bind_transceiver({ system_id: systemId, password: password},  (pdu) => {
                            
                            if (pdu.command_status === 0) {
                                console.log('Successfully bound to SMPP server');
                            
                                // Send SMS once bound
                                // sendSMS('ABC. CORP', '+639322836159', 'Hello from SMPP! Dinstart 83');
                                 Recipients.map( (Profile, idx) => {
                                    sendSMS(Profile.ID , Profile.MobileNumber, BlstMessage);
                                });
                                
                                // res.status(200).send(`Message sent: via SMPP Server Host: ${smppHost}, Port: ${smppPort}`);
                                session.close()
        
                            } else {
                                console.error('Failed to bind to SMPP server:', pdu.command_status);
                                res.status(500).send('Failed to send message');
                            }

                                    
        
                });

        });


        // Handle Session Errors
        session.on('error', (err) => {
            console.error('SMPP session error:', err);
        });


       // Handle Session Close
        session.on('close', () => {
            console.log('SMPP session closed.');
        });



}


// sendSMSNow( 
//        {  SMPP: {Host: '172.20.21.83', Port: 2775, User: 'admin', Password: 'admin'} ,
//           Recipients:  [],
//           BlstMessage: '' 
//        }
// );




// Function to split the message into parts (153 chars per part for GSM 7-bit)
function splitMessage(message, dataCoding) {

    const maxPartLength = getMaxMessageLength(dataCoding).multipart;  // Max characters per part with UDH overhead,  Max characters per part with UDH overhead
    const messageParts = [];

    for (let i = 0; i < message.length; i += maxPartLength) {
        messageParts.push(message.slice(i, i + maxPartLength));
    }

    return messageParts;
}


// Function to send a long message as concatenated SMS
function sendLongSMS({SMPP, Recipients, BlstMessage}) {

    const smppHost = SMPP.Host;           // Dinstar gateway IP address
    const smppPort = SMPP.Port;           // SMPP port (default is 2775)
    const systemId = SMPP.User;           // SMPP system ID (username)
    const password = SMPP.Password;       // SMPP password
    
                    
    // Create SMPP Session
    const session = smpp.connect({
        url: `smpp://${smppHost}:${smppPort}`,
        auto_enquire_link_period: 30000, // Optional: keep the session alive with enquire link every 10 seconds (in milliseconds: is equal to 10,000 milisec.)
    });

    
    const messageParts = splitMessage(BlstMessage, datCoding);  // Split the message into parts
    const totalParts = messageParts.length;
    const referenceNumber = Math.floor(Math.random() * 255);  // Random reference number for UDH
    
    function sendSMS (Profile) {
        
            messageParts.forEach((part, index) => {
                    // Create UDH
                    const udh = Buffer.from([
                        0x05,             // UDH length
                        0x00,             // Information Element Identifier (Concatenation)
                        0x03,             // Length of header
                        referenceNumber,   // Reference number (same for all parts)
                        totalParts,        // Total number of parts
                        index + 1          // Current part number
                    ]);

                    // Full message is UDH + message part
                    const fullMessage = Buffer.concat([udh, Buffer.from(part)]);    // UDH + message part,,,,, Buffer.concat([udh, Buffer.from(part, 'utf-8')]),

                    // Send each part as a separate SMS
                    session.submit_sm({
                        source_addr:            'Bernales',                    // Sender address
                        destination_addr:        Profile.MobileNumber,
                        short_message:           fullMessage,   
                        data_coding:             datCoding,                    //  GSM 7-bit encoding (Default)
                        registered_delivery:     1                             // Request delivery receipt
                        // validity_period: '000003000000000R'                 // Optional: Set validity period
                    }, (pdu) => {
                        if (pdu.command_status === 0) {
                            console.log(`Part ${index + 1}/${totalParts} sent successfully.`);
                        } else {
                            console.error(`Failed to send part ${index + 1}:`, pdu.command_status);
                        }
                    });
            })

    }

    // Handle Session Events
    session.on('connect', () => {
       
        console.log('Connected to SMPP server.');

        // Bind to the SMPP server
        session.bind_transceiver({ system_id: systemId, password: password},  (pdu) => {
                    
                    if (pdu.command_status === 0) {
                        console.log('Successfully bound to SMPP server');
                    
                        // Send SMS once bound
                        // sendSMS('ABC. CORP', '+639322836159', 'Hello from SMPP! Dinstart 83');
                         Recipients.map( (Profile, idx) => {
                            sendSMS(Profile)
                        });
                        
                        // res.status(200).send(`Message sent: via SMPP Server Host: ${smppHost}, Port: ${smppPort}`);
                       // session.close()

                    } else {
                        console.error('Failed to bind to SMPP server:', pdu.command_status);
                        res.status(500).send('Failed to send message');
                    }

                            

        });

    });


       

    // Handling Delivery Receipts (Delivery Status: DELIVRD, EXPIRED, REJECTD)
    session.on('pdu', (pdu) => {
        if (pdu.command === 'deliver_sm') {
            const shortMessage = pdu.short_message;
            const deliveryReceipt = shortMessage.message;
    
            // Check if it's a delivery receipt (typically indicated in the message)
            if (deliveryReceipt.includes('id:')) {
                console.log('Received delivery receipt:', deliveryReceipt);
            } else {
                console.log('Received SMS:', deliveryReceipt);
            }
    
            // Send response back to acknowledge delivery receipt
            session.send(pdu.response({
                command_status: 0  // ESME_R_OK (success)
            }));
        }
    });


}



appSms.post('/api-bernales-sms/send-sms', (req, res) => {
    
    const {Recipients, BlstMessage } = req.body;
 
    // console.log(`/api-bernales-sms/send-sms: ${ JSON.stringify(req)}`)

    console.log(`Post: /api-bernales-sms/send-sms`)
    console.log (Recipients)

    // sendSMSNow( 
    //     {  SMPP: {Host: smppHost, Port: smppPort, User: systemId, Password: password} ,
    //        Recipients ,
    //        BlstMessage
    //     }, res

    sendLongSMS( 
        {  SMPP: {Host: smppHost, Port: smppPort, User: systemId, Password: password} ,
           Recipients ,
           BlstMessage
        }, res
    ); 
    
    

}); 

appSms.get('/api-bernales-sms/incoming-sms', (req, res) => {
    try {
        ReceiveIncomingSMS();        
    } catch(err) {
        res.send(`Error with appSms.get('/api-bernales-sms/incoming-sms: Error Des: ${err}`)
    }
    

}); 



// SMPP Connection Configuration
// const smppHost  =  '172.20.21.100';     // Dinstar gateway IP address
// const smppPort  =  2775;                // SMPP port (default is 2775)
// const systemId  =  'admin';            // SMPP system ID (username)
// const password  =  'admin';            // SMPP password
