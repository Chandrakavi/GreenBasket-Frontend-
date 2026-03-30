let currentUser = {};

document.addEventListener('DOMContentLoaded', () => {
    const userStr = localStorage.getItem("loggedInUser");
    if(userStr) {
        currentUser = JSON.parse(userStr);
        
        // 🛡️ SECURITY CHECK
        const userRole = currentUser.role ? currentUser.role.toLowerCase() : "";
        if(!userRole.includes('deliver') && !userRole.includes('rider')) {
            alert("Unauthorized Access! Only Delivery Partners allowed.");
            window.location.href = "index.html"; 
            return;
        }

        // Profile Setup
        if(document.getElementById('topGreeting')) document.getElementById('topGreeting').innerText = `Hello, ${currentUser.fullName.split(' ')[0]} 🛵`;
        if(document.getElementById('topAvatar')) document.getElementById('topAvatar').innerText = currentUser.fullName.charAt(0).toUpperCase();
        
        if(document.getElementById('editName')) document.getElementById('editName').value = currentUser.fullName;
        if(document.getElementById('editPhone')) document.getElementById('editPhone').value = currentUser.phoneNumber || "";
        if(document.getElementById('editEmail')) document.getElementById('editEmail').value = currentUser.email || "";
        if(document.getElementById('editPassword')) document.getElementById('editPassword').value = currentUser.password || "";

        // 🌟 Load Real Orders 🌟
        loadRiderTasks();

        // 🟢 Screen load aagum pothu 'Online' toggle on la iruntha, tracking start pannu
        const dutyToggle = document.querySelector('.status-toggle input[type="checkbox"]');
        if(dutyToggle && dutyToggle.checked) {
            startLocationTracking();
        }

    } else {
        window.location.href = "index.html"; 
    }
});

function switchTab(tabId, element) {
    // 1. Reset buttons
    document.querySelectorAll('.menu-item').forEach(item => item.classList.remove('active'));
    if(element) element.classList.add('active');

    // 2. Hide all sections securely
    document.querySelectorAll('.dash-section').forEach(section => {
        section.classList.remove('active');
        section.style.display = 'none'; 
    });

    // 3. Show target section
    const activeSection = document.getElementById(tabId);
    if(activeSection) {
        activeSection.classList.add('active');
        activeSection.style.display = 'block';
    }

    // 4. Set Title
    const titleEl = document.getElementById('pageTitle');
    if(titleEl) {
        titleEl.innerText = {
            'dashboard': 'My Dashboard',
            'pickups': 'Farm Pickups',
            'deliveries': 'Active Orders',
            'earnings': 'My Earnings',
            'profile': 'Profile Settings'
        }[tabId] || 'Dashboard';
    }

    if(tabId === 'dashboard' || tabId === 'deliveries' || tabId === 'earnings') {
        loadRiderTasks();
    }
}

function loadRiderTasks() {
    fetch('http://localhost:8080/api/orders/all')
    .then(res => res.json())
    .then(data => {
        const deliveriesDiv = document.getElementById('activeOrdersList');
        if(deliveriesDiv) deliveriesDiv.innerHTML = '';

        const myActiveTasks = data.filter(o => {
            let s = (o.status || "").toLowerCase();
            let bName = (o.deliveryBoyName || "").toLowerCase();
            let myName = (currentUser.fullName || "").toLowerCase();
            return s === "out for delivery" && bName.includes(myName.split(' ')[0]);
        });

        let completedDeliveries = data.filter(o => {
            let s = (o.status || "").toLowerCase();
            let bName = (o.deliveryBoyName || "").toLowerCase();
            let myName = (currentUser.fullName || "").toLowerCase();
            return bName.includes(myName.split(' ')[0]) && s === "delivered";
        });

        let cashCollected = 0;
        completedDeliveries.forEach(o => {
            if(o.orderItems && !o.orderItems.includes("UPI")) {
                cashCollected += o.totalAmount || 0;
            }
        });

        if(document.getElementById('dashActiveCount')) document.getElementById('dashActiveCount').innerText = myActiveTasks.length;
        if(document.getElementById('dashCompletedCount')) document.getElementById('dashCompletedCount').innerText = completedDeliveries.length;
        if(document.getElementById('dashEarnings')) document.getElementById('dashEarnings').innerText = `₹ ${cashCollected}`;
        if(document.getElementById('totalEarningsText')) document.getElementById('totalEarningsText').innerText = `Total Earnings: ₹ ${cashCollected}`;

        if(myActiveTasks.length === 0) {
            if(deliveriesDiv) {
                deliveriesDiv.innerHTML = `
                    <div class="form-card empty-state" style="text-align:center; padding: 40px;">
                        <i class="fa-solid fa-mug-hot" style="font-size:3rem; color:#cbd5e1; margin-bottom:15px;"></i>
                        <p style="color:#64748b; font-weight:bold;">No active deliveries assigned currently.</p>
                    </div>`;
            }
            return;
        }

        myActiveTasks.forEach(o => {
            let itemsString = o.orderItems ? o.orderItems : "Items not specified | 💰 Cash on Delivery";
            let parts = itemsString.split(" | ");
            let itemsOnly = parts[0];
            let paymentInfo = parts.length > 1 ? parts[1] : "💰 Cash on Delivery"; 

            if(deliveriesDiv) {
                deliveriesDiv.innerHTML += `
                    <div class="task-card" id="task_${o.id}">
                        <div class="task-header">
                            <span class="badge delivery-badge">DELIVERY</span>
                            <strong>Order #ORD-${o.id}</strong>
                        </div>
                        <div class="task-body">
                            <h3>Customer: ${o.customerName || 'Unknown'}</h3>
                            <p><i class="fa-solid fa-phone"></i> ${o.customerPhone || 'N/A'}</p>
                            <p><i class="fa-solid fa-box"></i> <strong>Items:</strong> ${itemsOnly}</p>
                            <div style="background:#fffbeb; border:1px solid #fde68a; padding:10px; border-radius:8px; margin-top:15px; font-weight:800; color:#d97706; display:flex; align-items:center; gap:8px;">
                                ${paymentInfo.includes("UPI") ? '<i class="fa-brands fa-google-pay" style="font-size:1.5rem;"></i>' : '<i class="fa-solid fa-money-bill-wave"></i>'} 
                                ${paymentInfo.includes("UPI") ? "Paid via UPI" : "Collect Cash: ₹ " + (o.totalAmount || 0)}
                            </div>
                        </div>
                        <div class="task-actions">
                            <button class="btn-map" onclick="openMap()"><i class="fa-solid fa-location-arrow"></i> Map</button>
                            <button class="btn-success" onclick="markDelivered(${o.id})"><i class="fa-solid fa-check-double"></i> Mark Delivered</button>
                        </div>
                    </div>
                `;
            }
        });
    })
    .catch(err => console.log("Server Error", err));
}

function markDelivered(orderId) {
    showPopup('info', 'Confirm Delivery', `Are you sure Order #${orderId} is delivered successfully?`, () => {
        fetch(`http://localhost:8080/api/orders/updateStatus/${orderId}?status=Delivered`, { method: 'PUT' })
        .then(res => {
            showToast('Delivery marked as completed.', 'success');
            const taskCard = document.getElementById(`task_${orderId}`);
            if(taskCard) taskCard.style.display = 'none';
            setTimeout(() => loadRiderTasks(), 1000); 
        })
        .catch(err => showPopup('error', 'Server Error', 'Could not update status.'));
    });
}

function updateProfile(e) {
    e.preventDefault();
    const updatedUser = {
        id: currentUser.id,
        role: currentUser.role,
        status: currentUser.status,
        fullName: document.getElementById('editName').value,
        phoneNumber: document.getElementById('editPhone').value,
        email: document.getElementById('editEmail').value,
        password: document.getElementById('editPassword').value
    };

    fetch(`http://localhost:8080/api/users/update/${currentUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedUser)
    })
    .then(res => {
        if(res.ok) {
            localStorage.setItem("loggedInUser", JSON.stringify(updatedUser));
            currentUser = updatedUser;
            if(document.getElementById('topGreeting')) document.getElementById('topGreeting').innerText = `Hello, ${currentUser.fullName.split(' ')[0]} 🛵`;
            showPopup('success', 'Profile Updated!', 'Your details have been updated.');
        } else {
            showPopup('error', 'Update Failed', 'Could not update your profile.');
        }
    })
    .catch(err => showPopup('error', 'Server Error', 'Check if Spring Boot is running.'));
}

// 🔄 Toggle Duty & Location Tracking Start/Stop (FIXED)
function toggleDuty(checkbox) {
    const text = document.getElementById('dutyText');
    if(checkbox.checked) {
        text.innerText = "Online";
        text.style.color = "#10b981";
        showToast('You are now Online.');
        startLocationTracking(); // Location tracking starts here
    } else {
        text.innerText = "Offline";
        text.style.color = "#ef4444";
        showToast('You are Offline.');
        stopLocationTracking(); // Location tracking stops here
    }
}

function openMap() { showPopup('info', 'Map', 'Opening Google Maps...'); }

function logout() { 
    stopLocationTracking(); // Logout aagum pothum tracking stop aaganum
    localStorage.removeItem("loggedInUser"); 
    window.location.href = "index.html"; 
}

function showToast(message, type = "success") {
    const container = document.getElementById('toastContainer');
    if(!container) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    let icon = type === "error" ? "fa-circle-xmark" : "fa-check-circle";
    toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span style="color:#1e293b;">${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 300); }, 3000);
}

function showPopup(type, title, message, onConfirm = null) {
    const popup = document.getElementById('customPopup');
    if(!popup) return;
    const icon = document.getElementById('popupIcon');
    const actionBox = document.getElementById('popupActionButtons');

    document.getElementById('popupTitle').innerText = title;
    document.getElementById('popupMessage').innerText = message;

    if (type === 'success') icon.innerHTML = '<i class="fa-solid fa-circle-check" style="color:#10b981;"></i>';
    else if (type === 'error') icon.innerHTML = '<i class="fa-solid fa-circle-xmark" style="color:#ef4444;"></i>';
    else icon.innerHTML = '<i class="fa-solid fa-info-circle" style="color:#f59e0b;"></i>';

    if (onConfirm) {
        actionBox.innerHTML = `
            <div style="display:flex; justify-content:center; margin-top:20px;">
                <button class="btn-yes" id="confirmYesBtn">Yes</button>
                <button class="btn-no" onclick="closePopup()">Cancel</button>
            </div>
        `;
        document.getElementById('confirmYesBtn').onclick = () => { closePopup(); onConfirm(); };
    } else {
        actionBox.innerHTML = `<button class="popup-btn" style="margin-top:20px;" onclick="closePopup()">OK</button>`;
    }
    popup.classList.add('show');
}

function closePopup() {
    const popup = document.getElementById('customPopup');
    if(popup) popup.classList.remove('show');
}

// ==========================================
// 📍 GPS LOCATION TRACKING SYSTEM (ADDED)
// ==========================================
let locationInterval;

function startLocationTracking() {
    if (!navigator.geolocation) {
        showToast("Unga browser-la GPS support illai!", "error");
        return;
    }

    console.log("GPS Tracking Started...");
    
    // Initial ah oru vaati location edukka
    updateLocationToBackend();

    // Ovvoru 10 seconds-kum update panna
    locationInterval = setInterval(() => {
        updateLocationToBackend();
    }, 10000); // 10000 ms = 10 seconds
}

function updateLocationToBackend() {
    navigator.geolocation.getCurrentPosition(
        (position) => {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;
            
            // Rider ID valid ah irukka nu check pannikalam
            if (!currentUser || !currentUser.id) return;
            
            const riderId = currentUser.id; 

            // Spring Boot API-ku location-a anuppu
            fetch(`http://localhost:8080/api/riders/updateLocation/${riderId}?lat=${lat}&lng=${lng}`, {
                method: 'PUT'
            })
            .then(res => {
                if(res.ok) {
                    console.log(`📍 Location Updated to Server: Lat ${lat}, Lng ${lng}`);
                }
            })
            .catch(err => console.error("Location update fail aayiduchu:", err));
        },
        (error) => {
            console.error("GPS Error:", error);
            if(error.code === 1) {
                showToast("Please 'Allow' Location Access in your browser!", "error");
            }
        },
        { enableHighAccuracy: true } // Exact-aana location kedaikka
    );
}

function stopLocationTracking() {
    if(locationInterval) {
        clearInterval(locationInterval);
    }
    console.log("GPS Tracking Stopped.");
}