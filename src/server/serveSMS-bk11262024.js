// server.js
const express = require('express');
const smpp = require('smpp');
const cors = require('cors');
const bodyParser = require('body-parser');

const setTimeout = global.setTimeout || window.setTimeout;

const axios = require('axios');
const crypto = require('crypto');


const appSms = express();
const port = 8888;

const gateway = "https://172.20.21.100" // default value

const corsOptions = {
    origin: `${process.env.REACT_APP_PUBLIC_URL}`, 
    credentials:true,            
    'access-control-allow-credentials': 'X-Requested-With, content-type',
    optionSuccessStatus:200
}


appSms.use(cors(corsOptions));
// app.use(express.json());
appSms.use(express.json({limit: '1024mb'}));  //  Failed to load resources: the server responded with a status of 413 (Payload Too Large)
appSms.use(bodyParser.json()); // very important so we can pass json object as req object data during post/get request
appSms.use(bodyParser.urlencoded({extended: true}));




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

appSms.post('/api-bernales-sms/send-sms-via-api', async (req, res) => {

        
       const {Recipients, BlstMessage } = req.body;
    
       // Input validation
       if (!Array.isArray(Recipients) || !BlstMessage) {
            return res.status(400).json({ error: 'Invalid input data' });
       }
       
       // Acknowledge SMS initiation
       // res.status(202).json({ message: 'SMS sending initiated' });

       
       process.env['NODE_TLS_REJECT_UNAUTHORIZED'] = '0';        // Temporary bypass for self-signed certificates, This line of code is temporary, due to security and integrity of the system!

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
                        url:              'https://172.20.21.100/api/send_sms',    // API URL
                        headers:    {
                                        'Content-Type': 'application/json',        // Content type for JSON data
                                        'Cookie': 'devckie=dd44-0724-6045-0119',   // If you need to include a cookie
                                        'Authorization': authHeader                // Digest Authorization header
                                    },
                        data: data,  // The payload to be sent in the POST request
                        
                        onUploadProgress: (progressEvent) => {
                            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                            updateProgress (percentCompleted);
                            console.log(`Upload progress: ${percentCompleted}%`);
                        },
                        onDownloadProgress: (progressEvent) => {
                            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                            console.log(`Download progress: ${percentCompleted}%`);
                        }
        };

        // Step 6: Sending the request with Axios
        
        // axios.request(config)
        //     .then((response) => {
        //                             console.log('Response:', JSON.stringify(response.data)); // Handle response
        //     })
        //     .catch((error) => {
        //                             console.error('Error:', error.response ? error.response.data : error.message); // Handle error
        //     });

        try {
            // Sending the SMS request with Axios
            const response = await axios.request(config);
            
            console.log('Response:', JSON.stringify(response.data)); // Handle response
            // You can send a success response back to the client
            res.status(200).json({ message: 'SMS sent successfully', data: response.data });
    
        } catch (error) {
            console.error('Error:', error.response ? error.response.data : error.message); // Handle error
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
async function getDigestAuthHeader(error, { username, password, realm, method, uri }) {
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



// #6 Receive SMS
appSms.get('/api-bernales-sms/qry_incoming_sms', async (req, res) => {
        
        const axios = require('axios');
        const crypto = require('crypto');
    
        process.env['NODE_TLS_REJECT_UNAUTHORIZED'] = '0';
    
        // Parse and handle query parameters for read/unread flag
        const { read, unread } = req.query.QryMode || {};
        const flag = read && unread ? 'all' : read ? 'read' : 'unread';
        const uri = `/api/query_incoming_sms?flag=${flag}`;
        const method = 'GET';
    
        // Initial request configuration without authorization
        const config = {
            method: 'get',
            url: `https://172.20.21.100/api/query_incoming_sms?flag=${flag}`,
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


// #6 Receive SMS (Version 1.00)
appSms.get('/api-bernales-sms/qry_incoming_sms_BKReserveCodes', (req, res) => {

    // const axios = require('axios');
    // const crypto = require('crypto');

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
                        url: 'https://172.20.21.100/api/query_incoming_sms',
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