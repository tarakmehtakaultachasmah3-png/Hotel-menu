// Security check for admin pages
if (window.location.pathname.includes("dashboard.html") || window.location.pathname.includes("admin.html")) {
    if (localStorage.getItem("isAdminLoggedIn") !== "true") {
        window.location.href = "login.html";
    }
}

const currentDateEl = document.getElementById('currentDate');
if (currentDateEl) currentDateEl.innerText = new Date().toDateString();

function loadAdminDashboard() {
    let orders = JSON.parse(localStorage.getItem('restaurantOrders')) || [];
    
    let totalRev = orders.reduce((sum, ord) => sum + parseFloat(ord.totalBill), 0);
    const revEl = document.getElementById('todayRevenue');
    const ordEl = document.getElementById('todayOrdersCount');
    const custEl = document.getElementById('activeCustomers');
    
    if(revEl) revEl.innerText = `₹${totalRev.toFixed(2)}`;
    if(ordEl) ordEl.innerText = orders.length;
    
    let uniqueTables = [...new Set(orders.map(o => o.tableNumber))].length;
    if(custEl) custEl.innerText = uniqueTables;

    const tableBody = document.getElementById('liveOrdersTable');
    if(tableBody) {
        tableBody.innerHTML = "";
        if (orders.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:gray; padding:20px;">No active orders yet.</td></tr>`;
            return;
        }

        orders.forEach((ord, index) => {
            let itemsList = ord.items.map(i => `${i.name} (Note: ${i.instruction})`).join('<br>');
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${ord.orderId}</td>
                <td><strong style="color: #fc8019;">${ord.tableNumber}</strong></td>
                <td>${ord.customerName}<br><small>${ord.phone}</small></td>
                <td>${itemsList}</td>
                <td>₹${ord.totalBill}</td>
                <td><span style="color:orange; font-weight:bold;">${ord.status}</span></td>
                <td><button onclick="completeOrder(${index})" class="btn-primary" style="padding:4px 8px; font-size:11px;">Complete</button></td>
            `;
            tableBody.appendChild(tr);
        });
    }
}

function completeOrder(index) {
    let orders = JSON.parse(localStorage.getItem('restaurantOrders')) || [];
    orders.splice(index, 1); // Order complete hone par list se hata sakte hain ya status change kar sakte hain
    localStorage.setItem('restaurantOrders', JSON.stringify(orders));
    loadAdminDashboard();
}

// Logout button handler
document.getElementById('logoutBtn')?.addEventListener('click', (e) => {
    e.preventDefault();
    localStorage.removeItem("isAdminLoggedIn");
    window.location.href = "login.html";
});

// Gallery se image select karke save karne ka system
document.getElementById('addFoodForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('foodNameInput').value;
    const category = document.getElementById('foodCategoryInput').value;
    const price = parseFloat(document.getElementById('foodPriceInput').value);
    const imageFile = document.getElementById('foodImageInput').files[0];

    if (imageFile) {
        const reader = new FileReader();
        reader.onload = function(event) {
            const base64Image = event.target.result;

            let foodMenu = JSON.parse(localStorage.getItem('foodMenu')) || [];
            let newItem = { 
                id: Date.now(), 
                name, 
                category, 
                price, 
                image: base64Image 
            };

            foodMenu.push(newItem);
            localStorage.setItem('foodMenu', JSON.stringify(foodMenu));
            alert("Food item and Gallery image successfully added to Menu!");
            e.target.reset();
        };
        reader.readAsDataURL(imageFile);
    }
});

loadAdminDashboard();
