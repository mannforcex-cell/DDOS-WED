// Matrix Rain Effect
const canvas = document.getElementById('matrixCanvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const matrix = "ABCDEFGHIJKLMNOPQRSTUVWXYZ123456789@#$%^&*()*&^%+-/~{[|`]}";
const matrixArray = matrix.split("");

const fontSize = 10;
const columns = canvas.width / fontSize;

const drops = [];
for(let x = 0; x < columns; x++) {
    drops[x] = 1;
}

function drawMatrix() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.04)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = '#0F0';
    ctx.font = fontSize + 'px monospace';
    
    for(let i = 0; i < drops.length; i++) {
        const text = matrixArray[Math.floor(Math.random() * matrixArray.length)];
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);
        
        if(drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
            drops[i] = 0;
        }
        drops[i]++;
    }
}

setInterval(drawMatrix, 35);

// Clock Update
function updateClock() {
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', { hour12: false });
    document.getElementById('clock').textContent = timeString;
}
setInterval(updateClock, 1000);

// Audio Control
const audio = document.getElementById('bg-audio');
const muteBtn = document.getElementById('muteBtn');
let isMuted = false;

muteBtn.addEventListener('click', () => {
    isMuted = !isMuted;
    audio.muted = isMuted;
    muteBtn.innerHTML = isMuted ? '<i class="fas fa-volume-mute"></i>' : '<i class="fas fa-volume-up"></i>';
});

// Attack Variables
let attackActive = false;
let attackInterval;
let stats = {
    requests: 0,
    success: 0,
    failed: 0,
    blocked: 0,
    rps: 0,
    bandwidth: 0
};

// Graph
const graphCanvas = document.getElementById('attackGraph');
const graphCtx = graphCanvas.getContext('2d');
let graphData = Array(20).fill(0);

function drawGraph() {
    graphCtx.clearRect(0, 0, graphCanvas.width, graphCanvas.height);
    
    // Draw grid
    graphCtx.strokeStyle = '#00ffff20';
    graphCtx.lineWidth = 1;
    
    for(let i = 0; i <= 4; i++) {
        const y = i * (graphCanvas.height / 4);
        graphCtx.beginPath();
        graphCtx.moveTo(0, y);
        graphCtx.lineTo(graphCanvas.width, y);
        graphCtx.stroke();
    }
    
    // Draw data
    const barWidth = graphCanvas.width / graphData.length;
    
    graphData.forEach((value, index) => {
        const height = (value / 1000) * graphCanvas.height;
        const x = index * barWidth;
        const y = graphCanvas.height - height;
        
        // Gradient
        const gradient = graphCtx.createLinearGradient(x, y, x + barWidth - 2, graphCanvas.height);
        gradient.addColorStop(0, '#00ffff');
        gradient.addColorStop(1, '#ff00ff');
        
        graphCtx.fillStyle = gradient;
        graphCtx.fillRect(x + 1, y, barWidth - 2, height);
    });
}

// Update Stats
function updateStats() {
    document.getElementById('requests').textContent = stats.requests.toLocaleString();
    document.getElementById('success').textContent = stats.success.toLocaleString();
    document.getElementById('failed').textContent = stats.failed.toLocaleString();
    document.getElementById('blocked').textContent = stats.blocked.toLocaleString();
    document.getElementById('rps').textContent = stats.rps.toFixed(0);
    document.getElementById('bandwidth').textContent = (stats.bandwidth / 1024 / 1024).toFixed(2) + ' MB/s';
    
    // Update graph
    graphData.push(stats.rps);
    if(graphData.length > 20) graphData.shift();
    drawGraph();
}

// Add Log Entry
function addLog(message, type = 'system') {
    const logContainer = document.getElementById('logContainer');
    const logEntry = document.createElement('div');
    logEntry.className = `log-entry ${type}`;
    
    const timestamp = new Date().toLocaleTimeString();
    logEntry.textContent = `[${timestamp}] ${message}`;
    
    logContainer.appendChild(logEntry);
    logContainer.scrollTop = logContainer.scrollHeight;
}

// Clear Log
function clearLog() {
    document.getElementById('logContainer').innerHTML = '';
    addLog('Log cleared', 'system');
}

// Proxy Functions
let proxies = [];

function loadProxies() {
    const proxyText = document.getElementById('proxyList').value;
    proxies = proxyText.split('\n')
        .filter(p => p.trim())
        .map(p => p.trim());
    
    document.getElementById('totalProxies').textContent = proxies.length;
    addLog(`Loaded ${proxies.length} proxies`, 'success');
}

function checkProxies() {
    addLog('Checking proxies...', 'system');
    
    let working = 0;
    proxies.forEach(proxy => {
        // Simulate proxy check
        setTimeout(() => {
            if(Math.random() > 0.3) {
                working++;
                document.getElementById('workingProxies').textContent = working;
            }
        }, Math.random() * 1000);
    });
    
    document.getElementById('deadProxies').textContent = proxies.length - working;
    addLog(`Proxy check completed: ${working} working`, 'success');
}

function addProxy() {
    const newProxy = prompt('Enter proxy (ip:port):');
    if(newProxy) {
        proxies.push(newProxy);
        document.getElementById('proxyList').value += newProxy + '\n';
        document.getElementById('totalProxies').textContent = proxies.length;
        addLog(`Added proxy: ${newProxy}`, 'success');
    }
}

function clearProxies() {
    proxies = [];
    document.getElementById('proxyList').value = '';
    document.getElementById('totalProxies').textContent = '0';
    document.getElementById('workingProxies').textContent = '0';
    document.getElementById('deadProxies').textContent = '0';
    addLog('Proxy list cleared', 'system');
}

// Botnet Functions
let bots = [];

function scanBots() {
    addLog('Scanning for vulnerable devices...', 'system');
    
    let foundBots = Math.floor(Math.random() * 1000) + 500;
    bots = Array(foundBots).fill().map((_, i) => ({
        id: i,
        ip: `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
        status: 'online'
    }));
    
    document.getElementById('botsOnline').textContent = foundBots;
    document.getElementById('totalBots').textContent = foundBots;
    document.getElementById('botPower').textContent = (foundBots * 0.1).toFixed(1) + ' Gbps';
    
    addLog(`Found ${foundBots} vulnerable devices`, 'success');
}

function deployBots() {
    if(bots.length === 0) {
        addLog('No bots available. Scan first!', 'error');
        return;
    }
    
    addLog('Deploying payload to bots...', 'system');
    
    let deployed = 0;
    bots.forEach(bot => {
        setTimeout(() => {
            bot.status = 'active';
            deployed++;
            if(deployed === bots.length) {
                addLog(`Successfully deployed to ${bots.length} bots`, 'success');
            }
        }, Math.random() * 2000);
    });
}

function updateBots() {
    addLog('Updating bot firmware...', 'system');
    
    bots.forEach(bot => {
        bot.version = 'v3.0';
    });
    
    addLog('Bot update completed', 'success');
}

function killBots() {
    addLog('KILL command sent to all bots', 'warning');
    
    bots = [];
    document.getElementById('botsOnline').textContent = '0';
    document.getElementById('totalBots').textContent = '0';
    document.getElementById('botPower').textContent = '0 Gbps';
    
    addLog('All bots terminated', 'error');
}

// Attack Function
function startAttack() {
    const target = document.getElementById('target').value;
    const port = document.getElementById('port').value;
    const duration = parseInt(document.getElementById('duration').value);
    const threads = document.getElementById('threads').value;
    const method = document.getElementById('method').value;
    
    if(!target) {
        addLog('Please enter a target!', 'error');
        return;
    }
    
    const attackBtn = document.getElementById('attackBtn');
    
    if(!attackActive) {
        // Start attack
        attackActive = true;
        attackBtn.innerHTML = '<i class="fas fa-stop"></i><span>STOP ATTACK</span><i class="fas fa-stop"></i>';
        attackBtn.style.background = 'linear-gradient(45deg, #ff4444, #ff0000)';
        
        addLog(`🚀 ATTACK LAUNCHED on ${target}:${port}`, 'error');
        addLog(`Method: ${method} | Threads: ${threads} | Duration: ${duration}s`, 'system');
        
        // Simulate attack
        stats.requests = 0;
        stats.success = 0;
        stats.failed = 0;
        stats.blocked = 0;
        
        attackInterval = setInterval(() => {
            const rps = Math.floor(Math.random() * 500) + 500;
            const successRate = Math.random() * 0.8 + 0.2;
            
            stats.requests += rps;
            stats.success += Math.floor(rps * successRate);
            stats.failed += Math.floor(rps * (1 - successRate) * 0.7);
            stats.blocked += Math.floor(rps * (1 - successRate) * 0.3);
            stats.rps = rps;
            stats.bandwidth += rps * 1024;
            
            updateStats();
            
            // Random log messages
            if(Math.random() > 0.7) {
                const messages = [
                    `Packet sent to ${target}`,
                    `Bypassing Cloudflare protection`,
                    `Rotating proxies...`,
                    `New bot connected`,
                    `Bypassing rate limit`,
                    `Sending HTTP/2 frames`
                ];
                addLog(messages[Math.floor(Math.random() * messages.length)], 'success');
            }
            
        }, 1000);
        
        // End attack after duration
        setTimeout(() => {
            if(attackActive) {
                stopAttack();
            }
        }, duration * 1000);
        
    } else {
        // Stop attack
        stopAttack();
    }
}

function stopAttack() {
    attackActive = false;
    clearInterval(attackInterval);
    
    const attackBtn = document.getElementById('attackBtn');
    attackBtn.innerHTML = '<i class="fas fa-bomb"></i><span>LAUNCH ATTACK</span><i class="fas fa-bomb"></i>';
    attackBtn.style.background = 'linear-gradient(45deg, #ff0000, #ff4444)';
    
    addLog('🛑 ATTACK STOPPED', 'warning');
    addLog(`Total Requests: ${stats.requests.toLocaleString()}`, 'system');
    addLog(`Average RPS: ${(stats.requests / (parseInt(document.getElementById('duration').value))).toFixed(0)}`, 'system');
}

// System Stats Simulation
setInterval(() => {
    document.getElementById('cpuUsage').textContent = Math.floor(Math.random() * 30 + 20) + '%';
    document.getElementById('ramUsage').textContent = Math.floor(Math.random() * 500 + 200) + 'MB';
}, 2000);

// Initial Logs
addLog('System initialized', 'system');
addLog('Ready for attack', 'success');