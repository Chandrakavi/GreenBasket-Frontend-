var currentUser = {};

document.addEventListener('DOMContentLoaded', () => {
    const userStr = localStorage.getItem("loggedInUser");
    if(userStr) {
        currentUser = JSON.parse(userStr);
        
        document.getElementById('topGreeting').innerText = `Hello, ${currentUser.fullName} 👋`;
        document.getElementById('topAvatar').innerText = currentUser.fullName.charAt(0).toUpperCase();
        
        document.getElementById('editName').value = currentUser.fullName;
        document.getElementById('editPhone').value = currentUser.phoneNumber;
        document.getElementById('editEmail').value = currentUser.email;
        document.getElementById('editVillage').value = currentUser.village || "";
        document.getElementById('editFarm').value = currentUser.farmLocation || "";
        document.getElementById('editPassword').value = currentUser.password;

        const farmerCode = "GB-" + currentUser.id.toString().padStart(4, '0') + Math.floor(100 + Math.random() * 900);
        document.getElementById('farmerSecretCode').innerText = farmerCode;
        
    } else {
        window.location.href = "index.html"; 
    }

    document.querySelectorAll('input[name="paymentOption"]').forEach(radio => {
        radio.addEventListener('change', function() {
            const box = document.getElementById('paymentDetailsBox');
            const gpayBox = document.getElementById('gpayInputBox');
            const bankBox = document.getElementById('bankInputBox');

            if (this.value === 'GPay / UPI') {
                box.style.display = 'block';
                gpayBox.style.display = 'block';
                bankBox.style.display = 'none';
            } else if (this.value === 'Bank Transfer') {
                box.style.display = 'block';
                gpayBox.style.display = 'none';
                bankBox.style.display = 'block';
            } else {
                box.style.display = 'none'; 
            }
        });
    });

    const qtyInput = document.getElementById('vegQty');
    const priceInput = document.getElementById('vegPrice');
    const totalDisplay = document.getElementById('totalCalcValue');

    function calculateTotal() {
        let q = parseFloat(qtyInput.value) || 0;
        let p = parseFloat(priceInput.value) || 0;
        totalDisplay.innerText = "₹ " + (q * p).toFixed(2);
    }

    qtyInput.addEventListener('input', calculateTotal);
    priceInput.addEventListener('input', calculateTotal);
});

function switchTab(tabId, element) {
    document.querySelectorAll('.menu-item').forEach(item => item.classList.remove('active'));
    element.classList.add('active');

    document.querySelectorAll('.dash-section').forEach(section => section.classList.remove('active'));
    document.getElementById(tabId).classList.add('active');

    document.getElementById('pageTitle').innerText = {
        'addProduct': 'Add Harvest',
        'myProducts': 'Active Products',
        'salesHistory': 'Earnings',
        'profile': 'Profile'
    }[tabId];

    if(tabId === 'myProducts') fetchMyProducts();
    if(tabId === 'salesHistory') fetchSalesHistory();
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
            showPopup('success', 'Saved!', 'Profile updated.');
        } else {
            showPopup('error', 'Error', 'Failed to update.');
        }
    })
    .catch(err => showPopup('error', 'Network Error', 'Check server connection.'));
}

function submitProduct(e) {
    e.preventDefault();
    
    const selectedPayment = document.querySelector('input[name="paymentOption"]:checked').value;
    let paymentDetailsInfo = "Cash on Pickup";

    if (selectedPayment === 'GPay / UPI') {
        paymentDetailsInfo = document.getElementById('upiIdStr').value;
        if(!paymentDetailsInfo) { alert("Enter UPI ID"); return; } 
    } else if (selectedPayment === 'Bank Transfer') {
        const accName = document.getElementById('bankAccName').value;
        const accNo = document.getElementById('bankAccNo').value;
        const ifsc = document.getElementById('bankIfsc').value;
        
        if(!accName || !accNo || !ifsc) { alert("Enter full Bank Details"); return; }
        paymentDetailsInfo = `A/C: ${accNo}, IFSC: ${ifsc}`;
    }
    
    const productData = {
        vegetableName: document.getElementById('vegName').value,
        quantity: document.getElementById('vegQty').value,
        farmerPrice: document.getElementById('vegPrice').value,
        farmerName: currentUser.fullName, 
        status: "Pending",
        paymentMode: selectedPayment,
        paymentDetails: paymentDetailsInfo 
    };

    fetch('http://localhost:8080/api/products/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData)
    })
    .then(res => res.json())
    .then(data => {
        showPopup('success', 'Added!', 'Product listed successfully.');
        document.getElementById('productForm').reset();
        document.getElementById('totalCalcValue').innerText = '₹ 0'; 
        document.querySelector('input[name="paymentOption"][value="Cash in Hand"]').checked = true;
        document.getElementById('paymentDetailsBox').style.display = 'none';
        
        switchTab('myProducts', document.querySelectorAll('.menu-item')[1]);
    })
    .catch(err => showPopup('error', 'Network Error', 'Check server connection.'));
}

function fetchMyProducts() {
    fetch('http://localhost:8080/api/products/all')
    .then(res => res.json())
    .then(data => {
        const container = document.getElementById('productListContainer');
        const activeItems = data.filter(p => p.farmerName === currentUser.fullName && p.status !== "Pickup Ready" && p.status !== "Delivered");

        if(activeItems.length === 0) {
            container.innerHTML = `<div class="empty-state form-card"><div class="empty-icon"><i class="fa-solid fa-boxes-stacked"></i></div><h2>No Active Items</h2></div>`;
            return;
        }

        container.innerHTML = '';

        activeItems.forEach(p => {
            const isApproved = p.status === "Approved";
            const payMode = p.paymentMode || "Cash in Hand";
            const payDetails = p.paymentDetails || "Cash on Pickup";
            const totalEarn = (p.quantity * p.farmerPrice).toFixed(2);

            const card = `
                <div class="product-card" style="background:white; padding:20px; border-radius:15px; margin-bottom:15px; border:1px solid var(--border-color); box-shadow:0 2px 8px rgba(0,0,0,0.02);">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:15px;">
                        <span style="font-size:1.2rem; font-weight:800; color:var(--text-main);">${p.vegetableName}</span>
                        <span style="color:var(--primary); font-weight:800; font-size:1.2rem; text-align:right;">
                            ₹${totalEarn} <br><span style="font-size:0.8rem; color:var(--text-muted);">${p.quantity} KG × ₹${p.farmerPrice}</span>
                        </span>
                    </div>
                    
                    <div style="margin-bottom: 15px; font-size: 0.85rem; color: var(--text-muted); font-weight: 600; background: #f8fafc; padding: 10px; border-radius: 8px;">
                        <i class="fa-solid fa-wallet" style="color: #64748b; margin-right: 5px;"></i> ${payMode}
                        ${payDetails !== 'Cash on Pickup' ? `<br><span style="margin-left: 20px;">${payDetails}</span>` : ''}
                    </div>
                    
                    <div style="display:flex; justify-content:space-between; align-items:center; background:${isApproved ? '#f0fdf4' : '#fffbeb'}; padding:10px 15px; border-radius:8px; border:1px solid ${isApproved ? '#bbf7d0' : '#fde68a'};">
                        <span style="font-weight:700; color:${isApproved ? '#166534' : '#d97706'}; font-size:0.9rem;">
                            ${isApproved ? '✅ Approved' : '⏳ Pending'}
                        </span>
                    </div>
                </div>`;
            container.innerHTML += card;
        });
    })
    .catch(err => {
        document.getElementById('productListContainer').innerHTML = `<h3 style="color:red; text-align:center;">Connection Error!</h3>`;
    });
}

function fetchSalesHistory() {
    fetch('http://localhost:8080/api/products/all')
    .then(res => res.json())
    .then(data => {
        const container = document.getElementById('salesListContainer');
        const soldItems = data.filter(p => p.farmerName === currentUser.fullName && (p.status === "Pickup Ready" || p.status === "Delivered" || p.status === "Packed"));

        if(soldItems.length === 0) {
            container.innerHTML = `<div class="empty-state form-card"><div class="empty-icon"><i class="fa-solid fa-chart-line"></i></div><h2>No Sales Yet</h2></div>`;
            document.getElementById('totalEarningsAmt').innerText = "₹0";
            return;
        }

        container.innerHTML = '';
        let grandTotal = 0;

        soldItems.forEach(p => {
            const totalEarn = (p.quantity * p.farmerPrice).toFixed(2);
            grandTotal += parseFloat(totalEarn);

            container.innerHTML += `
                <div class="product-card" style="background:white; padding:20px; border-radius:15px; margin-bottom:15px; border:1px solid #bbf7d0; border-left: 5px solid #10b981; box-shadow: 0 2px 6px rgba(0,0,0,0.02);">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <div>
                            <h3 style="color:var(--text-main); font-weight:800; font-size: 1.1rem;">${p.vegetableName}</h3>
                            <p style="font-size:0.85rem; color:var(--text-muted); font-weight:600; margin-top:5px;">${p.quantity} KG @ ₹${p.farmerPrice}/KG</p>
                        </div>
                        <div style="text-align:right;">
                            <h3 style="color:#10b981; font-size: 1.3rem; font-weight:800;">+ ₹${totalEarn}</h3>
                            <span style="font-size:0.75rem; background:#ecfdf5; color:#059669; padding:4px 8px; border-radius:6px; font-weight:bold; display:inline-block; margin-top:5px;">${p.status}</span>
                        </div>
                    </div>
                </div>
            `;
        });

        document.getElementById('totalEarningsAmt').innerText = "₹" + grandTotal.toLocaleString('en-IN');
    })
    .catch(err => console.log("Failed to load Sales", err));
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

    popup.classList.add('show');
}

function closePopup() {
    document.getElementById('customPopup').classList.remove('show');
}var currentUser = {};

document.addEventListener('DOMContentLoaded', () => {
    const userStr = localStorage.getItem("loggedInUser");
    if(userStr) {
        currentUser = JSON.parse(userStr);
        
        document.getElementById('topGreeting').innerText = `Hello, ${currentUser.fullName} 👋`;
        document.getElementById('topAvatar').innerText = currentUser.fullName.charAt(0).toUpperCase();
        
        document.getElementById('editName').value = currentUser.fullName;
        document.getElementById('editPhone').value = currentUser.phoneNumber;
        document.getElementById('editEmail').value = currentUser.email;
        document.getElementById('editVillage').value = currentUser.village || "";
        document.getElementById('editFarm').value = currentUser.farmLocation || "";
        document.getElementById('editPassword').value = currentUser.password;

        const farmerCode = "GB-" + currentUser.id.toString().padStart(4, '0') + Math.floor(100 + Math.random() * 900);
        document.getElementById('farmerSecretCode').innerText = farmerCode;
        
    } else {
        window.location.href = "index.html"; 
    }

    document.querySelectorAll('input[name="paymentOption"]').forEach(radio => {
        radio.addEventListener('change', function() {
            const box = document.getElementById('paymentDetailsBox');
            const gpayBox = document.getElementById('gpayInputBox');
            const bankBox = document.getElementById('bankInputBox');

            if (this.value === 'GPay / UPI') {
                box.style.display = 'block';
                gpayBox.style.display = 'block';
                bankBox.style.display = 'none';
            } else if (this.value === 'Bank Transfer') {
                box.style.display = 'block';
                gpayBox.style.display = 'none';
                bankBox.style.display = 'block';
            } else {
                box.style.display = 'none'; 
            }
        });
    });

    const qtyInput = document.getElementById('vegQty');
    const priceInput = document.getElementById('vegPrice');
    const totalDisplay = document.getElementById('totalCalcValue');

    function calculateTotal() {
        let q = parseFloat(qtyInput.value) || 0;
        let p = parseFloat(priceInput.value) || 0;
        totalDisplay.innerText = "₹ " + (q * p).toFixed(2);
    }

    qtyInput.addEventListener('input', calculateTotal);
    priceInput.addEventListener('input', calculateTotal);
});

function switchTab(tabId, element) {
    document.querySelectorAll('.menu-item').forEach(item => item.classList.remove('active'));
    element.classList.add('active');

    document.querySelectorAll('.dash-section').forEach(section => section.classList.remove('active'));
    document.getElementById(tabId).classList.add('active');

    document.getElementById('pageTitle').innerText = {
        'addProduct': 'Add Harvest',
        'myProducts': 'Active Products',
        'salesHistory': 'Earnings',
        'profile': 'Profile'
    }[tabId];

    if(tabId === 'myProducts') fetchMyProducts();
    if(tabId === 'salesHistory') fetchSalesHistory();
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
            showPopup('success', 'Saved!', 'Profile updated.');
        } else {
            showPopup('error', 'Error', 'Failed to update.');
        }
    })
    .catch(err => showPopup('error', 'Network Error', 'Check server connection.'));
}

function submitProduct(e) {
    e.preventDefault();
    
    const selectedPayment = document.querySelector('input[name="paymentOption"]:checked').value;
    let paymentDetailsInfo = "Cash on Pickup";

    if (selectedPayment === 'GPay / UPI') {
        paymentDetailsInfo = document.getElementById('upiIdStr').value;
        if(!paymentDetailsInfo) { alert("Enter UPI ID"); return; } 
    } else if (selectedPayment === 'Bank Transfer') {
        const accName = document.getElementById('bankAccName').value;
        const accNo = document.getElementById('bankAccNo').value;
        const ifsc = document.getElementById('bankIfsc').value;
        
        if(!accName || !accNo || !ifsc) { alert("Enter full Bank Details"); return; }
        paymentDetailsInfo = `A/C: ${accNo}, IFSC: ${ifsc}`;
    }
    
    const productData = {
        vegetableName: document.getElementById('vegName').value,
        quantity: document.getElementById('vegQty').value,
        farmerPrice: document.getElementById('vegPrice').value,
        farmerName: currentUser.fullName, 
        status: "Pending",
        paymentMode: selectedPayment,
        paymentDetails: paymentDetailsInfo 
    };

    fetch('http://localhost:8080/api/products/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData)
    })
    .then(res => res.json())
    .then(data => {
        showPopup('success', 'Added!', 'Product listed successfully.');
        document.getElementById('productForm').reset();
        document.getElementById('totalCalcValue').innerText = '₹ 0'; 
        document.querySelector('input[name="paymentOption"][value="Cash in Hand"]').checked = true;
        document.getElementById('paymentDetailsBox').style.display = 'none';
        
        switchTab('myProducts', document.querySelectorAll('.menu-item')[1]);
    })
    .catch(err => showPopup('error', 'Network Error', 'Check server connection.'));
}

function fetchMyProducts() {
    fetch('http://localhost:8080/api/products/all')
    .then(res => res.json())
    .then(data => {
        const container = document.getElementById('productListContainer');
        const activeItems = data.filter(p => p.farmerName === currentUser.fullName && p.status !== "Pickup Ready" && p.status !== "Delivered");

        if(activeItems.length === 0) {
            container.innerHTML = `<div class="empty-state form-card"><div class="empty-icon"><i class="fa-solid fa-boxes-stacked"></i></div><h2>No Active Items</h2></div>`;
            return;
        }

        container.innerHTML = '';

        activeItems.forEach(p => {
            const isApproved = p.status === "Approved";
            const payMode = p.paymentMode || "Cash in Hand";
            const payDetails = p.paymentDetails || "Cash on Pickup";
            const totalEarn = (p.quantity * p.farmerPrice).toFixed(2);

            const card = `
                <div class="product-card" style="background:white; padding:20px; border-radius:15px; margin-bottom:15px; border:1px solid var(--border-color); box-shadow:0 2px 8px rgba(0,0,0,0.02);">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:15px;">
                        <span style="font-size:1.2rem; font-weight:800; color:var(--text-main);">${p.vegetableName}</span>
                        <span style="color:var(--primary); font-weight:800; font-size:1.2rem; text-align:right;">
                            ₹${totalEarn} <br><span style="font-size:0.8rem; color:var(--text-muted);">${p.quantity} KG × ₹${p.farmerPrice}</span>
                        </span>
                    </div>
                    
                    <div style="margin-bottom: 15px; font-size: 0.85rem; color: var(--text-muted); font-weight: 600; background: #f8fafc; padding: 10px; border-radius: 8px;">
                        <i class="fa-solid fa-wallet" style="color: #64748b; margin-right: 5px;"></i> ${payMode}
                        ${payDetails !== 'Cash on Pickup' ? `<br><span style="margin-left: 20px;">${payDetails}</span>` : ''}
                    </div>
                    
                    <div style="display:flex; justify-content:space-between; align-items:center; background:${isApproved ? '#f0fdf4' : '#fffbeb'}; padding:10px 15px; border-radius:8px; border:1px solid ${isApproved ? '#bbf7d0' : '#fde68a'};">
                        <span style="font-weight:700; color:${isApproved ? '#166534' : '#d97706'}; font-size:0.9rem;">
                            ${isApproved ? '✅ Approved' : '⏳ Pending'}
                        </span>
                    </div>
                </div>`;
            container.innerHTML += card;
        });
    })
    .catch(err => {
        document.getElementById('productListContainer').innerHTML = `<h3 style="color:red; text-align:center;">Connection Error!</h3>`;
    });
}

function fetchSalesHistory() {
    fetch('http://localhost:8080/api/products/all')
    .then(res => res.json())
    .then(data => {
        const container = document.getElementById('salesListContainer');
        const soldItems = data.filter(p => p.farmerName === currentUser.fullName && (p.status === "Pickup Ready" || p.status === "Delivered" || p.status === "Packed"));

        if(soldItems.length === 0) {
            container.innerHTML = `<div class="empty-state form-card"><div class="empty-icon"><i class="fa-solid fa-chart-line"></i></div><h2>No Sales Yet</h2></div>`;
            document.getElementById('totalEarningsAmt').innerText = "₹0";
            return;
        }

        container.innerHTML = '';
        let grandTotal = 0;

        soldItems.forEach(p => {
            const totalEarn = (p.quantity * p.farmerPrice).toFixed(2);
            grandTotal += parseFloat(totalEarn);

            container.innerHTML += `
                <div class="product-card" style="background:white; padding:20px; border-radius:15px; margin-bottom:15px; border:1px solid #bbf7d0; border-left: 5px solid #10b981; box-shadow: 0 2px 6px rgba(0,0,0,0.02);">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <div>
                            <h3 style="color:var(--text-main); font-weight:800; font-size: 1.1rem;">${p.vegetableName}</h3>
                            <p style="font-size:0.85rem; color:var(--text-muted); font-weight:600; margin-top:5px;">${p.quantity} KG @ ₹${p.farmerPrice}/KG</p>
                        </div>
                        <div style="text-align:right;">
                            <h3 style="color:#10b981; font-size: 1.3rem; font-weight:800;">+ ₹${totalEarn}</h3>
                            <span style="font-size:0.75rem; background:#ecfdf5; color:#059669; padding:4px 8px; border-radius:6px; font-weight:bold; display:inline-block; margin-top:5px;">${p.status}</span>
                        </div>
                    </div>
                </div>
            `;
        });

        document.getElementById('totalEarningsAmt').innerText = "₹" + grandTotal.toLocaleString('en-IN');
    })
    .catch(err => console.log("Failed to load Sales", err));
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

    popup.classList.add('show');
}

function closePopup() {
    document.getElementById('customPopup').classList.remove('show');
}