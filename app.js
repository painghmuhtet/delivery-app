const API_URL = "https://delivery-api.painghmuhtet.workers.dev"; 

// အောက်ကဟာတွေက မင်း ပို့ထားတဲ့ Code တွေ ဆက်သွားမယ်
// --- Auth Logic ---
async function login() {
...
// --- Auth Logic ---
async function login() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const btn = document.getElementById('login-btn');
    const errorDiv = document.getElementById('login-error');

    btn.disabled = true;
    btn.innerText = 'Signing in...';
    errorDiv.style.display = 'none';

    try {
        // API ခေါ်မယ် (မင်း ရဲ့ Worker URL နဲ့)
        const res = await fetch(`${API_URL}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await res.json();

        if (!res.ok) throw new Error(data.error || 'Login failed');

        // Token ကို သိမ်းမယ်
        localStorage.setItem('driver_token', data.token);
        localStorage.setItem('driver_name', data.driver.first_name);
        
        // Dashboard ကို ပြမယ်
        showDashboard();
        loadDeliveries();

    } catch (err) {
        errorDiv.innerText = err.message;
        errorDiv.style.display = 'block';
    } finally {
        btn.disabled = false;
        btn.innerText = 'Sign in';
    }
}

function logout() {
    localStorage.removeItem('driver_token');
    localStorage.removeItem('driver_name');
    document.getElementById('dashboard').style.display = 'none';
    document.getElementById('login-section').style.display = 'block';
    document.getElementById('header-status').innerText = 'Driver Portal';
}

function showDashboard() {
    document.getElementById('login-section').style.display = 'none';
    document.getElementById('dashboard').style.display = 'block';
    document.getElementById('header-status').innerText = `Hi, ${localStorage.getItem('driver_name')}`;
}

// --- Deliveries Logic ---
async function loadDeliveries() {
    const token = localStorage.getItem('driver_token');
    const listDiv = document.getElementById('deliveries-list');
    listDiv.innerHTML = '<p style="text-align:center; color:var(--text-muted);">Loading...</p>';

    try {
        const res = await fetch(`${API_URL}/api/deliveries`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();

        if (!res.ok) throw new Error(data.error);

        if (data.deliveries.length === 0) {
            listDiv.innerHTML = '<p style="text-align:center; color:var(--text-muted);">No deliveries assigned.</p>';
            return;
        }

        // Card တွေ ဆောက်မယ်
        listDiv.innerHTML = data.deliveries.map(del => `
            <div class="delivery-item">
                <h3>
                    <span>${del.reference_number}</span>
                    <span class="status-badge status-${del.status}">${del.status}</span>
                </h3>
                <p><strong>Drop:</strong> ${del.drop_addr}</p>
                <p><strong>COD:</strong> $${del.cod_amount}</p>
                
                ${renderActionButton(del)}
            </div>
        `).join('');

    } catch (err) {
        listDiv.innerHTML = `<p style="color:var(--danger);">Error: ${err.message}</p>`;
    }
}

function renderActionButton(del) {
    if (del.status === 'REQUESTED') {
        return `<button class="action-btn" onclick="updateStatus('${del.id}', 'ACCEPTED')">Accept Delivery</button>`;
    } else if (del.status === 'ACCEPTED') {
        return `<button class="action-btn" onclick="updateStatus('${del.id}', 'PICKED_UP')">Mark as Picked Up</button>`;
    } else if (del.status === 'PICKED_UP') {
        return `<button class="action-btn" style="background-color:var(--success); color:white;" onclick="updateStatus('${del.id}', 'DELIVERED')">Complete & Deliver</button>`;
    }
    return '';
}

async function updateStatus(deliveryId, newStatus) {
    const token = localStorage.getItem('driver_token');
    try {
        const res = await fetch(`${API_URL}/api/deliveries/${deliveryId}/status`, {
            method: 'PATCH',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` 
            },
            body: JSON.stringify({ status: newStatus })
        });

        if (!res.ok) throw new Error('Failed to update status');
        
        // အောင်မြင်ရင် Data ပြန် Load မယ်
        loadDeliveries();

    } catch (err) {
        alert(err.message);
    }
}

// Page စဖွင့်တာနဲ့ Token ရှိမရှိ စစ်မယ်
window.onload = () => {
    const token = localStorage.getItem('driver_token');
    if (token) {
        showDashboard();
        loadDeliveries();
    }
};
