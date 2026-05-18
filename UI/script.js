// API Base URL. When Flask serves the dashboard, use same-origin requests.
// When index.html is opened directly, fall back to the local API server.
const API_URL = window.location.origin.includes('localhost:5000') ||
    window.location.origin.includes('127.0.0.1:5000')
    ? '/api'
    : 'http://localhost:5000/api';

// Navigation
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.getAttribute('href').substring(1);

        // Update active nav link
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        link.classList.add('active');

        // Show target page
        document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
        document.getElementById(targetId).classList.add('active');
    });
});

// Load folder structure
async function loadFolderStructure() {
    try {
        const response = await fetch(`${API_URL}/folder-structure`);
        const data = await response.json();

        const treeContainer = document.getElementById('folder-tree');
        treeContainer.innerHTML = formatFolderTree(data.structure);
    } catch (error) {
        console.error('Error loading folder structure:', error);
        document.getElementById('folder-tree').innerHTML =
            '<div class="log-placeholder">Error loading folder structure. Make sure the backend server is running.</div>';
    }
}

function formatFolderTree(structure, indent = 0) {
    let html = '';
    const indentStr = '  '.repeat(indent);

    for (const [key, value] of Object.entries(structure)) {
        if (typeof value === 'object' && value !== null) {
            html += `<div class="folder">${indentStr}📁 ${key}/</div>`;
            html += formatFolderTree(value, indent + 1);
        } else {
            const icon = getFileIcon(key);
            html += `<div class="file">${indentStr}${icon} ${key}</div>`;
        }
    }

    return html;
}

function getFileIcon(filename) {
    if (filename.endsWith('.py')) return '🐍';
    if (filename.endsWith('.pem')) return '🔐';
    if (filename.endsWith('.txt')) return '📝';
    if (filename.endsWith('.md')) return '📄';
    if (filename.endsWith('.html')) return '🌐';
    if (filename.endsWith('.css')) return '🎨';
    if (filename.endsWith('.js')) return '⚡';
    return '📄';
}

// Test Controls
document.getElementById('run-full-test-btn').addEventListener('click', async () => {
    try {
        clearAllLogs();
        addLog('server-logs', '[INFO] Running full system test...', 'log-info');
        addLog('vehicle-logs', '[INFO] Running full system test...', 'log-info');
        prepareRealProtocolRun();

        const response = await fetch(`${API_URL}/run-full-test`, { method: 'POST' });
        const contentType = response.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
            const errorText = await response.text();
            throw new Error(`Backend returned ${response.status}: ${errorText.slice(0, 120)}`);
        }
        const data = await response.json();
        updateProtocolStatusFromRealRun(data);

        if (data.success) {
            // Display server logs
            if (data.server_logs) {
                data.server_logs.forEach(log => {
                    const logType = log.includes('[SUCCESS]') ? 'log-success' :
                                   log.includes('[ERROR]') ? 'log-error' : 'log-info';
                    addLog('server-logs', log, logType);
                });
            }

            // Display vehicle logs
            if (data.vehicle_logs) {
                data.vehicle_logs.forEach(log => {
                    const logType = log.includes('[SUCCESS]') ? 'log-success' :
                                   log.includes('[ERROR]') ? 'log-error' : 'log-info';
                    addLog('vehicle-logs', log, logType);
                });
            }

            // Display telemetry if available
            if (data.telemetry) {
                displayTelemetry(data.telemetry);
            }
        } else {
            addLog('server-logs', `[ERROR] ${data.message}`, 'log-error');
        }
    } catch (error) {
        addLog('server-logs', `[ERROR] Connection error: ${error.message}`, 'log-error');
        showProtocolFailure(error.message);
    }
});

document.getElementById('clear-logs-btn').addEventListener('click', () => {
    clearAllLogs();
});

function addLog(containerId, message, logClass = '') {
    const container = document.getElementById(containerId);

    // Remove placeholder if exists
    const placeholder = container.querySelector('.log-placeholder');
    if (placeholder) {
        placeholder.remove();
    }

    const logEntry = document.createElement('div');
    logEntry.className = `log-entry ${logClass}`;
    logEntry.textContent = message;

    container.appendChild(logEntry);
    container.scrollTop = container.scrollHeight;
}

function clearAllLogs() {
    ['server-logs', 'vehicle-logs'].forEach(id => {
        const container = document.getElementById(id);
        container.innerHTML = '<div class="log-placeholder">Logs cleared.</div>';
    });

    const telemetryContainer = document.getElementById('telemetry-data');
    telemetryContainer.innerHTML = '<div class="log-placeholder">No telemetry received yet.</div>';
    resetRealProtocolStatus();
}

function displayTelemetry(data) {
    const container = document.getElementById('telemetry-data');
    container.innerHTML = `<pre class="telemetry-data">${JSON.stringify(data, null, 4)}</pre>`;
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadFolderStructure();
});

// Check backend connection
async function checkBackendConnection() {
    try {
        const response = await fetch(`${API_URL}/health`);
        if (!response.ok) {
            console.warn('Backend server not responding');
        }
    } catch (error) {
        console.warn('Backend server not available. Please start the backend server.');
    }
}

checkBackendConnection();

// ==================== Protocol Diagram Animation ====================

const stepExplanations = [
    {
        step: 0,
        text: "Click 'Start Animation' for a manual walkthrough. Real backend results are shown separately in Testing & Logs."
    },
    {
        step: 1,
        text: "<strong>Step 1: TCP Connection</strong><br>The vehicle establishes a TCP socket connection to the Edge Server on port 65432. This creates a bidirectional communication channel."
    },
    {
        step: 2,
        text: "<strong>Step 2: Challenge Sent</strong><br>The Edge Server generates a random 32-byte cryptographic nonce (challenge) and sends it to the vehicle. This nonce prevents replay attacks."
    },
    {
        step: 3,
        text: "<strong>Step 3: Sign Challenge</strong><br>The vehicle signs the challenge using its RSA-2048 private key with PSS padding and SHA-256. This proves the vehicle possesses the authentic private key."
    },
    {
        step: 4,
        text: "<strong>Step 4: Send Signature</strong><br>The vehicle transmits the digital signature (256 bytes) back to the server. This signature can only be produced by someone with access to the vehicle's private key."
    },
    {
        step: 5,
        text: "<strong>Step 5: Verify Signature</strong><br>The Edge Server verifies the signature using the vehicle's RSA public key. If verification succeeds, the vehicle is authenticated. This confirms the vehicle's identity."
    },
    {
        step: 6,
        text: "<strong>Step 6: Generate ECDH Key Pair</strong><br>The vehicle creates an ephemeral ECDH key pair for this session."
    },
    {
        step: 7,
        text: "<strong>Step 7: Exchange Signed ECDH Public Keys</strong><br>The vehicle and edge server exchange signed ephemeral public keys so both sides can verify the key agreement."
    },
    {
        step: 8,
        text: "<strong>Step 8: Derive AES Session Key</strong><br>Both sides derive the same AES-256 session key from the authenticated ECDH shared secret."
    },
    {
        step: 9,
        text: "<strong>Step 9: Encrypt Telemetry</strong><br>The vehicle encrypts its telemetry data (position, velocity, QoS, privacy demand) using AES-256-GCM and signs it with RSA for non-repudiation."
    },
    {
        step: 10,
        text: "<strong>Step 10: Secure Data Transfer</strong><br>The encrypted and signed telemetry is transmitted. The server decrypts it with the session key and verifies the payload signature. <strong style='color: #10b981;'>Communication Complete.</strong>"
    }
];

let currentStep = 0;
let animationInterval = null;
let isAnimating = false;
let realRunProtocol = null;

const realProtocolSteps = [
    {
        step: 1,
        title: "TCP Connection",
        patterns: ["Connected to Edge Server", "Connected by Vehicle"]
    },
    {
        step: 2,
        title: "Server Challenge Sent",
        patterns: ["Sending Challenge to Vehicle", "Waiting for Challenge from Edge Server"]
    },
    {
        step: 3,
        title: "Vehicle Signed Challenge",
        patterns: ["Signing Edge Server Challenge"]
    },
    {
        step: 4,
        title: "Challenge Signature Sent",
        patterns: ["Sending Challenge Signature back to Edge Server", "Received Challenge Signature"]
    },
    {
        step: 5,
        title: "Mutual Authentication Verified",
        patterns: ["Vehicle Authentication Verified", "Edge Server Authentication Verified"]
    },
    {
        step: 6,
        title: "Vehicle ECDH Key Generated",
        patterns: ["Generating ephemeral ECDH key pair"]
    },
    {
        step: 7,
        title: "Signed ECDH Keys Exchanged",
        patterns: ["Sending signed Vehicle ECDH Public Key", "Vehicle ECDH Public Key Signature Verified", "Edge Server ECDH Public Key Signature Verified"]
    },
    {
        step: 8,
        title: "AES Session Key Derived",
        patterns: ["AES Session Key derived with ephemeral ECDH"]
    },
    {
        step: 9,
        title: "Telemetry Encrypted and Signed",
        patterns: ["Signing Vehicle State payload", "Encrypting Vehicle State payload"]
    },
    {
        step: 10,
        title: "Telemetry Received and Verified",
        patterns: ["Vehicle Data securely transmitted", "Payload Signature Verified", "SECURE VEHICLE STATE RECEIVED"]
    }
];

// Protocol Diagram Controls
if (document.getElementById('start-animation-btn')) {
    document.getElementById('start-animation-btn').addEventListener('click', startAnimation);
    document.getElementById('reset-animation-btn').addEventListener('click', resetAnimation);
    document.getElementById('step-next-btn').addEventListener('click', nextStep);
}

function startAnimation() {
    if (isAnimating) return;

    isAnimating = true;
    resetAnimation();

    document.getElementById('start-animation-btn').disabled = true;
    document.getElementById('step-next-btn').disabled = true;

    animationInterval = setInterval(() => {
        if (currentStep < 10) {
            currentStep++;
            showStep(currentStep);
        } else {
            stopAnimation();
        }
    }, 2000); // 2 seconds per step
}

function stopAnimation() {
    if (animationInterval) {
        clearInterval(animationInterval);
        animationInterval = null;
    }
    isAnimating = false;
    document.getElementById('start-animation-btn').disabled = false;
    document.getElementById('step-next-btn').disabled = false;
}

function resetAnimation() {
    stopAnimation();
    currentStep = 0;

    // Hide all steps
    for (let i = 1; i <= 10; i++) {
        const step = document.getElementById(`step${i}`);
        if (step) {
            step.setAttribute('opacity', '0');
            step.classList.remove('step-active');
        }
    }

    // Reset explanation
    updateExplanation(0);
}

function nextStep() {
    if (currentStep < 10) {
        currentStep++;
        showStep(currentStep);
    }
}

function showStep(stepNumber) {
    const stepElement = document.getElementById(`step${stepNumber}`);
    if (stepElement) {
        stepElement.setAttribute('opacity', '1');
        stepElement.classList.add('step-active');
    }

    updateExplanation(stepNumber);
}

function updateExplanation(stepNumber) {
    const explanation = stepExplanations.find(e => e.step === stepNumber);
    if (explanation) {
        document.getElementById('step-text').innerHTML = explanation.text;
    }
}

function prepareRealProtocolRun() {
    realRunProtocol = {
        success: false,
        message: "Running real backend test...",
        telemetry: null,
        steps: realProtocolSteps.map(step => ({
            ...step,
            matched: false,
            evidence: []
        }))
    };

    const panel = document.getElementById('real-protocol-status');
    if (panel) {
        panel.innerHTML = '<div class="log-placeholder">Running real backend protocol...</div>';
    }
}

function updateProtocolStatusFromRealRun(data) {
    const allLogs = [
        ...(data.server_logs || []),
        ...(data.vehicle_logs || [])
    ];

    realRunProtocol = {
        success: Boolean(data.success),
        message: data.message || "Full system test finished.",
        telemetry: data.telemetry || null,
        steps: realProtocolSteps.map(step => {
            const evidence = allLogs.filter(log =>
                step.patterns.some(pattern => log.includes(pattern))
            );
            return {
                ...step,
                matched: evidence.length > 0,
                evidence
            };
        })
    };

    if (!data.success) {
        markFailedProtocolStep(allLogs);
    }

    const panel = document.getElementById('real-protocol-status');
    if (panel) {
        panel.innerHTML = formatRealRunSummary(realRunProtocol);
    }
}

function markFailedProtocolStep(allLogs) {
    const errorLog = allLogs.find(log => log.includes('[ERROR]'));
    if (!errorLog) return;

    const lastMatchedStep = [...realRunProtocol.steps].reverse().find(step => step.matched);
    const failedStepNumber = lastMatchedStep ? Math.min(lastMatchedStep.step + 1, 10) : 1;
    const failedStep = realRunProtocol.steps.find(step => step.step === failedStepNumber);
    if (failedStep) {
        failedStep.error = errorLog;
    }

}

function showProtocolFailure(message) {
    realRunProtocol = null;
    const panel = document.getElementById('real-protocol-status');
    if (panel) {
        panel.innerHTML = `<div class="real-run-summary real-summary-error"><strong>Real Protocol Run Failed</strong><br>${escapeHtml(message)}</div>`;
    }
}

function resetRealProtocolStatus() {
    realRunProtocol = null;
    const panel = document.getElementById('real-protocol-status');
    if (panel) {
        panel.innerHTML = '<div class="log-placeholder">Run the full system test to see real protocol steps from backend logs.</div>';
    }
}

function formatRealRunSummary(run) {
    const completedSteps = run.steps.filter(step => step.matched).length;
    const statusClass = run.success ? "real-summary-success" : "real-summary-error";
    const telemetry = run.telemetry
        ? `<div class="real-telemetry">
            <strong>Real telemetry received</strong>
            <span>Vehicle: ${escapeHtml(run.telemetry.vehicle_id)}</span>
            <span>Velocity: ${escapeHtml(String(run.telemetry.velocity))}</span>
            <span>QoS: ${escapeHtml(String(run.telemetry.qos_level))}</span>
            <span>Privacy demand: ${escapeHtml(String(run.telemetry.privacy_demand_psi))}</span>
        </div>`
        : "";

    return `
        <strong>Real Protocol Run</strong>
        <div class="real-run-summary ${statusClass}">
            ${escapeHtml(run.message)} ${completedSteps}/10 protocol steps matched from real logs.
        </div>
        ${telemetry}
        <div class="real-step-list">
            ${run.steps.map(step => {
                const marker = step.matched ? "OK" : step.error ? "ERROR" : "WAIT";
                return `<div class="real-step-pill ${step.matched ? 'matched' : step.error ? 'failed' : 'pending'}">${marker} ${step.step}. ${escapeHtml(step.title)}</div>`;
            }).join('')}
        </div>
    `;
}

function formatRealStepExplanation(step, run) {
    const evidence = step.evidence.length
        ? step.evidence.slice(0, 3).map(log => `<li>${escapeHtml(log)}</li>`).join('')
        : "<li>No matching backend log was found for this step.</li>";
    const error = step.error ? `<p class="real-step-error">${escapeHtml(step.error)}</p>` : "";

    return `
        <strong>Step ${step.step}: ${escapeHtml(step.title)}</strong>
        <p>This step is ${step.matched ? "confirmed by the real backend run." : "not confirmed by the latest backend run."}</p>
        ${error}
        <ul class="real-log-evidence">${evidence}</ul>
        ${run.telemetry && step.step === 10 ? `<pre class="real-telemetry-json">${escapeHtml(JSON.stringify(run.telemetry, null, 2))}</pre>` : ""}
    `;
}

function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
