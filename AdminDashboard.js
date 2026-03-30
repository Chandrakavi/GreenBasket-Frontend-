document.addEventListener('DOMContentLoaded', () => {
    loadPendingApprovals();
    loadAllProducts(); 
    loadAllOrders();
    loadAllUsers();

    let savedFee = localStorage.getItem("adminDeliveryFee");
    if(savedFee) {
        document.getElementById('adminDeliveryFeeInput').value = savedFee;
    }
});

let adminMap = null; 
let mapInterval = null; 
let riderMarkers = {}; 
let bikeIcon = null;

function switchTab(tabId, element) {
    document.querySelectorAll('.menu-btn').forEach(btn => btn.classList.remove('active'));
    element.classList.add('active');

    document.querySelectorAll('.admin-section').forEach(section => section.classList.remove('active'));
    document.getElementById(tabId).classList.add('active');

    const titles = {
        'dashboard': 'Dashboard Overview',
        'approvals': 'Pending Approvals',
        'products': 'Product Management',
        'orders': 'Live Order Dispatch', 
        'delivery': 'Live Tracking Map',
        'users': 'User Management',
        'reports': 'Business Reports',
        'settings': 'App Settings'
    };
    document.getElementById('pageTitle').innerText = titles[tabId];

    if(tabId === 'approvals') loadPendingApprovals();
    else if (tabId === 'products') loadAllProducts(); 
    else if (tabId === 'orders') loadAllOrders();
    else if (tabId === 'users') loadAllUsers();
    else if (tabId === 'delivery') {
        setTimeout(() => {
            initLiveMap();
            fetchRiderLocations(); 
            if(mapInterval) clearInterval(mapInterval); 
            mapInterval = setInterval(fetchRiderLocations, 5000); 
        }, 300); 
    } else {
        if(mapInterval) clearInterval(mapInterval);
    }
}

// ==============================================================
// 🗺️ REAL-TIME MAP TRACKING & RIDER DETAILS LOGIC
// ==============================================================
function initLiveMap() {
    if (adminMap !== null) {
        adminMap.invalidateSize(); 
        return;
    }

    adminMap = L.map('liveMap').setView([13.0827, 80.2707], 12); 

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© GreenBasket Tracking System'
    }).addTo(adminMap);

    bikeIcon = L.icon({
        iconUrl: 'https://cdn-icons-png.flaticon.com/512/1986/1986937.png', 
        iconSize: [45, 45], 
        iconAnchor: [22, 45], 
        popupAnchor: [0, -40] 
    });
}

function fetchRiderLocations() {
    const riderListContainer = document.getElementById('riderListContainer');

    fetch('http://localhost:8080/api/riders/active')
    .then(res => res.json())
    .then(activeRiders => {
        riderListContainer.innerHTML = ''; 

        if(activeRiders.length === 0) {
            riderListContainer.innerHTML = '<p style="text-align:center; color:#ef4444; font-weight:bold; margin-top:20px;">No Riders currently Active.</p>';
            return;
        }

        activeRiders.forEach(rider => {
            if(riderMarkers[rider.id]) {
                riderMarkers[rider.id].setLatLng([rider.lat, rider.lng]);
            } else {
                let marker = L.marker([rider.lat, rider.lng], {icon: bikeIcon}).addTo(adminMap);
                marker.bindPopup(`<b>${rider.name}</b><br>Order: ${rider.orderId ? '#ORD-'+rider.orderId : 'Waiting'}<br>Status: ${rider.status}`);
                riderMarkers[rider.id] = marker;
            }

            riderListContainer.innerHTML += `
                <div style="background: white; border: 1px solid #cbd5e1; border-radius: 12px; padding: 15px; margin-bottom: 15px; box-shadow: 0 4px 6px rgba(0,0,0,0.02); transition: 0.3s;" onmouseover="this.style.borderColor='#10b981'" onmouseout="this.style.borderColor='#cbd5e1'">
                    <div style="display:flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                        <strong style="font-size: 1.1rem; color: #1e293b;">${rider.name}</strong>
                        <span style="background: #dbeafe; color: #3b82f6; padding: 4px 8px; border-radius: 6px; font-size: 0.75rem; font-weight: 800;">${rider.orderId ? '#ORD-'+rider.orderId : 'Idle'}</span>
                    </div>
                    <p style="margin: 5px 0; font-size: 0.9rem; color: #475569;"><i class="fa-solid fa-phone" style="width: 20px; color: #94a3b8;"></i> ${rider.phone || 'N/A'}</p>
                    <p style="margin: 5px 0; font-size: 0.9rem; color: #d97706; font-weight: 700;"><i class="fa-solid fa-motorcycle" style="width: 20px;"></i> ${rider.status}</p>
                    
                    <button onclick="focusRider(${rider.lat}, ${rider.lng})" style="margin-top: 12px; width: 100%; padding: 10px; background: #f1f5f9; border: 1px solid #e2e8f0; border-radius: 8px; font-weight: 700; cursor: pointer; color: #0f172a; transition: 0.3s;" onmouseover="this.style.background='#e2e8f0'" onmouseout="this.style.background='#f1f5f9'">
                        <i class="fa-solid fa-crosshairs" style="color: #10b981;"></i> Locate on Map
                    </button>
                </div>
            `;
        });
    })
    .catch(err => {
        console.log("Map Error:", err);
    });
}

function focusRider(lat, lng) {
    adminMap.setView([lat, lng], 16, { animate: true, duration: 1 });
}

// ==============================================================
// 👨‍🌾 1. USER APPROVAL LOGIC 
// ==============================================================
function loadPendingApprovals() {
    fetch('http://localhost:8080/api/users/pending')
    .then(res => res.json())
    .then(data => {
        const tableBody = document.getElementById('pendingTableBody');
        tableBody.innerHTML = '';
        if (data.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:#94a3b8;">No pending approvals right now! 🎉</td></tr>`;
            document.getElementById('pendingBadge').innerText = '0';
            return;
        }
        document.getElementById('pendingBadge').innerText = data.length;
        data.forEach(user => {
            tableBody.innerHTML += `
                <tr>
                    <td><strong>${user.fullName}</strong></td>
                    <td><span class="role-badge" style="background:#e0e7ff; color:#4f46e5;">${user.role.toUpperCase()}</span></td>
                    <td>${user.phoneNumber}</td>
                    <td><span class="status pending">${user.status}</span></td>
                    <td>
                        <button class="btn-approve" onclick="approveUser(${user.id})"><i class="fa-solid fa-check"></i> Approve</button> 
                        <button class="btn-reject" onclick="rejectUser(${user.id})"><i class="fa-solid fa-xmark"></i> Reject</button>
                    </td>
                </tr>
            `;
        });
    })
    .catch(err => {
        document.getElementById('pendingTableBody').innerHTML = `<tr><td colspan="5" style="text-align:center; color:#ef4444;">Server Offline.</td></tr>`;
    });
}

function approveUser(userId) {
    showAdminPopup('info', 'Confirm Approval', 'Are you sure you want to approve this user?', () => {
        fetch(`http://localhost:8080/api/users/approve/${userId}`, { method: 'PUT' })
        .then(res => {
            if(res.ok) {
                showAdminPopup('success', 'User Approved!', 'They can now login to the system.');
                loadPendingApprovals(); 
            } else showAdminPopup('error', 'Failed!', 'Something went wrong.');
        });
    });
}

function rejectUser(userId) {
    showAdminPopup('error', 'Confirm Rejection', 'Are you sure you want to reject this user?', () => {
        showAdminPopup('success', 'User Rejected!', 'User has been removed.');
    });
}

// ==============================================================
// 🍅 2. PRODUCT MANAGEMENT LOGIC 
// ==============================================================
function loadAllProducts() {
    fetch('http://localhost:8080/api/products/all')
    .then(res => res.json())
    .then(data => {
        const tableBody = document.getElementById('productsTableBody');
        tableBody.innerHTML = '';
        if (data.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:#94a3b8;">No products added by farmers yet.</td></tr>`;
            return;
        }
        data.forEach(product => {
            let statusHtml = product.status === 'Approved' ? `<span class="status active">Approved</span>` : `<span class="status pending">Pending</span>`;
            
            let payMode = product.paymentMode || "Cash";
            let payDetails = product.paymentDetails || "Cash on Pickup";

            let actionButtons = product.status === 'Pending' 
                ? `<button class="btn-approve" onclick="approveFarmProduct(${product.id})"><i class="fa-solid fa-check"></i></button> <button class="btn-reject" onclick="deleteProduct(${product.id})"><i class="fa-solid fa-trash"></i></button>`
                : `<button class="btn-view" onclick="viewProduct('${product.vegetableName}', ${product.price}, ${product.quantity}, '${product.farmerName}', '${payMode}', '${payDetails}')">View</button> <button class="btn-reject" onclick="deleteProduct(${product.id})"><i class="fa-solid fa-trash"></i></button>`;

            tableBody.innerHTML += `
                <tr>
                    <td>
                        <div style="display:flex; align-items:center; gap:10px;">
                            ${product.imageUrl ? `<img src="${product.imageUrl}" style="width:40px; height:40px; border-radius:8px; object-fit:cover;">` : `<div style="width:40px; height:40px; border-radius:8px; background:#e2e8f0; display:flex; align-items:center; justify-content:center;">🥦</div>`}
                            <strong>${product.vegetableName}</strong>
                        </div>
                    </td>
                    <td>₹ ${product.price}</td>
                    <td><span style="color:#10b981; font-weight:700;">${product.quantity || 100} KG</span></td>
                    <td>${product.farmerName}</td>
                    <td>${statusHtml}</td>
                    <td>${actionButtons}</td>
                </tr>
            `;
        });
    });
}

function approveFarmProduct(productId) {
    showAdminPopup('info', 'Approve Product', 'Are you sure you want to approve this product?', () => {
        fetch(`http://localhost:8080/api/products/update/${productId}`, { 
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: "Approved" })
        })
        .then(res => {
            if(res.ok) {
                showAdminPopup('success', 'Product Live!', 'The product is now available for customers.');
                loadAllProducts(); 
            }
        });
    });
}

function viewProduct(name, price, stock, farmer, payMode, payDetails) {
    showAdminPopup('info', '🥦 Product & Payment Info', 
        `Name: ${name} \nPrice: ₹${price} / KG \nStock: ${stock} KG \nFarmer: ${farmer} \n\n💰 Payment Asked: ${payMode}\nDetails: ${payDetails}`
    );
}

function deleteProduct(productId) {
    showAdminPopup('error', 'Delete Product', '⚠️ Are you sure you want to DELETE this product?', () => {
        fetch(`http://localhost:8080/api/products/delete/${productId}`, { method: 'DELETE' })
        .then(res => {
            if(res.ok) {
                showAdminPopup('success', 'Deleted!', 'Product removed.');
                loadAllProducts(); 
            }
        });
    });
}

// ==============================================================
// ☁️ CLOUD IMAGE UPLOAD & ADD PRODUCT LOGIC (NEW)
// ==============================================================
async function uploadImageAndSaveProduct() {
    const vegName = document.getElementById('newVegName').value;
    const vegPrice = document.getElementById('newVegPrice').value;
    const fileInput = document.getElementById('vegImage');
    const file = fileInput.files[0];
    const btn = document.getElementById('uploadBtn');

    if (!vegName || !vegPrice) {
        showAdminPopup('error', 'Missing Details', 'Please enter Vegetable Name and Price!');
        return;
    }

    if (!file) {
        showAdminPopup('error', 'Missing Photo', 'Please select a Vegetable Photo to upload!');
        return;
    }

    // 🔴 INGA UNGA COPIED API KEY-A PASTE PANNUNGA 👇
    const IMGBB_API_KEY = "635d1e738c90fc93dd08c3a8b83ea844";

    const formData = new FormData();
    formData.append('image', file);

    // Button loading animation
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Uploading...';
    btn.disabled = true;

    try {
        // Uploading to ImgBB Cloud
        const response = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (data.success) {
            const cloudImageUrl = data.data.display_url;
            console.log("Cloud Upload Success: ", cloudImageUrl);
            
            // Photo save aana udane DB-ku anuppurom
            saveProductToDatabase(vegName, vegPrice, cloudImageUrl);
        } else {
            showAdminPopup('error', 'Upload Failed', 'Image upload failed! Check API Key.');
            resetUploadBtn();
        }
    } catch (error) {
        console.error("Cloud Error:", error);
        showAdminPopup('error', 'Network Error', 'Internet issue! Cannot upload photo.');
        resetUploadBtn();
    }
}

function saveProductToDatabase(name, price, imageUrl) {
    let currentAdmin = JSON.parse(localStorage.getItem("loggedInUser")) || {};
    
    const productData = {
        vegetableName: name,
        price: parseFloat(price),
        imageUrl: imageUrl, 
        status: "Approved", 
        farmerName: currentAdmin.fullName || "Admin",
        quantity: 100 // Default stock value
    };

    fetch('http://localhost:8080/api/products/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData)
    })
    .then(res => {
        if(res.ok) {
            showAdminPopup('success', 'Product Added! 🎉', 'Product Successfully added with Cloud Image!', () => {
                // Form clear pandrom
                document.getElementById('newVegName').value = "";
                document.getElementById('newVegPrice').value = "";
                document.getElementById('vegImage').value = "";
                resetUploadBtn();
                
                // Table-a refresh pandrom
                loadAllProducts(); 
            });
        } else {
            showAdminPopup('error', 'Backend Error', 'Failed to save product in Backend API!');
            resetUploadBtn();
        }
    })
    .catch(err => {
        showAdminPopup('error', 'Server Error', 'Server error connecting to database!');
        resetUploadBtn();
    });
}

function resetUploadBtn() {
    const btn = document.getElementById('uploadBtn');
    if(btn) {
        btn.innerHTML = '<i class="fa-solid fa-cloud-arrow-up"></i> Save Product';
        btn.disabled = false;
    }
}

// ==============================================================
// 📦 3. SWIGGY STYLE AUTO DISPATCH LOGIC 
// ==============================================================
function loadAllOrders() {
    fetch('http://localhost:8080/api/orders/all')
    .then(res => res.json())
    .then(data => {
        const tbody = document.getElementById('ordersTableBody');
        tbody.innerHTML = '';
        
        const dashCount = document.getElementById('dashOrderCount');
        if(dashCount) dashCount.innerText = data.length;

        if(data.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;">No orders placed yet.</td></tr>`;
            return;
        }

        data.forEach(o => {
            let statClass = 'pending';
            let statText = o.status;
            
            if(o.status === 'Packed') { statClass = 'active'; statText = 'Ready to Dispatch'; }
            else if(o.status === 'Out for Delivery') { statClass = 'active'; statText = 'On the Way'; }
            else if(o.status === 'Delivered') { statClass = 'active'; statText = 'Delivered'; }

            let statusBadge = `<span class="status ${statClass}">${statText}</span>`;

            let actionBtn = '';
            
            if(o.status === 'Pending') {
                actionBtn = `<button class="btn-approve" onclick="markOrderPacked(${o.id})"><i class="fa-solid fa-box"></i> Mark as Packed</button>`;
            } 
            else if(o.status === 'Packed') {
                actionBtn = `
                    <button class="btn-approve" style="background:#3b82f6; width: 100%; box-shadow: 0 4px 10px rgba(59, 130, 246, 0.3);" onclick="autoAssignRider(${o.id})">
                        <i class="fa-solid fa-bolt"></i> Auto Dispatch
                    </button>`;
            } 
            else if(o.status === 'Out for Delivery') {
                actionBtn = `
                    <div style="display:flex; flex-direction:column; gap:5px;">
                        <span style="font-size:0.85rem; color:#64748b; font-weight:700;"><i class="fa-solid fa-motorcycle"></i> ${o.deliveryBoyName || 'Rider Assigned'}</span>
                        <button class="btn-view" style="color:#3b82f6; border-color:#3b82f6; padding: 6px 10px; font-size:0.8rem;" onclick="switchTab('delivery', document.querySelectorAll('.menu-btn')[4])"><i class="fa-solid fa-crosshairs"></i> Track</button>
                    </div>`;
            } 
            else if(o.status === 'Delivered') {
                actionBtn = `<span style="color:#10b981; font-weight:800; font-size:0.9rem;"><i class="fa-solid fa-check-double"></i> Completed</span>`;
            }

            tbody.innerHTML += `
                <tr>
                    <td><strong style="color:var(--primary);">#ORD-${o.id}</strong></td>
                    <td>${o.customerName}<br><span style="font-size:0.8rem; color:var(--text-muted);">${o.customerPhone}</span></td>
                    <td style="font-size:0.85rem;">${o.orderItems}</td>
                    <td>${statusBadge}</td>
                    <td>${actionBtn}</td>
                </tr>
            `;
        });
    })
    .catch(err => console.log("No orders found or Server Error"));
}

function markOrderPacked(orderId) {
    showAdminPopup('info', 'Packing Order...', 'Is this order fully packed?', () => {
        fetch(`http://localhost:8080/api/orders/updateStatus/${orderId}?status=Packed`, { method: 'PUT' })
        .then(res => {
            showAdminPopup('success', 'Order Packed! 📦', `Order #${orderId} is packed! Click Auto Dispatch next.`);
            loadAllOrders(); 
        })
        .catch(err => {
            showAdminPopup('error', 'Server Error', 'Could not update status.');
        });
    });
}

function autoAssignRider(orderId) {
    showAdminPopup('info', 'Finding Rider...', `System is finding the nearest free rider...`, () => {
        fetch(`http://localhost:8080/api/orders/autoDispatch/${orderId}`, { method: 'PUT' })
        .then(res => {
            if(!res.ok) throw new Error("Server Failed");
            return res.text();
        }) 
        .then(assignedRider => {
            showAdminPopup('success', 'Dispatched! 🛵', `System automatically assigned Order #${orderId} to ${assignedRider}.`);
            loadAllOrders(); 
        })
        .catch(err => {
            showAdminPopup('error', 'Server Error', 'Make sure Spring Boot backend is updated with Auto Dispatch API.');
        });
    });
}

// ==============================================================
// 👥 4. USER MANAGEMENT & SETTINGS
// ==============================================================
function loadAllUsers() {
    fetch('http://localhost:8080/api/users/all')
    .then(res => res.json())
    .then(data => {
        const tbody = document.getElementById('usersTableBody');
        tbody.innerHTML = '';
        if(data.length === 0) return;
        data.forEach(u => {
            let roleColor = u.role.toLowerCase() === 'farmer' ? '#e0e7ff; color:#4f46e5;' : 
                           (u.role.toLowerCase() === 'delivery' ? '#fef3c7; color:#d97706;' : '#dcfce7; color:#16a34a;');
            let statClass = u.status === 'Active' || u.status === 'Approved' ? 'active' : 'pending';

            tbody.innerHTML += `
                <tr>
                    <td><strong>${u.fullName}</strong></td>
                    <td><span class="role-badge" style="background:${roleColor}">${u.role.toUpperCase()}</span></td>
                    <td>${u.phoneNumber}</td>
                    <td><span class="status ${statClass}">${u.status}</span></td>
                    <td>
                        <button class="btn-warning" onclick="showAdminPopup('info', 'Blocked', 'User ${u.fullName} blocked.')">Block</button> 
                    </td>
                </tr>
            `;
        });
    });
}

function saveAdminSettings() {
    const newFee = document.getElementById('adminDeliveryFeeInput').value;
    if(!newFee || newFee < 0) {
        showAdminPopup('error', 'Invalid Input', 'Please enter a valid delivery fee amount.');
        return;
    }
    localStorage.setItem("adminDeliveryFee", newFee);
    showAdminPopup('success', 'Settings Saved!', `Delivery charge updated to ₹${newFee}.`);
}

// ==============================================================
// 🛠️ POPUP HELPER FUNCTIONS
// ==============================================================
function showAdminPopup(type, title, message, onConfirm = null) {
    const popup = document.getElementById('adminPopup');
    const icon = document.getElementById('popupIcon');
    const actionBox = document.getElementById('popupActionButtons');

    document.getElementById('popupTitle').innerText = title;
    document.getElementById('popupMessage').innerText = message;

    if (type === 'success') icon.innerHTML = '<i class="fa-solid fa-circle-check" style="color:#10b981;"></i>';
    else if (type === 'error') icon.innerHTML = '<i class="fa-solid fa-circle-xmark" style="color:#ef4444;"></i>';
    else icon.innerHTML = '<i class="fa-solid fa-circle-info" style="color:#3b82f6;"></i>';

    if (onConfirm) {
        actionBox.innerHTML = `
            <div class="confirm-btn-group" style="display:flex; gap:10px; margin-top:20px; justify-content:center;">
                <button class="btn-yes" id="confirmYesBtn" style="padding:10px 20px; background:#10b981; color:white; border:none; border-radius:8px; cursor:pointer;">Yes, do it</button>
                <button class="btn-no" onclick="closeAdminPopup()" style="padding:10px 20px; background:#ef4444; color:white; border:none; border-radius:8px; cursor:pointer;">Cancel</button>
            </div>
        `;
        document.getElementById('confirmYesBtn').onclick = () => {
            closeAdminPopup();
            onConfirm(); 
        };
    } else {
        actionBox.innerHTML = `<button class="popup-btn" style="margin-top:20px; padding:10px 30px;" onclick="closeAdminPopup()">OK</button>`;
    }
    popup.classList.add('show');
}

function closeAdminPopup() {
    document.getElementById('adminPopup').classList.remove('show');
}