// 📌 Navigation Control
function showSection(id) {
    document.querySelectorAll('.page-section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(id).classList.add('active');
    window.scrollTo(0, 0);
}

// 📌 Modal Control (Login Page-ஐ முதல்ல காட்டும்)
function openLogin() {
    document.getElementById('authModal').style.display = 'flex';
    document.getElementById('loginArea').style.display = "block";
    document.getElementById('signupArea').style.display = "none";
    if(document.getElementById('forgotPasswordArea')) {
        document.getElementById('forgotPasswordArea').style.display = "none";
    }
    document.getElementById('loginErrorText').innerText = ''; 
    document.getElementById('signupErrorText').innerText = '';
}

function closeModal() {
    document.getElementById('authModal').style.display = 'none';
}

function toggleAuth() {
    const login = document.getElementById('loginArea');
    const signup = document.getElementById('signupArea');
    
    document.getElementById('loginErrorText').innerText = '';
    document.getElementById('signupErrorText').innerText = '';

    if(login.style.display === "none") {
        login.style.display = "block";
        signup.style.display = "none";
    } else {
        login.style.display = "none";
        signup.style.display = "block";
        updateSignupFields(); 
    }
}

// 📌 Dynamic Signup Fields (டெலிவரி பாய்க்கு வண்டி நம்பர் கேட்கும்)
function updateSignupFields() {
    const role = document.getElementById('roleSelect').value;
    const fields = document.getElementById('dynamicFields');
    
    let html = `<div class="input-box"><i class="fa-solid fa-user"></i><input id="regName" type="text" placeholder="Full Name"></div>
                <div class="input-box"><i class="fa-solid fa-phone"></i><input id="regPhone" type="text" placeholder="Phone Number"></div>
                <div class="input-box"><i class="fa-solid fa-envelope"></i><input id="regEmail" type="email" placeholder="Email Address"></div>`;
    
    if(role === 'farmer') {
        html += `<div class="input-box"><i class="fa-solid fa-house"></i><input id="regVillage" type="text" placeholder="Village"></div>
                 <div class="input-box"><i class="fa-solid fa-location-crosshairs"></i><input id="regFarm" type="text" placeholder="Farm Location"></div>`;
    } else if(role === 'customer') {
        html += `<div class="input-box"><i class="fa-solid fa-map-pin"></i><input id="regAddress" type="text" placeholder="Full Address"></div>`;
    } else if(role === 'hotel') {
        html += `<div class="input-box"><i class="fa-solid fa-shop"></i><input id="regShop" type="text" placeholder="Shop/Hotel Name"></div>
                 <div class="input-box"><i class="fa-solid fa-user-tie"></i><input id="regOwner" type="text" placeholder="Owner Name"></div>`;
    } else if (role === 'delivery') {
        html += `<div class="input-box"><i class="fa-solid fa-motorcycle"></i><input id="regVehicle" type="text" placeholder="Vehicle Number"></div>
                 <div class="input-box"><i class="fa-solid fa-id-card"></i><input id="regLicense" type="text" placeholder="License Number"></div>`;
    }
    
    html += `<div class="input-box"><i class="fa-solid fa-lock"></i><input id="regPassword" type="password" placeholder="Create Password"></div>`;
    fields.innerHTML = html;
}

// 📌 Signup API
function handleSignup() {
    const errorText = document.getElementById('signupErrorText');
    const role = document.getElementById('roleSelect').value;
    const fullName = document.getElementById('regName') ? document.getElementById('regName').value : '';
    const phoneNumber = document.getElementById('regPhone') ? document.getElementById('regPhone').value : '';
    const email = document.getElementById('regEmail') ? document.getElementById('regEmail').value : '';
    const password = document.getElementById('regPassword') ? document.getElementById('regPassword').value : '';

    if(!fullName || !phoneNumber || !email || !password) {
        errorText.innerText = "* Please fill in all standard details!";
        return;
    }

    errorText.innerText = ""; 

    const userData = { role, fullName, phoneNumber, email, password };

    fetch('http://localhost:8080/api/users/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData) 
    })
    .then(response => {
        if(response.ok) {
            closeModal(); 
            // டெலிவரி பாய்க்கு மட்டும் "Wait for admin" மெசேஜ் காட்டும்
            if(role === 'delivery') {
                showPopup("Application Sent!", "Please wait for Admin approval to login.");
            } else {
                showPopup("Account Created!", "Successfully registered. Please Login."); 
            }

            // ஆட்டோமேட்டிக்கா லாகின் ஸ்க்ரீனுக்கு மாத்திடுறோம்!
            document.getElementById('signupArea').style.display = "none";
            document.getElementById('loginArea').style.display = "block";
        } else {
            errorText.innerText = "* Server error! Please try again.";
        }
    })
    .catch(error => {
        errorText.innerText = "* Failed to connect! Is Spring Boot running?";
    });
}

// 📌 Login API (With Ultra Admin Hack 🔥 & LocalStorage Fix)
function handleLogin() {
    const errorText = document.getElementById('loginErrorText');
    const identifier = document.getElementById('loginId').value.trim(); 
    const password = document.getElementById('loginPass').value.trim();

    if(!identifier || !password) {
        errorText.innerText = "* Please enter both ID and Password!";
        return;
    }

    errorText.innerText = "";

    // 🚀 ULTRA HACK: அட்மின் ஐடி போட்டா பேக்கெண்டுக்கே போகாம நேரா உள்ள போயிடும்! 🚀
    if (identifier === "admin@gmail.com" && password === "admin") {
        closeModal();
        showPopup("Welcome Admin!", "Redirecting to Admin Dashboard...");
        setTimeout(() => {
            window.location.href = 'adminDashboard.html'; // 👈 அட்மின் லிங்க்
        }, 1500);
        return; 
    }

    const loginData = { email: identifier, password: password };

    fetch('http://localhost:8080/api/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginData)
    })
    .then(async response => {
        const text = await response.text();
        
        // டெலிவரி பாய் அப்ரூவல் ஆகலனா ஸ்பிரிங் பூட் அனுப்புற மெசேஜ்
        if (!response.ok) {
            if(text.includes("Waiting for Admin Approval")) {
                throw new Error("Pending Admin Approval");
            }
            throw new Error("Invalid login");
        }
        return JSON.parse(text); 
    })
    .then(user => {
        closeModal();
        showPopup("Welcome Back!", "Redirecting to your Dashboard...");

        // 🔥🔥🔥 THE FIX: கஸ்டமர் பேரை அடுத்த பேஜ்ல காட்ட டேட்டாவை சேவ் பண்றோம் 🔥🔥🔥
        localStorage.setItem("loggedInUser", JSON.stringify(user));

        setTimeout(() => {
            const userRole = (user.role || "").toLowerCase().trim();
            
            // 👇 THE FIX: கஸ்டமர் பேஜுக்கு சரியான லிங்க் (customerShop.html) 👇
            if (userRole === 'admin') window.location.href = 'adminDashboard.html'; 
            else if (userRole === 'delivery') window.location.href = 'DeliveryScreen.html'; 
            else if (userRole === 'customer' || userRole === 'hotel') window.location.href = 'customerShop.html'; 
            else window.location.href = 'farmerDashboard.html'; 
        }, 1500); 
    })
    .catch(error => {
        if(error.message === "Pending Admin Approval") {
            errorText.innerText = "* Your account is waiting for Admin Approval!";
        } else {
            errorText.innerText = "* Invalid Phone/Email or Password!";
        }
    });
}

// 📌 Popup Display 
function showPopup(title, msg) {
    const box = document.getElementById('successBox');
    if (box) {
        document.getElementById('popTitle').innerText = title;
        document.getElementById('successMsg').innerText = msg;
        box.classList.add('show');
        setTimeout(() => box.classList.remove('show'), 3000); 
    }
}

// 📌 FORGOT PASSWORD API
function showForgotPassword() {
    document.getElementById('loginArea').style.display = "none";
    document.getElementById('signupArea').style.display = "none";
    document.getElementById('forgotPasswordArea').style.display = "block";
    document.getElementById('resetErrorText').innerText = '';
}

function backToLogin() {
    document.getElementById('forgotPasswordArea').style.display = "none";
    document.getElementById('signupArea').style.display = "none";
    document.getElementById('loginArea').style.display = "block";
}

function handleResetPassword() {
    const errorText = document.getElementById('resetErrorText');
    const identifier = document.getElementById('resetId').value;
    const newPassword = document.getElementById('resetPass').value;

    if(!identifier || !newPassword) {
        errorText.innerText = "* Please enter your ID and New Password!";
        return;
    }

    fetch('http://localhost:8080/api/users/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, newPassword })
    })
    .then(response => response.text())
    .then(data => {
        if (data === "Success") {
            backToLogin();
            showPopup("Password Updated!", "You can now login with your new password.");
        } else {
            errorText.innerText = "* Account not found! Check your Phone/Email.";
        }
    })
    .catch(error => errorText.innerText = "* Failed to connect to server!");
}