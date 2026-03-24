let currentUser = {};

document.addEventListener('DOMContentLoaded', () => {
    const userStr = localStorage.getItem("loggedInUser");
    if(userStr) {
        currentUser = JSON.parse(userStr);
        
        document.getElementById('topGreeting').innerText = `Hello, ${currentUser.fullName} 🛵`;
        document.getElementById('topAvatar').innerText = currentUser.fullName.charAt(0).toUpperCase();
        
        // Personal Form Fill
        document.getElementById('editName').value = currentUser.fullName;
        document.getElementById('editPhone').value = currentUser.phoneNumber;
        document.getElementById('editEmail').value = currentUser.email;
        document.getElementById('editPassword').value = currentUser.password;

        // Vehicle Form Fill (Dummy Data for now)
        document.getElementById('editVehicle').value = "TN 01 AB 1234";
        document.getElementById('editLicense').value = "TN01 20120000123";

    } else {
        alert("Please login first!");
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
}

// 🚀 PROFILE UPDATE (Directly Updates DB)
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
            
            document.getElementById('topGreeting').innerText = `Hello, ${currentUser.fullName} 🛵`;
            document.getElementById('topAvatar').innerText = currentUser.fullName.charAt(0).toUpperCase();

            showPopup('success', 'Profile Updated!', 'Your personal details have been updated.');
        } else {
            showPopup('error', 'Update Failed', 'Could not update your profile.');
        }
    })
    .catch(err => showPopup('error', 'Server Error', 'Please check if Spring Boot is running.'));
}

// 🚀 VEHICLE UPDATE REQUEST (Requires Admin Approval - Mocked)
function requestVehicleUpdate(e) {
    e.preventDefault();
    
    const vNum = document.getElementById('editVehicle').value;
    const lNum = document.getElementById('editLicense').value;

    // In a real backend, this would hit an API like /api/delivery/request-vehicle-change
    // For now, we show the realistic UI flow:
    
    showPopup('info', 'Request Sent to Admin ⏳', `Vehicle change request for '${vNum}' has been successfully sent to the Admin. It will reflect here once approved.`);
    
    // Optional: Reset form or show a "Pending" text
    document.getElementById('editVehicle').value = "Pending Approval...";
}


// 🟢 Online / Offline Toggle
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

function openMap() {
    showPopup('info', 'Opening GPS Map...', 'Redirecting to Google Maps for live navigation.');
}

function markPickedUp(btn) {
    showPopup('success', 'Task Completed! ✅', 'Vegetables marked as Picked Up! Admin has been notified.');
    btn.innerHTML = '<i class="fa-solid fa-check-double"></i> Picked Up';
    btn.style.background = '#059669';
    btn.disabled = true;
    setTimeout(() => {
        btn.closest('.task-card').style.display = 'none';
        if(document.querySelectorAll('#pickups .task-card[style="display: none;"]').length === document.querySelectorAll('#pickups .task-card').length) {
            document.getElementById('pickups').innerHTML += `<p style="text-align:center; color:#94a3b8; margin-top:30px;">No pending pickups right now!</p>`;
        }
    }, 1500);
}

function markDelivered(btn) {
    showPopup('success', 'Delivery Successful! 🎉', 'Order Delivered and Cash Collected! Earnings updated.');
    btn.innerHTML = '<i class="fa-solid fa-check-double"></i> Done';
    btn.style.background = '#059669';
    btn.disabled = true;
    setTimeout(() => {
        btn.closest('.task-card').style.display = 'none';
    }, 1500);
}

function logout() {
    localStorage.removeItem("loggedInUser");
    window.location.href = "index.html";
}

// 🚀 POPUP UTILITY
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