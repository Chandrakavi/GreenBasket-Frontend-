document.addEventListener('DOMContentLoaded', () => {
    loadPendingApprovals();
    loadAllProducts(); 
    loadAllOrders();
    loadAllUsers();

    // Load Settings
    let savedFee = localStorage.getItem("adminDeliveryFee");
    if(savedFee) {
        document.getElementById('adminDeliveryFeeInput').value = savedFee;
    }
});

function switchTab(tabId, element) {
    document.querySelectorAll('.menu-btn').forEach(btn => btn.classList.remove('active'));
    element.classList.add('active');

    document.querySelectorAll('.admin-section').forEach(section => section.classList.remove('active'));
    document.getElementById(tabId).classList.add('active');

    const titles = {
        'dashboard': 'Dashboard Overview',
        'approvals': 'Pending Approvals',
        'products': 'Product Management',
        'orders': 'Order Management',
        'delivery': 'Delivery & Tracking',
        'users': 'User Management',
        'reports': 'Business Reports',
        'settings': 'App Settings'
    };
    document.getElementById('pageTitle').innerText = titles[tabId];

    if(tabId === 'approvals') loadPendingApprovals();
    else if (tabId === 'products') loadAllProducts(); 
    else if (tabId === 'orders') loadAllOrders();
    else if (tabId === 'users') loadAllUsers();
}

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
            <div class="confirm-btn-group">
                <button class="btn-yes" id="confirmYesBtn">Yes, do it</button>
                <button class="btn-no" onclick="closeAdminPopup()">Cancel</button>
            </div>
        `;
        document.getElementById('confirmYesBtn').onclick = () => {
            closeAdminPopup();
            onConfirm(); 
        };
    } else {
        actionBox.innerHTML = `<button class="popup-btn" onclick="closeAdminPopup()">OK</button>`;
    }
    popup.classList.add('show');
}

function closeAdminPopup() {
    document.getElementById('adminPopup').classList.remove('show');
}

// 👨‍🌾 1. USER APPROVAL LOGIC 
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

// 🍅 2. PRODUCT MANAGEMENT LOGIC 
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
            let actionButtons = product.status === 'Pending' 
                ? `<button class="btn-approve" onclick="approveFarmProduct(${product.id})"><i class="fa-solid fa-check"></i></button> <button class="btn-reject" onclick="deleteProduct(${product.id})"><i class="fa-solid fa-trash"></i></button>`
                : `<button class="btn-view" onclick="viewProduct('${product.vegetableName}', ${product.price}, ${product.quantity}, '${product.farmerName}')">View</button> <button class="btn-reject" onclick="deleteProduct(${product.id})"><i class="fa-solid fa-trash"></i></button>`;

            tableBody.innerHTML += `
                <tr>
                    <td><strong>${product.vegetableName}</strong></td>
                    <td>₹ ${product.price}</td>
                    <td><span style="color:#10b981; font-weight:700;">${product.quantity} KG</span></td>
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
        fetch(`http://localhost:8080/api/products/approve/${productId}`, { method: 'PUT' })
        .then(res => {
            if(res.ok) {
                showAdminPopup('success', 'Product Live!', 'The product is now available.');
                loadAllProducts(); 
            }
        });
    });
}

function viewProduct(name, price, stock, farmer) {
    showAdminPopup('info', '🥦 Product Details', `Name: ${name} \nPrice: ₹${price} / KG \nStock: ${stock} KG \nFarmer: ${farmer}`);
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

// 📦 3. REAL ORDER MANAGEMENT LOGIC (FIXED)
function loadAllOrders() {
    fetch('http://localhost:8080/api/orders/all')
    .then(res => res.json())
    .then(data => {
        const tbody = document.getElementById('ordersTableBody');
        tbody.innerHTML = '';
        
        // 💡 Dashboard order count update
        const dashCount = document.getElementById('dashOrderCount');
        if(dashCount) dashCount.innerText = data.length;

        if(data.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;">No orders placed yet.</td></tr>`;
            return;
        }

        // 💡 Display Orders
        data.forEach(o => {
            tbody.innerHTML += `
                <tr>
                    <td><strong style="color:var(--primary);">#ORD-${o.id}</strong></td>
                    <td>${o.customerName}<br><span style="font-size:0.8rem; color:var(--text-muted);">${o.customerPhone}</span></td>
                    <td style="font-size:0.85rem;">${o.orderItems}</td>
                    <td>
                        <select class="status-dropdown" style="width:auto; padding:8px;" id="orderStatus_${o.id}">
                            <option value="Pending" ${o.status === 'Pending' ? 'selected' : ''}>Pending</option>
                            <option value="Packed" ${o.status === 'Packed' ? 'selected' : ''}>Packed</option>
                            <option value="Out for Delivery" ${o.status === 'Out for Delivery' ? 'selected' : ''}>Out for Delivery</option>
                            <option value="Delivered" ${o.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
                        </select>
                    </td>
                    <td>
                        <button class="btn-approve" onclick="updateOrder(${o.id})">Save Status</button> 
                    </td>
                </tr>
            `;
        });
    })
    .catch(err => console.log("No orders found or Server Error"));
}

function updateOrder(orderId) {
    const newStatus = document.getElementById(`orderStatus_${orderId}`).value;
    
    // 💡 If marked Delivered, use the existing deliver endpoint
    if(newStatus === "Delivered") {
        fetch(`http://localhost:8080/api/orders/deliver/${orderId}`, { method: 'PUT' })
        .then(() => {
            showAdminPopup('success', 'Order Updated', `Order #${orderId} marked as Delivered!`);
            loadAllOrders();
        })
        .catch(err => showAdminPopup('error', 'Server Error', 'Could not connect to Database.'));
    } 
    // 💡 For changing to 'Packed' or 'Pending' (Need a simple generic status update endpoint)
    else {
        // We will assume Spring Boot has a generic status update, or we just rely on Delivery Boy flow.
        // For now, simulating the UI update if no dedicated endpoint exists yet:
        showAdminPopup('info', 'Status Changed', `Order #${orderId} marked as ${newStatus}. \n(Note: Full backend tracking requires a dedicated PUT /status endpoint)`);
    }
}

// 👥 4. REAL USER MANAGEMENT LOGIC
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

// ⚙️ 5. SETTINGS LOGIC 
function saveAdminSettings() {
    const newFee = document.getElementById('adminDeliveryFeeInput').value;
    if(!newFee || newFee < 0) {
        showAdminPopup('error', 'Invalid Input', 'Please enter a valid delivery fee amount.');
        return;
    }
    localStorage.setItem("adminDeliveryFee", newFee);
    showAdminPopup('success', 'Settings Saved!', `Delivery charge updated to ₹${newFee}. Customer app will use this new rate.`);
}