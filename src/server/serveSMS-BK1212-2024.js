// server.js
const express = require('express');
const compression = require('compression');
const smpp = require('smpp');
const cors = require('cors');

const dotenv = require("dotenv");  // require("dotenv").config(); 
dotenv.config({ path: "./.env" });

const  { v4: uuidv4 } = require('uuid');

const bodyParser = require('body-parser');




const axios = require('axios');
const zlib = require('zlib');
const crypto = require('crypto');


const appSms = express();

// Enable gzip compression
appSms.use(compression()); // Compress all HTTP responses


// origin: `${process.env.REACT_APP_PUBLIC_URL, "http://localhost:3001"}`, 
// 'access-control-allow-credentials': 'X-Requested-With, content-type',
const corsOptions = {
    origin: [process.env.REACT_APP_PUBLIC_URL, 'http://localhost:3001','http://localhost:8880'], 
    credentials:true,            
    optionSuccessStatus:200
}

appSms.use(cors(corsOptions));   // Allow requests from other origins
// app.use(express.json());
// appSms.use(express.json({limit: '1024mb'}));  //  Failed to load resources: the server responded with a status of 413 (Payload Too Large)

// Use express's built-in JSON parser (Express 4.16.0 and Later )
appSms.use(express.json({ limit: '1024mb' })); // Parse JSON payloads
appSms.use(express.urlencoded({ limit: '50mb', extended: true })); // Parse URL-encoded payloads


// Adjust the payload limit: To adjust the request size limit in Node.js using the body-parser middleware, (Express 4.15.0 and old version )
// appSms.use(bodyParser.json({ limit: '1024mb' })); // Allow JSON payloads up to 10 MB
// appSms.use(bodyParser.urlencoded({ limit: '100mb', extended: true })); // For URL-encoded data



const port = 8888;
let gateway = '';
const setTimeout = global.setTimeout || window.setTimeout;


// console.log(`process.env.REACT_APP_BACKEND_URL 100 ${process.env.REACT_APP_BACKEND_URL}`)

const getDefaultGateway = async (defaultGateway) => {
    
    let GTW = '';
    let response = '';

  
    try {
        response = await axios.get(`${process.env.REACT_APP_BACKEND_URL}/api-bernales/smssettings/data`, {
                                    params: { id: ''},
                                    withCredentials: true
                                });
        
        console.log(`getDefaultGateway::response ${JSON.stringify(response.data)}`);
        
        // response = response.data[0];
        
        response = response.data.map( gtw => gtw.IsAssign && gtw)
                                .filter(gtw => Boolean(gtw.IsDefault) === true);

        
        
        GTW = response[0].Gateway;

        console.log(`getDefaultGateway::response ${JSON.stringify(response)}`);
        // alert (`response : ${JSON.stringify(response)}`)

    } catch (err) {
        console.log(`getDefaultGateway::catch ${JSON.stringify(err.message)}`);
        GTW = defaultGateway;
    }

    console.log(`GTW: ${GTW}`);
    console.log(`response: ${JSON.stringify(response)}`);
    
    gateway = GTW
    return gateway;
};


getDefaultGateway("https://172.20.21.100"); // "https://172.20.21.100" // default value


// const gateway = getDefaultGateway("https://172.20.21.100"); // "https://172.20.21.100" // default value
// const gateway = "https://172.20.21.100"

console.log(`process.env.REACT_APP_BACKEND_URL:  ${process.env.REACT_APP_BACKEND_URL}`)
console.log(`gateway:  ${gateway}`)









// SMPP Connection Configuration
const smppHost  =  '172.20.21.100';     // Dinstar gateway IP address
const smppPort  =  2775;                // SMPP port (default is 2775)
const systemId  =  'admin';            // SMPP system ID (username)
const password  =  'admin';            // SMPP password

const datCoding = 0;                  // My Default Data Encoding : GSM 7-bit (data coding == 0), UCS-2 (data coding === 8)      

let progressClients = []; // Store connected clients for SSE updates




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




// Function to split the message into parts (153 chars per part for GSM 7-bit)
function splitMessage(message, dataCoding) {

    const maxPartLength = getMaxMessageLength(dataCoding).multipart;  // Max characters per part with UDH overhead,  Max characters per part with UDH overhead
    const messageParts = [];

    for (let i = 0; i < message.length; i += maxPartLength) {
        messageParts.push(message.slice(i, i + maxPartLength));
    }

    return messageParts;
}


// let retryCount = 0;
// const maxRetries = 3;

// function retryBind() {
//     if (retryCount < maxRetries) {
//         retryCount++;
//         console.log(`Retrying bind... Attempt ${retryCount}/${maxRetries}`);
//         setTimeout(() => {
//             if (session) {
//                 session.close(); // Ensure previous session is closed
//             }
//             connectAndBind(); // Reconnect and rebind
//         }, 3000); // Retry after 3 seconds
//     } else {
//         console.error('Max retries reached. Failed to bind SMPP server.');
//     }
// }


// Function to send a long message as concatenated SMS
async function sendLongSMS({SMPP, Recipients, BlstMessage}, res) {

    const smppHost = SMPP.Host;           // Dinstar gateway IP address
    const smppPort = SMPP.Port;           // SMPP port (default is 2775)
    const systemId = SMPP.User;           // SMPP system ID (username)
    const password = SMPP.Password;       // SMPP password
    
                  
    console.log(`Recipients.length : ${Recipients.length}`)

    
    
    // Create SMPP Session
    const session = smpp.connect({
        url: `smpp://${smppHost}:${smppPort}`,
        auto_enquire_link_period: 30000, // Optional: keep the session alive with enquire link every 10 seconds (in milliseconds: is equal to 10,000 milisec.)
    });

    
    // const messageParts = splitMessage(BlstMessage, datCoding);  // Split the message into parts
    // const totalParts = messageParts.length;
    // const referenceNumber = Math.floor(Math.random() * 255);  // Random reference number for UDH
    
    // * Notes: 
    // Buffer.from(message, 'utf8')  // This is for UTF-8
    // Buffer.from(message, 'ascii')  // For GSM-7, ASCII works well
    
    const maxSegmentLength =  getMaxMessageLength(datCoding).multipart; // 140; / Max length of each part in GSM 7-bit encoding
    const totalParts =  Math.ceil(Buffer.byteLength(BlstMessage, 'ascii') / maxSegmentLength);   // 'utf8'
    const referenceNumber =  Math.floor(Math.random() * 255);  // Random reference number for UDH

    const messageParts =  splitMessage(BlstMessage, datCoding);  // Split the message into parts


    let progress = 0;
    let totalSent = 0;
    let isSuccessSent = true;



    async function sendSMS (Profile, Index) {
            
        return new Promise((resolve, reject) => {

                // await messageParts.map((part, partIndex) => {
                // Use an array of promises to wait for all message parts to be sent
                const sendPromises = messageParts.map(async (part, partIndex) => {

                    // Create UDH: //Buffer.from([0x05, 0x00, 0x03, 0x01, 0x01]); // UDH for concatenated SMS
                    const udh = Buffer.from([
                        0x05,             // UDH length ,                                                            Byte 1: Length of UDH (e.g., 0x05 for 5 bytes)
                        0x00,             // Information Element Identifier (Type of UDH : Concatenation sms),       Byte 2: Indicator for concatenated SMS (0x00)
                        0x03,             // Length of header
                        // 0xCC,             // Reference number (arbitrary)
                        referenceNumber,   // Reference number (same for all parts)
                        totalParts,        // Total number of parts
                        partIndex + 1          // Current part number
                    ]);

                    // Full message is UDH + message part
                    const fullMessage = Buffer.concat([udh, Buffer.from(part, 'ascii')]);   // 'utf-8' // UDH + message part,,,,, Buffer.concat([udh, Buffer.from(part, 'utf-8')]),

                    return new Promise((partResolve, partReject) => {
                           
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
                                    console.log(`Recipient ${Index + 1}, Part ${partIndex + 1}/${messageParts.length} sent successfully.`);
                                    partResolve(); // Resolve part promise when part is successfully sent
                                } else {
                                    console.error(`Failed to send message to Recipient ${Index + 1}, Part ${partIndex + 1}:`, pdu.command_status);
                                    partReject(new Error(`Failed to send message for ${Profile.MobileNumber}`)); // Reject part promise on failure
                                }
                           });
                    });    
               }) // sendPromises  

        
               // Wait for all parts to be sent successfully
                Promise.all(sendPromises)
                       .then(() => {
                            console.log(`All parts for Recipient ${Index + 1} sent successfully.`);
                            resolve(); // Resolve the main promise after all parts are sent
                        })
                       .catch((error) => {
                            console.error(`Error sending parts for Recipient ${Index + 1}:`, error);
                            reject(error); // Reject the main promise if any part fails
                });

    
        }) // new Promise
     

    } // sendSMS ()

    
    // Handle Session Events
    session.on('connect', () => {
       
        console.log('Connected to SMPP server.');

        // Bind to the SMPP server
        session.bind_transceiver({ system_id: systemId, password: password}, async (pdu) => {
                    
                    if (pdu.command_status === 0) {
                        console.log('Successfully bound to SMPP server');
                    
                        // Send SMS once bound
                        // sendSMS('ABC. CORP', '+639322836159', 'Hello from SMPP! Dinstart 83');
                        
                        
                        // Start sending SMS messages
                        const totalRecipients = Recipients.length;
                        let progress = 0;

                        // Using Promise.all to wait for all SMS sends to complete
                        await Promise.all( 
                            Recipients.map( async (Profile, Index) => {
                                try {
                                    await sendSMS(Profile, Index); // Send SMS
                                    totalSent++; // Increment only if the message was sent successfully
                                    // resolve(); // Resolve the promise for successful send
                                } catch (error) {
                                    console.error(`Error sending to recipient ${Index}:`, error);
                                    // reject(new Error(`Failed to send message for ${Profile.MobileNumber}`)); // Reject promise on failure
                                }
                                // Update progress based on successfully sent messages
                                progress = Math.round((totalSent / totalRecipients) * 100);
                                updateProgress(progress); // Ensure this function is called after every recipient is processed
                            })
                        );
            
                        // Finalize by sending a "complete" event if progress is 100%
                        if (progress >= 100) {
                            updateProgress('complete'); // Send a "complete" event to indicate completion
                        }

                        // res.end(); // End the response once done
                        // session.close();
                        
                       // res.status(200).send(Recipients.length === totalSent? "Sent 100%" : `Sent ${((totalSent/Recipients.length) * 100)}%, Just check recipient numbers format!`)
                       // res.status(200).send(`Message sent: via SMPP Server Host: ${smppHost}, Port: ${smppPort}`);
                       // session.close()

                    } else {
                            
                            console.error('Failed to bind to SMPP server:', pdu.command_status);
                            updateProgress('error'); // Handle errors by sending an "error" event
                            
                            session.close(); // Close SMPP session

                            res.write(`data: error\n\n`);
                            if (!res.headersSent) {
                                res.status(500).send('Failed to bind SMPP server');
                            }
                            // retryBind(); // Retry bind on failure
                            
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


    // Handle session errors
    session.on('error', (error) => {

        console.error('SMPP session error:', error);
        
        session.close(); // Close SMPP session first

        res.write(`data: error\n\n`);

        if (!res.headersSent) {
            res.status(500).end('SMPP session error'); // End HTTP response after
        }
        // retryBind(); // Retry bind on failure

    });


    session.on('close', () => {
        console.log('SMPP session closed.');
        // retryBind(); // Retry bind on failure
    });


}



// PENDING: Send SMS 
function sendSmsviaEmail() {
        
    const nodemailer = require('nodemailer');

    // Create a transporter using Dinstar SMTP
    let transporter = nodemailer.createTransport({
        host: 'smtp.dinstar.com', // Replace with the correct SMTP server
        port: 587,                // Replace with the correct port
        auth: {
            user: 'admin', // Dinstar SMTP username
            pass: 'admin'   // Dinstar SMTP password
        }
    });

    // Set up email options to send an SMS
    let mailOptions = {
        from: 'etcextra2024@gmail.com',   // Your email address
        // to:    '09322836159@dinstar-sms-gateway', // Format: recipient-number@carrier-sms-gateway.com

        to:    '09322836159@globe.com.ph', // Format: recipient-number@carrier-sms-gateway.com
        subject: 'nice one',                      // No subject for SMS
        text: 'Hello, this is a test SMS from Dinstar!', // SMS content
    };
   
    transporter.sendMail(mailOptions, (error, info) => {
            if (error) {
                return console.log('Error:', error);
            }
            console.log('SMS sent:', info.response);
        });
}


appSms.post('/api-bernales-sms/send-smstoemail', (req, res) => {
      
    console.log('nice!')
    // sendSmsviaEmail(phoneNumber, message);
    sendSmsviaEmail()
    res.send('nice nice ito!')
})



// GET route to handle SSE for progress updates, SSE endpoint for progress updates.
appSms.get('/api-bernales-sms/progress', (req, res) => {
    
    // Set headers for SSE
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    // This can be used for sending initial progress data
    res.write('data: {"status": "SMS sending started", "progress": 0}\n\n');

    // Add this connection to the list of clients
    progressClients.push(res);

    // Remove client on connection close
    req.on('close', () => {
        progressClients = progressClients.filter(client => client !== res);
    });
});


// Function to send progress updates to all connected clients
function updateProgress(progress) {

    if (!Array.isArray(progressClients) || progressClients.length === 0) {
        console.warn('No connected clients to update.');
        return; // Early return if there are no clients
    }

    progressClients.forEach(client => {
        try {
            client.write(`data: ${progress}\n\n`); // Send the progress data to each client
        } catch (error) {
            console.error('Error sending progress to client:', error);
            // Optionally, you can remove clients that throw errors if they are no longer connected
            // progressClients = progressClients.filter(c => c !== client);
        }
    });

}



appSms.post('/api-bernales-sms/send-sms', (req, res) => {
    
    const {Recipients, BlstMessage } = req.body;
 
    // Acknowledge that SMS sending has started
    res.json({ message: 'SMS sending initiated' });


    // console.log(`/api-bernales-sms/send-sms: ${ JSON.stringify(req)}`)


    console.log(`Post: /api-bernales-sms/send-sms`)
    console.log (Recipients)

    
    // Send SMS to all recipients and update progress 
    sendLongSMS( 
        {  SMPP: {Host: smppHost, Port: smppPort, User: systemId, Password: password} ,
           Recipients,
           BlstMessage
        }, res
    ); 
    
    // res.json({ name: 'jeff' });
    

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


// ******************************************************************************************************************************************************************************
//  API LINES * API LINES * API LINES * API LINES * API LINES * API LINES * API LINES * API LINES * API LINES * API LINES * API LINES * API LINES * API LINES * API LINES * 
// ******************************************************************************************************************************************************************************

const getAuthParams = async (gatewayUrl) => {
    try {
        // Send an unauthenticated request to retrieve the 'WWW-Authenticate' header
        const response = await axios.get(`${gatewayUrl}`, { validateStatus: false });

        const authHeader = response.headers['www-authenticate'];

        if (!authHeader) {
            console.log ("No 'WWW-Authenticate' header found in the response")
            throw new Error("No 'WWW-Authenticate' header found in the response");
        }

        console.log (` 'WWW-Authenticate' header found in the response: ${authHeader}`)

        // Parse the 'WWW-Authenticate' header to extract nonce and opaque
        const nonceMatch = authHeader.match(/nonce="([^"]+)"/);
        const opaqueMatch = authHeader.match(/opaque="([^"]+)"/);

        const nonce = nonceMatch ? nonceMatch[1] : null;
        const opaque = opaqueMatch ? opaqueMatch[1] : null;

        if (!nonce || !opaque) {
            throw new Error('Failed to extract nonce or opaque from the WWW-Authenticate header');
        }

        console.log(`Extracted nonce: ${nonce}, opaque: ${opaque}`);
        return { nonce, opaque };

    } catch (err) {

        console.error(`Error fetching authentication parameters: ${err.message}`);
        throw err;

    }
};

// Function to add delay (in milliseconds)
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));


appSms.post('/api-bernales-sms/send-sms-via-api', async (req, res) => {
    
    const { Recipients, BlstMessage } = req.body;

    // Input validation
    if (!Array.isArray(Recipients) || !BlstMessage) {
        return res.status(400).json({ error: 'Invalid input data' });
    }

    // Acknowledge SMS initiation (optional)
    // res.status(202).json({ message: 'SMS sending initiated' });

    
    getDefaultGateway("https://172.20.21.100"); // "https://172.20.21.100" // default value


    // Bypass for self-signed certificates (for testing purposes)
    process.env['NODE_TLS_REJECT_UNAUTHORIZED'] = '0';

    
    console.log (`gateway: ${gateway}`)

    
    let authHeader = null;

    try {
        
        // const { nonce, opaque, realm = 'Web Server' } = await getAuthParams(`${gateway}/api/send_sms`);
        const { nonce = 'defaultNonce', opaque = 'defaultOpaque', realm = 'Web Server' } = await getAuthParams(`${gateway}/api/send_sms`);


        console.log(`==== Dynamic nonce=====: ${nonce}, opaque: ${opaque}, realm: ${realm}`);

        // Use the extracted nonce and opaque in your subsequent authenticated request
    
    
    
        // Digest Authentication Parameters
        const username = 'admin';
        const password = 'admin';
        // const realm = 'API';  // Replace with actual realm value from server
        const uri = '/api/send_sms';
        const method = 'POST';
        // const nonce = '9beec379103b096968fdb2aa9f2164f8';  // Should be dynamic
        // const opaque = '5ccc069c403ebaf9f0171e9517f40e41';  // Should be dynamic

        // Generate necessary hashes for Digest Authentication
        const ha1 = crypto.createHash('md5').update(`${username}:${realm}:${password}`).digest('hex');
        const ha2 = crypto.createHash('md5').update(`${method}:${uri}`).digest('hex');
        const response = crypto.createHash('md5').update(`${ha1}:${nonce}:00000001:dummy:auth:${ha2}`).digest('hex');
        
        authHeader = `Digest username="${username}", realm="${realm}", nonce="${nonce}", uri="${uri}", response="${response}", opaque="${opaque}", qop=auth, nc=00000001, cnonce="dummy"`;
    
    } catch (err) {
        console.error(`Error in main function: ${err.message}`);
    }

    
    if (!authHeader) {
        return res.status(500).json({ error: 'Authentication failed, authHeader is null' });
    }
    
    
    
    // Function to chunk the array into smaller parts
    const chunkArray = (array, size) => {
        let result = [];
        for (let i = 0; i < array.length; i += size) {
            result.push(array.slice(i, i + size));
        }
        return result;
    };

    // Compliance with API restrictions
    const MAX_TEXT_BYTES = 1500;
    const MAX_RECIPIENTS = 25;  // 128;

    // Check text size
    if (Buffer.byteLength(BlstMessage, 'utf-8') > MAX_TEXT_BYTES) {
        return res.status(413).json({ error: 'Message text exceeds 1500 bytes' });
    }

    // Split Recipients into chunks of 100
    const batches = chunkArray(Recipients, MAX_RECIPIENTS); // Reduce to 10 per batch

  
    // Sending the requests in batches
    try {
        
        for (let i = 0; i < batches.length; i++) {
            const batch = batches[i];

            // Prepare the data for the current batch
            const data = JSON.stringify({
                                            "text": BlstMessage,
                                            "param": batch.map((profile) => ({
                                                                    "number":     profile.MobileNumber,
                                                                    "text_param": [profile?.Recipient || 'Anonymous'],
                                                                    "user_id":    parseInt(''.concat(uuidv4()).replace(/-/g, '').slice(0, 15), 16)
                                                               })),
                                                               "encoding": "gsm-7bit",
                                                               "request_status_report": true
                                                               
                                        });


            // Using "#param#", best for individual sending, value is based on the entry from "text_param" attribute 
            // const data = JSON.stringify({
            //     "text": "#param#",
            //     "param": batch.map((profile) => ({
            //                             "number":     profile.MobileNumber,
            //                             "text_param": [profile?.Recipient || 'Anonymous'],
            //                             "user_id":    parseInt(''.concat(uuidv4()).replace(/-/g, '').slice(0, 15), 16)
            //                         })),
            //     "encoding": "gsm-7bit",
            //     "request_status_report": true
            // });         


            // GZIP compression
            const compressedData = data  // zlib.gzipSync(data);

            let attempt = 0;
            let success = false;

            // Retry logic for 413 error
            while (!success && attempt < 3) {
                try {

                    // Axios request configuration
                    const config = {
                                        method: 'post',
                                        maxBodyLength: Infinity, // maxBodyLength: 50 * 1024 * 1024,  // Set the limit to 50MB "maxBodyLength: Infinity",
                                        timeout: 30000, // 10 seconds
                                        url: `${gateway}/api/send_sms`,
                                        headers: {
                                            'Content-Type': 'application/json',
                                            'Authorization': authHeader
                                        },
                                        data: compressedData,
                                        onUploadProgress: (progressEvent) => {
                                            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                                            console.log(`Batch ${i + 1} upload progress: ${percentCompleted}%`);
                                        }
                                        
                    };

                    // headers: {
                    //     'Content-Type': 'application/json',
                    //     // 'Content-Encoding': 'gzip',
                    //     // 'Content-Length': compressedData.length,
                    //     'Authorization': authHeader
                    // },
                    
                    // onDownloadProgress: (progressEvent) => {
                    //     const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                    //     console.log(`Batch ${i + 1} download progress: ${percentCompleted}%`);
                    // }

                    // Send the SMS for the current batch
                    const response = await axios.request(config);
                    console.log(`Batch ${i + 1} sent successfully`, JSON.stringify(response.data));
                    
                    success = true; // Mark as successful if no error occurs

                } catch (error) {
                    // Check if error.response exists and its status is 413
                    if (error.response && error.response.status === 413) {
                        console.log(`413 error in batch ${i + 1}, retrying...`);
                        await delay(25000); // Delay before retrying
                        attempt++;  // Retry up to 3 times
                    } else if (error.response) {
                        // Log other response errors
                        console.log(`Error in batch ${i + 1}: ${error.response.status} - ${error.response.data}`);
                        break; // Break out of the loop if error is not 413
                    } else {
                        // Log non-response errors (e.g., network issues)
                        console.log(`Error in batch ${i + 1}: ${error.message}`);
                        break;
                    }
                }
            
            } //  while (!success && attempt < 3) {

            // Add delay between requests (adjustable)
            const delayTime = (i + 1) % 20 === 0 ? 12000 : 4000;  // Add delay (adjustable), Delay 10 seconds every 20th batch, else 2 seconds
            await delay(delayTime);   
            
        }

        res.status(200).json({ gateway, message: 'SMS sent successfully' });

    } catch (error) {
        console.error('Error:', error.response ? error.response.data : error.message);
        res.status(500).json({ error: 'Error sending SMS', details: error.message });
    }
});







appSms.post('/api-bernales-sms/send-sms-via-api-v2', (req, res) => {

        
    const {Recipients, BlstMessage } = req.body;
 
    // hold: Validate input
    //    if (!Array.isArray(Recipients) || !BlstMessage) {
    //        return res.status(400).json({ error: 'Invalid input data' });
    //    }
    
    // Acknowledge that SMS sending has started
    res.json({ message: 'SMS sending initiated' });

    
    process.env['NODE_TLS_REJECT_UNAUTHORIZED'] = '0';        //This line of code is temporary, due to security and integrity of the system!

     // const axios = require('axios');
     // const crypto = require('crypto');

     // Digest Authentication Parameters
     const username = 'admin';
     const password = 'admin';
     const realm    = 'API';                                    // Replace with actual realm value from server
     const uri      = '/api/send_sms';                          // The endpoint you're calling
     const method   = 'POST';                                   // HTTP method used
     const nonce    = '9beec379103b096968fdb2aa9f2164f8';       // The nonce provided by the server (should be dynamic)
     const opaque   = '5ccc069c403ebaf9f0171e9517f40e41';       // Opaque value from the server (should be dynamic)

     // Step 1: Generate the necessary hashes for Digest Authentication
     const ha1 = crypto.createHash('md5').update(`${username}:${realm}:${password}`).digest('hex');
     const ha2 = crypto.createHash('md5').update(`${method}:${uri}`).digest('hex');

     // Step 2: Construct the response hash
     const response = crypto.createHash('md5').update(`${ha1}:${nonce}:00000001:dummy:auth:${ha2}`).digest('hex');

     // Step 3: Construct the Digest Authorization header
     const authHeader = `Digest username="${username}", realm="${realm}", nonce="${nonce}", uri="${uri}", response="${response}", opaque="${opaque}", qop=auth, nc=00000001, cnonce="dummy"`;

     // Step 4: Data for the POST request
     // let data = JSON.stringify({
     //                             "text": "Subject: Friendly Reminder: Outstanding Balance Payment Dear [Customer Name] We hope this message finds you well! We wanted to take a moment to remind you that you have an outstanding balance on your account of **$[Balance Amount]**. Our records show that this amount is due as of **[Due Date]**. To avoid any late fees or disruptions in service, please arrange for payment at your earliest convenience. You can make your payment through our website [insert payment link] or by contacting our billing department directly. If you have already made the payment, please disregard this message. If you have any questions or concerns regarding your balance, feel free to reach out to us at [insert contact information]. Thank you for your attention to this matter. We appreciate your prompt response! Best regards, [Your Name]  [Your Position]",
     //                             "param": [
     //                                 {
     //                                 "number": "+639322836159",
     //                                 }, { 
     //                                 "number":  "+639460694394"
     //                                 }
     //                             ]
     // });
     
     
     let data = JSON.stringify({
         "text":   BlstMessage,
         "param":  Recipients.map( (profile) => ({"number": profile.MobileNumber} )  )
     });


     // Step 5: Axios Configuration with Digest Authentication
     let config = {
                     method:           'post',
                     maxBodyLength:    Infinity,
                    //  url:              `${gateway}/api/send_sms`,    // API URL
                    url:              'https://172.20.21.100/api/send_sms',    // API URL
                     headers:    {
                                     'Content-Type': 'application/json',        // Content type for JSON data
                                     'Cookie': 'devckie=dd44-0724-6045-0119',   // If you need to include a cookie
                                     'Authorization': authHeader                // Digest Authorization header
                                 },
                     data: data,  // The payload to be sent in the POST request
                     onUploadProgress: (progressEvent) => {
                        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                        console.log(`Upload progress: ${percentCompleted}%`);
                    },
                    onDownloadProgress: (progressEvent) => {
                        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                        console.log(`Download progress: ${percentCompleted}%`);
                    }

     };

     // Step 6: Sending the request with Axios
     axios.request(config)
         .then((response) => {
                                 console.log('Response:', JSON.stringify(response.data)); // Handle response
         })
         .catch((error) => {
                                 console.error('Error:', error.response ? error.response.data : error.message); // Handle error
         });



});

/**
 * Generate the Digest Authentication header if needed
 */
async function getDigestAuthHeader_Original(error, { username, password, realm, method, uri }) {

    const wwwAuthenticateHeader = error.response?.headers['www-authenticate'];
    
    if (!wwwAuthenticateHeader) {
        console.error('WWW-Authenticate header not found in initial response');
        return null;
    }

    const nonce = /nonce="([^"]+)"/.exec(wwwAuthenticateHeader)?.[1];
    const opaque = /opaque="([^"]+)"/.exec(wwwAuthenticateHeader)?.[1];
    if (!nonce || !opaque) {
        console.error('Failed to parse nonce and opaque from WWW-Authenticate header');
        return null;
    }

    // Generate HA1 and HA2 hashes for Digest Authentication
    const ha1 = crypto.createHash('md5').update(`${username}:${realm}:${password}`).digest('hex');
    const ha2 = crypto.createHash('md5').update(`${method}:${uri}`).digest('hex');
    const responseHash = crypto.createHash('md5').update(`${ha1}:${nonce}:00000001:dummy:auth:${ha2}`).digest('hex');

    // Construct and return the Digest Authentication header
    return `Digest username="${username}", realm="${realm}", nonce="${nonce}", uri="${uri}", response="${responseHash}", opaque="${opaque}", qop=auth, nc=00000001, cnonce="dummy"`;
}

async function getDigestAuthHeader(error, { username, password, realm, method, uri }) {
    
    const wwwAuthenticateHeader = error.response?.headers['www-authenticate'];

    if (!wwwAuthenticateHeader) {
        console.error('WWW-Authenticate header not found in the response');
        return null;
    }

    // Parse the necessary fields from the WWW-Authenticate header
    const realm_dynamic = /realm="([^"]+)"/.exec(wwwAuthenticateHeader)?.[1] || realm;
    const nonce = /nonce="([^"]+)"/.exec(wwwAuthenticateHeader)?.[1];
    const opaque = /opaque="([^"]+)"/.exec(wwwAuthenticateHeader)?.[1];
    const qop = /qop="([^"]+)"/.exec(wwwAuthenticateHeader)?.[1]?.split(',').map(s => s.trim()).includes('auth') ? 'auth' : null;

    if (!realm_dynamic || !nonce) {
        console.error('Failed to parse required fields (realm, nonce) from WWW-Authenticate header');
        return null;
    }

    // Generate HA1, HA2, and response hash for Digest Authentication
    const cnonce = crypto.randomBytes(16).toString('hex'); // Generate a cryptographically secure cnonce
    const nc = '00000001'; // Nonce count (hardcoded to 1 for simplicity)
    const ha1 = crypto.createHash('md5').update(`${username}:${realm_dynamic}:${password}`).digest('hex');
    const ha2 = crypto.createHash('md5').update(`${method}:${uri}`).digest('hex');
    const responseHash = crypto
        .createHash('md5')
        .update(`${ha1}:${nonce}:${nc}:${cnonce}:${qop}:${ha2}`)
        .digest('hex');

    // Construct the Digest Authentication header
    const authHeader = `Digest username="${username}", realm="${realm_dynamic}", nonce="${nonce}", uri="${uri}", response="${responseHash}"${opaque ? `, opaque="${opaque}"` : ''}, qop=${qop}, nc=${nc}, cnonce="${cnonce}"`;

    return authHeader;
}




// #6 Receive SMS
appSms.get('/api-bernales-sms/qry_incoming_sms', async (req, res) => {
        
        const axios = require('axios');
        const crypto = require('crypto');
    
        
        getDefaultGateway("https://172.20.21.100"); // "https://172.20.21.100" // default value

        process.env['NODE_TLS_REJECT_UNAUTHORIZED'] = '0';

        
    
        // Parse and handle query parameters for read/unread flag
        const { read, unread } = req.query.QryMode || {read: true, unread: true};
        const flag = read && unread ? 'all' : read ? 'read' : 'unread';
        const uri = `/api/query_incoming_sms?flag=${flag}`;
        const method = 'GET';
    
        // Initial request configuration without authorization
        const config = {
            method: 'get',
            url: `${gateway}/api/query_incoming_sms?flag=${flag}`,
            headers: { 'Content-Type': 'application/json' }
        };
    
        try {
            // Step 1: Attempt the initial request to trigger Digest Authentication
            const initialResponse = await axios.request(config);
            console.log('Initial request successful:', initialResponse.data);
    
            // Return data if initial request succeeds without authentication
            return res.json(initialResponse.data);
    
        } catch (error) {
            // If authentication is required, proceed with Digest Authentication
            const authHeader = await getDigestAuthHeader(error, { username: 'admin', password: 'admin', realm: 'API', method, uri });
            
            if (authHeader) {
                // Step 2: Retry the request with Digest Authentication header
                config.headers['Authorization'] = authHeader;
    
                try {
                    const authenticatedResponse = await axios.request(config);
                    // console.log('Authenticated Response:', authenticatedResponse.data);
    
                    // Send the authenticated response data to the client
                    return res.json(authenticatedResponse.data);
    
                } catch (authError) {
                    console.error('Authenticated request failed:', authError.response ? authError.response.data : authError.message);
                    return res.status(500).json({ error: 'Authenticated request failed', details: authError.message });
                }
            } else {
                return res.status(500).json({ error: 'Authentication header parsing failed' });
            }
        }
});


// #6 Receive SMS (Version 1.00)
appSms.get('/api-bernales-sms/qry_incoming_sms_BKReserveCodes', (req, res) => {

    // const axios = require('axios');
    // const crypto = require('crypto');

    
    getDefaultGateway("https://172.20.21.100"); // "https://172.20.21.100" // default value

    process.env['NODE_TLS_REJECT_UNAUTHORIZED'] = '0';

    // Digest Authentication Parameters
    const username = 'admin';
    const password = 'admin';
    const realm = 'API'; // Update if necessary
    const uri = '/api/query_incoming_sms';
    const method = 'GET';

    // Initial configuration without authorization
    const config = {
                        method: 'get',
                        url: `${gateway}/api/query_incoming_sms`,
                        headers: { 'Content-Type': 'application/json' }
    };

    // Step 1: Make an initial request to retrieve the nonce and opaque values
    axios.request(config)
         .then((response) => {
                  console.log('Initial request successful:', response.data);
         })
         .catch((error) => {
         
            // Step 2: Parse the nonce and opaque values from the error response header
            const wwwAuthenticateHeader = error.response.headers['www-authenticate'];
            
            if (wwwAuthenticateHeader) {
            const nonce = /nonce="([^"]+)"/.exec(wwwAuthenticateHeader)[1];
            const opaque = /opaque="([^"]+)"/.exec(wwwAuthenticateHeader)[1];

            // Step 3: Generate the HA1 and HA2 hashes
            const ha1 = crypto.createHash('md5').update(`${username}:${realm}:${password}`).digest('hex');
            const ha2 = crypto.createHash('md5').update(`${method}:${uri}`).digest('hex');

            // Step 4: Construct the response hash
            const responseHash = crypto.createHash('md5').update(`${ha1}:${nonce}:00000001:dummy:auth:${ha2}`).digest('hex');

            // Step 5: Create the Digest Authentication header
            const authHeader = `Digest username="${username}", realm="${realm}", nonce="${nonce}", uri="${uri}", response="${responseHash}", opaque="${opaque}", qop=auth, nc=00000001, cnonce="dummy"`;

            // Step 6: Update config with the Authorization header and send the request again
            config.headers['Authorization'] = authHeader;
            axios.request(config)
                 .then((response) => {
                    console.log('Authenticated Response:', JSON.stringify(response.data));
                    return response.data
                 })
                 .catch((error) => {
                    console.error('Error:', error.response ? error.response.data : error.message);
                 });
            } else {
                    console.error('WWW-Authenticate header not found in initial response');
            }
    });


});


// #7 Query SMS Sending Result  (Outbox)
appSms.get('/api-bernales-sms/qry_outgoing_sms', async (req, res) => {
        
    const axios = require('axios');
    const crypto = require('crypto');


    getDefaultGateway("https://172.20.21.100"); // "https://172.20.21.100" // default value

    process.env['NODE_TLS_REJECT_UNAUTHORIZED'] = '0';

    // Parse and handle query parameters for read/unread flag
    // const { read, unread } = req.query.QryMode || {};
    // const flag = read && unread ? 'all' : read ? 'read' : 'unread';
    
    const uri = `/api/query_sms_result`;
    const method = 'POST';

    // console.log (`pst`)
    // Initial request configuration without authorization
    const config = {
        method: 'post',
        url: `${gateway}/api/query_sms_result`,
        headers: { 'Content-Type': 'application/json' },
        data: {
            "number": [],
            "port": [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31],
            "time_after":  "2024-01-01 01:00:00",
            "time_before": "2100-11-30 18:00:00"
        }
    };

    

    try {
        // Step 1: Attempt the initial request to trigger Digest Authentication
        const initialResponse = await axios.request(config);

        console.log('Initial request successful:', initialResponse.data);

        // Return data if initial request succeeds without authentication
        return res.json(initialResponse.data);

    } catch (error) {
        // If authentication is required, proceed with Digest Authentication
        const authHeader = await getDigestAuthHeader(error, { username: 'admin', password: 'admin', realm: 'API', method, uri });
        
        if (authHeader) {
            // Step 2: Retry the request with Digest Authentication header
            config.headers['Authorization'] = authHeader;

            try {
                const authenticatedResponse = await axios.request(config);
                console.log('Authenticated Response:', authenticatedResponse.data);

                // Send the authenticated response data to the client
                return res.json(authenticatedResponse.data);

            } catch (authError) {
                console.error('Authenticated request failed:', authError.response ? authError.response.data : authError.message);
                return res.status(500).json({ error: 'Authenticated request failed', details: authError.message });
            }
        } else {
            return res.status(500).json({ error: 'Authentication header parsing failed' });
        }
    }
});


// #8 Query SMS in QUEUE 
appSms.get('/api-bernales-sms/sms-inqueue', async (req, res) => {
        
    const axios = require('axios');
    const crypto = require('crypto');

    
    getDefaultGateway("https://172.20.21.100"); // "https://172.20.21.100" // default value

    process.env['NODE_TLS_REJECT_UNAUTHORIZED'] = '0';

    // Parse and handle query parameters for read/unread flag
    // const { read, unread } = req.query.QryMode || {};
    // const flag = read && unread ? 'all' : read ? 'read' : 'unread';
    
    const uri = `/api/query_sms_in_queue`;
    const method = 'GET';

    // console.log (`pst`)
    // Initial request configuration without authorization
    const config = {
        method: 'GET',
        url: `${gateway}/api/query_sms_in_queue`,
        headers: { 'Content-Type': 'application/json' },
        // data: {}
    };

    

    try {
        // Step 1: Attempt the initial request to trigger Digest Authentication
        const initialResponse = await axios.request(config);

        console.log('Initial request successful:', initialResponse.data);

        // Return data if initial request succeeds without authentication
        return res.json(initialResponse.data);

    } catch (error) {
        // If authentication is required, proceed with Digest Authentication
        const authHeader = await getDigestAuthHeader(error, { username: 'admin', password: 'admin', realm: 'API', method, uri });
        
        if (authHeader) {
            // Step 2: Retry the request with Digest Authentication header
            config.headers['Authorization'] = authHeader;

            try {
                const authenticatedResponse = await axios.request(config);
                console.log('Authenticated Response :', authenticatedResponse.data);

                // Send the authenticated response data to the client
                // alert (`sms-inqueue::authenticatedResponse.data:${JSON.stringify(authenticatedResponse.data)}`)
                return res.json(authenticatedResponse.data);

            } catch (authError) {
                console.error('Authenticated request failed:', authError.response ? authError.response.data : authError.message);
                return res.status(500).json({ error: 'Authenticated request failed', details: authError.message });
            }
        } else {
            return res.status(500).json({ error: 'Authentication header parsing failed' });
        }
    }
});

// console.log (`parseInt(uuid.replace(/-/g, '').slice(0, 15), 16) : ${ parseInt(''.concat(uuidv4()).replace(/-/g, '').slice(0, 15), 16) }`)
// console.log (`parseInt(uuid.replace(/-/g, '').slice(0, 15), 16) : ${ parseInt(''.concat(uuidv4()).replace(/-/g, '').slice(0, 15), 16) }`)
// console.log (`parseInt(uuid.replace(/-/g, '').slice(0, 15), 16) : ${ parseInt(''.concat(uuidv4()).replace(/-/g, '').slice(0, 15), 16) }`)
// console.log (`parseInt(uuid.replace(/-/g, '').slice(0, 15), 16) : ${ parseInt(''.concat(uuidv4()).replace(/-/g, '').slice(0, 15), 16) }`)
