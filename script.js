const plants = [
  {name:"Dwarf Powder Puff", price:300, stock:10},
  {name:"Firebush (Hamelia)", price:800, stock:15},
  {name:"Aloe", price:300, stock:20},
  {name:"Variegated Agave", price:600, stock:5},
  {name:"Canna Lily", price:500, stock:10},
  {name:"Grafted Cactus", price:400, stock:20}
];
const images = ["powder-puff", "firebush", "aloe", "agave", "canna-lily", "grafted-cactus"];
const $ = id => document.getElementById(id);
let orders = [];
try { orders = JSON.parse(localStorage.getItem("lpOrders")) || []; } catch (e) {}
function save() { try { localStorage.setItem("lpOrders", JSON.stringify(orders)); } catch (e) {} }
orders.forEach(o => { const p = plants.find(p => p.name === o[6]); if (p) p.stock -= o[7]; });

if ($("list")) {
  plants.slice(0, Number($("list").dataset.limit) || plants.length).forEach((p, i) => {
    $("list").insertAdjacentHTML("beforeend", `<div class="plant"><img src="images/${images[i]}.jpg" alt="${p.name}"><b>${p.name}</b><br>Rs. ${p.price}<br>${p.stock} in stock</div>`);
  });
}

if ($("form")) {
  plants.forEach((p, i) => $("plant").add(new Option(`${p.name} (Rs. ${p.price})`, i)));
  const val = id => $(id).value.trim();
const rules = {
  name: v => /^[A-Za-z ]{3,40}$/.test(v) ? "" : "Enter your name (3 to 40 letters)",
  phone: v => /^03\d{9}$/.test(v) ? "" : "Enter a valid phone number",
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "Enter a valid email",
  address: v => v.length >= 10 ? "" : "Enter a complete address (10+ characters)",
  plant: v => v !== "" ? "" : "Please select a plant",
  qty: v => {
    const n = Number(v), p = plants[val("plant")];
    if (!Number.isInteger(n) || n < 1) return "Quantity must be at least 1";
    return p && n > p.stock ? "Not enough stock" : "";
  },
  pay: v => v ? "" : "Please select a payment method"
};

function total() {
    const p = plants[val("plant")], n = Number(val("qty"));
    $("total").textContent = p && Number.isInteger(n) && n > 0 ? p.price * n : 0;
  }
  $("form").addEventListener("input", () => { total(); $("result").textContent = ""; });
  $("form").addEventListener("submit", e => {
    e.preventDefault();
    let ok = true;
    for (const id in rules) {
      const msg = rules[id](val(id));
      $(id).nextElementSibling.textContent = msg;
      if (msg) ok = false;
    }
    if (!ok) return;
    const p = plants[val("plant")], qty = Number(val("qty")), amount = p.price * qty;
    const no = orders.reduce((m, o) => Math.max(m, o[0]), 1000) + 1;
    orders.push([no, new Date().toLocaleString(), val("name"), val("phone"), val("email"), val("address"), p.name, qty, amount, val("pay")]);
    save();
    p.stock -= qty;
    e.target.reset();
    total();
    $("result").textContent = `Order confirmed! Order #LP${no}, total Rs. ${amount}`;
  });
}

if ($("rows")) {
  [...orders].reverse().forEach(o => {
    const tr = $("rows").insertRow();
    o.forEach((v, k) => tr.insertCell().textContent = k === 0 ? "LP" + v : v);
  });
  $("empty").hidden = orders.length > 0;
  $("clear").addEventListener("click", () => {
    if (!confirm("Delete all previous orders?")) return;
    orders = []; save(); location.reload();
  });
}
