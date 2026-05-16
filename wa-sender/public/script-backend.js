// script-backend.js - Frontend with Backend Integration
const API_URL = 'http://localhost:8888/api';

// Global variables
let contacts = [];
let isSending = false;
let sentCount = 0;
let failedCount = 0;
let lastStatus = ''; // Track last status to avoid spam logs

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    console.log('WA Sender initialized');
    console.log('API URL:', API_URL);
    checkStatus();
    setInterval(checkStatus, 3000); // Check every 3 seconds
});

// Check WhatsApp connection status
async function checkStatus() {
    try {
        const res = await fetch(`${API_URL}/status`);
        const data = await res.json();
        
        console.log('Status check:', data);
        
        const dot = document.getElementById('statusDot');
        const text = document.getElementById('statusText');
        const qrContainer = document.getElementById('qrContainer');
        const sendBtn = document.getElementById('sendBtn');

        if (data.status === 'qr' && data.qrCode) {
            dot.className = 'dot connecting';
            text.textContent = 'Scan QR Code with WhatsApp';
            if (qrContainer) {
                qrContainer.style.display = 'block';
                document.getElementById('qrcode').innerHTML = `<img src="${data.qrCode}" style="width:250px; border:2px solid #ddd; border-radius:10px;">`;
            }
            if (sendBtn) sendBtn.disabled = true;
            lastStatus = 'qr';
        } else if (data.status === 'connected' || data.isReady === true) {
            dot.className = 'dot connected';
            text.textContent = '✓ Connected - Ready to send!';
            if (qrContainer) qrContainer.style.display = 'none';
            if (sendBtn) sendBtn.disabled = contacts.length === 0;
            
            // Only log ONCE when status changes to connected
            if (lastStatus !== 'connected') {
                addLog('WhatsApp connected successfully!', 'success');
                lastStatus = 'connected';
            }
        } else {
            dot.className = 'dot disconnected';
            text.textContent = 'Disconnected - Scan QR Code to Connect';
            if (sendBtn) sendBtn.disabled = true;
            lastStatus = 'disconnected';
        }
    } catch (e) {
        console.error('Status check failed:', e);
        const dot = document.getElementById('statusDot');
        const text = document.getElementById('statusText');
        dot.className = 'dot disconnected';
        text.textContent = 'Connection Error - Check if server is running';
        
        // Only log error ONCE
        if (lastStatus !== 'error') {
            addLog('Failed to connect to server. Make sure backend is running.', 'error');
            lastStatus = 'error';
        }
    }
}

// Add contact manually
function addContact() {
    const phoneInput = document.getElementById('phoneInput');
    const countryCode = document.getElementById('countryCode').value;
    const phone = phoneInput.value.trim();
    
    if (!phone) {
        alert('Please enter a phone number');
        return;
    }
    
    if (!/^\d{10}$/.test(phone)) {
        alert('Please enter a valid 10-digit phone number');
        return;
    }
    
    const fullNumber = countryCode + phone;
    
    const exists = contacts.find(c => {
        const contactNum = typeof c === 'object' ? c.number : c;
        return contactNum === fullNumber;
    });
    
    if (exists) {
        alert('This number is already added');
        return;
    }
    
    contacts.push({
        number: fullNumber,
        name: 'Manual Entry'
    });
    
    phoneInput.value = '';
    updateContactDisplay();
    updateContactCount();
    addLog(`Added contact: +${fullNumber}`, 'info');
}

// Update contact display
function updateContactDisplay() {
    const contactsList = document.getElementById('contactsList');
    
    if (!contactsList) return;
    
    if (contacts.length === 0) {
        contactsList.innerHTML = '<div class="contacts-empty" style="color:#999; padding:20px; text-align:center;">No contacts added yet</div>';
        return;
    }
    
    contactsList.innerHTML = contacts.map((contact, index) => {
        if (typeof contact === 'object') {
            return `
                <div style="display:inline-block; background:#e8f5e9; padding:8px 12px; margin:5px; border-radius:15px;">
                    <strong>${contact.name}</strong> - +${contact.number}
                    <span onclick="removeContact(${index})" style="cursor:pointer; color:red; font-weight:bold; margin-left:8px;">✕</span>
                </div>
            `;
        } else {
            return `
                <div style="display:inline-block; background:#e8f5e9; padding:8px 12px; margin:5px; border-radius:15px;">
                    +${contact}
                    <span onclick="removeContact(${index})" style="cursor:pointer; color:red; font-weight:bold; margin-left:8px;">✕</span>
                </div>
            `;
        }
    }).join('');
}

// Update contact count
function updateContactCount() {
    const countElem = document.getElementById('contactCount');
    const totalElem = document.getElementById('totalStat');
    
    if (countElem) countElem.textContent = `Numbers: ${contacts.length}`;
    if (totalElem) totalElem.textContent = contacts.length;
    
    const sendBtn = document.getElementById('sendBtn');
    if (sendBtn) {
        sendBtn.disabled = contacts.length === 0;
    }
}

// Remove contact
function removeContact(index) {
    const contact = contacts[index];
    const number = typeof contact === 'object' ? contact.number : contact;
    
    if (confirm(`Remove +${number}?`)) {
        contacts.splice(index, 1);
        updateContactDisplay();
        updateContactCount();
        addLog(`Removed contact: +${number}`, 'info');
    }
}

// Clear all contacts
function clearContacts() {
    if (contacts.length === 0) {
        alert('No contacts to clear');
        return;
    }
    
    if (confirm(`Clear all ${contacts.length} contacts?`)) {
        contacts = [];
        updateContactDisplay();
        updateContactCount();
        addLog('All contacts cleared', 'info');
    }
}

// Save template
function saveTemplate() {
    const message = document.getElementById('messageBox').value;
    if (!message) {
        alert('Please enter a message first');
        return;
    }
    
    localStorage.setItem('messageTemplate', message);
    addLog('Message template saved', 'success');
    alert('Template saved successfully!');
}

// Global variable for attachment
let attachmentData = null;
let attachmentFileName = null;
let attachmentMimeType = null;

// Toggle attachment section
function toggleAttachment() {
    const toggle = document.getElementById('attachFileToggle');
    const section = document.getElementById('fileUploadSection');
    
    if (toggle.checked) {
        section.style.display = 'block';
    } else {
        section.style.display = 'none';
        clearAttachment();
    }
}

// Handle file selection
function handleFileSelect(event) {
    const file = event.target.files[0];
    
    if (!file) {
        return;
    }
    
    // Check file size (16MB limit for WhatsApp)
    const maxSize = 16 * 1024 * 1024; // 16MB
    if (file.size > maxSize) {
        alert('File size exceeds 16MB limit. Please choose a smaller file.');
        event.target.value = '';
        return;
    }
    
    // Read file as base64
    const reader = new FileReader();
    reader.onload = function(e) {
        attachmentData = e.target.result.split(',')[1]; // Get base64 data without prefix
        attachmentFileName = file.name;
        attachmentMimeType = file.type;
        
        displayFileInfo(file);
        addLog(`File attached: ${file.name} (${formatFileSize(file.size)})`, 'success');
    };
    
    reader.onerror = function() {
        alert('Error reading file. Please try again.');
        event.target.value = '';
    };
    
    reader.readAsDataURL(file);
}

// Display file information
function displayFileInfo(file) {
    const fileInfo = document.getElementById('fileInfo');
    const fileSize = formatFileSize(file.size);
    
    let preview = '';
    if (file.type.startsWith('image/')) {
        const url = URL.createObjectURL(file);
        preview = `<img src="${url}" class="file-preview" alt="Preview">`;
    }
    
    fileInfo.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center;">
            <div>
                <strong>📄 ${file.name}</strong><br>
                <small style="color: #666;">Size: ${fileSize} | Type: ${file.type || 'Unknown'}</small>
            </div>
            <button onclick="clearAttachment()" style="background: #f44336; color: white; border: none; padding: 5px 15px; border-radius: 5px; cursor: pointer; font-weight: bold;">✕ Remove</button>
        </div>
        ${preview}
    `;
}

// Clear attachment
function clearAttachment() {
    attachmentData = null;
    attachmentFileName = null;
    attachmentMimeType = null;
    
    const fileInput = document.getElementById('attachmentFile');
    const fileInfo = document.getElementById('fileInfo');
    
    if (fileInput) fileInput.value = '';
    if (fileInfo) fileInfo.innerHTML = '';
    
    addLog('Attachment removed', 'info');
}

// Format file size
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// CSV Import Handler with Name Support
function handleCSVImport(event) {
    const file = event.target.files[0];
    if (!file) {
        console.log('No file selected');
        return;
    }
    
    console.log('File selected:', file.name);
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const content = e.target.result;
        const lines = content.split('\n');
        let imported = 0;
        let skipped = 0;
        const countryCode = document.getElementById('countryCode').value;
        
        console.log('Processing', lines.length, 'lines from CSV');
        
        let startLine = 0;
        const firstLine = lines[0].toLowerCase();
        if (firstLine.includes('name') || firstLine.includes('number')) {
            console.log('Header detected, skipping first line');
            startLine = 1;
        }
        
        for (let index = startLine; index < lines.length; index++) {
            let line = lines[index].trim();
            if (!line) {
                skipped++;
                continue;
            }
            
            let name = '';
            let phone = '';
            
            if (line.includes(',')) {
                const parts = line.split(',');
                name = parts[0].trim();
                phone = parts[1].trim();
                console.log(`Name: "${name}", Phone: "${phone}"`);
            } else {
                phone = line;
                name = 'Customer';
            }
            
            phone = phone.replace(/\D/g, '');
            
            if (phone.startsWith('91') && phone.length === 12) {
                phone = phone.substring(2);
            }
            
            if (phone.length > 10) {
                phone = phone.substring(phone.length - 10);
            }
            
            if (phone.length === 10 && /^\d{10}$/.test(phone)) {
                const fullNumber = countryCode + phone;
                
                const exists = contacts.find(c => {
                    const contactNum = typeof c === 'object' ? c.number : c;
                    return contactNum === fullNumber;
                });
                
                if (!exists) {
                    contacts.push({
                        number: fullNumber,
                        name: name
                    });
                    imported++;
                    console.log(`✓ Added: ${name} - +${fullNumber}`);
                } else {
                    skipped++;
                }
            } else {
                skipped++;
            }
        }
        
        updateContactDisplay();
        updateContactCount();
        
        addLog(`CSV imported: ${imported} added, ${skipped} skipped`, 'success');
        alert(`Import Complete!\n✓ Added: ${imported}\n⊘ Skipped: ${skipped}`);
        event.target.value = '';
    };
    
    reader.readAsText(file);
}

// Start sending messages
async function startSending() {
    const msgTemplate = document.getElementById('messageBox').value.trim();
    const attachToggle = document.getElementById('attachFileToggle');
    const hasAttachment = attachToggle && attachToggle.checked && attachmentData;
    
    // Allow sending if either message exists OR attachment exists
    if (!msgTemplate && !hasAttachment) {
        alert('Please enter a message or attach a file');
        return;
    }
    
    // Check if attachment toggle is on but no file selected
    if (attachToggle && attachToggle.checked && !attachmentData) {
        alert('Please select a file to attach or uncheck the attachment option');
        return;
    }
    
    if (contacts.length === 0) {
        alert('Please add contacts first');
        return;
    }
    
    if (!confirm(`Send message to ${contacts.length} contacts?`)) {
        return;
    }
    
    isSending = true;
    sentCount = 0;
    failedCount = 0;
    
    document.getElementById('sendBtn').disabled = true;
    document.getElementById('stopBtn').disabled = false;
    
    addLog(`Starting to send messages to ${contacts.length} contacts...`, 'info');
    
    if (attachmentData) {
        addLog(`Attachment will be sent: ${attachmentFileName}`, 'info');
    }
    
    const randomGap = document.getElementById('randomGapToggle') ? document.getElementById('randomGapToggle').checked : true;
    const minGap = parseInt(document.getElementById('minGap').value) * 1000;
    const maxGap = parseInt(document.getElementById('maxGap').value) * 1000;
    const batchEnabled = document.getElementById('batchToggle') ? document.getElementById('batchToggle').checked : false;
    const batchSize = batchEnabled ? parseInt(document.getElementById('batchSize').value) : 0;
    const batchWait = batchEnabled ? parseInt(document.getElementById('batchWait').value) * 60000 : 0;
    
    const messagesData = contacts.map(c => {
        let finalMessage = msgTemplate;
        
        if (msgTemplate) {
            // Only replace {name} if there's a message
            if (typeof c === 'object') {
                finalMessage = msgTemplate.replace(/{name}/g, c.name);
            } else {
                finalMessage = msgTemplate.replace(/{name}/g, 'Customer');
            }
        } else {
            // If no message, use empty string (attachment only)
            finalMessage = '';
        }
        
        if (typeof c === 'object') {
            return {
                number: c.number,
                message: finalMessage
            };
        } else {
            return {
                number: c,
                message: finalMessage
            };
        }
    });

    try {
        const payload = {
            contacts: messagesData,
            minDelay: minGap,
            maxDelay: maxGap,
            batchSize: batchSize,
            batchWait: batchWait,
            randomGap: randomGap
        };
        
        // Add attachment if present
        if (attachmentData) {
            payload.attachment = {
                data: attachmentData,
                filename: attachmentFileName,
                mimetype: attachmentMimeType
            };
        }
        
        const response = await fetch(`${API_URL}/send-bulk`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });
        
        // Check if response is ok
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.success) {
            addLog(data.message, 'success');
            startProgressPolling();
        } else {
            addLog(`Error: ${data.error}`, 'error');
            finishSending();
        }
    } catch (error) {
        console.error('Full error:', error);
        addLog(`Error: ${error.message}`, 'error');
        finishSending();
    }
}
// Poll sending progress
function startProgressPolling() {
    const pollInterval = setInterval(async () => {
        if (!isSending) {
            clearInterval(pollInterval);
            return;
        }
        
        try {
            const response = await fetch(`${API_URL}/progress`);
            const data = await response.json();
            
            if (data.queue) {
                sentCount = data.queue.filter(q => q.status === 'sent').length;
                failedCount = data.queue.filter(q => q.status === 'failed').length;
                
                document.getElementById('sentStat').textContent = sentCount;
                document.getElementById('failedStat').textContent = failedCount;
                
                const progress = ((sentCount + failedCount) / contacts.length) * 100;
                document.getElementById('progressBar').style.width = progress + '%';
                document.getElementById('progressBar').textContent = Math.round(progress) + '%';
            }
            
            if (!data.isSending && (sentCount + failedCount) === contacts.length) {
                clearInterval(pollInterval);
                finishSending();
                addLog(`Sending completed! Sent: ${sentCount}, Failed: ${failedCount}`, 'success');
            }
        } catch (error) {
            console.error('Progress poll error:', error);
        }
    }, 1000);
}

// Stop sending
async function stopSending() {
    if (!confirm('Stop sending messages?')) {
        return;
    }
    
    try {
        await fetch(`${API_URL}/stop`, { method: 'POST' });
        isSending = false;
        finishSending();
        addLog('Sending stopped by user', 'info');
    } catch (error) {
        console.error('Stop error:', error);
    }
}


// Add log entry
function addLog(message, type = 'info') {
    const logContainer = document.getElementById('logContainer');
    if (!logContainer) return;
    
    // Remove empty log placeholder
    const emptyLog = logContainer.querySelector('.log-empty');
    if (emptyLog) emptyLog.remove();
    
    const time = new Date().toLocaleTimeString();
    const colors = {
        success: '#d4edda',
        error: '#f8d7da',
        info: '#d1ecf1'
    };
    
    const logEntry = document.createElement('div');
    logEntry.style.cssText = `
        background: ${colors[type] || colors.info};
        padding: 10px;
        margin-bottom: 5px;
        border-radius: 5px;
        border-left: 4px solid ${type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#17a2b8'};
    `;
    logEntry.innerHTML = `<strong>[${time}]</strong> ${message}`;
    
    logContainer.insertBefore(logEntry, logContainer.firstChild);
    
    // Keep only last 50 logs
    while (logContainer.children.length > 50) {
        logContainer.removeChild(logContainer.lastChild);
    }
}

console.log('Script loaded successfully');


// Generate and download report
function generateReport() {
    if (sentCount === 0 && failedCount === 0) {
        alert('No messages sent yet. Send messages first to generate a report.');
        return;
    }
    
    const now = new Date();
    const timestamp = now.toLocaleString('en-IN', { 
        dateStyle: 'medium', 
        timeStyle: 'short' 
    });
    
    // Create report content
    let reportContent = `WhatsApp Bulk Message Sending Report
=====================================
Generated: ${timestamp}

SUMMARY
-------
Total Contacts: ${contacts.length}
Messages Sent: ${sentCount}
Messages Failed: ${failedCount}
Success Rate: ${contacts.length > 0 ? ((sentCount / contacts.length) * 100).toFixed(2) : 0}%

DETAILED LOG
------------
`;

    // Add activity log entries
    const logContainer = document.getElementById('logContainer');
    if (logContainer && logContainer.children.length > 0) {
        Array.from(logContainer.children).reverse().forEach((logEntry, index) => {
            if (!logEntry.classList.contains('log-empty')) {
                reportContent += `${index + 1}. ${logEntry.textContent}\n`;
            }
        });
    }
    
    reportContent += `\n=====================================
End of Report`;

    // Create and download file
    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `WA_Sender_Report_${now.getFullYear()}-${(now.getMonth()+1).toString().padStart(2,'0')}-${now.getDate().toString().padStart(2,'0')}_${now.getHours()}-${now.getMinutes()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    addLog('Report downloaded successfully!', 'success');
}

// Auto-generate report when sending completes
function finishSending() {
    isSending = false;
    document.getElementById('sendBtn').disabled = false;
    document.getElementById('stopBtn').disabled = true;
    
    // Auto-generate report if messages were sent
    if (sentCount > 0 || failedCount > 0) {
        setTimeout(() => {
            if (confirm('Sending completed! Would you like to download the report?')) {
                generateReport();
            }
        }, 1000);
    }
}