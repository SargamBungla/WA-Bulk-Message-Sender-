const express = require('express');
const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const qrcode = require('qrcode');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 8888;

// Middleware with increased limits for file attachments
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(express.static(path.join(__dirname, 'public')));


const client = new Client({
    authStrategy: new LocalAuth({
        clientId: "wasender-client"
    }),
    puppeteer: {
        headless: true,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox'
        ]
    }
});

let qrCodeData = null;
let isClientReady = false;
let clientStatus = 'disconnected';
let sendingQueue = [];
let isSending = false;

client.on('qr', async (qr) => {
    console.log('QR Code received');
    clientStatus = 'qr';
    qrCodeData = await qrcode.toDataURL(qr);
    console.log('Scan QR code in browser!');
});

client.on('ready', () => {
    console.log('WhatsApp Client is ready!');
    isClientReady = true;
    clientStatus = 'connected';
    qrCodeData = null;
});

client.on('authenticated', () => {
    console.log('Authentication successful');
    clientStatus = 'authenticated';
});

client.on('disconnected', (reason) => {
    console.log('Client disconnected:', reason);
    isClientReady = false;
    clientStatus = 'disconnected';
});

console.log('Initializing WhatsApp client...');
client.initialize();

// API Routes
app.get('/api/status', (req, res) => {
    res.json({
        status: clientStatus,
        isReady: isClientReady,
        qrCode: qrCodeData
    });
});

app.post('/api/send-bulk', async (req, res) => {
    const { contacts, minDelay, maxDelay, batchSize, batchWait, randomGap, attachment } = req.body;
    
    if (!isClientReady) {
        return res.status(400).json({
            success: false,
            error: 'WhatsApp client not ready'
        });
    }

    if (!contacts || !Array.isArray(contacts) || contacts.length === 0) {
        return res.status(400).json({
            success: false,
            error: 'Contacts array is required'
        });
    }

    // Start sending in background
    sendBulkMessages(contacts, {
        minDelay: minDelay || 5000,
        maxDelay: maxDelay || 10000,
        batchSize: batchSize || 0,
        batchWait: batchWait || 0,
        randomGap: randomGap !== false,
        attachment: attachment || null
    });

    res.json({ success: true, message: `Started sending to ${contacts.length} contacts` });
});

app.get('/api/progress', (req, res) => {
    res.json({ isSending, queue: sendingQueue });
});

app.post('/api/stop', (req, res) => {
    isSending = false;
    res.json({ success: true, message: 'Sending stopped' });
});

// Bulk message sending function
async function sendBulkMessages(contacts, options) {
    isSending = true;
    sendingQueue = [];

    for (let i = 0; i < contacts.length && isSending; i++) {
        const contact = contacts[i];
        
        const phoneNumber = contact.number || contact;
        const message = contact.message || contact;
        
        const formattedNumber = phoneNumber.replace(/[^0-9]/g, '');
        const chatId = `${formattedNumber}@c.us`;
         
        try {
    // Send with or without attachment
    if (options.attachment && options.attachment.data) {
        const media = new MessageMedia(
            options.attachment.mimetype,
            options.attachment.data,
            options.attachment.filename
        );
        
        // Send with caption if message exists, otherwise just send media
        if (message && message.trim()) {
            await client.sendMessage(chatId, media, { caption: message });
        } else {
            await client.sendMessage(chatId, media);
        }
    } else {
        // Only send text if there's a message
        if (message && message.trim()) {
            await client.sendMessage(chatId, message);
        } else {
            throw new Error('No message or attachment to send');
        }
    }            
            sendingQueue.push({
                number: phoneNumber,
                status: 'sent',
                timestamp: new Date().toISOString()
            });

            console.log(`✓ Message sent to ${phoneNumber}`);

            // Delay between messages
            if (i < contacts.length - 1) {
                const delay = options.randomGap
                    ? Math.floor(Math.random() * (options.maxDelay - options.minDelay)) + options.minDelay
                    : options.maxDelay;

                await sleep(delay);
            }

            // Batch pause
            if (options.batchSize > 0 && (i + 1) % options.batchSize === 0 && i + 1 < contacts.length) {
                console.log(`Batch completed. Waiting ${options.batchWait}ms...`);
                await sleep(options.batchWait);
            }

        } catch (error) {
            sendingQueue.push({
                number: phoneNumber,
                status: 'failed',
                error: error.message,
                timestamp: new Date().toISOString()
            });

            console.error(`✗ Failed to send to ${phoneNumber}:`, error.message);
        }
    }

    isSending = false;
    console.log('Bulk sending completed');
}

// Sleep utility
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Main route
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'wasender.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`✓ Server running on http://localhost:${PORT}`);
    console.log('✓ Open browser and scan QR code!');
});


