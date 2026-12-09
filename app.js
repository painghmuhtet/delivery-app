// 1. API URL ကို မင်း ချိတ်ထားတဲ့ Custom Domain အတိုင်း ပြောင်းထားပါတယ်
const API_URL = "https://api.mmapp.store";

// --- Auth Logic ---
async function login() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const btn = document.getElementById('login-btn');
    const errorDiv = document.getElementById('login-error');

    btn.disabled = true;
    btn.innerText = 'Signing in...';
    if (errorDiv) errorDiv.style.display = 'none';

    try {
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
        if (errorDiv) {
            errorDiv.innerText = err.message;
            errorDiv.style.display = 'block';
        } else {
            alert(err.message);
        }
    } finally {
        btn.disabled = false;
        btn.innerText = 'Sign in';
    }
}

function logout() {
    localStorage.removeItem('driver_token');
    localStorage.removeItem('driver_name');
    
    // HTML က class="hidden" ကို သုံးထားတဲ့အတွက် ဒီလို ပြင်ထားပါတယ်
    document.getElementById('dashboard').classList.add('hidden');
    document.getElementById('login-section').classList.remove('hidden');
    document.getElementById('header-status').innerText = 'Driver Portal';
}

function showDashboard() {
    document.getElementById('login-section').classList.add('hidden');
    document.getElementById('dashboard').classList.remove('hidden');
    document.getElementById('header-status').innerText = `Hi, ${localStorage.getItem('driver_name')}`;
}

// --- Deliveries Logic ---
async function loadDeliveries() {
    const token = localStorage.getItem('driver_token');
    const listDiv = document.getElementById('deliveries-list');
    
    listDiv.innerHTML = '<p style="text-align:center; color:#94a3b8;">Loading...</p>';

    try {
        const res = await fetch(`${API_URL}/api/deliveries`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();

        if (!res.ok) throw new Error(data.error);

        if (!data.deliveries || data.deliveries.length === 0) {
            listDiv.innerHTML = '<p style="text-align:center; color:#94a3b8;">No deliveries assigned.</p>';
            return;
        }

        // Delivery Card တွေ ဆောက်မယ်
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
        listDiv.innerHTML = `<p style="color:#ef4444;">Error: ${err.message}</p>`;
    }
}

// Status အလိုက် ခလုတ် ပြမယ်
function renderActionButton(del) {
    if (del.status === 'REQUESTED') {
        return `<button class="action-btn" onclick="updateStatus('${del.id}', 'ACCEPTED')">Accept Delivery</button>`;
    } else if (del.status === 'ACCEPTED') {
        return `<button class="action-btn" onclick="updateStatus('${del.id}', 'PICKED_UP')">Mark as Picked Up</button>`;
    } else if (del.status === 'PICKED_UP') {
        return `<button class="action-btn" style="background-color:#10b981; color:white;" onclick="updateStatus('${del.id}', 'DELIVERED')">Complete & Deliver</button>`;
    }
    return '';
}

// Status ပြောင်းတဲ့ Function (မင်း ပို့ထားတဲ့ Code ထဲမှာ ဒါလေး ပြတ်နေတာပါ)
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

// Page စဖွင့်တာနဲ့ Token ရှိမရှိ စစ်ပြီး Dashboard ပြမယ်
window.onload = () => {
    const token = localStorage.getItem('driver_token');
    if (token) {
        showDashboard();
        loadDeliveries();
    }
};

// ဒီ Code လေးကို app.js ရဲ့ အောက်ဆုံးမှာ ထည့်ပါ
window.onload = () => {
    // Token ရှိမရှိ စစ်မယ်
    const token = localStorage.getItem('driver_token');
    if (token) {
        showDashboard();
        loadDeliveries();
    }

    // Login Form ကို Enter နှိပ်ရင် အလုပ်လုပ်အောင် လုပ်မယ်
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault(); // Page မလန်းအောင် တားမယ်
            login(); // Login Function ကို ခေါ်မယ်
        });
    }
};
