// API URL ကို သတ်မှတ်ပါ
const API_URL = "https://api.mmapp.store";

// --- ခလုတ်တွေ အလှည့်ကျ ပြမယ့် Function ---
function toggleForms() {
    document.getElementById('login-section').classList.toggle('hidden');
    document.getElementById('register-section').classList.toggle('hidden');
}

// --- Login Logic ---
async function login() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const btn = document.getElementById('login-btn');
    const errorDiv = document.getElementById('login-error');

    btn.disabled = true;
    btn.innerText = 'Signing in...';
    errorDiv.style.display = 'none';

    try {
        const res = await fetch(`${API_URL}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Login failed');

        localStorage.setItem('driver_token', data.token);
        localStorage.setItem('driver_name', data.driver.first_name);
        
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

// --- Register Logic ---
async function register(e) {
    e.preventDefault();

    const btn = document.getElementById('register-btn');
    const errorDiv = document.getElementById('register-error');
    
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;
    const first_name = document.getElementById('reg-first-name').value;
    const last_name = document.getElementById('reg-last-name').value;
    const mobile = document.getElementById('reg-mobile').value;

    btn.disabled = true;
    btn.innerText = 'Registering...';
    errorDiv.style.display = 'none';

    try {
        const res = await fetch(`${API_URL}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                email, 
                password, 
                first_name, 
                last_name, 
                mobile, 
                vehicle_type: 'bike' 
            })
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Registration failed');

        alert('Registered successfully! You can now login.');
        toggleForms(); 
        document.getElementById('register-form').reset();

    } catch (err) {
        errorDiv.innerText = err.message;
        errorDiv.style.display = 'block';
    } finally {
        btn.disabled = false;
        btn.innerText = 'Register';
    }
}

// --- Logout Logic ---
function logout() {
    localStorage.removeItem('driver_token');
    localStorage.removeItem('driver_name');
    document.getElementById('dashboard').classList.add('hidden');
    document.getElementById('login-section').classList.remove('hidden');
    document.getElementById('header-status').innerText = 'Driver Portal';
}

// --- Dashboard ပြမယ့် Logic ---
function showDashboard() {
    document.getElementById('login-section').classList.add('hidden');
    document.getElementById('register-section').classList.add('hidden');
    document.getElementById('dashboard').classList.remove('hidden');
    document.getElementById('header-status').innerText = `Hi, ${localStorage.getItem('driver_name')}`;
}

// --- Deliveries ဆွဲထုတ်မယ့် Logic ---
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

// --- Status ခလုတ် ပြမယ့် Logic ---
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

// --- Status ပြောင်းမယ့် Logic ---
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
        loadDeliveries();

    } catch (err) {
        alert(err.message);
    }
}

// --- Page စဖွင့်တာနဲ့ အလုပ်လုပ်မယ့် Logic ---
window.onload = () => {
    const token = localStorage.getItem('driver_token');
    if (token) {
        showDashboard();
        loadDeliveries();
    }

    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            login();
        });
    }

    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', register);
    }
};
