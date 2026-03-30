let currentUser = {};
let cart = [];
let deliveryFee = parseInt(localStorage.getItem("adminDeliveryFee")) || 40; // Default 40 rs

// 🥦 EXPANDED SMART VEGETABLE IMAGE DICTIONARY (Updated Links)
const vegImageDatabase = [
    { keywords: ["tomato", "thakkali", "tamato", "tomoto"], url: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=500&q=80" },
    { keywords: ["onion", "vengayam", "vengaim", "bellary"], url: "https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=500&q=80" },
    { keywords: ["potato", "urulai", "urulakilangu", "poteto"], url: "https://images.unsplash.com/photo-1518977622835-40b10fe5ea00?w=500&q=80" },
    { keywords: ["carrot", "carot", "karet"], url: "https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=500&q=80" },
    { keywords: ["brinjal", "eggplant", "kathirikai", "kathiri", "katrikai"], url: "https://images.unsplash.com/photo-1615486171448-4fdcb71b80db?w=500&q=80" },
    { keywords: ["cabbage", "muttaikose", "muttaikosi", "cabage"], url: "https://images.unsplash.com/photo-1596265371388-43edbaadab94?w=500&q=80" },
    { keywords: ["cauliflower", "coliflower", "califlower", "koli flower"], url: "https://images.unsplash.com/photo-1568584711460-1926615b3c4f?w=500&q=80" },
    { keywords: ["chilli", "chili", "milagai", "green chilli", "pachai milagai"], url: "https://images.unsplash.com/photo-1588015332303-34e2c88c751c?w=500&q=80" },
    { keywords: ["capsicum", "kudaimilagai", "bell pepper", "kuda milagai"], url: "https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?w=500&q=80" },
    { keywords: ["garlic", "poondu", "vellapoondu", "garlics"], url: "https://images.unsplash.com/photo-1540148426941-8aeab2518e11?w=500&q=80" },
    { keywords: ["ginger", "inji", "inchi", "genger"], url: "https://images.unsplash.com/photo-1615485925600-97237c4fc1ec?w=500&q=80" },
    { keywords: ["lemon", "elumichai", "elumicham", "lemen"], url: "https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=500&q=80" }, // 🟢 Correct Lemon Photo
    { keywords: ["ladies finger", "vendakkai", "okra", "vendaikkai", "ladiesfinger"], url: "https://images.unsplash.com/photo-1425543103986-22abb7d7e8d2?w=500&q=80" },
    { keywords: ["beans", "beens", "green beans", "french beans"], url: "https://images.unsplash.com/photo-1530836545229-37d42ea7462a?w=500&q=80" },
    { keywords: ["beetroot", "beetrot", "beet root"], url: "https://images.unsplash.com/photo-1593280443077-ae46e0100ad1?w=500&q=80" },
    { keywords: ["pumpkin", "poosanikai", "poosani", "parangikai"], url: "https://images.unsplash.com/photo-1509622905156-c73d93ab63bf?w=500&q=80" },
    { keywords: ["cucumber", "vellarikai", "vellari"], url: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=500&q=80" },
    { keywords: ["drumstick", "murungakkai", "murungai"], url: "https://images.unsplash.com/photo-1604085449033-68d71da700e1?w=500&q=80" },
    { keywords: ["bitter gourd", "pavakkai", "paavakkai", "bittergourd"], url: "https://images.unsplash.com/photo-1595855761358-15c48b26eeb6?w=500&q=80" },
    { keywords: ["bottle gourd", "suraikai", "sorakkai"], url: "https://images.unsplash.com/photo-1595113316349-9fa4eb24f884?w=500&q=80" },
    { keywords: ["radish", "mullangi", "moolangi"], url: "https://images.unsplash.com/photo-1588636412108-724bc2261a86?w=500&q=80" },
    { keywords: ["coriander", "kothamalli", "cilantro", "dhaniya"], url: "https://images.unsplash.com/photo-1555581923-2882f6e7c10b?w=500&q=80" },
    { keywords: ["mint", "pudhina", "pudina"], url: "https://images.unsplash.com/photo-1600858178129-450f3b40fb05?w=500&q=80" },
    { keywords: ["curry leaves", "kariveppilai", "karuveppilai"], url: "https://images.unsplash.com/photo-1613596541601-3bcabcf38dc5?w=500&q=80" },
    { keywords: ["spinach", "keerai", "palak"], url: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=500&q=80" },
    { keywords: ["coconut", "thengai"], url: "https://images.unsplash.com/photo-1596536006456-e90fc1f3e7ed?w=500&q=80" }
];

const DEFAULT_BASKET_IMAGE = "https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&q=80"; 

document.addEventListener('DOMContentLoaded', () => {
    const userStr = localStorage.getItem("loggedInUser");
    if(userStr) {
        currentUser = JSON.parse(userStr);
        
        // 🛡️ SECURITY CHECK 
        const userRole = currentUser.role ? currentUser.role.toLowerCase() : "No Role Found";
        
        if(!userRole.includes('customer') && !userRole.includes('user')) {
            alert(`Unauthorized Access! You are logged in as: [${userRole.toUpperCase()}]. Please login as a Customer.`);
            localStorage.removeItem("loggedInUser"); 
            window.location.href = "login.html"; // Ensure this is your login file name
            return;
        }

        // Setup Header
        if(document.getElementById('topName')) document.getElementById('topName').innerText = currentUser.fullName.split(' ')[0];
        if(document.getElementById('topAvatar')) document.getElementById('topAvatar').innerText = currentUser.fullName.charAt(0).toUpperCase();

        // Load Initial Data
        loadProducts();

    } else {
        window.location.href = "login.html"; 
    }
});

function switchTab(tabId, element) {
    document.querySelectorAll('.menu-btn').forEach(btn => btn.classList.remove('active'));
    element.classList.add('active');

    document.querySelectorAll('.admin-section').forEach(section => section.classList.remove('active'));
    document.getElementById(tabId).classList.add('active');

    const titles = {
        'products': 'Shop Fresh Vegetables',
        'wholesale': 'Wholesale Bulk Deals',
        'cart': 'My Shopping Cart',
        'orders': 'My Live Orders',
        'profile': 'My Profile'
    };
    if(document.getElementById('pageTitle')) document.getElementById('pageTitle').innerText = titles[tabId];

    if(tabId === 'products') loadProducts();
    if(tabId === 'cart') updateCartDisplay();
    if(tabId === 'orders') loadMyOrders();
}

// ==========================================
// 🛒 1. LOAD PRODUCTS TO SHOP 
// ==========================================
function loadProducts() {
    const grid = document.getElementById('vegGrid');
    if(!grid) return; 
    
    grid.innerHTML = '<p style="color:var(--text-muted); grid-column: 1 / -1; text-align:center;"><i class="fa-solid fa-spinner fa-spin"></i> Loading fresh inventory...</p>';

    fetch('http://localhost:8080/api/products/all')
    .then(res => res.json())
    .then(data => {
        grid.innerHTML = '';
        
        const approvedProducts = data.filter(p => p.status === 'Approved');

        if(approvedProducts.length === 0) {
            grid.innerHTML = '<p style="grid-column: 1 / -1; text-align:center; color:#ef4444; font-weight:bold;">No fresh products available right now.</p>';
            return;
        }

        approvedProducts.forEach(product => {
            // 🧠 STRICT IMAGE MATCHING LOGIC
            let farmerInputName = (product.vegetableName || "").trim();
            let farmerInputClean = farmerInputName.toLowerCase().replace(/\s+/g, '');
            let finalImage = DEFAULT_BASKET_IMAGE; 

            if (product.imageUrl && product.imageUrl.trim() !== "") {
                finalImage = product.imageUrl;
            } else {
                for (let i = 0; i < vegImageDatabase.length; i++) {
                    let entry = vegImageDatabase[i];
                    let isMatched = entry.keywords.some(keyword => {
                        let cleanKeyword = keyword.toLowerCase().replace(/\s+/g, '');
                        return farmerInputClean.includes(cleanKeyword) || cleanKeyword.includes(farmerInputClean);
                    });

                    if (isMatched) {
                        finalImage = entry.url; 
                        break;
                    }
                }
            }

            grid.innerHTML += `
                <div style="background: white; padding: 15px; border-radius: 16px; border: 1px solid var(--border-color); box-shadow: 0 4px 6px rgba(0,0,0,0.02); text-align: center;">
                    <img src="${finalImage}" alt="${product.vegetableName}" onerror="this.onerror=null;this.src='${DEFAULT_BASKET_IMAGE}';" style="width: 100%; height: 160px; object-fit: cover; border-radius: 12px; margin-bottom: 15px; border: 1px solid #e2e8f0;">
                    
                    <h3 style="color: #1e293b; margin-bottom: 5px; text-transform: capitalize;">${product.vegetableName}</h3>
                    <p style="color: #64748b; font-size: 0.85rem; margin-bottom: 10px;"><i class="fa-solid fa-tractor"></i> Farmer: ${product.farmerName}</p>
                    
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
                        <span style="font-size: 1.3rem; font-weight: 800; color: #10b981;">₹${product.price} <small style="color:#64748b; font-size:0.8rem;">/ kg</small></span>
                    </div>
                    
                    <button onclick="addToCart(${product.id}, '${product.vegetableName}', ${product.price})" style="width: 100%; padding: 12px; border-radius: 8px; border: none; background: #3b82f6; color: white; font-weight: 800; cursor: pointer; transition: 0.2s;">
                        <i class="fa-solid fa-cart-plus"></i> Add to Cart
                    </button>
                </div>
            `;
        });
    })
    .catch(err => {
        grid.innerHTML = '<p style="grid-column: 1 / -1; text-align:center; color:red;">Server offline. Cannot load products.</p>';
    });
}

// ==========================================
// 🛍️ 2. CART MANAGEMENT
// ==========================================
function addToCart(id, name, price) {
    const existingItem = cart.find(item => item.id === id);
    if(existingItem) {
        existingItem.qty += 1;
    } else {
        cart.push({ id, name, price, qty: 1 });
    }
    showToast(`${name} added to cart!`, 'success');
    updateCartBadge();
}

function updateCartBadge() {
    const badge = document.getElementById('cartCount');
    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    
    if(totalItems > 0) {
        badge.style.display = 'inline-block';
        badge.innerText = totalItems;
    } else {
        badge.style.display = 'none';
    }
}

function updateCartDisplay() {
    const cartItemsDiv = document.getElementById('cartItems');
    const billingSection = document.getElementById('billingSection');
    
    if(document.getElementById('cartTotal')) document.getElementById('cartTotal').innerText = cart.length;

    if(cart.length === 0) {
        cartItemsDiv.innerHTML = '<p style="text-align:center; color:#64748b; padding: 30px;">Your cart is empty. 🛒</p>';
        billingSection.style.display = 'none';
        return;
    }

    billingSection.style.display = 'block';
    cartItemsDiv.innerHTML = '';
    
    let subTotal = 0;

    cart.forEach((item, index) => {
        let itemTotal = item.price * item.qty;
        subTotal += itemTotal;

        cartItemsDiv.innerHTML += `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 15px; border: 1px solid var(--border-color); border-radius: 12px; margin-bottom: 10px; background: white;">
                <div>
                    <h4 style="margin:0; color:#1e293b;">${item.name}</h4>
                    <span style="color:#64748b; font-size:0.9rem;">₹${item.price} x ${item.qty} KG</span>
                </div>
                <div style="display: flex; align-items: center; gap: 15px;">
                    <strong style="color:#10b981; font-size:1.1rem;">₹${itemTotal}</strong>
                    <button onclick="removeFromCart(${index})" style="background: #fee2e2; color: #ef4444; border: none; padding: 8px 12px; border-radius: 8px; cursor: pointer;"><i class="fa-solid fa-trash"></i></button>
                </div>
            </div>
        `;
    });

    if(document.getElementById('cartSubTotal')) document.getElementById('cartSubTotal').innerText = subTotal;
    if(document.getElementById('deliveryChargeDisplay')) document.getElementById('deliveryChargeDisplay').innerText = deliveryFee;
    if(document.getElementById('finalTotal')) document.getElementById('finalTotal').innerText = subTotal + deliveryFee;
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartBadge();
    updateCartDisplay();
}

// ==========================================
// 🚀 3. PLACE ORDER & UPI QR CODE
// ==========================================
function placeOrder() {
    if(cart.length === 0) return;

    const address = document.getElementById('deliveryAddress').value;
    if(!address || address.trim() === "") {
        showToast('Please type your delivery address or click GPS icon!', 'error');
        return;
    }

    const paymentMode = document.querySelector('input[name="paymentMode"]:checked').value;
    const subTotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const finalAmount = subTotal + deliveryFee;

    if (paymentMode.includes("UPI")) {
        showUpiQRCode(finalAmount, () => {
            finalizeOrderToBackend(address, paymentMode, finalAmount);
        });
    } else {
        finalizeOrderToBackend(address, paymentMode, finalAmount);
    }
}

function finalizeOrderToBackend(address, paymentMode, finalAmount) {
    const orderItemsString = cart.map(item => `${item.name} (${item.qty}KG)`).join(", ") + ` | Pay: ${paymentMode} | Addr: ${address}`;

    const orderData = {
        customerName: currentUser.fullName,
        customerPhone: currentUser.phoneNumber,
        orderItems: orderItemsString,
        totalAmount: finalAmount,
        status: "Pending" 
    };

    fetch('http://localhost:8080/api/orders/create', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
    })
    .then(res => {
        if(res.ok) {
            showToast('Order Placed Successfully! 🎉', 'success');
            cart = []; 
            updateCartBadge();
            document.getElementById('deliveryAddress').value = "";
            switchTab('orders', document.querySelectorAll('.menu-btn')[3]); 
        } else {
            showToast('Failed to place order. Check Backend API.', 'error');
        }
    })
    .catch(err => {
        showToast('Server connection failed.', 'error');
    });
}

// 📱 QR Code Dynamic Custom Popup 
function showUpiQRCode(amount, onSuccessCallback) {
    const overlay = document.createElement('div');
    overlay.style.cssText = "position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.6); z-index:9999; display:flex; align-items:center; justify-content:center; backdrop-filter: blur(4px);";
    
    const popupBox = document.createElement('div');
    popupBox.style.cssText = "background:white; padding:30px; border-radius:20px; text-align:center; width:320px; box-shadow:0 10px 25px rgba(0,0,0,0.2); animation: scaleUp 0.3s ease-out;";
    
    let upiId = "greenbasket@upi"; 
    let qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=${upiId}&pn=GreenBasket&am=${amount}&cu=INR`;

    popupBox.innerHTML = `
        <i class="fa-brands fa-google-pay" style="font-size: 3rem; color: #3b82f6; margin-bottom: 10px;"></i>
        <h2 style="margin:0 0 5px 0; color:#1e293b;">Scan to Pay</h2>
        <p style="color:#64748b; font-size:0.95rem; margin-bottom: 20px;">Pay <strong style="color:#10b981; font-size:1.1rem;">₹${amount}</strong> using any UPI App</p>
        
        <div style="background: #f8fafc; padding: 15px; border-radius: 12px; display: inline-block; margin-bottom: 20px; border: 2px dashed #cbd5e1;">
            <img src="${qrUrl}" alt="UPI QR Code" style="width: 180px; height: 180px;">
        </div>
        
        <div style="display:flex; gap:10px; justify-content:center;">
            <button id="qrCancelBtn" style="flex: 1; padding: 12px; border:none; border-radius:10px; background:#f1f5f9; color:#475569; font-weight:bold; cursor:pointer;">Cancel</button>
            <button id="qrDoneBtn" style="flex: 1; padding: 12px; border:none; border-radius:10px; background:#10b981; color:white; font-weight:bold; cursor:pointer;"><i class="fa-solid fa-check"></i> I have Paid</button>
        </div>
    `;
    
    overlay.appendChild(popupBox);
    document.body.appendChild(overlay);

    document.getElementById('qrCancelBtn').onclick = () => {
        document.body.removeChild(overlay);
        showToast("Payment Cancelled", "error");
    };
    
    document.getElementById('qrDoneBtn').onclick = () => {
        document.body.removeChild(overlay);
        onSuccessCallback(); 
    };
}

// ==========================================
// 🛵 4. LOAD MY ORDERS (TRACKING)
// ==========================================
function loadMyOrders() {
    const listDiv = document.getElementById('ordersList');
    if(!listDiv) return;
    
    listDiv.innerHTML = '<p style="text-align:center;"><i class="fa-solid fa-spinner fa-spin"></i> Loading your orders...</p>';

    fetch('http://localhost:8080/api/orders/all')
    .then(res => res.json())
    .then(data => {
        const myOrders = data.filter(o => o.customerPhone === currentUser.phoneNumber);

        if(myOrders.length === 0) {
            listDiv.innerHTML = `
                <div class="panel" style="text-align: center; padding: 40px;">
                    <i class="fa-solid fa-clock-rotate-left" style="font-size: 3rem; color: var(--border-color); margin-bottom: 15px;"></i>
                    <h3 style="color: var(--text-main); margin-bottom: 5px;">No Orders Yet</h3>
                    <p style="color: var(--text-muted);">Your previous orders will appear here.</p>
                </div>`;
            return;
        }

        listDiv.innerHTML = '';
        myOrders.reverse().forEach(o => {
            let statColor = o.status === 'Pending' ? '#f59e0b' : (o.status === 'Delivered' ? '#10b981' : '#3b82f6');
            let riderInfo = o.status === 'Out for Delivery' ? `<p style="color:#3b82f6; font-weight:bold; margin-top:10px;"><i class="fa-solid fa-motorcycle"></i> Rider: ${o.deliveryBoyName} is on the way!</p>` : '';

            let cleanItems = o.orderItems.split(' | ')[0]; 
            
            listDiv.innerHTML += `
                <div class="panel" style="border-left: 5px solid ${statColor};">
                    <div style="display:flex; justify-content: space-between; border-bottom: 1px solid var(--border-color); padding-bottom: 10px; margin-bottom: 10px;">
                        <strong style="color: var(--primary-dark);">Order #ORD-${o.id}</strong>
                        <span style="background: #f1f5f9; padding: 4px 10px; border-radius: 6px; font-weight:800; color: ${statColor};">${o.status}</span>
                    </div>
                    <p style="color: #475569; margin-bottom: 10px;"><i class="fa-solid fa-box"></i> <strong>Items:</strong> ${cleanItems}</p>
                    <p style="color: #475569;"><i class="fa-solid fa-indian-rupee-sign"></i> <strong>Total Paid:</strong> ₹${o.totalAmount}</p>
                    ${riderInfo}
                </div>
            `;
        });
    })
    .catch(err => {
        if(listDiv) listDiv.innerHTML = '<p style="text-align:center; color:red;">Could not load orders.</p>';
    });
}

// ==========================================
// 🛠️ UTILITIES
// ==========================================
function getUserLiveLocation() {
    if ("geolocation" in navigator) {
        showToast('Fetching GPS Location...', 'success');
        navigator.geolocation.getCurrentPosition(position => {
            if(document.getElementById('deliveryAddress')) document.getElementById('deliveryAddress').value = `Lat: ${position.coords.latitude.toFixed(4)}, Lng: ${position.coords.longitude.toFixed(4)}`;
            showToast('Location Captured!', 'success');
        });
    } else {
        showToast('GPS not supported in this browser.', 'error');
    }
}

function handleAddressInput() { }

function logoutUser() {
    localStorage.removeItem("loggedInUser");
    window.location.href = "login.html"; // Make sure this matches your login page name
}

function showToast(message, type = "success") {
    const container = document.getElementById('toastContainer');
    if(!container) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    let icon = type === "error" ? "fa-circle-xmark" : "fa-check-circle";
    toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span style="color:#1e293b; margin-left: 8px;">${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 300); }, 3000);
}