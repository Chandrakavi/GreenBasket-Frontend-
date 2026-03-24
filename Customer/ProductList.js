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

// 2. Add to Cart Function (Now reads the actual KG selected by user)
function addToCart(itemName, qtyInputId) {
    // அந்த குறிப்பிட்ட input பாக்ஸ்ல கஸ்டமர் என்ன நம்பர் குடுத்திருக்காருன்னு எடுக்கிறோம்
    let quantity = document.getElementById(qtyInputId).value;
    
    // கஸ்டமருக்கு Alert மெசேஜ்
    alert(`🛒 ${quantity} KG of ${itemName} has been added to your cart successfully!`);
    
    // Update Cart Notification Dot
    const dot = document.querySelector('.notif-icon .dot');
    if(dot) {
        let currentVal = parseInt(dot.innerText) || 0;
        dot.innerText = currentVal + 1;
        
        // Pop Animation
        dot.style.transform = "scale(1.5)";
        setTimeout(() => {
            dot.style.transform = "scale(1)";
        }, 200);
    }
}

// 3. Place Order Function
function placeOrder() {
    alert("🚀 Order Placed Successfully! Your fresh vegetables will be delivered within 24 hours.");
    
    // Auto-switch to "My Orders" tab
    const ordersTabBtn = document.querySelectorAll('.menu-item')[2];
    switchTab('myOrders', ordersTabBtn);
    
    // Reset Cart Dot to 0 after placing order
    const dot = document.querySelector('.notif-icon .dot');
    if(dot) dot.innerText = "0";
}