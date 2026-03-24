// பேஜ் ஓபன் ஆனதும் பெண்டிங் லிஸ்ட்டை லோட் பண்ணனும்
document.addEventListener('DOMContentLoaded', () => {
    loadPendingApprovals();
});

// 📌 Admin Tab Switcher Logic (பட்டன்கள் வேலை செய்ய)
function switchTab(tabId, element) {
    // 1. எல்லா பட்டன்ல இருந்தும் 'active' கலரை எடு
    document.querySelectorAll('.menu-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // 2. எந்த பட்டனை கிளிக் பண்ணாங்களோ அதுக்கு 'active' கலர் கொடு
    element.classList.add('active');

    // 3. எல்லா செக்‌ஷனையும் மறைச்சுடு (Hide all sections)
    document.querySelectorAll('.admin-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // 4. செலக்ட் பண்ண செக்‌ஷனை மட்டும் காட்டு (Show targeted section)
    document.getElementById(tabId).classList.add('active');

    // மேல இருக்குற டைட்டிலை மாத்துறதுக்கு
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
    
    document.querySelector('.top-nav h1').innerText = titles[tabId];

    // Approvals டேப்பை கிளிக் பண்ணா டேட்டா ரெஃப்ரெஷ் ஆகணும்
    if(tabId === 'approvals') {
        loadPendingApprovals();
    }
}

// 📌 பெண்டிங் டெலிவரி பாய் லிஸ்ட்டை ஸ்பிரிங் பூட்டில் இருந்து எடுப்பது
function loadPendingApprovals() {
    fetch('http://localhost:8080/api/users/pending')
    .then(res => res.json())
    .then(data => {
        const table = document.querySelector('#approvals .data-table');
        
        // டேபிள் ஹெட்டிங் மட்டும் இருக்கட்டும், பழைய டேட்டாவை அழிச்சிடலாம்
        table.innerHTML = `<tr><th>Name</th><th>Role</th><th>Phone</th><th>Status</th><th>Action</th></tr>`;

        if (data.length === 0) {
            table.innerHTML += `<tr><td colspan="5" style="text-align:center; color:#94a3b8;">No pending approvals right now! 🎉</td></tr>`;
            document.querySelector('.badge').innerText = '0'; // Badge count update
            return;
        }

        document.querySelector('.badge').innerText = data.length; // Badge count update

        data.forEach(user => {
            const row = `
                <tr>
                    <td><strong>${user.fullName}</strong></td>
                    <td><span class="role-badge delivery">${user.role.toUpperCase()}</span></td>
                    <td>${user.phoneNumber}</td>
                    <td><span class="status pending">${user.status}</span></td>
                    <td>
                        <button class="btn-approve" onclick="approveUser(${user.id})"><i class="fa-solid fa-check"></i> Approve</button> 
                        <button class="btn-reject" onclick="rejectUser(${user.id})"><i class="fa-solid fa-xmark"></i> Reject</button>
                    </td>
                </tr>
            `;
            table.innerHTML += row;
        });
    })
    .catch(err => console.error("Error loading pending users:", err));
}

// 📌 அட்மின் "Approve" பட்டனை கிளிக் செய்யும் போது
function approveUser(userId) {
    if(!confirm("Are you sure you want to approve this user?")) return;

    fetch(`http://localhost:8080/api/users/approve/${userId}`, {
        method: 'PUT'
    })
    .then(res => {
        if(res.ok) {
            alert("✅ User Approved Successfully! They can now login.");
            loadPendingApprovals(); // லிஸ்ட்டை ரெஃப்ரெஷ் பண்ணு
        } else {
            alert("❌ Failed to approve user.");
        }
    })
    .catch(err => alert("Server error! Is Spring Boot running?"));
}

// 📌 ரிஜெக்ட் பண்ற லாஜிக்
function rejectUser(userId) {
    if(confirm("Are you sure you want to REJECT this user?")) {
        alert("User rejected. (API connection pending)");
    }
}