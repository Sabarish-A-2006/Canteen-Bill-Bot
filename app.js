const menuSeed = [
  {
    id: "m1",
    name: "Masala Dosa",
    price: 55,
    category: "veg",
    available: true,
    image:
      "https://images.unsplash.com/photo-1668236543090-1e0b263e0541?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "m2",
    name: "Veg Fried Rice",
    price: 70,
    category: "veg",
    available: true,
    image:
      "https://images.unsplash.com/photo-1626082929829-5f5c9543c06d?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "m3",
    name: "Samosa Duo",
    price: 30,
    category: "snack",
    available: true,
    image:
      "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "m4",
    name: "Cold Coffee",
    price: 45,
    category: "beverage",
    available: true,
    image:
      "https://images.unsplash.com/photo-1527169402691-feff5539e52c?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "m5",
    name: "Paneer Wrap",
    price: 80,
    category: "snack",
    available: false,
    image:
      "https://images.unsplash.com/photo-1525755662778-989d0524087e?auto=format&fit=crop&w=800&q=80",
  },
];

const storageKeys = {
  menu: "cb_menu",
  orders: "cb_orders",
  session: "cb_session",
};

const state = {
  studentId: null,
  admin: false,
  cart: {},
  filter: "all",
};

const qs = (sel) => document.querySelector(sel);
const qsa = (sel) => Array.from(document.querySelectorAll(sel));

const formatMoney = (value) => `₹${value}`;

const getMenu = () => {
  const cached = localStorage.getItem(storageKeys.menu);
  if (cached) return JSON.parse(cached);
  localStorage.setItem(storageKeys.menu, JSON.stringify(menuSeed));
  return menuSeed;
};

const saveMenu = (menu) => {
  localStorage.setItem(storageKeys.menu, JSON.stringify(menu));
};

const getOrders = () => {
  const cached = localStorage.getItem(storageKeys.orders);
  if (cached) return JSON.parse(cached);
  localStorage.setItem(storageKeys.orders, JSON.stringify([]));
  return [];
};

const saveOrders = (orders) => {
  localStorage.setItem(storageKeys.orders, JSON.stringify(orders));
};

const setSession = (session) => {
  localStorage.setItem(storageKeys.session, JSON.stringify(session));
};

const getSession = () => {
  const cached = localStorage.getItem(storageKeys.session);
  return cached ? JSON.parse(cached) : null;
};

const navButtons = qsa(".nav-btn");
navButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    navButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const view = btn.dataset.view;
    qsa(".view").forEach((section) => section.classList.remove("active"));
    qs(`#${view}-view`).classList.add("active");
  });
});

const studentLoginForm = qs("#student-login");
const studentProfile = qs("#student-profile");

studentLoginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const id = qs("#student-id").value.trim();
  if (!id) return;
  state.studentId = id;
  setSession({ studentId: id });
  renderStudentProfile();
  renderHistory();
});

const adminLoginForm = qs("#admin-login");
const adminProfile = qs("#admin-profile");

adminLoginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const staff = qs("#admin-id").value.trim();
  const pass = qs("#admin-pass").value.trim();
  if (staff && pass === "canteen123") {
    state.admin = true;
    renderAdminProfile(staff);
    renderAdminMenu();
    renderAdminOrders();
    renderSales();
  } else {
    alert("Invalid credentials. Use password: canteen123");
  }
});

const renderStudentProfile = () => {
  if (!state.studentId) return;
  studentProfile.classList.remove("hidden");
  studentProfile.innerHTML = `
    <strong>Welcome, ${state.studentId}</strong>
    <p class="muted">You can place orders and track status in real time.</p>
  `;
};

const renderAdminProfile = (staff) => {
  adminProfile.classList.remove("hidden");
  adminProfile.innerHTML = `
    <strong>Signed in as ${staff}</strong>
    <p class="muted">Manage menu and orders for today.</p>
  `;
};

const renderMenu = () => {
  const menu = getMenu();
  const filtered =
    state.filter === "all"
      ? menu
      : menu.filter((item) => item.category === state.filter);
  const grid = qs("#menu-grid");
  grid.innerHTML = "";
  filtered.forEach((item) => {
    const card = document.createElement("div");
    card.className = "menu-card";
    card.innerHTML = `
      <img src="${item.image}" alt="${item.name}" />
      <div class="content">
        <div class="row">
          <strong>${item.name}</strong>
          <span>${formatMoney(item.price)}</span>
        </div>
        <div class="row actions">
          <span class="badge ${item.available ? "available" : "unavailable"}">${item.available ? "Available" : "Unavailable"}</span>
          <button class="primary" ${item.available ? "" : "disabled"} data-add="${item.id}">Add</button>
        </div>
      </div>
    `;
    grid.appendChild(card);
  });

  qsa("[data-add]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.add;
      state.cart[id] = (state.cart[id] || 0) + 1;
      renderCart();
    });
  });
};

const renderCart = () => {
  const menu = getMenu();
  const cartItems = Object.entries(state.cart).map(([id, qty]) => {
    const item = menu.find((m) => m.id === id);
    return { ...item, qty };
  });

  const list = qs("#cart-items");
  list.innerHTML = "";
  if (cartItems.length === 0) {
    list.innerHTML = `<div class="muted">Cart is empty. Add items to order.</div>`;
  }

  cartItems.forEach((item) => {
    const row = document.createElement("div");
    row.className = "list-item";
    row.innerHTML = `
      <div class="row">
        <strong>${item.name}</strong>
        <span>${formatMoney(item.price * item.qty)}</span>
      </div>
      <div class="row">
        <span class="muted">${formatMoney(item.price)} each</span>
        <div class="qty">
          <button data-dec="${item.id}">-</button>
          <strong>${item.qty}</strong>
          <button data-inc="${item.id}">+</button>
        </div>
      </div>
    `;
    list.appendChild(row);
  });

  qsa("[data-dec]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.dec;
      state.cart[id] -= 1;
      if (state.cart[id] <= 0) delete state.cart[id];
      renderCart();
    });
  });

  qsa("[data-inc]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.inc;
      state.cart[id] += 1;
      renderCart();
    });
  });

  const total = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  qs("#cart-total").textContent = formatMoney(total);
  qs("#cart-count").textContent = `${cartItems.length} items`;
  qs("#pay-btn").disabled = total === 0 || !state.studentId;
};

qsa("#menu-filters .chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    qsa("#menu-filters .chip").forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    state.filter = chip.dataset.filter;
    renderMenu();
  });
});

const paymentModal = qs("#payment-modal");
const qrModal = qs("#qr-modal");

qs("#pay-btn").addEventListener("click", () => {
  paymentModal.classList.remove("hidden");
});

qs("#cancel-payment").addEventListener("click", () => {
  paymentModal.classList.add("hidden");
});

qsa(".pay-option").forEach((btn) => {
  btn.addEventListener("click", () => {
    const method = btn.dataset.method;
    paymentModal.classList.add("hidden");
    createOrder(method);
  });
});

const createOrderId = () => {
  const today = new Date();
  const day = today.toISOString().slice(0, 10).replace(/-/g, "");
  const orders = getOrders();
  const count = orders.filter((o) => o.id.includes(day)).length + 1;
  return `ORDER-${day}-${String(count).padStart(4, "0")}`;
};

const createOrder = (paymentMethod) => {
  const menu = getMenu();
  const cartItems = Object.entries(state.cart).map(([id, qty]) => {
    const item = menu.find((m) => m.id === id);
    return { id, name: item.name, price: item.price, qty };
  });
  if (cartItems.length === 0) return;

  const total = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const order = {
    id: createOrderId(),
    studentId: state.studentId,
    items: cartItems,
    total,
    paymentMethod,
    status: "Pending",
    time: new Date().toLocaleString(),
  };

  const orders = getOrders();
  orders.unshift(order);
  saveOrders(orders);
  state.cart = {};
  renderCart();
  renderHistory();
  renderStatus(order);
  renderAdminOrders();
  renderSales();
  showQr(order);
};

const renderStatus = (order) => {
  const container = qs("#order-status");
  if (!order) {
    container.classList.add("empty");
    container.textContent = "No active order yet.";
    return;
  }
  container.classList.remove("empty");
  const steps = ["Pending", "Preparing", "Ready", "Collected"];
  const index = steps.indexOf(order.status);
  container.innerHTML = `
    <div><strong>${order.id}</strong> · ${order.time}</div>
    <div class="muted">${order.items.map((i) => `${i.name} x${i.qty}`).join(", ")}</div>
    <div class="stepper">
      ${steps
        .map(
          (step, i) => `
        <div class="step ${i <= index ? "active" : ""}">
          <span>${i + 1}</span>
          <div>${step}</div>
        </div>`,
        )
        .join("")}
    </div>
  `;
};

const renderHistory = () => {
  const list = qs("#order-history");
  const orders = getOrders().filter((o) => o.studentId === state.studentId);
  list.innerHTML = "";
  if (orders.length === 0) {
    list.innerHTML = `<div class="muted">No past orders yet.</div>`;
    renderStatus(null);
    return;
  }
  const [latest] = orders;
  renderStatus(latest);
  orders.forEach((order) => {
    const row = document.createElement("div");
    row.className = "list-item";
    row.innerHTML = `
      <div class="row">
        <strong>${order.id}</strong>
        <span>${formatMoney(order.total)}</span>
      </div>
      <div class="row">
        <span class="muted">${order.items.length} items · ${order.paymentMethod}</span>
        <span class="badge ${order.status === "Collected" ? "available" : ""}">${order.status}</span>
      </div>
    `;
    list.appendChild(row);
  });
};

const showQr = (order) => {
  const qrBox = qs("#qr-code");
  qrBox.innerHTML = "";
  if (window.QRCode) {
    new QRCode(qrBox, {
      text: order.id,
      width: 200,
      height: 200,
      colorDark: "#1f1f1f",
      colorLight: "#ffffff",
    });
  } else {
    qrBox.textContent = order.id;
  }

  const details = qs("#qr-details");
  details.innerHTML = `
    <div><strong>Order ID:</strong> ${order.id}</div>
    <div><strong>Amount:</strong> ${formatMoney(order.total)}</div>
    <div><strong>Time:</strong> ${order.time}</div>
    <div><strong>Items:</strong> ${order.items.map((i) => `${i.name} x${i.qty}`).join(", ")}</div>
  `;

  qrModal.classList.remove("hidden");
  qs("#download-qr").onclick = () => {
    const img = qrBox.querySelector("img") || qrBox.querySelector("canvas");
    if (!img) return;
    const link = document.createElement("a");
    link.download = `${order.id}.png`;
    link.href = img.src || img.toDataURL("image/png");
    link.click();
  };
};

qs("#close-qr").addEventListener("click", () => {
  qrModal.classList.add("hidden");
});

const renderAdminMenu = () => {
  if (!state.admin) return;
  const menu = getMenu();
  const list = qs("#admin-menu");
  list.innerHTML = "";
  menu.forEach((item) => {
    const row = document.createElement("div");
    row.className = "list-item";
    row.innerHTML = `
      <div class="row">
        <strong>${item.name}</strong>
        <span>${formatMoney(item.price)}</span>
      </div>
      <div class="row">
        <span class="muted">${item.category}</span>
        <div class="qty">
          <button data-toggle="${item.id}">${item.available ? "Disable" : "Enable"}</button>
          <button data-edit="${item.id}">Edit</button>
          <button data-del="${item.id}">Delete</button>
        </div>
      </div>
    `;
    list.appendChild(row);
  });

  qsa("[data-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.toggle;
      const next = menu.map((item) =>
        item.id === id ? { ...item, available: !item.available } : item,
      );
      saveMenu(next);
      renderAdminMenu();
      renderMenu();
    });
  });

  qsa("[data-edit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.edit;
      const item = menu.find((m) => m.id === id);
      const name = prompt("Item name", item.name);
      const price = Number(prompt("Price", item.price));
      const category = prompt("Category (veg/snack/beverage)", item.category);
      if (!name || Number.isNaN(price)) return;
      const next = menu.map((m) =>
        m.id === id ? { ...m, name, price, category } : m,
      );
      saveMenu(next);
      renderAdminMenu();
      renderMenu();
    });
  });

  qsa("[data-del]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.del;
      const next = menu.filter((m) => m.id !== id);
      saveMenu(next);
      renderAdminMenu();
      renderMenu();
    });
  });
};

qs("#add-item").addEventListener("click", () => {
  if (!state.admin) return;
  const name = prompt("Item name");
  const price = Number(prompt("Price"));
  const category = prompt("Category (veg/snack/beverage)");
  const image = prompt("Image URL");
  if (!name || Number.isNaN(price)) return;
  const menu = getMenu();
  const next = [
    ...menu,
    {
      id: `m${Date.now()}`,
      name,
      price,
      category: category || "snack",
      available: true,
      image:
        image ||
        "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80",
    },
  ];
  saveMenu(next);
  renderAdminMenu();
  renderMenu();
});

const renderAdminOrders = () => {
  if (!state.admin) return;
  const orders = getOrders();
  const list = qs("#admin-orders");
  list.innerHTML = "";
  qs("#order-count").textContent = orders.length;
  if (orders.length === 0) {
    list.innerHTML = `<div class="muted">No orders yet.</div>`;
    return;
  }

  orders.forEach((order) => {
    const row = document.createElement("div");
    row.className = "list-item";
    row.innerHTML = `
      <div class="row">
        <strong>${order.id}</strong>
        <span>${formatMoney(order.total)}</span>
      </div>
      <div class="row">
        <span class="muted">${order.studentId} · ${order.items.length} items</span>
        <select data-status="${order.id}">
          ${["Pending", "Preparing", "Ready", "Collected"]
            .map(
              (status) =>
                `<option value="${status}" ${order.status === status ? "selected" : ""}>${status}</option>`,
            )
            .join("")}
        </select>
      </div>
    `;
    list.appendChild(row);
  });

  qsa("[data-status]").forEach((select) => {
    select.addEventListener("change", () => {
      const id = select.dataset.status;
      const orders = getOrders().map((order) =>
        order.id === id ? { ...order, status: select.value } : order,
      );
      saveOrders(orders);
      renderAdminOrders();
      renderHistory();
      renderSales();
    });
  });
};

qs("#verify-btn").addEventListener("click", () => {
  const id = qs("#qr-input").value.trim();
  const order = getOrders().find((o) => o.id === id);
  const box = qs("#verify-result");
  if (!order) {
    box.textContent = "Order not found.";
    return;
  }
  box.innerHTML = `
    <strong>${order.id}</strong>
    <p class="muted">${order.items.map((i) => `${i.name} x${i.qty}`).join(", ")}</p>
    <p>Status: ${order.status}</p>
  `;
});

const renderSales = () => {
  if (!state.admin) return;
  const today = new Date().toLocaleDateString();
  const orders = getOrders();
  const todayOrders = orders.filter(
    (o) => new Date(o.time).toLocaleDateString() === today,
  );
  const revenue = todayOrders.reduce((sum, o) => sum + o.total, 0);
  const summary = qs("#sales-summary");
  summary.innerHTML = `
    <div class="metric"><span>Total Orders</span><strong>${todayOrders.length}</strong></div>
    <div class="metric"><span>Total Revenue</span><strong>${formatMoney(revenue)}</strong></div>
    <div class="metric"><span>Collected</span><strong>${todayOrders.filter((o) => o.status === "Collected").length}</strong></div>
  `;
};

const hydrate = () => {
  const session = getSession();
  if (session?.studentId) {
    state.studentId = session.studentId;
    qs("#student-id").value = session.studentId;
    renderStudentProfile();
  }
  renderMenu();
  renderCart();
  renderHistory();
};

hydrate();
