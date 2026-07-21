let foodMenu = JSON.parse(localStorage.getItem('foodMenu')) || [
    { id: 1, name: "Margherita Pizza", category: "Pizza", price: 299, image: "https://images.unsplash.com/photo-1604382355076-af4b0eb60143?w=500" },
    { id: 2, name: "Cheese Burger", category: "Burger", price: 199, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500" }
];

let cart = [];
let currentSelectedItem = null;

const foodGrid = document.getElementById('foodGrid');
const cartSidebar = document.getElementById('cartSidebar');
const cartBtn = document.getElementById('cartBtn');
const closeCart = document.getElementById('closeCart');
const cartCount = document.getElementById('cartCount');
const customModal = document.getElementById('customModal');
const closeModal = document.querySelector('.close-modal');
const confirmCustomBtn = document.getElementById('confirmCustomBtn');
const checkoutBtn = document.getElementById('checkoutBtn');

function displayMenu(items) {
    if (!foodGrid) return;
    foodGrid.innerHTML = "";
    items.forEach(item => {
        const card = document.createElement('div');
        card.className = 'food-card';
        card.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="food-img">
            <div class="food-details">
                <h4>${item.name}</h4>
                <p>₹${item.price}</p>
                <button onclick="openCustomModal(${item.id})" class="btn-primary full-width" style="padding: 6px; font-size: 12px;">Add +</button>
            </div>
        `;
        foodGrid.appendChild(card);
    });
}

function openCustomModal(id) {
    currentSelectedItem = foodMenu.find(item => item.id === id);
    document.getElementById('modalFoodName').innerText = `Customize: ${currentSelectedItem.name}`;
    document.getElementById('customInputText').value = "";
    customModal.style.display = 'flex';
}

if (closeModal) {
    closeModal.onclick = () => customModal.style.display = 'none';
}

if (confirmCustomBtn) {
    confirmCustomBtn.onclick = () => {
        const customText = document.getElementById('customInputText').value;

        let cartItem = {
            ...currentSelectedItem,
            instruction: customText || "Standard",
            cartId: Date.now()
        };

        cart.push(cartItem);
        updateCartUI();
        customModal.style.display = 'none';
    };
}

function updateCartUI() {
    if (cartCount) cartCount.innerText = cart.length;
    const cartContainer = document.getElementById('cartItemsContainer');
    if (!cartContainer) return;
    
    cartContainer.innerHTML = "";

    let itemTotalVal = 0;
    cart.forEach((item, index) => {
        itemTotalVal += item.price;
        const row = document.createElement('div');
        row.className = 'cart-item-row';
        row.innerHTML = `
            <div>
                <strong>${item.name}</strong><br>
                <small style="color:gray;">Note: ${item.instruction}</small><br>
                <span style="color:#fc8019; font-weight:bold;">₹${item.price}</span>
            </div>
            <button onclick="removeFromCart(${index})" style="background:#ff6b6b; color:white; border:none; padding:4px 8px; border-radius:4px; cursor:pointer;"><i class="fa-solid fa-trash"></i></button>
        `;
        cartContainer.appendChild(row);
    });

    let gst = itemTotalVal * 0.05;
    let serviceTax = itemTotalVal * 0.025;
    let grandTotal = itemTotalVal + gst + serviceTax;

    if (document.getElementById('itemTotal')) {
        document.getElementById('itemTotal').innerText = `₹${itemTotalVal.toFixed(2)}`;
        document.getElementById('gstAmount').innerText = `₹${gst.toFixed(2)}`;
        document.getElementById('serviceTaxAmount').innerText = `₹${serviceTax.toFixed(2)}`;
        document.getElementById('grandTotal').innerText = `₹${grandTotal.toFixed(2)}`;
    }
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartUI();
}

if (cartBtn) cartBtn.onclick = () => cartSidebar.classList.add('open');
if (closeCart) closeCart.onclick = () => cartSidebar.classList.remove('open');

if (checkoutBtn) {
    checkoutBtn.onclick = () => {
        const name = document.getElementById('custName').value;
        const phone = document.getElementById('custPhone').value;
        const tableNo = document.getElementById('tableNumber').value;

        if(!name || !phone || !tableNo || cart.length === 0) {
            alert("Please enter Name, Phone, select Table Number, and add items!");
            return;
        }

        let itemTotalVal = cart.reduce((sum, item) => sum + item.price, 0);
        let finalBill = itemTotalVal + (itemTotalVal * 0.075);

        let newOrder = {
            orderId: 'ORD-' + Math.floor(1000 + Math.random() * 9000),
            customerName: name,
            phone: phone,
            tableNumber: tableNo,
            items: [...cart],
            totalBill: finalBill.toFixed(2),
            date: new Date().toLocaleDateString(),
            status: 'Preparing'
        };

        let existingOrders = JSON.parse(localStorage.getItem('restaurantOrders')) || [];
        existingOrders.push(newOrder);
        localStorage.setItem('restaurantOrders', JSON.stringify(existingOrders));

        alert(`✅ Order Placed Successfully for ${tableNo}!\nYour Bill is ₹${finalBill.toFixed(2)} (incl. GST & Service Tax).`);
        cart = [];
        updateCartUI();
        cartSidebar.classList.remove('open');
        document.getElementById('custName').value = "";
        document.getElementById('custPhone').value = "";
        document.getElementById('tableNumber').value = "";
    };
}

document.getElementById('searchInput')?.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase();
    const filtered = foodMenu.filter(item => item.name.toLowerCase().includes(query));
    displayMenu(filtered);
});

document.querySelectorAll('.cat-card').forEach(card => {
    card.addEventListener('click', (e) => {
        document.querySelectorAll('.cat-card').forEach(c => c.classList.remove('active'));
        e.target.classList.add('active');
        const cat = e.target.getAttribute('data-category');
        if(cat === 'all') {
            displayMenu(foodMenu);
        } else {
            displayMenu(foodMenu.filter(item => item.category === cat));
        }
    });
});

displayMenu(foodMenu);
