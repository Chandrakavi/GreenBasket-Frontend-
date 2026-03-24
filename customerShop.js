let allLiveProducts = [];
let cart = [];
let subTotal = 0;
let deliveryCharge = 0;
let calculatedDistance = 0;
let myOrdersHistory = [];

// 📍 நங்கநல்லூர் கடை லொகேஷன் 📍
const STORE_LAT = 13.0827; 
const STORE_LON = 80.2707;

document.addEventListener('DOMContentLoaded', () => {
    const userStr = localStorage.getItem("loggedInUser");
    if(userStr) {
        const user = JSON.parse(userStr);
        const welcomeText = document.getElementById('welcomeText');
        if(welcomeText) welcomeText.innerText = `Dashboard, ${user.fullName.split(' ')[0]}`;

        const roleSelect = document.getElementById('userRole');
        if(roleSelect) {
            roleSelect.value = (user.role.toLowerCase() === 'hotel' || user.role.toLowerCase() === 'shop') ? 'hotel' : 'customer';
        }
        
        renderProfile();
        loadLiveProducts(); 

        const searchInput = document.getElementById('searchInput');
        if(searchInput) {
            searchInput.addEventListener('input', function(e) {
                const term = e.target.value.toLowerCase();
                const filtered = allLiveProducts.filter(p => p.vegetableName.toLowerCase().includes(term));
                renderRetailProducts(filtered);
            });
        }
        
        // Hide Dropdown safely
        document.addEventListener('click', function(event) {
            const suggestions = document.getElementById('addressSuggestions');
            const addrInput = document.getElementById('deliveryAddress');
            if (suggestions && addrInput) {
                if (event.target !== suggestions && event.target !== addrInput) {
                    suggestions.style.display = 'none';
                }
            }
        });
    } else {
        window.location.href = "index.html"; 
    }
});

// 🌟 TOAST NOTIFICATIONS 🌟
function showToast(message, type = "success") {
    const container = document.getElementById('toastContainer');
    if(!container) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    let icon = type === "error" ? "fa-circle-xmark" : (type === "info" ? "fa-info-circle" : "fa-check-circle");
    toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function logoutUser() {
    showToast("Logging out securely...", "info");
    setTimeout(() => window.location.href = "index.html", 1000);
}

// 🌟 100% HD EXACT VEGETABLE IMAGES MATCHING (40+ VEGGIES) 🌟
function getVegetableImage(vegName) {
    const name = vegName.toLowerCase();
    const hd = "?auto=compress&cs=tinysrgb&w=1200";
    
    // 🍅 BASIC VEGETABLES
    if(name.includes('tomato') || name.includes('thakkali')) return "https://images.pexels.com/photos/1327838/pexels-photo-1327838.jpeg" + hd;
    if(name.includes('onion') || name.includes('vengayam')) return "https://images.pexels.com/photos/4197491/pexels-photo-4197491.jpeg" + hd;
    if(name.includes('potato') || name.includes('urulai')) return "https://images.pexels.com/photos/144248/potatoes-vegetables-erdfrucht-bio-144248.jpeg" + hd;
    if(name.includes('carrot')) return "https://images.pexels.com/photos/143133/pexels-photo-143133.jpeg" + hd;
    if(name.includes('cabbage') || name.includes('muttaikose')) return "https://images.pexels.com/photos/2518893/pexels-photo-2518893.jpeg" + hd;
    if(name.includes('cauliflower') || name.includes('cauli')) return "https://images.pexels.com/photos/4831370/pexels-photo-4831370.jpeg" + hd;
    if(name.includes('brinjal') || name.includes('eggplant') || name.includes('kathiri')) return "https://images.pexels.com/photos/3215552/pexels-photo-3215552.jpeg" + hd;
    
    // 🌶️ SPICES & HERBS
    if(name.includes('chilli') || name.includes('pepper') || name.includes('milagai')) return "https://images.pexels.com/photos/928251/pexels-photo-928251.jpeg" + hd;
    if(name.includes('garlic') || name.includes('poondu')) return "https://images.pexels.com/photos/1393382/pexels-photo-1393382.jpeg" + hd;
    if(name.includes('ginger') || name.includes('inji')) return "https://images.pexels.com/photos/161556/ginger-plant-rhizome-161556.jpeg" + hd;
    if(name.includes('coriander') || name.includes('kothamalli') || name.includes('cilantro')) return "https://images.pexels.com/photos/277253/pexels-photo-277253.jpeg" + hd;
    if(name.includes('mint') || name.includes('pudina')) return "https://images.pexels.com/photos/7255167/pexels-photo-7255167.jpeg" + hd;
    if(name.includes('curry') || name.includes('karuveppilai')) return "https://images.pexels.com/photos/11258607/pexels-photo-11258607.jpeg" + hd;
    if(name.includes('lemon') || name.includes('elumichai')) return "https://images.pexels.com/photos/1414115/pexels-photo-1414115.jpeg" + hd;

    // 🥒 GOURDS & OTHERS
    if(name.includes('lady') || name.includes('okra') || name.includes('vendakkai') || name.includes('bhendi')) return "https://images.pexels.com/photos/5945848/pexels-photo-5945848.jpeg" + hd;
    if(name.includes('cucumber') || name.includes('vellarikkai') || name.includes('kheera')) return "https://images.pexels.com/photos/2329440/pexels-photo-2329440.jpeg" + hd;
    if(name.includes('bitter') || name.includes('pavakkai') || name.includes('karela')) return "https://images.pexels.com/photos/1327430/pexels-photo-1327430.jpeg" + hd;
    if(name.includes('bottle') || name.includes('sorakkai') || name.includes('lauki')) return "https://images.pexels.com/photos/11099688/pexels-photo-11099688.jpeg" + hd;
    if(name.includes('snake') || name.includes('pudalangai')) return "https://images.pexels.com/photos/1327430/pexels-photo-1327430.jpeg" + hd;
    if(name.includes('ridge') || name.includes('peerkangai')) return "https://images.pexels.com/photos/1327430/pexels-photo-1327430.jpeg" + hd;
    if(name.includes('ash') || name.includes('kalyana poosani')) return "https://images.pexels.com/photos/6083/food-halloween-fall-squash.jpg" + hd;
    if(name.includes('pumpkin') || name.includes('poosani')) return "https://images.pexels.com/photos/6083/food-halloween-fall-squash.jpg" + hd;
    if(name.includes('drumstick') || name.includes('murungakkai')) return "https://images.pexels.com/photos/1638280/pexels-photo-1638280.jpeg" + hd;
    if(name.includes('raw banana') || name.includes('plantain') || name.includes('vazhakkai')) return "https://images.pexels.com/photos/2872755/pexels-photo-2872755.jpeg" + hd;

    // 🫛 BEANS & PEAS
    if(name.includes('broad') || name.includes('avarakkai')) return "https://images.pexels.com/photos/3004798/pexels-photo-3004798.jpeg" + hd;
    if(name.includes('cluster') || name.includes('kothavarangai')) return "https://images.pexels.com/photos/3004798/pexels-photo-3004798.jpeg" + hd;
    if(name.includes('beans')) return "https://images.pexels.com/photos/3004798/pexels-photo-3004798.jpeg" + hd;
    if(name.includes('peas') || name.includes('pattani')) return "https://images.pexels.com/photos/255469/pexels-photo-255469.jpeg" + hd;
    if(name.includes('corn') || name.includes('cholam')) return "https://images.pexels.com/photos/60304/sweet-corn-corn-on-the-cob-corn-vegetables-60304.jpeg" + hd;

    // 🍠 ROOTS & EXOTIC
    if(name.includes('beetroot')) return "https://images.pexels.com/photos/4110474/pexels-photo-4110474.jpeg" + hd;
    if(name.includes('radish') || name.includes('mullangi')) return "https://images.pexels.com/photos/4050990/pexels-photo-4050990.jpeg" + hd;
    if(name.includes('sweet potato') || name.includes('sarkaraivalli')) return "https://images.pexels.com/photos/5945786/pexels-photo-5945786.jpeg" + hd;
    if(name.includes('yam') || name.includes('senai') || name.includes('seppan')) return "https://images.pexels.com/photos/5945786/pexels-photo-5945786.jpeg" + hd;
    if(name.includes('capsicum') || name.includes('bell pepper') || name.includes('kudaimilagai')) return "https://images.pexels.com/photos/2893639/pexels-photo-2893639.jpeg" + hd;
    if(name.includes('mushroom') || name.includes('kalan')) return "https://images.pexels.com/photos/289663/pexels-photo-289663.jpeg" + hd;
    if(name.includes('broccoli')) return "https://images.pexels.com/photos/47347/broccoli-vegetable-food-healthy-47347.jpeg" + hd;
    
    // 🥬 LEAFY GREENS
    if(name.includes('spinach') || name.includes('keerai') || name.includes('palak')) return "https://images.pexels.com/photos/2325843/pexels-photo-2325843.jpeg" + hd;

    // 🌍 FALLBACK IMAGE
    return "https://images.pexels.com/photos/1414651/pexels-photo-1414651.jpeg" + hd; 
}

function loadLiveProducts() {
    fetch('http://localhost:8080/api/products/all')
    .then(res => res.json())
    .then(data => {
        allLiveProducts = data.filter(p => p.status === 'Approved');
        renderRetailProducts(allLiveProducts);
        renderWholesaleProducts(allLiveProducts);
    })
    .catch(err => {
        const grid = document.getElementById('vegGrid');
        if(grid) grid.innerHTML = '<p style="color:var(--danger); font-weight:600;"><i class="fa-solid fa-triangle-exclamation"></i> Failed to connect to server.</p>';
    });
}

function getCartQty(name) {
    const item = cart.find(i => i.name === name);
    return item ? item.qty : 0;
}

function renderRetailProducts(products) {
    const grid = document.getElementById('vegGrid');
    if(!grid) return;
    if(products.length === 0) {
        grid.innerHTML = '<div style="grid-column: 1/-1; text-align:center; padding: 40px;"><i class="fa-solid fa-search" style="font-size:3rem; color:#cbd5e1; margin-bottom:15px;"></i><h3>No vegetables found!</h3></div>';
        return;
    }
    let html = '';
    products.forEach(p => {
        let imgSrc = getVegetableImage(p.vegetableName);
        let price = p.farmerPrice || p.price || 0;
        let actualAvailable = p.quantity - getCartQty(p.vegetableName);
        let stockClass = actualAvailable < 10 ? 'low' : '';

        html += `
        <div class="product-card">
            <span class="tag"><i class="fa-solid fa-tractor"></i> ${p.farmerName}</span>
            <div class="product-img-container"><img src="${imgSrc}" alt="${p.vegetableName}"></div>
            <h3>${p.vegetableName}</h3>
            <p class="stock-info ${stockClass}">Available: ${actualAvailable} KG</p>
            <div class="card-bottom">
                <div class="price">₹${price} <span>/ kg</span></div>
                <div class="qty-selector">
                    <button onclick="changeQty(this, -1)"><i class="fa-solid fa-minus"></i></button>
                    <input type="number" value="1" min="1" max="${actualAvailable}" readonly>
                    <button onclick="changeQty(this, 1)"><i class="fa-solid fa-plus"></i></button>
                </div>
            </div>
            <button class="btn-add" onclick="addToCart('${p.vegetableName}', ${price}, this, ${p.quantity})">
                <i class="fa-solid fa-bag-shopping"></i> Add to Cart
            </button>
        </div>`;
    });
    grid.innerHTML = html;
}

function renderWholesaleProducts(products) {
    const table = document.querySelector('#wholesale .data-table');
    if(!table) return;
    let html = '<tr><th>Item</th><th>Stock</th><th>Rate</th><th>Farmer</th><th>Action</th></tr>';
    const bulkProducts = products.filter(p => p.quantity >= 50);

    if(bulkProducts.length === 0) {
        table.innerHTML = html + '<tr><td colspan="5" style="text-align:center; padding:30px;">No bulk deals available.</td></tr>';
        return;
    }
    bulkProducts.forEach(p => {
        let price = p.farmerPrice || p.price || 0;
        let wholesalePrice = Math.floor(price * 0.85); 
        html += `
        <tr>
            <td style="font-weight:700;">${p.vegetableName}</td>
            <td>${p.quantity} KG</td>
            <td><span style="color:var(--primary); font-weight:800;">₹${wholesalePrice}</span> <del>₹${price}</del></td>
            <td>${p.farmerName}</td>
            <td><button class="btn-add" style="width:auto; padding: 8px 15px;" onclick="addBulkToCart('${p.vegetableName}', ${wholesalePrice}, 50, ${p.quantity})">Add 50KG</button></td>
        </tr>`;
    });
    table.innerHTML = html;
}

function switchTab(tabId, element) {
    document.querySelectorAll('.menu-btn').forEach(btn => btn.classList.remove('active'));
    element.classList.add('active');
    document.querySelectorAll('.shop-section').forEach(section => section.classList.remove('active'));
    const targetTab = document.getElementById(tabId);
    if(targetTab) targetTab.classList.add('active');
}

function changeQty(btn, delta) {
    const input = btn.parentElement.querySelector('input');
    let currentQty = parseInt(input.value);
    const maxQty = parseInt(input.getAttribute('max')) || 0;
    if(maxQty === 0) { showToast("Item is out of stock!", "error"); return; }
    currentQty += delta;
    if (currentQty < 1) currentQty = 1; 
    if (currentQty > maxQty) { showToast(`Only ${maxQty} KG left in stock!`, "error"); currentQty = maxQty; }
    input.value = currentQty;
}

function addToCart(name, price, btn, absoluteMax) {
    const card = btn.closest('.product-card');
    const qtyInput = card.querySelector('.qty-selector input');
    const qty = parseInt(qtyInput.value);
    processCartAddition(name, price, qty, btn, absoluteMax);
    qtyInput.value = 1; 
}

function addBulkToCart(name, price, minQty, absoluteMax) {
    processCartAddition(name, price, minQty, null, absoluteMax);
}

function processCartAddition(name, price, qty, btn, absoluteMax) {
    const existingItem = cart.find(item => item.name === name);
    const currentCartQty = existingItem ? existingItem.qty : 0;

    if (currentCartQty + qty > absoluteMax) {
        showToast(`Cannot add! Only ${absoluteMax - currentCartQty} KG left.`, "error");
        return;
    }

    if(existingItem) { existingItem.qty += qty; } else { cart.push({ name, price, qty }); }
    
    updateCartUI(); 
    
    const searchBox = document.getElementById('searchInput');
    if(searchBox && searchBox.value.trim() === "") renderRetailProducts(allLiveProducts);
    
    if(btn) { 
        showToast(`${qty} KG ${name} Added!`, "success"); 
        const originalText = btn.innerHTML;
        btn.innerHTML = '<i class="fa-solid fa-check"></i> Added';
        btn.style.background = '#059669'; btn.style.color = 'white';
        setTimeout(() => { btn.innerHTML = originalText; btn.style.background = ''; btn.style.color = ''; }, 1000);
    } else { 
        showToast(`Bulk ${name} Added!`, "success"); 
    }
}

// 🌍 ADDRESS SEARCH (LIVE GPS & DROPDOWN) 🌍
let debounceTimer;
function handleAddressInput() {
    const addrInput = document.getElementById('deliveryAddress');
    const suggestionsBox = document.getElementById('addressSuggestions');
    const distanceMsg = document.getElementById('distanceMsg');

    if(!addrInput || !suggestionsBox) return;

    if(addrInput.value.length < 3) {
        suggestionsBox.style.display = 'none';
        updateCartUI(); 
        return;
    }

    clearTimeout(debounceTimer);
    if(distanceMsg) distanceMsg.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Searching...`;

    debounceTimer = setTimeout(() => {
        fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${addrInput.value}&limit=5&countrycodes=IN`)
        .then(res => res.json())
        .then(data => {
            suggestionsBox.innerHTML = '';
            if(data.length > 0) {
                data.forEach(place => {
                    const li = document.createElement('li');
                    li.innerHTML = `<i class="fa-solid fa-location-dot"></i> <span>${place.display_name}</span>`;
                    li.onclick = () => selectAddress(place.lat, place.lon, place.display_name);
                    suggestionsBox.appendChild(li);
                });
                suggestionsBox.style.display = 'block';
                if(distanceMsg) distanceMsg.innerHTML = ``;
            } else {
                suggestionsBox.style.display = 'none';
                if(distanceMsg) distanceMsg.innerHTML = `<span style="color:var(--danger)">Location not found.</span>`;
            }
        });
        updateCartUI(); 
    }, 800); 
}

function selectAddress(lat, lon, displayName) {
    const addrInput = document.getElementById('deliveryAddress');
    const suggestionsBox = document.getElementById('addressSuggestions');
    const distanceMsg = document.getElementById('distanceMsg');

    if(addrInput) addrInput.value = displayName;
    if(suggestionsBox) suggestionsBox.style.display = 'none';
    
    const distance = calculateRealDistance(STORE_LAT, STORE_LON, lat, lon);
    if(distanceMsg) distanceMsg.innerHTML = `<i class="fa-solid fa-check-circle" style="color:var(--primary);"></i> Distance: <strong>${distance} KM</strong>`;
    
    updateCartUI();
}

function getUserLiveLocation() {
    const msgBox = document.getElementById('distanceMsg');
    const addrInput = document.getElementById('deliveryAddress');
    const suggestionsBox = document.getElementById('addressSuggestions');
    if(suggestionsBox) suggestionsBox.style.display = 'none';

    if (navigator.geolocation) {
        if(msgBox) msgBox.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Fetching live GPS...`;
        
        navigator.geolocation.getCurrentPosition((position) => {
            const userLat = position.coords.latitude;
            const userLon = position.coords.longitude;
            const distance = calculateRealDistance(STORE_LAT, STORE_LON, userLat, userLon);
            
            fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${userLat}&lon=${userLon}`)
            .then(res => res.json())
            .then(data => {
                if(addrInput) addrInput.value = data.display_name; 
                if(msgBox) msgBox.innerHTML = `<i class="fa-solid fa-location-crosshairs" style="color:var(--primary);"></i> Distance: <strong>${distance} KM</strong>`;
                updateCartUI(); 
                showToast("Location Captured!", "success");
            })
            .catch(() => {
                if(addrInput) addrInput.value = "GPS Location Captured";
                if(msgBox) msgBox.innerHTML = `<i class="fa-solid fa-location-crosshairs" style="color:var(--primary);"></i> Auto Located`;
                updateCartUI();
            });
        }, () => {
            if(msgBox) msgBox.innerHTML = `<span style="color:var(--danger);">Location Denied.</span>`;
            showToast("Please allow location access!", "error");
        });
    }
}

function calculateRealDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; 
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return Math.floor(R * c) || 1; 
}

// 🌟 STRICTLY FIXED BILLING - NO DISTANCE CHARGE INVOLVED 🌟
function updateCartUI() {
    let count = 0; subTotal = 0;
    const cartItemsContainer = document.getElementById('cartItems');
    const billingSection = document.getElementById('billingSection');
    const addrInput = document.getElementById('deliveryAddress');

    if(!cartItemsContainer || !billingSection) return; 

    if(cart.length === 0) {
        cartItemsContainer.innerHTML = `<div class="panel empty-state"><i class="fa-solid fa-basket-shopping"></i><h3>Cart is Empty</h3></div>`;
        const cartCount = document.getElementById('cartCount');
        if(cartCount) cartCount.style.display = 'none';
        billingSection.style.display = 'none';
    } else {
        const cartCount = document.getElementById('cartCount');
        if(cartCount) cartCount.style.display = 'inline-block';
        
        billingSection.style.display = 'block';
        cartItemsContainer.innerHTML = '';
        
        cart.forEach((item) => {
            count += item.qty;
            const itemTotal = item.price * item.qty;
            subTotal += itemTotal;
            cartItemsContainer.innerHTML += `
                <div class="cart-item">
                    <div>
                        <h4 style="font-weight:700; color:var(--text-main);">${item.name}</h4>
                        <p style="font-size:0.85rem; color:var(--text-muted);">${item.qty} kg x ₹${item.price}</p>
                    </div>
                    <div>
                        <h4 style="color:var(--primary-hover); font-weight:800; display:inline; margin-right:15px;">₹${itemTotal}</h4>
                        <button class="remove-item" onclick="removeFromCart('${item.name}')"><i class="fa-solid fa-trash"></i></button>
                    </div>
                </div>
            `;
        });

        // 👇 Fixed Delivery Charge Logic (₹40) 👇
        const deliveryLabel = document.getElementById('deliveryTypeLabel');
        
        if (addrInput && addrInput.value.trim() !== "") {
            deliveryCharge = 40; 
            if(deliveryLabel) deliveryLabel.innerText = `Fixed Delivery Fee`;
        } else {
            deliveryCharge = 0; 
            if(deliveryLabel) deliveryLabel.innerText = `Delivery Fee`;
        }

        if(cartCount) cartCount.innerText = count;
        const totalElem = document.getElementById('cartTotal');
        if(totalElem) totalElem.innerText = count;
        
        const subTotalElem = document.getElementById('cartSubTotal');
        if(subTotalElem) subTotalElem.innerText = subTotal;
        
        const deliveryChargeElem = document.getElementById('deliveryChargeDisplay');
        if(deliveryChargeElem) deliveryChargeElem.innerText = deliveryCharge;
        
        const finalTotalElem = document.getElementById('finalTotal');
        if(finalTotalElem) finalTotalElem.innerText = subTotal + deliveryCharge;
    }
}

function removeFromCart(name) { 
    cart = cart.filter(i => i.name !== name); 
    updateCartUI(); 
    renderRetailProducts(allLiveProducts); 
    showToast("Item removed from cart", "info");
}

function placeOrder() {
    const addrInput = document.getElementById('deliveryAddress');
    if(!addrInput || addrInput.value.trim() === "") { 
        showToast("Please enter delivery address!", "error"); 
        if(addrInput) addrInput.focus(); 
        return; 
    }

    const user = JSON.parse(localStorage.getItem("loggedInUser"));
    const orderData = {
        customerName: user.fullName,
        customerPhone: user.phoneNumber || "N/A",
        deliveryAddress: addrInput.value.trim(),
        orderItems: cart.map(item => `${item.name}: ${item.qty}kg`).join(", "), 
        totalAmount: subTotal + deliveryCharge
    };

    fetch('http://localhost:8080/api/orders/place', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
    })
    .then(res => res.json())
    .then(data => {
        showToast("Order Placed Successfully! 🛵", "success");
        
        myOrdersHistory.push({
            id: data.id || Math.floor(1000 + Math.random()*9000),
            items: orderData.orderItems,
            total: orderData.totalAmount,
            status: "on_the_way" 
        });
        
        cart = []; 
        addrInput.value = ""; 
        const distanceMsg = document.getElementById('distanceMsg');
        if(distanceMsg) distanceMsg.innerText = "";
        
        updateCartUI(); 
        renderRetailProducts(allLiveProducts);
        renderOrders();
        
        const orderBtn = document.querySelectorAll('.menu-btn')[3];
        if(orderBtn) switchTab('orders', orderBtn);
    })
    .catch(err => { showToast("Failed to connect to server.", "error"); });
}

function renderOrders() {
    const list = document.getElementById('ordersList');
    if(!list || myOrdersHistory.length === 0) return;
    list.innerHTML = '';
    myOrdersHistory.forEach(o => {
        list.innerHTML += `
        <div class="order-card">
            <div class="order-header">
                <div>
                    <h3 style="color:var(--text-main);">Order #${o.id}</h3>
                    <p style="color:var(--text-muted); font-size:0.85rem; margin-top:3px;">${o.items}</p>
                </div>
                <h3 style="color:var(--primary-hover); font-weight:800;">₹${o.total}</h3>
            </div>
            <div class="timeline">
                <div class="step completed"><div class="circle"><i class="fa-solid fa-check"></i></div><p>Placed</p></div>
                <div class="step completed"><div class="circle"><i class="fa-solid fa-box"></i></div><p>Packed</p></div>
                <div class="step active"><div class="circle"><i class="fa-solid fa-motorcycle"></i></div><p>On the Way 🛵</p></div>
                <div class="step"><div class="circle"></div><p>Delivered</p></div>
            </div>
        </div>`;
    });
}

function renderProfile() {
    const profileContent = document.getElementById('profileContent');
    if(!profileContent) return;
    const user = JSON.parse(localStorage.getItem("loggedInUser"));
    if(!user) return;

    profileContent.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px; border-bottom:1px solid var(--border-light); padding-bottom:15px;">
            <h3>Account Settings</h3>
            <button class="edit-btn" id="editProfileBtn" onclick="toggleEditProfile()"><i class="fa-solid fa-pen"></i> Edit</button>
        </div>
        <div style="display: flex; justify-content: space-between; padding: 15px 0; border-bottom: 1px dashed var(--border-light);">
            <span style="color: var(--text-muted); font-weight: 600;">Full Name</span>
            <span style="font-weight: 700;" id="profileName">${user.fullName}</span>
        </div>
        <div style="display: flex; justify-content: space-between; padding: 15px 0; border-bottom: 1px dashed var(--border-light);">
            <span style="color: var(--text-muted); font-weight: 600;">Phone</span>
            <span style="font-weight: 700;" id="profilePhone">${user.phoneNumber || 'N/A'}</span>
        </div>
        <div style="display: flex; justify-content: space-between; padding: 15px 0;">
            <span style="color: var(--text-muted); font-weight: 600;">Account</span>
            <span style="font-weight: 800; color:var(--primary);">${user.role.toUpperCase()}</span>
        </div>
    `;
}

function toggleEditProfile() {
    const btn = document.getElementById('editProfileBtn');
    const user = JSON.parse(localStorage.getItem("loggedInUser"));
    if(btn.innerText.includes("Edit")) {
        document.getElementById('profileName').innerHTML = `<input type="text" id="editName" class="profile-input" value="${user.fullName}">`;
        document.getElementById('profilePhone').innerHTML = `<input type="text" id="editPhone" class="profile-input" value="${user.phoneNumber || ''}" placeholder="Phone number">`;
        btn.innerHTML = `<i class="fa-solid fa-save"></i> Save`;
        btn.style.background = 'var(--primary)'; btn.style.color = 'white'; btn.style.border = 'none';
    } else {
        const editName = document.getElementById('editName');
        const editPhone = document.getElementById('editPhone');
        if(editName) user.fullName = editName.value;
        if(editPhone) user.phoneNumber = editPhone.value;
        localStorage.setItem("loggedInUser", JSON.stringify(user));
        const welcomeText = document.getElementById('welcomeText');
        if(welcomeText) welcomeText.innerText = `Dashboard, ${user.fullName.split(' ')[0]}`;
        showToast("Profile updated!", "success");
        renderProfile();
    }
}