// SendSms.js
import React, { useState } from 'react';
import axios from 'axios';

const SendSms = () => {
    const [to, setTo] = useState('');
    const [message, setMessage] = useState('');

    const sendSms = async () => {
        try {
            const response = await axios.post('http://localhost:5000/send-sms', {
                to,
                message,
            });
            console.log(response.data);
        } catch (error) {
            console.error('Error sending SMS:', error);
        }
    };

    return (
        <div>
            <h1>Send SMS</h1>
            <input
                type="text"
                placeholder="Phone Number"
                value={to}
                onChange={(e) => setTo(e.target.value)}
            />
            <textarea
                placeholder="Message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
            />
            <button onClick={sendSms}>Send</button>
        </div>
    );
};

export default SendSms;
