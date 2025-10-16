// Simple single-file app logic for demo purposes
const STORAGE_KEYS = { USERS: 'fos_users', SESSION: 'fos_session', PRODUCTS: 'fos_products', CART: 'fos_cart', ORDERS: 'fos_orders' };

function qs(sel){return document.querySelector(sel)}
function qsa(sel){return Array.from(document.querySelectorAll(sel))}

// ====== Product Initialization ======
function randomId(prefix = 'prod') {
  return prefix + '_' + Math.random().toString(36).substring(2, 9) + Date.now().toString(36);
}

function ensureProducts() {
  let p = JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS) || 'null');
  if (!p) {
    const products = [
      {name:'Jollof Rice with chicken', price:8500, img:'images/food1a.jpg', desc:'iconic West African rice dish made with tomato, pepper, and spices.'},
      {name:'Vegetable Soup', price:2500, img:'images/food13.jpg', desc:'variation made with assorted green vegetables, meats, and fish.'},
      {name:'Jollof Rice with chicken, fried planttain and stew', price:5500, img:'images/food3.jpg', desc:'stir-fried rice with vegetables, liver, shrimp, or chicken'},
      {name:'Egusi Soup', price:3500, img:'images/food5.jpg', desc:'made from melon seeds, vegetables, and assorted meat/fish'},
      {name:'Jollof Rice with assorted meat', price:2000, img:'images/food6.jpg', desc:'Rice dish made with tomato, pepper, and spices.'},
      {name:'Jollof Rice with assorted meat', price:3500, img:'images/food4.jpg', desc:'Rice dish made with tomato, pepper, and chicken.'},
      {name:'Egusi Soup', price:4500, img:'images/food7.jpg', desc:'made from melon seeds, vegetables, and assorted meat/fish/chicken.'},
      {name:'Vegetable Soup', price:3500, img:'images/food8.jpg', desc:'variation made with assorted green vegetables, meats, and fish/chicken.'},
      {name:'Jollof Rice with chicken', price:2500, img:'images/food9.jpg', desc:'Rice dish made with tomato, pepper, and chicken.'},
      {name:'pepper soup', price:6000, img:'images/food10.jpg', desc:'assorted goat meats'},
      {name:'Okra/Okro Soup', price:3500, img:'images/food11.jpg', desc:'made with okra, palm oil, and assorted meats.'},
      {name:'Bitterleaf Soup (Ofe Onugbu)', price:2500, img:'images/food12.jpg', desc:'made with bitter leaves and cocoyam, common among Igbos.'},
    ];

    // Add random IDs
    p = products.map(prod => ({
      ...prod,
      id: randomId()
    }));

    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(p));
  }
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS));
}


// ====== Auth & Session ======
function getCurrentUser(){ return JSON.parse(localStorage.getItem(STORAGE_KEYS.SESSION) || 'null'); }
function requireLogin(redirectTo){ 
  if(!getCurrentUser()){ 
    localStorage.setItem('fos_after_login', redirectTo||location.pathname); 
    location.href='signin.html'; 
    return false; 
  } 
  return true; 
}

function signupUser(form){
  const email = form.email.value.trim(), name=form.name.value.trim(), pass=form.password.value;
  const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
  if(users.find(u=>u.email===email)) { alert('Account exists. Please sign in.'); return; }
  const id = 'u_' + Date.now();
  const isAdmin = email==='admin@admin.com' && pass==='admin123';
  users.push({id,name,email,password:pass,isAdmin,created:new Date().toISOString()});
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  alert('Account created. You can now sign in.');
  location.href='signin.html';
}

function signinUser(form){
  const email = form.email.value.trim(), pass = form.password.value;
  const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
  const u = users.find(x=>x.email===email && x.password===pass);
  if(!u){ alert('Invalid credentials'); return; }
  localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(u));
  const after = localStorage.getItem('fos_after_login') || 'index.html';
  localStorage.removeItem('fos_after_login');
  location.href = after;
}

function signout(){
  localStorage.removeItem(STORAGE_KEYS.SESSION);
  location.href='index.html';
}

// ====== Cart Functions ======
function addToCart(productId, qty=1){
  const cart = JSON.parse(localStorage.getItem(STORAGE_KEYS.CART) || '[]');
  const p = ensureProducts().find(x=>x.id===productId);
  if(!p) return;
  const existing = cart.find(c=>c.id===productId);
  if(existing){ existing.qty += qty; } else { cart.push({id:productId, qty}); }
  localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
  alert('Added to cart');
  renderCartCount();
}

function renderCartCount(){
  const cart = JSON.parse(localStorage.getItem(STORAGE_KEYS.CART) || '[]');
  const total = cart.reduce((s,i)=>s+i.qty,0);
  qsa('.cart-count').forEach(el=>el.textContent = total);
}

function renderMenuList(containerSel){
  const container = qs(containerSel);
  if(!container) return;
  const products = ensureProducts();
  container.innerHTML = products.map(p=>`
    <div class="card product">
      <img src="${p.img}" alt="${p.name}">
      <h3>${p.name}</h3>
      <div class="small">${p.desc}</div>
      <div class="flex" style="margin-top:8px">
        <strong>₦${p.price.toLocaleString()}</strong>
        <div class="right">
          <button class="btn" onclick="addToCart('${p.id}',1)">Add to cart</button>
        </div>
      </div>
    </div>
  `).join('');
}

function renderCartPage(){
  const list = qs('#cart-list');
  if(!list) return;
  const products = ensureProducts();
  const cart = JSON.parse(localStorage.getItem(STORAGE_KEYS.CART) || '[]');
  if(cart.length===0){ list.innerHTML = '<div class="card">Your cart is empty</div>'; return; }
  let html = '';
  let subtotal = 0;
  cart.forEach(item=>{
    const p = products.find(x=>x.id===item.id);
    const itemTotal = p.price * item.qty;
    subtotal += itemTotal;
    html += `<div class="card cart-item"><img src="${p.img}"><div><h4>${p.name}</h4><div class="small">₦${p.price.toLocaleString()} x ${item.qty} = ₦${itemTotal.toLocaleString()}</div></div>
      <div class="right">
        <button class="btn ghost" onclick="changeQty('${item.id}', -1)">-</button>
        <button class="btn ghost" onclick="changeQty('${item.id}', 1)">+</button>
        <button class="btn" onclick="removeFromCart('${item.id}')">Remove</button>
      </div>
    </div>`;
  });
  html += `<div class="card"><h3>Subtotal: ₦${subtotal.toLocaleString()}</h3>
    <div class="small">You must be logged in to checkout.</div><br>
    <button class="btn" onclick="checkout()">Proceed to Checkout</button>
  </div>`;
  list.innerHTML = html;
}

function changeQty(id, delta){
  const cart = JSON.parse(localStorage.getItem(STORAGE_KEYS.CART) || '[]');
  const it = cart.find(x=>x.id===id);
  if(!it) return;
  it.qty += delta;
  if(it.qty <= 0) {
    const idx = cart.findIndex(x=>x.id===id); cart.splice(idx,1);
  }
  localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
  renderCartCount(); renderCartPage();
}

function removeFromCart(id){
  const cart = JSON.parse(localStorage.getItem(STORAGE_KEYS.CART) || '[]');
  const idx = cart.findIndex(x=>x.id===id);
  if(idx>=0) cart.splice(idx,1);
  localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
  renderCartCount(); renderCartPage();
}

function checkout(){
  if(!requireLogin('cart.html')) return;
  const user = getCurrentUser();
  const cart = JSON.parse(localStorage.getItem(STORAGE_KEYS.CART) || '[]');
  if(cart.length===0){ alert('Cart empty'); return; }
  const products = ensureProducts();
  let total = 0;
  const items = cart.map(ci=>{ const p = products.find(x=>x.id===ci.id); total += p.price*ci.qty; return {id:ci.id, name:p.name, qty:ci.qty, price:p.price} });
  const orders = JSON.parse(localStorage.getItem(STORAGE_KEYS.ORDERS) || '[]');
  const order = { id:'ord_'+Date.now(), userId:user.id, items, total, status:'pending', created:new Date().toISOString() };
  orders.push(order);
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  localStorage.removeItem(STORAGE_KEYS.CART);
  renderCartCount();
  alert('Order placed! Order ID: '+order.id);
  location.href='index.html';
}

// ====== Admin Functions ======
function ensureAdminAccess(){
  const u = getCurrentUser();
  if(!u || !u.isAdmin){ alert('Admin only. Sign in as admin@admin.com / admin123'); location.href='signin.html'; return false; }
  return true;
}

function renderAdminDashboard(){
  if(!ensureAdminAccess()) return;
  qs('#admin-name').textContent = getCurrentUser().name || getCurrentUser().email;
  const orders = JSON.parse(localStorage.getItem(STORAGE_KEYS.ORDERS) || '[]').slice().reverse();
  const list = qs('#admin-orders');
  if(!list) return;
  list.innerHTML = orders.map(o=>`<div class="card"><div class="flex"><div><strong>Order ${o.id}</strong><div class="small">${new Date(o.created).toLocaleString()}</div></div><div class="right"><strong>₦${o.total.toLocaleString()}</strong></div></div>
    <div class="small">Status: ${o.status}</div>
    <div style="margin-top:8px">${o.items.map(it=>`<div class="small">${it.qty}× ${it.name} (₦${it.price.toLocaleString()})</div>`).join('')}</div>
    <div style="margin-top:8px">
      <button class="btn" onclick="markDelivered('${o.id}')">Mark Delivered</button>
    </div>
  </div>`).join('');
}

function markDelivered(orderId){
  if(!ensureAdminAccess()) return;
  const orders = JSON.parse(localStorage.getItem(STORAGE_KEYS.ORDERS) || '[]');
  const o = orders.find(x=>x.id===orderId);
  if(!o) return alert('Order not found');
  o.status = 'delivered';
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  renderAdminDashboard();
  alert('Order marked delivered');
}

function renderOrdersPage(){
  const orders = JSON.parse(localStorage.getItem(STORAGE_KEYS.ORDERS) || '[]').filter(o=>{
    const u = getCurrentUser();
    if(u && u.isAdmin) return true;
    return u && o.userId===u.id;
  }).reverse();
  const list = qs('#orders-list');
  if(!list) return;
  if(orders.length===0) { list.innerHTML = '<div class="card">No orders yet.</div>'; return; }
  list.innerHTML = orders.map(o=>`<div class="card"><div class="flex"><div><strong>Order ${o.id}</strong><div class="small">${new Date(o.created).toLocaleString()}</div></div><div class="right"><strong>₦${o.total.toLocaleString()}</strong></div></div>
    <div class="small">Status: ${o.status}</div>
    <div style="margin-top:8px">${o.items.map(it=>`<div class="small">${it.qty}× ${it.name}</div>`).join('')}</div>
  </div>`).join('');
}

// ====== Product Management (Admin) ======
function renderProductManagement(){
  if(!ensureAdminAccess()) return;
  const products = ensureProducts();
  const list = qs('#product-list');
  if(!list) return;

  if (products.length === 0) {
    list.innerHTML = `<p class="small muted">No products added yet.</p>`;
    return;
  }

  list.innerHTML = products.map(p=>`
    <div class="card flex" style="align-items:center;gap:12px;margin-bottom:10px">
      <img src="${p.img}" alt="${p.name}" style="width:100px;height:70px;border-radius:8px;object-fit:cover">
      <div style="flex:1">
        <strong>${p.name}</strong><br>
        <span class="small">₦${p.price.toLocaleString()}</span><br>
        <span class="small muted">${p.desc || ''}</span>
      </div>
      <button class="btn" style="background:#dc3545" onclick="deleteProduct('${p.id}')">Delete</button>
    </div>
  `).join('');
}

// ✅ UPDATED ADD PRODUCT FUNCTION — supports image upload
function addProduct(form){
  if(!ensureAdminAccess()) return;

  const name = form.name.value.trim();
  const price = parseInt(form.price.value);
  const desc = form.desc.value.trim();
  const file = form.img.files[0];

  if (!name || isNaN(price) || !file) {
    alert('Please enter all fields and upload an image.');
    return;
  }

  const reader = new FileReader();
  reader.onload = function(e) {
    const imgData = e.target.result; // Base64 string
    const products = ensureProducts();
    const id = name.toLowerCase().replace(/\s+/g,'_') + '_' + Date.now();
    products.push({ id, name, price, img: imgData, desc });
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    alert(`${name} added successfully!`);
    form.reset();
    renderProductManagement();
  };

  reader.readAsDataURL(file);
}

function deleteProduct(id){
  if(!ensureAdminAccess()) return;
  if(!confirm('Are you sure you want to delete this product?')) return;

  const products = ensureProducts();
  const index = products.findIndex(p => p.id === id);
  if(index === -1) return alert('Product not found.');

  const removed = products.splice(index, 1)[0];
  localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));

  alert(`🗑️ ${removed.name} deleted.`);
  renderProductManagement();
}

// ====== Page Hooks ======
document.addEventListener('DOMContentLoaded', ()=>{
  ensureProducts();
  renderCartCount();

  if(qs('#menu-container')) renderMenuList('#menu-container');
  if(qs('#cart-list')) renderCartPage();
  if(qs('#orders-list')) renderOrdersPage();
  if(qs('#admin-orders')) renderAdminDashboard();
  if(qs('#product-list')) renderProductManagement();

  qsa('.signout').forEach(el=>el.addEventListener('click', ()=>{ signout(); }));
});



