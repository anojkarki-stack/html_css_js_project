const $ = id => document.getElementById(id);

function getData(key, fallback = []) {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
        return fallback;
    }
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function today() {
    return new Date().toLocaleDateString();
}

function id(prefix) {
    return prefix + Date.now().toString().slice(-7) + Math.floor(Math.random() * 100);
}

function money(value) {
    return "Rs. " + Number(value || 0).toLocaleString("en-IN");
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function notify(message) {
    const toast = $("toast");
    if (!toast) {
        alert(message);
        return;
    }

    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 3000);
}

function openModal(name) {
    $(name)?.classList.add("show");
}

function closeModal(name) {
    $(name)?.classList.remove("show");
}

let users = getData("sp_users");
let products = getData("sp_products");
let customers = getData("sp_customers");
let suppliers = getData("sp_suppliers");
let sales = getData("sp_sales");
let purchases = getData("sp_purchases");
let history = getData("sp_history");
let currentUser = getData("sp_currentUser", null);
let orders = getData("sp_orders");

const ADMIN_EMAIL = "admin@stockpro.com";
const ADMIN_PASSWORD = "Admin@123";

users.forEach(user => {
    if (!user.role) user.role = "customer";
});

let admin = users.find(user => user.email.toLowerCase() === ADMIN_EMAIL);

if (!admin) {
    users.push({
        id: "ADMIN001",
        name: "StockPro Administrator",
        email: ADMIN_EMAIL,
        phone: "",
        password: ADMIN_PASSWORD,
        role: "admin"
    });
} else {
    admin.role = "admin";
    admin.password = ADMIN_PASSWORD;
}

saveData("sp_users", users);

if (products.length === 0) {
    products = [
        {
            id: "PRD1001",
            name: "Wireless Mouse",
            category: "Electronics",
            cost: 500,
            price: 750,
            quantity: 50,
            minimum: 10,
            description: "Wireless optical mouse"
        },
        {
            id: "PRD1002",
            name: "Mechanical Keyboard",
            category: "Electronics",
            cost: 1800,
            price: 2500,
            quantity: 30,
            minimum: 5,
            description: "Mechanical USB keyboard"
        },
        {
            id: "PRD1003",
            name: "USB Flash Drive 32GB",
            category: "Accessories",
            cost: 400,
            price: 600,
            quantity: 75,
            minimum: 15,
            description: "32GB USB flash drive"
        },
        {
            id: "PRD1004",
            name: "Laptop Stand",
            category: "Accessories",
            cost: 800,
            price: 1200,
            quantity: 25,
            minimum: 5,
            description: "Adjustable laptop stand"
        },
        {
            id: "PRD1005",
            name: "Notebook",
            category: "Stationery",
            cost: 80,
            price: 120,
            quantity: 100,
            minimum: 20,
            description: "A4 ruled notebook"
        },
        {
            id: "PRD1006",
            name: "Ball Pen",
            category: "Stationery",
            cost: 15,
            price: 25,
            quantity: 200,
            minimum: 30,
            description: "Blue ink ball pen"
        },
        {
            id: "PRD1007",
            name: "Headphones",
            category: "Electronics",
            cost: 1200,
            price: 1800,
            quantity: 3,
            minimum: 10,
            description: "Wired stereo headphones"
        },
        {
            id: "PRD1008",
            name: "Power Bank",
            category: "Electronics",
            cost: 1500,
            price: 2200,
            quantity: 0,
            minimum: 5,
            description: "10000mAh power bank"
        }
    ];

    saveData("sp_products", products);

    history = products
        .filter(p => p.quantity > 0)
        .map(p => ({
            date: today(),
            product: p.name,
            type: "in",
            quantity: p.quantity,
            reason: "Initial stock"
        }));

    saveData("sp_history", history);
}

function saveEverything() {
    saveData("sp_products", products);
    saveData("sp_customers", customers);
    saveData("sp_suppliers", suppliers);
    saveData("sp_sales", sales);
    saveData("sp_purchases", purchases);
    saveData("sp_history", history);
    saveData("sp_orders", orders);
    renderAll();
}

$("showRegister").onclick = e => {
    e.preventDefault();
    $("loginForm").classList.add("hidden");
    $("registerForm").classList.remove("hidden");
};

$("showLogin").onclick = e => {
    e.preventDefault();
    $("registerForm").classList.add("hidden");
    $("loginForm").classList.remove("hidden");
};

$("registerFormElement").onsubmit = e => {
    e.preventDefault();

    const name = $("regName").value.trim();
    const email = $("regEmail").value.trim().toLowerCase();
    const phone = $("regPhone").value.trim();
    const password = $("regPassword").value;
    const confirm = $("regConfirm").value;

    if (password.length < 6) {
        return notify("Password must have at least 6 characters.");
    }

    if (password !== confirm) {
        return notify("Passwords do not match.");
    }

    if (users.some(u => u.email.toLowerCase() === email)) {
        return notify("This email is already registered.");
    }

    users.push({
        id: id("USR"),
        name,
        email,
        phone,
        password,
        role: "customer"
    });

    saveData("sp_users", users);

    $("registerFormElement").reset();
    $("registerForm").classList.add("hidden");
    $("loginForm").classList.remove("hidden");
    $("loginEmail").value = email;

    notify("Registration successful. Please login.");
};

$("loginFormElement").onsubmit = e => {
    e.preventDefault();

    const email = $("loginEmail").value.trim().toLowerCase();
    const password = $("loginPassword").value;

    const user = users.find(u =>
        u.email.toLowerCase() === email && u.password === password
    );

    if (!user) {
        return notify("Invalid email or password.");
    }

    currentUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role || "customer"
    };

    saveData("sp_currentUser", currentUser);
    $("loginFormElement").reset();
    showApp();
};

function showApp() {
    if (!currentUser) return;

    $("authPage").classList.add("hidden");
    $("app").classList.remove("hidden");

    $("headerName").textContent = currentUser.name;
    $("userAvatar").textContent = currentUser.name.charAt(0).toUpperCase();

    const roleLabel = $("headerName").parentElement.querySelector("small");

    if (roleLabel) {
        roleLabel.textContent =
            currentUser.role === "admin" ? "Administrator" : "Customer";
    }

    $("profileName").textContent = currentUser.name;
    $("profileEmail").textContent = currentUser.email;
    $("profilePhone").textContent = currentUser.phone || "";
    $("profileAvatar").textContent = currentUser.name.charAt(0).toUpperCase();

    const customerArea = ensureCustomerArea();

    document.querySelectorAll(".nav-link[data-page]").forEach(link => {
        const page = link.dataset.page;

        link.classList.toggle(
            "hidden",
            currentUser.role !== "admin" && page !== "profile"
        );
    });

    document.querySelectorAll(".menu-heading").forEach(el => {
        el.classList.toggle("hidden", currentUser.role !== "admin");
    });

    if (currentUser.role === "admin") {
        customerArea.classList.add("hidden");

        document.querySelectorAll(".page").forEach(page => {
            page.classList.remove("hidden");
        });

        renderAll();
        showPage("dashboard");
    } else {
        document.querySelectorAll(".page").forEach(page => {
            page.classList.add("hidden");
        });

        customerArea.classList.remove("hidden");
        renderCustomerArea();
    }
}

function logout() {
    currentUser = null;
    saveData("sp_currentUser", null);

    $("app").classList.add("hidden");
    $("authPage").classList.remove("hidden");
    $("loginForm").classList.remove("hidden");
    $("registerForm").classList.add("hidden");

    notify("You have logged out.");
}

$("logoutBtn").onclick = e => {
    e.preventDefault();
    logout();
};

function showPage(page) {
    if (currentUser && currentUser.role !== "admin") {
        if (page === "profile") {
            ensureCustomerArea().classList.add("hidden");

            document.querySelectorAll(".page").forEach(item => {
                item.classList.remove("active-page");
                item.classList.add("hidden");
            });

            $("profile").classList.remove("hidden");
            $("profile").classList.add("active-page");
            return;
        }

        notify("This section is available to administrators only.");
        return;
    }

    document.querySelectorAll(".page").forEach(p => {
        p.classList.remove("active-page");
    });

    $(page).classList.remove("hidden");
    $(page).classList.add("active-page");

    document.querySelectorAll(".nav-link[data-page]").forEach(link => {
        link.classList.toggle("active", link.dataset.page === page);
    });

    const titles = {
        dashboard: "Dashboard",
        products: "Products",
        stock: "Stock Management",
        sales: "Sales Management",
        purchases: "Purchase Management",
        customers: "Customers",
        suppliers: "Suppliers",
        reports: "Reports",
        notifications: "Notifications",
        profile: "My Profile"
    };

    $("pageTitle").textContent = titles[page] || "Dashboard";

    renderAll();
}

document.querySelectorAll(".nav-link[data-page]").forEach(link => {
    link.onclick = e => {
        e.preventDefault();
        showPage(link.dataset.page);
    };
});

function productStatus(p) {
    if (p.quantity <= 0) return "Out of Stock";
    if (p.quantity <= p.minimum) return "Low Stock";
    return "In Stock";
}

function statusHTML(p) {
    const status = productStatus(p);
    const cls = status === "In Stock" ? "good" :
        status === "Low Stock" ? "low" : "out";

    return `<span class="status ${cls}">${status}</span>`;
}

$("productForm").onsubmit = e => {
    e.preventDefault();

    const editId = $("editProductId").value;

    const product = {
        id: editId || id("PRD"),
        name: $("productName").value.trim(),
        category: $("productCategory").value,
        cost: Number($("costPrice").value),
        price: Number($("sellingPrice").value),
        quantity: Number($("productQuantity").value),
        minimum: Number($("minimumStock").value),
        description: $("productDescription").value.trim()
    };

    if (!product.name) return notify("Enter product name.");
    if (product.cost < 0 || product.price < 0 || product.quantity < 0) {
        return notify("Values cannot be negative.");
    }

    if (product.price < product.cost) {
        return notify("Selling price is below cost price.");
    }

    if (editId) {
        const index = products.findIndex(p => p.id === editId);

        if (index === -1) return notify("Product not found.");

        const old = products[index];
        const difference = product.quantity - old.quantity;

        if (difference !== 0) {
            history.unshift({
                date: today(),
                product: product.name,
                type: difference > 0 ? "in" : "out",
                quantity: Math.abs(difference),
                reason: "Manual stock adjustment"
            });
        }

        products[index] = product;
        notify("Product updated successfully.");
    } else {
        products.push(product);

        if (product.quantity > 0) {
            history.unshift({
                date: today(),
                product: product.name,
                type: "in",
                quantity: product.quantity,
                reason: "Initial stock"
            });
        }

        notify("Product added successfully.");
    }

    $("productForm").reset();
    $("editProductId").value = "";
    closeModal("productModal");
    saveEverything();
};

function editProduct(productId) {
    const p = products.find(x => x.id === productId);
    if (!p) return;

    $("editProductId").value = p.id;
    $("productName").value = p.name;
    $("productCategory").value = p.category;
    $("costPrice").value = p.cost;
    $("sellingPrice").value = p.price;
    $("productQuantity").value = p.quantity;
    $("minimumStock").value = p.minimum;
    $("productDescription").value = p.description || "";

    openModal("productModal");
}

function deleteProduct(productId) {
    const p = products.find(x => x.id === productId);
    if (!p) return;

    if (sales.some(s => s.productId === productId) ||
        purchases.some(s => s.productId === productId) ||
        orders.some(o => o.productId === productId)) {
        return notify("This product has transaction records and cannot be deleted.");
    }

    if (!confirm("Delete " + p.name + "?")) return;

    products = products.filter(p => p.id !== productId);
    saveEverything();
    notify("Product deleted.");
}

function renderProducts() {
    const search = ($("productSearch")?.value || "").toLowerCase();
    const category = $("categoryFilter")?.value || "";

    const filtered = products.filter(p =>
        p.name.toLowerCase().includes(search) &&
        (!category || p.category === category)
    );

    $("productTable").innerHTML = filtered.map(p => `
        <tr>
            <td>${escapeHTML(p.id)}</td>
            <td>${escapeHTML(p.name)}</td>
            <td>${escapeHTML(p.category)}</td>
            <td>${money(p.cost)}</td>
            <td>${money(p.price)}</td>
            <td>${p.quantity}</td>
            <td>${statusHTML(p)}</td>
            <td>
                <button class="action-btn" onclick="editProduct('${p.id}')">
                    <i class="fa fa-edit"></i>
                </button>
                <button class="action-btn delete-btn" onclick="deleteProduct('${p.id}')">
                    <i class="fa fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join("") || `<tr><td colspan="8">No products found.</td></tr>`;
}

if ($("productSearch")) $("productSearch").oninput = renderProducts;
if ($("categoryFilter")) $("categoryFilter").onchange = renderProducts;

$("stockForm").onsubmit = e => {
    e.preventDefault();

    const product = products.find(p => p.id === $("stockProduct").value);
    const quantity = Number($("stockQuantity").value);
    const type = $("stockType").value;

    if (!product) return notify("Please select a product.");
    if (quantity <= 0) return notify("Enter a valid quantity.");

    if (type === "out" && quantity > product.quantity) {
        return notify("Not enough stock available.");
    }

    product.quantity += type === "in" ? quantity : -quantity;

    history.unshift({
        date: today(),
        product: product.name,
        type,
        quantity,
        reason: $("stockReason").value.trim() || "Stock adjustment"
    });

    $("stockForm").reset();
    saveEverything();
    notify("Stock updated successfully.");
};

function renderStock() {
    const inCount = history
        .filter(h => h.type === "in")
        .reduce((sum, h) => sum + Number(h.quantity), 0);

    const outCount = history
        .filter(h => h.type === "out")
        .reduce((sum, h) => sum + Number(h.quantity), 0);

    $("stockInCount").textContent = inCount;
    $("stockOutCount").textContent = outCount;

    $("availableUnits").textContent =
        products.reduce((sum, p) => sum + Number(p.quantity), 0);

    $("stockProduct").innerHTML = products.map(p => `
        <option value="${p.id}">
            ${escapeHTML(p.name)} (${p.quantity} available)
        </option>
    `).join("");

    $("stockHistory").innerHTML = history.map(h => `
        <tr>
            <td>${escapeHTML(h.date)}</td>
            <td>${escapeHTML(h.product)}</td>
            <td>
                <span class="status ${h.type === "in" ? "good" : "low"}">
                    ${h.type === "in" ? "Stock In" : "Stock Out"}
                </span>
            </td>
            <td>${h.quantity}</td>
            <td>${escapeHTML(h.reason)}</td>
        </tr>
    `).join("") || `<tr><td colspan="5">No stock history available.</td></tr>`;
}

function renderSelects() {
    $("saleProduct").innerHTML = products.map(p => `
        <option value="${p.id}">
            ${escapeHTML(p.name)} - ${money(p.price)} (${p.quantity} available)
        </option>
    `).join("");

    $("purchaseProduct").innerHTML = products.map(p => `
        <option value="${p.id}">${escapeHTML(p.name)}</option>
    `).join("");

    $("saleCustomer").innerHTML = customers.map(c => `
        <option value="${c.id}">${escapeHTML(c.name)}</option>
    `).join("");

    $("purchaseSupplier").innerHTML = suppliers.map(s => `
        <option value="${s.id}">${escapeHTML(s.name)}</option>
    `).join("");
}

$("saleForm").onsubmit = e => {
    e.preventDefault();

    const product = products.find(p => p.id === $("saleProduct").value);
    const customer = customers.find(c => c.id === $("saleCustomer").value);
    const quantity = Number($("saleQuantity").value);

    if (!product || !customer) {
        return notify("Add a customer and product first.");
    }

    if (quantity <= 0 || quantity > product.quantity) {
        return notify("Invalid quantity or insufficient stock.");
    }

    product.quantity -= quantity;

    sales.unshift({
        id: id("SAL"),
        date: today(),
        customer: customer.name,
        customerId: customer.id,
        product: product.name,
        productId: product.id,
        quantity,
        total: quantity * product.price,
        cost: quantity * product.cost
    });

    history.unshift({
        date: today(),
        product: product.name,
        type: "out",
        quantity,
        reason: "Product sale"
    });

    $("saleForm").reset();
    closeModal("saleModal");
    saveEverything();
    notify("Sale recorded successfully.");
};

$("purchaseForm").onsubmit = e => {
    e.preventDefault();

    const product = products.find(p => p.id === $("purchaseProduct").value);
    const supplier = suppliers.find(s => s.id === $("purchaseSupplier").value);
    const quantity = Number($("purchaseQuantity").value);

    if (!product || !supplier) {
        return notify("Add a supplier and product first.");
    }

    if (quantity <= 0) return notify("Enter a valid quantity.");

    product.quantity += quantity;

    purchases.unshift({
        id: id("PUR"),
        date: today(),
        supplier: supplier.name,
        supplierId: supplier.id,
        product: product.name,
        productId: product.id,
        quantity,
        total: quantity * product.cost
    });

    history.unshift({
        date: today(),
        product: product.name,
        type: "in",
        quantity,
        reason: "Purchase from " + supplier.name
    });

    $("purchaseForm").reset();
    closeModal("purchaseModal");
    saveEverything();
    notify("Purchase recorded successfully.");
};

$("customerForm").onsubmit = e => {
    e.preventDefault();

    customers.push({
        id: id("CUS"),
        name: $("customerName").value.trim(),
        email: $("customerEmail").value.trim(),
        phone: $("customerPhone").value.trim(),
        address: $("customerAddress").value.trim()
    });

    $("customerForm").reset();
    closeModal("customerModal");
    saveEverything();
    notify("Customer added successfully.");
};

$("supplierForm").onsubmit = e => {
    e.preventDefault();

    suppliers.push({
        id: id("SUP"),
        name: $("supplierName").value.trim(),
        email: $("supplierEmail").value.trim(),
        phone: $("supplierPhone").value.trim(),
        company: $("supplierCompany").value.trim()
    });

    $("supplierForm").reset();
    closeModal("supplierModal");
    saveEverything();
    notify("Supplier added successfully.");
};

function deleteCustomer(customerId) {
    if (sales.some(s => s.customerId === customerId)) {
        return notify("Customer has sales records and cannot be deleted.");
    }

    if (!confirm("Delete this customer?")) return;

    customers = customers.filter(c => c.id !== customerId);
    saveEverything();
}

function deleteSupplier(supplierId) {
    if (purchases.some(p => p.supplierId === supplierId)) {
        return notify("Supplier has purchase records and cannot be deleted.");
    }

    if (!confirm("Delete this supplier?")) return;

    suppliers = suppliers.filter(s => s.id !== supplierId);
    saveEverything();
}

function renderCustomers() {
    $("customerTable").innerHTML = customers.map(c => `
        <tr>
            <td>${escapeHTML(c.id)}</td>
            <td>${escapeHTML(c.name)}</td>
            <td>${escapeHTML(c.email)}</td>
            <td>${escapeHTML(c.phone)}</td>
            <td>${escapeHTML(c.address)}</td>
            <td>
                <button class="action-btn delete-btn" onclick="deleteCustomer('${c.id}')">
                    <i class="fa fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join("") || `<tr><td colspan="6">No customers registered.</td></tr>`;
}

function renderSuppliers() {
    $("supplierTable").innerHTML = suppliers.map(s => `
        <tr>
            <td>${escapeHTML(s.id)}</td>
            <td>${escapeHTML(s.name)}</td>
            <td>${escapeHTML(s.email)}</td>
            <td>${escapeHTML(s.phone)}</td>
            <td>${escapeHTML(s.company)}</td>
            <td>
                <button class="action-btn delete-btn" onclick="deleteSupplier('${s.id}')">
                    <i class="fa fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join("") || `<tr><td colspan="6">No suppliers registered.</td></tr>`;
}

function renderSales() {
    $("salesTable").innerHTML = sales.map(s => `
        <tr>
            <td>${escapeHTML(s.id)}</td>
            <td>${escapeHTML(s.date)}</td>
            <td>${escapeHTML(s.customer)}</td>
            <td>${escapeHTML(s.product)}</td>
            <td>${s.quantity}</td>
            <td>${money(s.total)}</td>
        </tr>
    `).join("") || `<tr><td colspan="6">No sales records.</td></tr>`;
}

function renderPurchases() {
    $("purchaseTable").innerHTML = purchases.map(p => `
        <tr>
            <td>${escapeHTML(p.id)}</td>
            <td>${escapeHTML(p.date)}</td>
            <td>${escapeHTML(p.supplier)}</td>
            <td>${escapeHTML(p.product)}</td>
            <td>${p.quantity}</td>
            <td>${money(p.total)}</td>
        </tr>
    `).join("") || `<tr><td colspan="6">No purchase records.</td></tr>`;
}

function renderDashboard() {
    const stock = products.reduce((s, p) => s + p.quantity, 0);
    const value = products.reduce((s, p) => s + p.quantity * p.cost, 0);
    const revenue = sales.reduce((s, p) => s + p.total, 0);
    const purchaseTotal = purchases.reduce((s, p) => s + p.total, 0);
    const low = products.filter(p => p.quantity <= p.minimum).length;

    $("totalProducts").textContent = products.length;
    $("totalStock").textContent = stock;
    $("stockValue").textContent = money(value);
    $("lowStock").textContent = low;
    $("totalSales").textContent = money(revenue);
    $("totalPurchases").textContent = money(purchaseTotal);
    $("totalCustomers").textContent = customers.length;
    $("totalSuppliers").textContent = suppliers.length;

    $("recentProducts").innerHTML = [...products].slice(-5).reverse().map(p => `
        <tr>
            <td>${escapeHTML(p.name)}</td>
            <td>${escapeHTML(p.category)}</td>
            <td>${money(p.price)}</td>
            <td>${p.quantity}</td>
            <td>${statusHTML(p)}</td>
        </tr>
    `).join("") || `<tr><td colspan="5">No products added yet.</td></tr>`;

    $("alertCount").textContent = low;

    const notifications = products.filter(p => p.quantity <= p.minimum);

    $("notificationList").innerHTML = notifications.map(p => `
        <div class="notification-item">
            <i class="fa-solid fa-triangle-exclamation"></i>
            <strong>${escapeHTML(p.name)}</strong>
            has only ${p.quantity} units remaining.
        </div>
    `).join("") || `<div class="notification-item">All products have sufficient stock.</div>`;

    renderCharts();
}

let salesChart;
let stockChart;

function renderCharts() {
    if (typeof Chart === "undefined") return;
    if (!$("salesChart") || !$("stockChart")) return;

    if (salesChart) salesChart.destroy();
    if (stockChart) stockChart.destroy();

    const lastDays = [];
    const salesValues = [];

    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const date = d.toLocaleDateString();

        lastDays.push(d.toLocaleDateString("en", { weekday: "short" }));

        salesValues.push(
            sales.filter(s => s.date === date)
                .reduce((sum, s) => sum + s.total, 0)
        );
    }

    salesChart = new Chart($("salesChart").getContext("2d"), {
        type: "line",
        data: {
            labels: lastDays,
            datasets: [{
                label: "Sales (Rs.)",
                data: salesValues,
                borderColor: "#9b78ff",
                backgroundColor: "#8b5cf633",
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { labels: { color: "#cbd5e1" } }
            },
            scales: {
                x: {
                    ticks: { color: "#94a3b8" },
                    grid: { color: "#283246" }
                },
                y: {
                    beginAtZero: true,
                    ticks: { color: "#94a3b8" },
                    grid: { color: "#283246" }
                }
            }
        }
    });

    const categories = [...new Set(products.map(p => p.category))];

    const categoryValues = categories.map(category =>
        products.filter(p => p.category === category)
            .reduce((sum, p) => sum + p.quantity, 0)
    );

    stockChart = new Chart($("stockChart").getContext("2d"), {
        type: "doughnut",
        data: {
            labels: categories,
            datasets: [{
                data: categoryValues,
                backgroundColor: [
                    "#8b5cf6", "#3b82f6", "#22c55e",
                    "#f59e0b", "#ec4899", "#06b6d4"
                ],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: "bottom",
                    labels: { color: "#cbd5e1", padding: 15 }
                }
            }
        }
    });
}

function renderReports() {
    const revenue = sales.reduce((s, p) => s + p.total, 0);
    const cost = sales.reduce((s, p) => s + p.cost, 0);
    const profit = revenue - cost;

    $("reportRevenue").textContent = money(revenue);
    $("reportCost").textContent = money(cost);
    $("reportProfit").textContent = money(profit);

    $("reportTable").innerHTML = products.map(p => `
        <tr>
            <td>${escapeHTML(p.name)}</td>
            <td>${p.quantity}</td>
            <td>${money(p.cost)}</td>
            <td>${money(p.quantity * p.cost)}</td>
        </tr>
    `).join("") || `<tr><td colspan="4">No products available.</td></tr>`;
}

function exportProducts() {
    const rows = [
        ["Product ID", "Name", "Category", "Cost Price", "Selling Price", "Quantity", "Status"],
        ...products.map(p => [
            p.id, p.name, p.category, p.cost, p.price, p.quantity, productStatus(p)
        ])
    ];

    const csv = rows.map(row =>
        row.map(value => '"' + String(value).replace(/"/g, '""') + '"').join(",")
    ).join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
        type: "text/csv;charset=utf-8;"
    });

    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "inventory-report.csv";
    link.click();

    URL.revokeObjectURL(link.href);
}

function renderAll() {
    renderProducts();
    renderStock();
    renderSales();
    renderPurchases();
    renderCustomers();
    renderSuppliers();
    renderDashboard();
    renderReports();
    renderSelects();
}

function ensureCustomerArea() {
    let area = $("customerArea");

    if (!area) {
        area = document.createElement("section");
        area.id = "customerArea";
        area.className = "customer-area hidden";

        document.querySelector(".main-content .topbar")
            .insertAdjacentElement("afterend", area);
    }

    return area;
}

function renderCustomerArea() {
    const area = ensureCustomerArea();
    const customerOrders = orders.filter(
        order => order.customerId === currentUser.id
    );

    area.innerHTML = `
        <div class="welcome-banner">
            <div>
                <h2>Welcome, ${escapeHTML(currentUser.name)}!</h2>
                <p>Browse available products and manage your orders.</p>
            </div>
            <i class="fa-solid fa-bag-shopping"></i>
        </div>

        <div class="customer-tabs">
            <button class="primary-btn" onclick="showCustomerTab('products')">
                Browse Products
            </button>
            <button class="small-btn" onclick="showCustomerTab('orders')">
                My Orders (${customerOrders.length})
            </button>
        </div>

        <div id="customerProductsView">
            <div class="section-heading">
                <div>
                    <h2>Available Products</h2>
                    <p>Choose products currently in stock.</p>
                </div>
            </div>

            <div class="toolbar">
                <input id="customerProductSearch"
                    placeholder="Search products..."
                    oninput="renderCustomerProducts()">
            </div>

            <div id="customerProductGrid" class="customer-product-grid"></div>
        </div>

        <div id="customerOrdersView" class="hidden">
            <div class="section-heading">
                <div>
                    <h2>My Orders</h2>
                    <p>Your purchase history.</p>
                </div>
            </div>

            <div class="panel">
                <div class="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Date</th>
                                <th>Product</th>
                                <th>Quantity</th>
                                <th>Total</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody id="customerOrderTable"></tbody>
                    </table>
                </div>
            </div>
        </div>
    `;

    renderCustomerProducts();
    renderCustomerOrders();
}

function showCustomerTab(tab) {
    $("customerProductsView").classList.toggle("hidden", tab !== "products");
    $("customerOrdersView").classList.toggle("hidden", tab !== "orders");

    if (tab === "orders") renderCustomerOrders();
}

function renderCustomerProducts() {
    const grid = $("customerProductGrid");
    if (!grid) return;

    const search = ($("customerProductSearch")?.value || "").toLowerCase();

    const available = products.filter(product =>
        product.quantity > 0 &&
        product.name.toLowerCase().includes(search)
    );

    grid.innerHTML = available.map(product => `
        <div class="panel customer-product-card">
            <div class="customer-product-icon">
                <i class="fa-solid fa-box"></i>
            </div>

            <h3>${escapeHTML(product.name)}</h3>
            <p>${escapeHTML(product.category)}</p>
            <strong>${money(product.price)}</strong>
            <small>${product.quantity} available</small>

            <button class="primary-btn"
                onclick="placeCustomerOrder('${product.id}')">
                Buy Now
            </button>
        </div>
    `).join("") || `<div class="panel">No products are currently available.</div>`;
}

function placeCustomerOrder(productId) {
    if (!currentUser || currentUser.role !== "customer") return;

    const product = products.find(item => item.id === productId);

    if (!product || product.quantity < 1) {
        return notify("This product is out of stock.");
    }

    if (!confirm(
        "Place an order for " + product.name +
        " at " + money(product.price) + "?"
    )) return;

    product.quantity -= 1;

    const order = {
        id: id("ORD"),
        date: today(),
        customerId: currentUser.id,
        customer: currentUser.name,
        email: currentUser.email,
        productId: product.id,
        product: product.name,
        quantity: 1,
        total: product.price,
        status: "Completed"
    };

    orders.unshift(order);

    sales.unshift({
        id: id("SAL"),
        date: order.date,
        customer: currentUser.name,
        customerId: currentUser.id,
        product: product.name,
        productId: product.id,
        quantity: 1,
        total: product.price,
        cost: product.cost
    });

    history.unshift({
        date: today(),
        product: product.name,
        type: "out",
        quantity: 1,
        reason: "Customer order " + order.id
    });

    saveData("sp_products", products);
    saveData("sp_sales", sales);
    saveData("sp_history", history);
    saveData("sp_orders", orders);

    notify("Your order has been placed successfully.");
    renderCustomerArea();
}

function renderCustomerOrders() {
    const table = $("customerOrderTable");
    if (!table || !currentUser) return;

    const mine = orders.filter(
        order => order.customerId === currentUser.id
    );

    table.innerHTML = mine.map(order => `
        <tr>
            <td>${escapeHTML(order.id)}</td>
            <td>${escapeHTML(order.date)}</td>
            <td>${escapeHTML(order.product)}</td>
            <td>${order.quantity}</td>
            <td>${money(order.total)}</td>
            <td><span class="status good">${escapeHTML(order.status)}</span></td>
        </tr>
    `).join("") || `<tr><td colspan="6">You have not placed any orders yet.</td></tr>`;
}

if (currentUser) {
    currentUser.role = currentUser.role || "customer";
    showApp();
} else {
    $("authPage").classList.remove("hidden");
    $("app").classList.add("hidden");
}