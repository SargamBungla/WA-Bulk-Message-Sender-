# WA Sender - WhatsApp Bulk Message Sender

एक complete WhatsApp bulk messaging tool जो `whatsapp-web.js` use करता है।

## 🚀 Features

✅ Real WhatsApp Integration (whatsapp-web.js)
✅ QR Code Scanning
✅ Bulk Message Sending
✅ Random Time Delays (Anti-Ban)
✅ Batch Processing
✅ Real-time Progress Tracking
✅ Activity Logs
✅ Contact Import (CSV/TXT)
✅ Modern UI

## 📋 Requirements

- Node.js (v14 या higher)
- npm (Node Package Manager)
- WhatsApp account
- Chrome/Chromium (automatically managed by puppeteer)

## 🛠️ Installation Steps

### Step 1: Extract Files
Sabhi files ek folder mein rakho:
```
wa-sender/
├── server.js
├── package.json
├── script-backend.js
├── wasender.html
└── styles.css
```

### Step 2: Create Public Folder
```bash
mkdir public
```

Phir in files ko `public` folder mein move karo:
- `wasender.html`
- `styles.css`
- `script-backend.js`

Final structure:
```
wa-sender/
├── server.js
├── package.json
└── public/
    ├── wasender.html
    ├── styles.css
    └── script-backend.js
```

### Step 3: Install Dependencies
Terminal kholo aur folder mein jao:
```bash
cd wa-sender
npm install
```

Ye sab install karega:
- express (web server)
- whatsapp-web.js (WhatsApp integration)
- qrcode (QR code generation)
- cors (Cross-origin requests)

### Step 4: Start Server
```bash
npm start
```

Ya development mode ke liye (auto-restart):
```bash
npm run dev
```

Console mein dikhega:
```
✓ Server running on http://localhost:3000
✓ Waiting for WhatsApp connection...
```

### Step 5: Open Browser
Browser mein jao: `http://localhost:3000`

### Step 6: Scan QR Code
1. Page pe QR code dikhega
2. Apne phone pe WhatsApp kholo
3. Settings > Linked Devices > Link a Device
4. QR code scan karo
5. Connected ho jayega! ✅

## 📱 How to Use

### Add Contacts
**Option 1: Manual Entry**
1. Country code select karo (+91 India ke liye)
2. 10-digit number enter karo
3. "Add" button click karo

**Option 2: Import File**
1. "Import Contacts" tab pe jao
2. CSV ya TXT file upload karo
3. Ek line = ek number

Example CSV:
```
9876543210
9123456789
9998887777
```

### Set Delays
- **Random Time Gap**: Messages ke beech random delay (ban avoid karne ke liye)
  - Min: 0 seconds
  - Max: 2 seconds (aap badha sakte ho)

- **Batch Mode**: Thode messages bhejo, phir wait karo
  - Batch size: 10 messages
  - Wait time: 5 minutes

### Send Messages
1. Message box mein message type karo
2. "Send Messages" click karo
3. Confirm karo
4. Real-time progress dekhо!

## ⚠️ Important Tips

### Ban Se Bachne Ke Liye:

1. **Delay badhaao**: 10-30 seconds recommended
2. **Batch mode use karo**: 20-50 messages per batch
3. **Daily limit**: 50-100 messages max (new numbers)
4. **Saved contacts**: Sirf saved numbers ko message bhejo
5. **Message vary karo**: Same message bar-bar mat bhejo
6. **Old number**: Purane WhatsApp number use karo

### Recommended Settings:
```
Random Gap: 15-30 seconds
Batch Size: 30 messages
Batch Wait: 10 minutes
Daily Limit: 80 messages
```

## 🐛 Troubleshooting

### QR Code Nahi Dikh Raha?
- Page refresh karo
- Server restart karo
- Browser console check karo (F12)

### Messages Nahi Ja Rahe?
1. Connection check karo (green dot hona chahiye)
2. Number format check karo (country code ke saath)
3. Console logs dekho: `npm start` window mein

### "Client not ready" Error?
- Wait karo WhatsApp connect hone tak
- QR code scan karo phir se
- Server restart karo

### Dependencies Install Nahi Ho Rahe?
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

## 📊 API Endpoints

Backend API endpoints (testing ke liye):

- `GET /api/status` - Connection status check
- `POST /api/send` - Single message send
- `POST /api/send-bulk` - Bulk messages send
- `GET /api/progress` - Sending progress
- `POST /api/stop` - Stop sending

Example:
```javascript
// Single message
fetch('http://localhost:3000/api/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        number: '919876543210',
        message: 'Hello!'
    })
});
```

## 🔒 Security Notes

1. **Sirf localhost pe chalao** initially
2. Production ke liye proper security add karo
3. API keys environment variables mein rakho
4. Rate limiting implement karo
5. Input validation add karo

## 🚫 Legal Disclaimer

⚠️ **IMPORTANT**:
- WhatsApp Terms of Service follow karo
- Spam mat karo
- Sirf opt-in contacts ko message bhejo
- Commercial use ke liye WhatsApp Business API use karo
- Ban hone ka risk hai if misuse karoge

Ye tool sirf **educational** aur **legitimate business use** ke liye hai.

## 🆘 Support

Issues face kar rahe ho? Check karo:
1. Node.js version: `node --version` (v14+ hona chahiye)
2. Dependencies installed: `npm list`
3. Port 3000 free hai: `lsof -i :3000` (Mac/Linux)
4. Console logs dekho errors ke liye

## 📝 License

MIT License - Free to use aur modify karo (but responsibly!)

## 🙏 Credits

Built with:
- [whatsapp-web.js](https://github.com/pedroslopez/whatsapp-web.js)
- Express.js
- QRCode.js

---

**Made with ❤️ for legitimate business communication**

Agar kaam kiya to star ⭐ do!