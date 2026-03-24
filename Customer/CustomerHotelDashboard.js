let cart = []; // கஸ்டமர் வாங்கும் பொருட்களை சேமிக்க

// பேஜ் லோட் ஆனதும் அட்மின் அப்ரூவ் பண்ண காய்கறிகளை எடுப்போம்
document.addEventListener('DOMContentLoaded', fetchApprovedProducts);

// 📌 1. Spring Boot-ல இருந்து காய்கறிகளை எடுக்க
function fetchApprovedProducts() {
    fetch('http://localhost:8080/api/products/approved')
    .then(res => res.json())
    .then(data => {
        const grid = document.getElementById('productGrid');
        grid.innerHTML = '';

        if(data.length === 0) {
            grid.innerHTML = `<h2 style="color: #64748b; grid-column: 1/-1; text-align: center;">Oops! No fresh veggies available right now. 🍅</h2>`;
            return;
        }

        data.forEach(p => {
            const card = `
                <div class="product-card">
                    <div class="farmer-badge"><i class="fa-solid fa-tractor"></i> Farmer Direct</div>
                    <div class="product-img-placeholder"><i class="fa-solid fa-leaf"></i></div>
                    <h3>${p.vegetableName}</h3>
                    <p class="product-qty">Available: ${p.quantity} KG</p>
                    <div class="price-row">
                        <div class="price">₹${p.expectedPrice} <span style="font-size:0.8rem; color:#94a3b8;">/ KG</span></div>
                        <button class="add-btn" onclick="addToCart(${p.id}, '${p.vegetableName}', ${p.expectedPrice})">Add to Cart</button>
                    </div>
                </div>
            `;
            grid.innerHTML += card;
        });
    })
    .catch(error => {
        document.getElementById('productGrid').innerHTML = `<h2 style="color: #ef4444; grid-column: 1/-1; text-align: center;">Failed to connect to Server!</h2>`;
    });
}

// 📌 2. Cart-ல் பொருளை சேர்ப்பது
function addToCart(id, name, price) {
    cart.push({ id, name, price });
    updateCartUI();
    // குட்டியா ஒரு Animation
    const badge = document.getElementById('cartCount');
    badge.style.transform = "scale(1.5)";
    setTimeout(() => badge.style.transform = "scale(1)", 200);
}

// 📌 3. Cart-ஐ அப்டேட் செய்வது
function updateCartUI() {
    document.getElementById('cartCount').innerText = cart.length;
    const cartContainer = document.getElementById('cartItems');
    const totalDisplay = document.getElementById('cartTotalDisplay');
    
    if(cart.length === 0) {
        cartContainer.innerHTML = `<div class="empty-cart"><i class="fa-solid fa-cart-arrow-down"></i><p>Your cart is empty!</p></div>`;
        totalDisplay.innerText = "₹0";
        return;
    }

    cartContainer.innerHTML = '';
    let total = 0;

    cart.forEach((item, index) => {
        total += item.price;
        cartContainer.innerHTML += `
            <div class="cart-item-card">
                <div class="cart-item-info">
                    <h4>${item.name} (1 KG)</h4>
                    <p>₹${item.price}</p>
                </div>
                <button class="remove-btn" onclick="removeFromCart(${index})"><i class="fa-solid fa-trash"></i></button>
            </div>
        `;
    });
    totalDisplay.innerText = `₹${total}`;
}

// 📌 4. Cart-ல் இருந்து பொருளை நீக்குவது
function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartUI();
}

// 📌 5. Cart Sidebar-ஐ திறக்க/மூட
function toggleCart() {
    document.getElementById('cartSidebar').classList.toggle('open');
    if(document.getElementById('cartSidebar').classList.contains('open')){
        document.getElementById('cartOverlay').style.display = 'block';
    } else {
        document.getElementById('cartOverlay').style.display = 'none';
    }
}

// 📌 6. Checkout (ஆர்டரை பேக்கெண்டுக்கு அனுப்புதல்)
function placeOrder() {
    if(cart.length === 0) {
        alert("Your cart is empty! Add some veggies first. 🍅");
        return;
    }

    const address = document.getElementById('deliveryAddress').value;
    if(!address) {
        alert("Please enter your delivery address! 🏠");
        return;
    }

    // Spring Boot க்கான டேட்டா
    const orderData = {
        customerName: "GreenBasket User", // (உண்மையான லாகின் டேட்டா இருந்தா அதை வைக்கலாம்)
        customerPhone: "9876543210", 
        address: address,
        items: cart.map(i => `${i.name} (1KG)`).join(', '),
        totalAmount: cart.reduce((sum, item) => sum + item.price, 0),
        status: "Pending Assignment" // இது அட்மினுக்கு போகும்
    };

    fetch('http://localhost:8080/api/orders/place', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
    })
    .then(res => {
        if(res.ok) {
            alert("🎉 Order Placed Successfully! Fresh veggies are on the way!");
            cart = []; // கார்ட்டை காலி செய்கிறோம்
            updateCartUI();
            toggleCart(); // கார்ட்டை மூடுகிறோம்
            document.getElementById('deliveryAddress').value = '';
        } else {
            alert("Failed to place order. Try again.");
        }
    })
    .catch(err => alert("Server error! Is Spring Boot running?"));
}