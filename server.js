const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files (your HTML)
app.use(express.static('./'));

// Send Email Endpoint
app.post('/api/send-email', async (req, res) => {
    const { to, subject, body, fromEmail, fromName, apiKey } = req.body;

    // Validate input
    if (!to || !subject || !body || !fromEmail || !apiKey) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    const emailData = {
        personalizations: [{
            to: [{ email: to }],
            subject: subject
        }],
        from: {
            email: fromEmail,
            name: fromName || 'Sender'
        },
        content: [{
            type: "text/plain",
            value: body
        }]
    };

    try {
        const response = await axios.post('https://api.sendgrid.com/v3/mail/send', emailData, {
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            }
        });

        res.json({ success: true, message: `Email sent to ${to}` });
    } catch (error) {
        console.error('SendGrid Error:', error.response?.data || error.message);
        res.status(error.response?.status || 500).json({
            error: error.response?.data?.errors?.[0]?.message || error.message
        });
    }
});

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'Server running' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`✓ Email proxy server running on http://localhost:${PORT}`);
});
