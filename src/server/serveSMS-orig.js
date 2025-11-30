// server.js
const express = require('express');
const smpp = require('smpp');
const bodyParser = require('body-parser');

const app = express();
const port = 5000;

app.use(bodyParser.json());

// Example of SMPP client
const session = smpp.connect('smpp://your-smpp-server');

session.bind_transmitter({
    system_id: 'your_system_id',
    password: 'your_password'
}, (p) => {
    if (p.cmd_status == 0) {
        console.log('SMPP bound successfully');
    } else {
        console.error('Error binding to SMPP:', p);
    }
});

// API to send SMS
app.post('/send-sms', (req, res) => {
    const { to, message } = req.body;

    session.submit_sm({
        destination_addr: to,
        short_message: message,
    }, (p) => {
        if (p.cmd_status == 0) {
            res.status(200).send('Message sent');
        } else {
            res.status(500).send('Failed to send message');
        }
    });
});

app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
