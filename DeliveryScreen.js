let currentUser = {};

document.addEventListener('DOMContentLoaded', () => {
    const userStr = localStorage.getItem("loggedInUser");
    if(userStr) {
        currentUser = JSON.parse(userStr);
        
        // 🛡️ SECURITY CHECK 🛡️
        const userRole = currentUser.role ? currentUser.role.toLowerCase() : "";
        if(!userRole.includes('deliver') && !userRole.includes('rider')) {
            alert("Unauthorized Access! Only Delivery Partners allowed. Your current role is: " + currentUser.role);
            window.location.href = "index.html"; 
            return;
        }

        // Profile Setup
        document.getElementById('topGreeting').innerText = `Hello, ${currentUser.fullName.split(' ')[0]} 🛵`;
        document.getElementById('topAvatar').innerText = currentUser.fullName.charAt(0).toUpperCase();
        
        // Profile Autofill Form
        if(document.getElementById('editName')) document.getElementById('editName').value = currentUser.fullName;
        if(document.getElementById('editPhone')) document.getElementById('editPhone').value = currentUser.phoneNumber || "";
        if(document.getElementById('editEmail')) document.getElementById('editEmail').value = currentUser.email || "";
        if(document.getElementById('editPassword')) document.getElementById('editPassword').value = currentUser.password || "";

        // 🌟 டேட்டாபேஸில் இருந்து நிஜ ஆர்டர்களை லோட் செய்ய 🌟
        loadRiderTasks();

    } else {
        window.location.href = "index.html"; 
    }
});

function switchTab(tabId, element) {
    document.querySelectorAll('.menu-item').forEach(item => item.classList.remove('active'));
    element.classList.add('active');

    document.querySelectorAll('.dash-section').forEach(section => section.classList.remove('active'));
    document.getElementById(tabId).classList.add('active');

    document.getElementById('pageTitle').innerText = {
        'dashboard': 'My Dashboard',
        'pickups': 'Farm Pickups',
        'deliveries': 'Customer Deliveries',
        'earnings': 'My Earnings',
        'profile': 'Profile Settings'
    }[tabId];

    if(tabId === 'dashboard' || tabId === 'pickups' || tabId === 'deliveries' || tabId === 'earnings') {
        loadRiderTasks();
    }
}

// ==============================================================
// 🚀 1. LOAD TASKS FROM SPRING BOOT (UBER EATS LOGIC)
// ==============================================================
function loadRiderTasks() {
    fetch('http://localhost:8080/api/orders/all')
    .then(res => res.json())
    .then(data => {
        const pickupsDiv = document.getElementById('pickups');
        const deliveriesDiv = document.getElementById('deliveries');
        
        pickupsDiv.innerHTML = `<h2 style="margin-bottom:20px; color:#1e293b;">Tasks: New Orders Available 👨‍🌾</h2>`;
        deliveriesDiv.innerHTML = `<h2 style="margin-bottom:20px; color:#1e293b;">Tasks: Deliver to Customers 🛒</h2>`;

        // 💡 MAGIC LOGIC: Pending ஆர்டர்ஸ் எல்லாம் Pickups-ல காட்டும்! (Case Insensitive)
        const myActiveTasks = data.filter(o => {
            let s = (o.status || "").toLowerCase();
            let bName = (o.deliveryBoyName || "").toLowerCase();
            let myName = (currentUser.fullName || "").toLowerCase();
            
            return s === "pending" || s === "packed" || 
                   (s === "out for delivery" && bName === myName);
        });

        // டெலிவரி பாய் முடிச்ச ஆர்டர் கவுண்ட்
        let completedCount = data.filter(o => {
            let s = (o.status || "").toLowerCase();
            let bName = (o.deliveryBoyName || "").toLowerCase();
            let myName = (currentUser.fullName || "").toLowerCase();
            return bName === myName && s === "delivered";
        }).length;

        // Dashboard Stats Update
        document.querySelector('.stats-grid .stat-card:nth-child(1) h3').innerText = myActiveTasks.length;
        document.querySelector('.stats-grid .stat-card:nth-child(2) h3').innerText = completedCount;
        document.querySelector('.stats-grid .stat-card:nth-child(3) h3').innerText = `₹ ${completedCount * 40}`;
        const earningsHeader = document.querySelector('#earnings h2');
        if(earningsHeader) earningsHeader.innerText = `Total Earnings: ₹ ${completedCount * 40}`;

        if(myActiveTasks.length === 0) {
            pickupsDiv.innerHTML += `<p style="text-align:center; color:#94a3b8; margin-top:30px;">No pending pickups right now!</p>`;
            deliveriesDiv.innerHTML += `<p style="text-align:center; color:#94a3b8; margin-top:30px;">No pending deliveries right now!</p>`;
            return;
        }

        // டேட்டாபேஸ் ஆர்டர்ஸ்களை UI-ல் காட்டுறோம்
        myActiveTasks.forEach(o => {
            let s = (o.status || "").toLowerCase();

            if(s === "pending" || s === "packed") {
                pickupsDiv.innerHTML += `
                    <div class="task-card" id="task_${o.id}">
                        <div class="task-header">
                            <span class="badge pickup-badge">NEW ORDER</span>
                            <strong>Order #ORD-${o.id}</strong>
                        </div>
                        <div class="task-body">
                            <h3>Ready to Pickup</h3>
                            <p><i class="fa-solid fa-box"></i> <strong>Items:</strong> ${o.orderItems}</p>
                            <p><i class="fa-solid fa-indian-rupee-sign"></i> <strong>Bill:</strong> ₹${o.totalAmount}</p>
                        </div>
                        <div class="task-actions">
                            <button class="btn-success" onclick="acceptAndPickup(${o.id})"><i class="fa-solid fa-motorcycle"></i> Accept & Pick Up</button>
                        </div>
                    </div>
                `;
            } else if(s === "out for delivery") {
                deliveriesDiv.innerHTML += `
                    <div class="task-card" id="task_${o.id}">
                        <div class="task-header">
                            <span class="badge delivery-badge">DELIVERY</span>
                            <strong>Order #ORD-${o.id}</strong>
                        </div>
                        <div class="task-body">
                            <h3>Customer: ${o.customerName}</h3>
                            <p><i class="fa-solid fa-location-dot" style="color:#ef4444;"></i> ${o.deliveryAddress}</p>
                            <p><i class="fa-solid fa-phone"></i> ${o.customerPhone || 'N/A'}</p>
                            <p style="margin-top:10px;"><strong style="color:#10b981;">Collect Cash: ₹ ${o.totalAmount}</strong></p>
                        </div>
                        <div class="task-actions">
                            <button class="btn-map" onclick="openMap('${o.deliveryAddress}')"><i class="fa-solid fa-location-arrow"></i> Map</button>
                            <button class="btn-success" onclick="markDelivered(${o.id})"><i class="fa-solid fa-check-double"></i> Mark Delivered</button>
                        </div>
                    </div>
                `;
            }
        });
    })
    .catch(err => {
        console.log("Server Offline!");
        document.getElementById('pickups').innerHTML += `<p style="text-align:center; color:#ef4444;">Server Offline / DB Error!</p>`;
    });
}

// ==============================================================
// 🚀 2. ACCEPT & ASSIGN ORDER TO THIS RIDER
// ==============================================================
function acceptAndPickup(orderId) {
    const boyName = currentUser.fullName;
    const boyPhone = currentUser.phoneNumber || "0000000000";

    fetch(`http://localhost:8080/api/orders/assign/${orderId}?boyName=${boyName}&boyPhone=${boyPhone}`, { method: 'PUT' })
    .then(res => {
        if(res.ok) {
            showPopup('success', 'Order Accepted! ✅', 'Order assigned to you! Moving to Deliveries tab.');
            document.getElementById(`task_${orderId}`).style.display = 'none';
            
            // 1.5 செகண்ட் கழித்து ஆட்டோமேட்டிக்கா Delivery டேப்க்கு மாறும்
            setTimeout(() => {
                loadRiderTasks();
                switchTab('deliveries', document.querySelectorAll('.menu-item')[2]);
            }, 1500);
        } else {
            showPopup('error', 'Error', 'Could not accept order. Someone else might have taken it!');
        }
    })
    .catch(err => showPopup('error', 'Server Error', 'Spring Boot is not running!'));
}

// ==============================================================
// 🚀 3. MARK ORDER AS DELIVERED
// ==============================================================
function markDelivered(orderId) {
    fetch(`http://localhost:8080/api/orders/deliver/${orderId}`, { method: 'PUT' })
    .then(res => {
        if(res.ok) {
            showPopup('success', 'Delivery Successful! 🎉', 'Order Delivered and Cash Collected! Earnings updated.');
            const taskCard = document.getElementById(`task_${orderId}`);
            if(taskCard) taskCard.style.display = 'none';
            setTimeout(() => loadRiderTasks(), 1500); 
        } else {
            showPopup('error', 'Error', 'Failed to update delivery status in Database.');
        }
    })
    .catch(err => showPopup('error', 'Server Error', 'Spring Boot is not running!'));
}

// ==============================================================
// 🚀 4. UPDATE PROFILE
// ==============================================================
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
            document.getElementById('topGreeting').innerText = `Hello, ${currentUser.fullName.split(' ')[0]} 🛵`;
            document.getElementById('topAvatar').innerText = currentUser.fullName.charAt(0).toUpperCase();
            showPopup('success', 'Profile Updated!', 'Your personal details have been updated in Database.');
        } else {
            showPopup('error', 'Update Failed', 'Could not update your profile.');
        }
    })
    .catch(err => showPopup('error', 'Server Error', 'Please check if Spring Boot is running.'));
}

// UI Helpers
function requestVehicleUpdate(e) {
    e.preventDefault();
    const vNum = document.getElementById('editVehicle').value;
    showPopup('info', 'Request Sent to Admin ⏳', `Vehicle change request for '${vNum}' has been successfully sent to the Admin.`);
    document.getElementById('editVehicle').value = "Pending Approval...";
}

function toggleDuty(checkbox) {
    const text = document.getElementById('dutyText');
    if(checkbox.checked) {
        text.innerText = "Online";
        text.style.color = "#10b981";
        showPopup('info', 'Status Changed', 'You are now Online and visible to Admin for new orders.');
    } else {
        text.innerText = "Offline";
        text.style.color = "#ef4444";
        showPopup('info', 'Status Changed', 'You are Offline. You will not receive new orders.');
    }
}

function openMap(address) {
    if(!address || address === 'undefined') {
        showPopup('info', 'Opening GPS Map...', 'Redirecting to Google Maps for live navigation.');
        return;
    }
    const mapUrl = `http://googleusercontent.com/maps.google.com/3{encodeURIComponent(address)}`;
    window.open(mapUrl, '_blank');
}

function logout() {
    localStorage.removeItem("loggedInUser");
    window.location.href = "index.html";
}

function showPopup(type, title, message) {
    const popup = document.getElementById('customPopup');
    const icon = document.getElementById('popupIcon');
    document.getElementById('popupTitle').innerText = title;
    document.getElementById('popupMessage').innerText = message;

    if (type === 'success') icon.innerHTML = '<i class="fa-solid fa-circle-check" style="color:#10b981;"></i>';
    else if (type === 'error') icon.innerHTML = '<i class="fa-solid fa-circle-xmark" style="color:#ef4444;"></i>';
    else icon.innerHTML = '<i class="fa-solid fa-info-circle" style="color:#f59e0b;"></i>';

    popup.classList.add('show');
}

function closePopup() {
    document.getElementById('customPopup').classList.remove('show');
}