// 1. Tab Switching Function
function switchTab(tabId, element) {
    document.querySelectorAll('.menu-item').forEach(item => {
        item.classList.remove('active');
    });
    element.classList.add('active');

    document.querySelectorAll('.dash-section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(tabId).classList.add('active');

    const titleMap = {
        'viewProducts': 'Fresh Market',
        'cart': 'My Shopping Cart',
        'myOrders': 'Order History',
        'profile': 'Account Details'
    };
    document.getElementById('pageTitle').innerText = titleMap[tabId];
}

// 2. DYNAMIC CART LOGIC
let cart = []; // Empty Cart Array
const DELIVERY_FEE = 30; // 30 Rupees Delivery Charge

// Add Item to Cart Array
function addToCart(id, name, price, inputId, imageSrc) {
    let qty = parseInt(document.getElementById(inputId).value);
    
    // Check if item already in cart
    let existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        existingItem.qty += qty; 
    } else {
        cart.push({ id, name, price, qty, imageSrc });
    }

    alert(`🛒 Added ${qty} KG of ${name} to your cart!`);
    
    // Update Cart Notification Badge
    document.getElementById('cartBadge').innerText = cart.length;
    
    // Refresh Cart UI
    renderCart();
}

// Draw the Cart UI and Calculate Bill
function renderCart() {
    const listContainer = document.getElementById('cartItemsList');
    const billBox = document.getElementById('cartBillBox');

    // If Cart is Empty
    if (cart.length === 0) {
        listContainer.innerHTML = `
            <div style="text-align: center; color: #94a3b8; padding: 40px;">
                <i class="fa-solid fa-basket-shopping" style="font-size: 3rem; margin-bottom: 15px;"></i>
                <h3>Your cart is empty</h3>
                <p>Add fresh vegetables from the market!</p>
            </div>
        `;
        billBox.style.display = 'none'; 
        document.getElementById('cartBadge').innerText = "0";
        return;
    }

    // If items exist, draw them
    listContainer.innerHTML = "";
    let itemsTotalAmount = 0;

    cart.forEach((item, index) => {
        let itemTotalPrice = item.price * item.qty;
        itemsTotalAmount += itemTotalPrice;

        listContainer.innerHTML += `
            <div class="cart-item">
                <div class="cart-info">
                    <img src="${item.imageSrc}" class="cart-thumb">
                    <div>
                        <h4>${item.name}</h4>
                        <p>₹${item.price} per KG</p>
                    </div>
                </div>
                <div class="cart-controls">
                    <div class="qty-adjust">
                        <button class="qty-btn" onclick="updateQty(${index}, -1)">-</button>
                        <span class="qty-display">${item.qty}</span>
                        <button class="qty-btn" onclick="updateQty(${index}, 1)">+</button>
                    </div>
                    
                    <h4 class="item-total">₹${itemTotalPrice}</h4>
                    
                    <button class="remove-btn" onclick="removeItem(${index})" title="Remove">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>
            </div>
        `;
    });

    // Update Bill Box Numbers
    document.getElementById('itemsTotal').innerText = `₹${itemsTotalAmount}`;
    document.getElementById('finalTotal').innerText = `₹${itemsTotalAmount + DELIVERY_FEE}`;
    billBox.style.display = 'block'; 
}

// Increase or Decrease Qty
function updateQty(index, change) {
    if(cart[index].qty + change > 0) {
        cart[index].qty += change; 
        renderCart(); 
    }
}

// Remove item entirely
function removeItem(index) {
    cart.splice(index, 1); 
    renderCart(); 
}

// Final Place Order
function placeOrder() {
    alert("🚀 Order Placed Successfully! Your fresh vegetables will be delivered shortly.");
    
    // Clear Cart
    cart = []; 
    renderCart();
    
    // Switch to Orders Page
    const ordersTabBtn = document.querySelectorAll('.menu-item')[2];
    switchTab('myOrders', ordersTabBtn);
}