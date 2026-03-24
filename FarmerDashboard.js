let currentUser = {}; // லாகின் பண்ண விவசாயி டேட்டாவை சேமிக்க

document.addEventListener('DOMContentLoaded', () => {
    const userStr = localStorage.getItem("loggedInUser");
    if(userStr) {
        currentUser = JSON.parse(userStr);
        
        // Topbar-ல் பெயர் மாற்றுவது
        document.getElementById('topGreeting').innerText = `Hello, ${currentUser.fullName} 👋`;
        document.getElementById('topAvatar').innerText = currentUser.fullName.charAt(0).toUpperCase();
        
        // Profile Form-ல் பழைய டேட்டாவை நிரப்புவது
        document.getElementById('editName').value = currentUser.fullName;
        document.getElementById('editPhone').value = currentUser.phoneNumber;
        document.getElementById('editEmail').value = currentUser.email;
        document.getElementById('editVillage').value = currentUser.village || "";
        document.getElementById('editFarm').value = currentUser.farmLocation || "";
        document.getElementById('editPassword').value = currentUser.password;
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
        'addProduct': 'Add New Harvest',
        'myProducts': 'My Listed Products',
        'salesHistory': 'My Sales & Earnings',
        'profile': 'Profile Settings'
    }[tabId];

    if(tabId === 'myProducts') fetchMyProducts();
}

// ==========================================
// 🚀 PROFILE UPDATE LOGIC (டேட்டாபேஸ் கனெக்‌ஷன்) 🚀
// ==========================================
function updateProfile(e) {
    e.preventDefault();

    const updatedUser = {
        id: currentUser.id,
        role: currentUser.role,
        status: currentUser.status,
        fullName: document.getElementById('editName').value,
        phoneNumber: document.getElementById('editPhone').value,
        email: document.getElementById('editEmail').value,
        village: document.getElementById('editVillage').value,
        farmLocation: document.getElementById('editFarm').value,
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
            
            document.getElementById('topGreeting').innerText = `Hello, ${currentUser.fullName} 👋`;
            document.getElementById('topAvatar').innerText = currentUser.fullName.charAt(0).toUpperCase();

            showPopup('success', 'Profile Updated!', 'Your details have been successfully saved in the database.');
        } else {
            showPopup('error', 'Update Failed', 'Could not update your profile.');
        }
    })
    .catch(err => showPopup('error', 'Server Error', 'Please check if Spring Boot is running.'));
}

// ==========================================
// 🚀 SUBMIT PRODUCT LOGIC 🚀
// ==========================================
function submitProduct(e) {
    e.preventDefault();
    
    const productData = {
        vegetableName: document.getElementById('vegName').value,
        quantity: document.getElementById('vegQty').value,
        farmerPrice: document.getElementById('vegPrice').value,
        farmerName: currentUser.fullName, 
        status: "Pending" 
    };

    fetch('http://localhost:8080/api/products/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData)
    })
    .then(res => res.json())
    .then(data => {
        showPopup('success', 'Harvest Added!', `${data.vegetableName} sent to Admin for Approval.`);
        document.getElementById('productForm').reset();
        switchTab('myProducts', document.querySelectorAll('.menu-item')[1]);
    })
    .catch(err => showPopup('error', 'Server Error', 'Please check if Spring Boot is running.'));
}

function fetchMyProducts() {
    fetch('http://localhost:8080/api/products/all')
    .then(res => res.json())
    .then(data => {
        const container = document.getElementById('productListContainer');
        container.innerHTML = '<h2 style="margin-bottom:20px;">My Inventory</h2>';

        const myItems = data.filter(p => p.farmerName === currentUser.fullName);

        if(myItems.length === 0) {
            container.innerHTML += `<div class="empty-state form-card"><h2>No Products Listed Yet!</h2></div>`;
            return;
        }

        myItems.forEach(p => {
            const isApproved = p.status === "Approved";
            const step2 = isApproved ? "active" : "";
            const step3 = isApproved ? "active" : ""; 

            const card = `
                <div class="product-card" style="background:white; padding:20px; border-radius:15px; margin-bottom:20px; border:1px solid var(--border-color); box-shadow:0 4px 10px rgba(0,0,0,0.02);">
                    <div class="product-header" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:15px;">
                        <span class="product-title" style="font-size:1.3rem; font-weight:800; color:var(--text-main);">${p.vegetableName} <span style="font-size:0.9rem; color:var(--text-muted);">(${p.quantity} KG)</span></span>
                        <span class="price-tag" style="color:var(--primary); font-weight:800; font-size:1.1rem;">Your Price: ₹${p.farmerPrice}/KG</span>
                    </div>
                    
                    <div class="tracking-container" style="display:flex; justify-content:space-between; margin-bottom:15px;">
                        <div style="text-align:center; color:#10b981;"><i class="fa-solid fa-file-export"></i><p style="font-size:0.8rem; font-weight:700;">Sent</p></div>
                        <div style="text-align:center; color:${step2 ? '#10b981' : '#cbd5e1'};"><i class="fa-solid fa-user-check"></i><p style="font-size:0.8rem; font-weight:700;">Approved</p></div>
                        <div style="text-align:center; color:${step3 ? '#10b981' : '#cbd5e1'};"><i class="fa-solid fa-truck-ramp-box"></i><p style="font-size:0.8rem; font-weight:700;">Pickup Ready</p></div>
                    </div>
                    ${isApproved ? `<div style="background:#f0fdf4; padding:15px; border-radius:10px; border:1px solid #bbf7d0; color:#166534; font-weight:700;">✅ Admin Approved! Ready for sale.</div>` : `<div style="background:#fffbeb; padding:15px; border-radius:10px; text-align:center; border:1px solid #fde68a; color:#d97706; font-weight:700;">⏳ Waiting for Admin Approval...</div>`}
                </div>`;
            container.innerHTML += card;
        });
    })
    .catch(err => {
        document.getElementById('productListContainer').innerHTML = `<h3 style="color:red; text-align:center;">Failed to connect!</h3>`;
    });
}

function logout() {
    localStorage.removeItem("loggedInUser");
    window.location.href = "index.html";
}

// ==========================================
// 🚀 POPUP UTILITY 🚀
// ==========================================
function showPopup(type, title, message) {
    const popup = document.getElementById('customPopup');
    const icon = document.getElementById('popupIcon');
    document.getElementById('popupTitle').innerText = title;
    document.getElementById('popupMessage').innerText = message;

    if (type === 'success') icon.innerHTML = '<i class="fa-solid fa-circle-check" style="color:#10b981;"></i>';
    else if (type === 'error') icon.innerHTML = '<i class="fa-solid fa-circle-xmark" style="color:#ef4444;"></i>';
    else icon.innerHTML = '<i class="fa-solid fa-circle-info" style="color:#3b82f6;"></i>';

    popup.classList.add('show');
}

function closePopup() {
    document.getElementById('customPopup').classList.remove('show');
}