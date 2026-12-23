/* =========================================================
   1. 데이터  (나중에 데이터베이스 표로 옮길 부분)
   ========================================================= */

// 상품 분류
const CATEGORIES = ["리본핀", "꽃핀", "동물핀", "과일핀", "시즌핀"];

// 상품 (예시)
const PRODUCTS = [
  { id: 1, name: "스카이 체크 리본핀", category: "리본핀", price: 6900, stock: 30, image: "img/product-1.jpg",
    pack: "2개 세트", size: "가로 약 7cm", material: "체크 면 리본, 집게핀",
    desc: "파란 깅엄 체크 리본 한 쌍이에요. 양 갈래로 묶고 나란히 꽂으면 뒷모습까지 예뻐요." },
  { id: 2, name: "데이지 꽃 집게핀", category: "꽃핀", price: 7500, stock: 40, image: "img/product-2.jpg",
    pack: "3개 세트", size: "길이 약 4cm", material: "뜨개실, 면 원단, 집게핀",
    desc: "노란 꽃술을 단 하얀 데이지 세 송이예요. 앞머리 옆에 한 줄로 꽂아도 귀여워요." },
  { id: 3, name: "몽글 퍼피 똑딱핀", category: "동물핀", price: 7900, stock: 28, image: "img/product-3.jpg",
    pack: "2개 세트", size: "길이 약 6cm", material: "뜨개실, 면 원단, 똑딱핀",
    desc: "하늘색 리본을 맨 하얀 강아지 두 마리예요. 폭신한 귀와 파란 바느질이 포인트예요." },
  { id: 4, name: "스트로베리 체크핀", category: "과일핀", price: 7900, stock: 32, image: "img/product-4.jpg",
    pack: "2개 세트", size: "길이 약 5cm", material: "체크 면 원단, 뜨개실, 집게핀",
    desc: "빨간 체크 원단에 초록 꼭지를 얹은 딸기 한 쌍이에요." },
  { id: 5, name: "윈터 스노우 리본핀", category: "시즌핀", price: 8900, stock: 20, image: "img/product-5.jpg",
    pack: "2개 세트", size: "가로 약 7cm", material: "벨벳 리본, 뜨개실, 집게핀",
    desc: "눈꽃을 얹은 벨벳 리본과 뜨개 눈꽃 똑딱핀을 함께 담은 겨울 세트예요." },
  { id: 6, name: "스카이 체크 리본핀 낱개", category: "리본핀", price: 3900, stock: 25, image: "img/product-6.jpg",
    pack: "1개", size: "가로 약 7cm", material: "체크 면 리본, 집게핀",
    desc: "반묶음이나 하나로 묶은 머리에 톡 꽂는 파란 체크 리본이에요." },
  { id: 7, name: "몽글 퍼피 똑딱핀 낱개", category: "동물핀", price: 4500, stock: 20, image: "img/product-7.jpg",
    pack: "1개", size: "길이 약 6cm", material: "뜨개실, 면 원단, 똑딱핀",
    desc: "파란색과 강아지를 가장 좋아하는 아이를 떠올리며 만든 블루퍼피의 대표 핀이에요." },
  { id: 8, name: "스트로베리 체크핀 낱개", category: "과일핀", price: 4500, stock: 45, image: "img/product-8.jpg",
    pack: "1개", size: "길이 약 5cm", material: "체크 면 원단, 뜨개실, 집게핀",
    desc: "하나만 꽂아도 머리 위가 환해지는 통통한 딸기 핀이에요." }
];

// 회원 등급: minSpent = 누적 결제 금액이 이만큼 이상이면 해당 등급, rate = 적립률(%)
const MEMBER_GRADES = [
  { id: 1, name: "아기퍼피",   minSpent: 0,      rate: 1 },
  { id: 2, name: "꼬마퍼피",   minSpent: 50000,  rate: 3 },
  { id: 3, name: "단짝퍼피",   minSpent: 150000, rate: 5 },
  { id: 4, name: "블루퍼피",   minSpent: 300000, rate: 7 }
];

const JOIN_POINT = 3000;        // 가입 축하 포인트
const SLIDE_SECONDS = 6;        // 첫 화면 슬라이드 간격(초)


/* =========================================================
   2. 저장소  (지금은 브라우저의 localStorage 에 저장)
   데이터베이스를 연결할 때는 이 db 안의 함수만 바꾸면 됩니다.
   ========================================================= */
const db = {
  memory: {},   // 브라우저 저장이 막혀 있을 때 임시로 쓰는 공간
  read(key, fallback) {
    try {
      const text = localStorage.getItem("bluepuppy_" + key);
      return text === null ? (this.memory[key] ?? fallback) : JSON.parse(text);
    } catch (e) {
      return this.memory[key] ?? fallback;
    }
  },
  write(key, value) {
    this.memory[key] = value;
    try { localStorage.setItem("bluepuppy_" + key, JSON.stringify(value)); } catch (e) { /* 메모리에만 보관 */ }
  },

  // 회원
  getMembers() { return this.read("members", []); },
  findMember(email) { return this.getMembers().find(m => m.email === email); },
  saveMember(member) {
    const others = this.getMembers().filter(m => m.id !== member.id);
    this.write("members", [...others, member]);
  },
  getCurrentMember() {
    const id = this.read("session", null);
    return id ? this.getMembers().find(m => m.id === id) || null : null;
  },
  setSession(memberId) { this.write("session", memberId); },

  // 상품 재고 (팔린 수량만 따로 기록)
  getStock(productId) {
    const product = findProduct(productId);
    const sold = this.read("sold", {});
    return product ? Math.max(0, product.stock - (sold[productId] || 0)) : 0;
  },
  addSold(items) {
    const sold = this.read("sold", {});
    items.forEach(i => { sold[i.productId] = (sold[i.productId] || 0) + i.qty; });
    this.write("sold", sold);
  },

  // 장바구니: 회원마다 따로, 로그인 전에는 guest
  getCart(owner = cartOwner()) { return this.read("carts", {})[owner] || []; },
  saveCart(cart, owner = cartOwner()) {
    const carts = this.read("carts", {});
    carts[owner] = cart;
    this.write("carts", carts);
  },

  // 찜: 장바구니처럼 회원마다 따로, 로그인 전에는 guest
  getWish(owner = cartOwner()) { return this.read("wishes", {})[owner] || []; },
  saveWish(ids, owner = cartOwner()) {
    const wishes = this.read("wishes", {});
    wishes[owner] = ids;
    this.write("wishes", wishes);
  },

  // 주문
  getOrders(memberId) {
    return this.read("orders", []).filter(o => o.memberId === memberId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  addOrder(order) { this.write("orders", [...this.read("orders", []), order]); },

  // 포인트 내역
  getPointLogs(memberId) { return this.read("pointLogs", []).filter(l => l.memberId === memberId).reverse(); },
  addPointLog(memberId, amount, reason) {
    this.write("pointLogs", [...this.read("pointLogs", []), { memberId, amount, reason, createdAt: new Date().toISOString() }]);
  }
};


/* =========================================================
   3. 계산 · 도우미
   ========================================================= */
const $ = selector => document.querySelector(selector);
const won = n => n.toLocaleString("ko-KR") + "원";
const point = n => n.toLocaleString("ko-KR") + "P";
const escapeHtml = text => String(text).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const findProduct = id => PRODUCTS.find(p => p.id === Number(id));
const makeId = prefix => prefix + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();

function cartOwner() {
  const member = db.getCurrentMember();
  return member ? member.id : "guest";
}
function formatDate(iso) {
  return new Date(iso).toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric" });
}
function getGrade(totalSpent) {
  return [...MEMBER_GRADES].reverse().find(g => totalSpent >= g.minSpent);
}
function getNextGrade(totalSpent) {
  return MEMBER_GRADES.find(g => g.minSpent > totalSpent) || null;
}
// 적립 포인트: 포인트를 쓰고 남은 실제 결제 금액 기준, 1P 미만은 버림
function calcEarn(paid, totalSpent) {
  return Math.floor(paid * getGrade(totalSpent).rate / 100);
}
// 비밀번호는 그대로 저장하지 않고 알아볼 수 없는 값으로 바꿔 저장
async function hashPassword(password, salt) {
  const bytes = new TextEncoder().encode(salt + password);
  const buffer = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(buffer)].map(b => b.toString(16).padStart(2, "0")).join("");
}
let toastTimer;
function toast(message) {
  $("#toast").textContent = message;
  $("#toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("#toast").classList.remove("show"), 2400);
}
function showError(inputId, message) {
  $("#" + inputId).setAttribute("aria-invalid", message ? "true" : "false");
  $("#" + inputId + "Err").textContent = message;
}
function focusFirstError(form) {
  const bad = form.querySelector('[aria-invalid="true"]');
  if (bad) bad.focus();
  return Boolean(bad);
}


/* =========================================================
   4. 장바구니 기능
   ========================================================= */
// 장바구니에 상품 정보와 현재 재고를 붙여서 돌려줌
function cartLines(cart = db.getCart()) {
  return cart.map(({ productId, qty }) => {
    const product = findProduct(productId);
    if (!product) return null;
    const stock = db.getStock(productId);
    return { product, stock, qty: Math.min(qty, stock), soldout: stock === 0 };
  }).filter(Boolean);
}
const sumLines = lines => lines.reduce((sum, l) => sum + l.product.price * l.qty, 0);

function addToCart(productId, qty) {
  const cart = db.getCart();
  const stock = db.getStock(productId);
  const item = cart.find(i => i.productId === productId);
  const already = item ? item.qty : 0;
  if (already + qty > stock) {
    toast(already ? `재고가 ${stock}개라 더 담을 수 없어요. 이미 ${already}개 담겨 있어요.` : `재고가 ${stock}개 남았어요.`);
    return;
  }
  if (item) item.qty += qty; else cart.push({ productId, qty });
  db.saveCart(cart);
  renderHeader();
  toast(`장바구니에 ${qty}개 담았어요.`);
}
function setCartQty(productId, qty) {
  const max = db.getStock(productId);
  db.saveCart(db.getCart().map(i => i.productId === productId ? { ...i, qty: Math.max(1, Math.min(qty, max)) } : i));
}
function removeFromCart(productId) {
  db.saveCart(db.getCart().filter(i => i.productId !== productId));
}
// 로그인하면 로그인 전에 담고 찜한 상품을 회원 것으로 합침
function mergeGuestCart(memberId) {
  const merged = db.getCart(memberId);
  db.getCart("guest").forEach(g => {
    const same = merged.find(i => i.productId === g.productId);
    if (same) same.qty = Math.min(same.qty + g.qty, Math.max(1, db.getStock(g.productId)));
    else merged.push(g);
  });
  db.saveCart(merged, memberId);
  db.saveCart([], "guest");
  db.saveWish([...new Set([...db.getWish(memberId), ...db.getWish("guest")])], memberId);
  db.saveWish([], "guest");
}

// 찜하기 · 찜 취소
function toggleWish(productId) {
  const wish = db.getWish();
  const on = !wish.includes(productId);
  db.saveWish(on ? [...wish, productId] : wish.filter(id => id !== productId));
  toast(on ? "찜한 상품에 담았어요." : "찜을 취소했어요.");
  return on;
}


/* =========================================================
   5. 화면 그리기
   ========================================================= */
function stepper(qty, max, label) {
  return `<span class="stepper" role="group" aria-label="${escapeHtml(label)} 수량">
    <button type="button" data-step="-1" aria-label="수량 줄이기" ${qty <= 1 ? "disabled" : ""}>−</button>
    <output>${qty}</output>
    <button type="button" data-step="1" aria-label="수량 늘리기" ${qty >= max ? "disabled" : ""}>+</button>
  </span>`;
}
function wishButton(p) {
  const on = db.getWish().includes(p.id);
  return `<button type="button" class="wish" data-wish="${p.id}" aria-pressed="${on}" aria-label="${p.name} 찜하기">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C5 15.2 2.5 12 2.5 8.4 2.5 5.6 4.6 3.6 7.2 3.6c2 0 3.7 1.1 4.8 3 1.1-1.9 2.8-3 4.8-3 2.6 0 4.7 2 4.7 4.8 0 3.6-2.5 6.8-9.5 12.1Z"/></svg>
  </button>`;
}
function productCard(p) {
  return `<li class="product-card">
    <a href="#/product/${p.id}">
      <div class="thumb"><img src="${p.image}" alt="" width="700" height="700">${db.getStock(p.id) === 0 ? '<span class="soldout">품절</span>' : ""}</div>
      <p class="cat">${p.category} · ${p.pack}</p>
      <h3>${p.name}</h3>
      <p class="price">${won(p.price)}</p>
    </a>
    ${wishButton(p)}
  </li>`;
}
// 분류 필터에 맞는 상품 찾기 ("찜"은 찜한 상품)
const WISH = "찜";
function filterProducts(category, keyword = "") {
  const plain = text => text.toLowerCase().replace(/\s/g, "");
  const wish = db.getWish();
  return PRODUCTS.filter(p =>
    (!category || (category === WISH ? wish.includes(p.id) : p.category === category)) &&
    (!keyword || plain(p.name + p.category + p.desc).includes(plain(keyword))));
}
const chipName = c => c === WISH ? "찜한 상품" : c || "전체";
const emptyWish = '<li class="empty"><p>아직 찜한 머리핀이 없어요. 마음에 드는 핀의 하트를 눌러보세요.</p></li>';
function productsUrl(category, keyword) {
  const params = new URLSearchParams();
  if (category) params.set("cat", category);
  if (keyword) params.set("q", keyword);
  const text = params.toString();
  return "#/products" + (text ? "?" + text : "");
}

function renderHeader(route = parseRoute()) {
  const member = db.getCurrentMember();
  $("#userLink").href = member ? "#/mypage" : "#/login";
  $("#userLabel").textContent = member ? "마이페이지" : "로그인";
  $("#cartCount").textContent = db.getCart().reduce((sum, i) => sum + i.qty, 0);
  const isList = route.path === "/products";
  const keyword = isList ? route.params.get("q") || "" : "";
  const current = isList && !keyword ? route.params.get("cat") || "" : null;
  $("#navList").innerHTML = ["", ...CATEGORIES].map(c =>
    `<li><a href="${productsUrl(c)}" ${current === c ? 'aria-current="page"' : ""}>${c || "전체상품"}</a></li>`).join("") +
    `<li><a href="#/story" ${route.path === "/story" ? 'aria-current="page"' : ""}>브랜드 이야기</a></li>`;
  $("#searchInput").value = keyword;
  toggleSearch(Boolean(keyword));
  toggleMenu(false);
}
function toggleSearch(open) {
  $("#searchBar").hidden = !open;
  $("#searchToggle").setAttribute("aria-expanded", open);
}
function toggleMenu(open) {
  $("#siteNav").classList.toggle("is-open", open);
  $("#menuToggle").setAttribute("aria-expanded", open);
}

let homeCategory = "";   // 첫 화면에서 고른 분류
function renderCollection() {
  $("#homeChips").innerHTML = ["", ...CATEGORIES, WISH].map(c =>
    `<button type="button" class="chip" data-cat="${c}" aria-pressed="${c === homeCategory}">${chipName(c)}</button>`).join("");
  $("#homeProducts").innerHTML = filterProducts(homeCategory).map(productCard).join("") || emptyWish;
}
function renderHome() {
  renderCollection();
  $("#joinPointText").textContent = point(JOIN_POINT);
  $("#gradeList").innerHTML = MEMBER_GRADES.map(g => `<li>
    <div class="pins" aria-hidden="true">${'<img src="img/pin-puppy.png" alt="" width="263" height="135">'.repeat(g.rate)}</div>
    <h3>${g.name}</h3>
    <p class="rate">${g.rate}%</p>
    <p class="cond">${g.minSpent ? "누적 결제 " + won(g.minSpent) + "부터" : "가입하면 바로"}</p>
  </li>`).join("");
}

function renderProducts(params) {
  const category = [...CATEGORIES, WISH].includes(params.get("cat")) ? params.get("cat") : "";
  const keyword = (params.get("q") || "").trim();
  const list = filterProducts(category, keyword);

  $("#productsTitle").textContent = keyword ? `‘${keyword}’ 검색 결과` : category ? chipName(category) : "전체상품";
  $("#categoryChips").innerHTML = ["", ...CATEGORIES, WISH].map(c =>
    `<a class="chip" href="${productsUrl(c, keyword)}" ${c === category ? 'aria-current="true"' : ""}>${chipName(c)}</a>`).join("");
  $("#resultLine").textContent = `${keyword && category ? chipName(category) + "에서 " : ""}${list.length}개의 상품이 있어요.`;
  $("#productList").innerHTML = list.length ? list.map(productCard).join("") : category === WISH && !keyword ? emptyWish :
    `<li class="empty"><p>찾는 머리핀이 없어요. 다른 단어로 찾아보거나 전체 상품을 둘러보세요.</p><a class="btn" href="#/products">머리핀 모두 보기</a></li>`;
}

function renderDetail(product) {
  const stock = db.getStock(product.id);
  const member = db.getCurrentMember();
  const spent = member ? member.totalSpent : 0;
  let qty = 1;
  const page = $("#page-detail");
  page.innerHTML = `<div class="detail">
    <img class="detail-img" src="${product.image}" alt="${product.name} 상품 사진" width="700" height="700">
    <div>
      <p class="cat"><a href="${productsUrl(product.category)}">${product.category}</a></p>
      <div class="detail-title"><h1>${product.name}</h1>${wishButton(product)}</div>
      <p class="price">${won(product.price)}</p>
      <p class="desc">${product.desc}</p>
      <dl class="spec">
        <div><dt>구성</dt><dd>${product.pack}</dd></div>
        <div><dt>크기</dt><dd>${product.size}</dd></div>
        <div><dt>소재</dt><dd>${product.material}</dd></div>
        <div><dt>재고</dt><dd>${stock ? stock + "개" : '<span class="warn">품절</span>'}</dd></div>
        <div><dt>적립</dt><dd id="detailEarn"></dd></div>
      </dl>
      ${stock ? `<div class="buy-line"><span id="detailStepper"></span><span class="price" id="detailTotal"></span></div>
      <div class="btn-row">
        <button type="button" class="btn btn-line" id="addCart">장바구니 담기</button>
        <button type="button" class="btn" id="buyNow">바로 구매</button>
      </div>` : `<button class="btn btn-full" disabled>품절된 상품이에요</button>`}
    </div>
  </div>`;

  const update = () => {
    const grade = getGrade(spent);
    $("#detailEarn").textContent = `${point(calcEarn(product.price * qty, spent))} (${grade.name} ${grade.rate}%)`;
    if (!stock) return;
    $("#detailStepper").innerHTML = stepper(qty, stock, product.name);
    $("#detailTotal").textContent = won(product.price * qty);
  };
  update();
  if (!stock) return;
  $("#detailStepper").addEventListener("click", e => {
    const button = e.target.closest("[data-step]");
    if (!button) return;
    qty = Math.max(1, Math.min(stock, qty + Number(button.dataset.step)));
    update();
    refocusStep($("#detailStepper"), button.dataset.step);
  });
  $("#addCart").addEventListener("click", () => addToCart(product.id, qty));
  $("#buyNow").addEventListener("click", () => { location.hash = `#/checkout?item=${product.id}&qty=${qty}`; });
}
// 수량 버튼을 다시 그린 뒤에도 키보드 위치를 유지
function refocusStep(box, step) {
  const same = box.querySelector(`[data-step="${step}"]`);
  (same.disabled ? box.querySelector("[data-step]:not(:disabled)") : same)?.focus();
}

function renderCart() {
  const lines = cartLines();
  if (!lines.length) {
    $("#cartBody").innerHTML = `<div class="empty"><p>아직 담은 머리핀이 없어요.</p><a class="btn" href="#/products">머리핀 보러 가기</a></div>`;
    return;
  }
  const total = sumLines(lines);
  const count = lines.reduce((sum, l) => sum + l.qty, 0);
  const member = db.getCurrentMember();
  $("#cartBody").innerHTML = `<div class="two-col">
    <ul>${lines.map(({ product: p, qty, stock, soldout }) => `<li class="cart-item" data-id="${p.id}">
      <a class="pic" href="#/product/${p.id}" aria-hidden="true" tabindex="-1"><img src="${p.image}" alt="" width="700" height="700"></a>
      <div><p class="name"><a href="#/product/${p.id}">${p.name}</a></p><p class="unit">${won(p.price)} · ${p.pack}</p></div>
      <p class="price line-total">${soldout ? '<span class="warn">품절</span>' : won(p.price * qty)}</p>
      <div class="qty-area">${soldout ? "" : stepper(qty, stock, p.name)}
        <button type="button" class="text-button" data-remove aria-label="${p.name} 삭제">삭제</button></div>
    </li>`).join("")}</ul>
    <aside class="summary" aria-label="주문 금액">
      <h2>주문 금액</h2>
      <dl>
        <div><dt>상품 수량</dt><dd>${count}개</dd></div>
        <div class="total"><dt>합계</dt><dd id="cartTotal">${won(total)}</dd></div>
      </dl>
      <p class="hint">${member ? `주문하면 ${point(calcEarn(total, member.totalSpent))}가 쌓여요.` : `지금 가입하면 ${point(JOIN_POINT)}를 바로 쓸 수 있어요.`}</p>
      <button type="button" class="btn btn-full" id="goCheckout" ${total ? "" : "disabled"}>주문하기</button>
    </aside>
  </div>`;
}

function renderCheckout(params) {
  const member = db.getCurrentMember();
  const direct = params.get("item");   // 바로 구매로 들어온 경우
  const source = direct
    ? [{ productId: Number(direct), qty: Math.max(1, parseInt(params.get("qty"), 10) || 1) }]
    : db.getCart();
  const lines = cartLines(source).filter(l => !l.soldout);
  const body = $("#checkoutBody");
  if (!lines.length) {
    body.innerHTML = `<div class="empty"><p>주문할 상품이 없어요.</p><a class="btn" href="#/products">머리핀 보러 가기</a></div>`;
    return;
  }
  const goodsTotal = sumLines(lines);
  const maxPoint = Math.min(member.point, goodsTotal);
  const last = db.getOrders(member.id)[0]?.receiver || { name: member.name, phone: "", address: "" };
  const field = (id, label, value, extra) => `<div class="field"><label for="${id}">${label}</label>
    <input id="${id}" value="${escapeHtml(value)}" aria-describedby="${id}Err" ${extra}><p class="form-error" id="${id}Err"></p></div>`;

  body.innerHTML = `<form id="checkoutForm" class="two-col" novalidate>
    <div class="form" style="margin-top:0">
      <h2>받는 분</h2>
      ${field("recvName", "이름", last.name, 'type="text" autocomplete="name" maxlength="20"')}
      ${field("recvPhone", "휴대폰 번호", last.phone, 'type="tel" autocomplete="tel" inputmode="tel" maxlength="13" placeholder="010-0000-0000"')}
      ${field("recvAddr", "주소", last.address, 'type="text" autocomplete="street-address" maxlength="100"')}
      <h2>포인트 쓰기</h2>
      <div class="field">
        <label for="usePoint">사용할 포인트</label>
        <div class="point-row">
          <input id="usePoint" type="text" inputmode="numeric" value="0" maxlength="9" aria-describedby="pointHint">
          <button type="button" class="btn btn-line" id="useAll">모두 쓰기</button>
        </div>
        <p class="hint" id="pointHint">가진 포인트 ${point(member.point)} · 이번 주문에 최대 ${point(maxPoint)}</p>
      </div>
      <h2>주문 상품</h2>
      <ul class="mini-list">${lines.map(l => `<li><span>${l.product.name} × ${l.qty}</span><span>${won(l.product.price * l.qty)}</span></li>`).join("")}</ul>
    </div>
    <aside class="summary" aria-label="결제 금액">
      <h2>결제 금액</h2>
      <dl>
        <div><dt>상품 금액</dt><dd>${won(goodsTotal)}</dd></div>
        <div><dt>포인트 사용</dt><dd id="sumPoint"></dd></div>
        <div class="total"><dt>합계</dt><dd id="sumPaid"></dd></div>
        <div><dt>적립 예정</dt><dd id="sumEarn"></dd></div>
      </dl>
      <button type="submit" class="btn btn-full" id="payButton">체험 결제하기</button>
      <p class="hint">실제로 결제되지 않아요.</p>
    </aside>
  </form>`;

  const input = $("#usePoint");
  const usedPoint = () => Math.min(maxPoint, Number(input.value.replace(/\D/g, "")) || 0);
  const update = () => {
    const paid = goodsTotal - usedPoint();
    $("#sumPoint").textContent = "−" + point(usedPoint());
    $("#sumPaid").textContent = won(paid);
    $("#sumEarn").textContent = point(calcEarn(paid, member.totalSpent));
  };
  input.addEventListener("input", () => {
    if (input.value !== "") input.value = usedPoint();   // 숫자만, 최대치까지만
    update();
  });
  input.addEventListener("focus", () => input.select());
  input.addEventListener("blur", () => { input.value = usedPoint(); });
  $("#useAll").addEventListener("click", () => { input.value = maxPoint; update(); });
  update();

  $("#checkoutForm").addEventListener("submit", e => {
    e.preventDefault();
    const receiver = { name: $("#recvName").value.trim(), phone: $("#recvPhone").value.trim(), address: $("#recvAddr").value.trim() };
    showError("recvName", receiver.name ? "" : "받는 분 이름을 입력해 주세요.");
    showError("recvPhone", /^01\d-?\d{3,4}-?\d{4}$/.test(receiver.phone) ? "" : "휴대폰 번호를 010-0000-0000 형태로 입력해 주세요.");
    showError("recvAddr", receiver.address ? "" : "주소를 입력해 주세요.");
    if (focusFirstError(e.target)) return;
    placeOrder(lines, usedPoint(), receiver, Boolean(direct));
  });
}

// 체험 결제: 주문 저장 → 재고 · 포인트 · 누적 금액 반영
function placeOrder(lines, usedPoint, receiver, isDirect) {
  const member = db.getCurrentMember();
  // 다른 창에서 먼저 주문했을 수 있으니 재고와 포인트를 한 번 더 확인
  if (!member || lines.some(l => db.getStock(l.product.id) < l.qty) || member.point < usedPoint) {
    toast("재고나 포인트가 바뀌었어요. 주문 내용을 다시 확인해 주세요.");
    route();
    return;
  }
  const goodsTotal = sumLines(lines);
  const paid = goodsTotal - usedPoint;
  const grade = getGrade(member.totalSpent);
  const earnedPoint = calcEarn(paid, member.totalSpent);
  const order = {
    id: makeId("BP"),
    memberId: member.id,
    items: lines.map(l => ({ productId: l.product.id, name: l.product.name, price: l.product.price, qty: l.qty })),
    goodsTotal, usedPoint, paid,
    gradeName: grade.name, earnRate: grade.rate, earnedPoint,
    receiver, status: "체험 결제 완료",
    createdAt: new Date().toISOString()
  };
  db.addOrder(order);
  db.addSold(order.items);
  db.saveMember({ ...member, point: member.point - usedPoint + earnedPoint, totalSpent: member.totalSpent + paid });
  if (usedPoint) db.addPointLog(member.id, -usedPoint, "주문에 사용");
  if (earnedPoint) db.addPointLog(member.id, earnedPoint, `주문 적립 (${grade.name} ${grade.rate}%)`);
  if (!isDirect) {
    const ordered = order.items.map(i => i.productId);
    db.saveCart(db.getCart().filter(i => !ordered.includes(i.productId)));
  }
  location.replace("#/complete/" + order.id);   // 뒤로 가기로 다시 결제되지 않게
}

function renderComplete(order) {
  const member = db.getCurrentMember();
  const before = MEMBER_GRADES.find(g => g.name === order.gradeName);
  const now = getGrade(member.totalSpent);
  $("#page-complete").innerHTML = `<h1>주문이 남았어요</h1>
    <p>주문 번호 ${order.id}</p>
    <div class="complete-box">
      <ul class="mini-list">
        ${order.items.map(i => `<li><span>${i.name} × ${i.qty}</span><span>${won(i.price * i.qty)}</span></li>`).join("")}
        <li><span>포인트 사용</span><span>−${point(order.usedPoint)}</span></li>
        <li><b>합계</b><b>${won(order.paid)}</b></li>
        <li><span>쌓인 포인트</span><span class="plus">+${point(order.earnedPoint)}</span></li>
      </ul>
      ${before && now.id > before.id ? `<p style="margin-top:16px"><b>${now.name}</b> 등급이 됐어요. 다음 주문부터 ${now.rate}% 쌓여요.</p>` : ""}
    </div>
    <div class="btn-row"><a class="btn btn-line" href="#/products">더 둘러보기</a><a class="btn" href="#/mypage">주문 내역 보기</a></div>`;
}

function renderMypage() {
  const member = db.getCurrentMember();
  const grade = getGrade(member.totalSpent);
  const next = getNextGrade(member.totalSpent);
  const progress = next ? Math.floor((member.totalSpent - grade.minSpent) / (next.minSpent - grade.minSpent) * 100) : 100;
  const orders = db.getOrders(member.id);
  const logs = db.getPointLogs(member.id);
  $("#page-mypage").innerHTML = `<div class="my-head">
      <h1>${escapeHtml(member.name)} 님, 반가워요</h1>
      <button type="button" class="text-button" id="logoutButton">로그아웃</button>
    </div>
    <div class="my-cards">
      <div class="my-card">
        <p>내 등급</p><p class="big">${grade.name} · ${grade.rate}% 적립</p>
        <div class="bar" aria-hidden="true"><i style="width:${progress}%"></i></div>
        <p>${next ? `${won(next.minSpent - member.totalSpent)} 더 주문하면 ${next.name} (${next.rate}%)` : "가장 높은 등급이에요."}</p>
      </div>
      <div class="my-card ivory">
        <p>내 포인트</p><p class="big" id="myPoint">${point(member.point)}</p>
        <p>누적 결제 금액 ${won(member.totalSpent)}</p>
      </div>
    </div>
    <div class="my-cols">
      <section><h2>주문 내역</h2>${orders.length ? orders.map(o => `<article class="order">
          <p class="order-top"><span>${formatDate(o.createdAt)} · ${o.id}</span><span>${o.status}</span></p>
          <ul class="order-items">${o.items.map(i => `<li>${i.name} × ${i.qty}</li>`).join("")}</ul>
          <p class="order-sum">${won(o.paid)}</p>
          <p class="hint">포인트 ${point(o.usedPoint)} 사용, ${point(o.earnedPoint)} 적립</p>
        </article>`).join("") : `<div class="empty"><p>아직 주문한 머리핀이 없어요.</p><a class="btn" href="#/products">머리핀 보러 가기</a></div>`}
      </section>
      <section><h2>포인트 내역</h2><ul class="mini-list">${logs.map(l => `<li>
          <span>${escapeHtml(l.reason)}<span class="log-date">${formatDate(l.createdAt)}</span></span>
          <span class="${l.amount > 0 ? "plus" : "minus"}">${l.amount > 0 ? "+" : "−"}${point(Math.abs(l.amount))}</span></li>`).join("")}</ul>
      </section>
    </div>`;
}


/* =========================================================
   6. 화면 이동  (주소 뒤의 #/... 로 화면을 바꿈)
   ========================================================= */
function parseRoute() {
  const raw = location.hash.startsWith("#/") ? location.hash.slice(1) : "/";
  const [path, query = ""] = raw.split("?");
  return { path, params: new URLSearchParams(query) };
}
function showPage(name, title) {
  document.querySelectorAll(".page").forEach(p => { p.hidden = p.id !== "page-" + name; });
  document.title = title ? `${title} | 블루퍼피` : "블루퍼피 | 유아 머리핀";
}
function loginUrl(page, next) {
  return `#/${page}` + (next ? "?next=" + encodeURIComponent(next) : "");
}
// 로그인 뒤 돌아갈 화면
function nextPath() {
  const next = parseRoute().params.get("next");
  return next && next.startsWith("/") ? "#" + next : "#/mypage";
}

function route() {
  const current = parseRoute();
  const { path, params } = current;
  const member = db.getCurrentMember();
  const [, page, id] = path.split("/");

  // 로그인해야 볼 수 있는 화면
  if (!member && ["checkout", "mypage", "complete"].includes(page)) {
    location.replace(loginUrl("login", location.hash.slice(1)));
    return;
  }
  // 이미 로그인했다면 로그인 · 가입 화면 대신 마이페이지로
  if (member && ["login", "signup"].includes(page)) {
    location.replace("#/mypage");
    return;
  }

  renderHeader(current);
  if (path === "/" || path === "/story") { renderHome(); showPage("home", path === "/story" ? "브랜드 이야기" : ""); }
  else if (path === "/products") { renderProducts(params); showPage("products", $("#productsTitle").textContent); }
  else if (page === "product" && findProduct(id)) { renderDetail(findProduct(id)); showPage("detail", findProduct(id).name); }
  else if (path === "/cart") { renderCart(); showPage("cart", "장바구니"); }
  else if (path === "/checkout") { renderCheckout(params); showPage("checkout", "체험 결제"); }
  else if (page === "complete" && db.getOrders(member.id).some(o => o.id === id)) {
    renderComplete(db.getOrders(member.id).find(o => o.id === id)); showPage("complete", "주문 완료");
  }
  else if (path === "/login" || path === "/signup") {
    const next = params.get("next");
    $("#toSignup").href = loginUrl("signup", next);
    $("#toLogin").href = loginUrl("login", next);
    $("#loginError").textContent = next && next.startsWith("/checkout") ? "주문하려면 로그인이 필요해요." : "";
    showPage(page, page === "login" ? "로그인" : "회원가입");
  }
  else if (path === "/mypage") { renderMypage(); showPage("mypage", "마이페이지"); }
  else showPage("notfound", "찾는 화면이 없어요");
}
function onHashChange() {
  route();
  $("#main").focus({ preventScroll: true });
  scrollToPlace();
}
// 브랜드 이야기는 첫 화면 안에 있어서 그 자리로 내려감
function scrollToPlace() {
  if (parseRoute().path === "/story") $("#story").scrollIntoView();
  else window.scrollTo(0, 0);
}


/* =========================================================
   7. 버튼 · 입력 연결
   ========================================================= */
$("#skipLink").addEventListener("click", e => { e.preventDefault(); $("#main").focus(); });

$("#searchForm").addEventListener("submit", e => {
  e.preventDefault();
  location.hash = productsUrl("", $("#searchInput").value.trim());
});

// 오류가 난 칸을 다시 입력하면 오류 문구를 지움
document.addEventListener("input", e => {
  if (e.target.getAttribute("aria-invalid") === "true") showError(e.target.id, "");
});

$("#searchToggle").addEventListener("click", () => {
  const open = $("#searchBar").hidden;
  toggleSearch(open);
  if (open) $("#searchInput").focus();
});
$("#menuToggle").addEventListener("click", () => toggleMenu(!$("#siteNav").classList.contains("is-open")));
// 이미 보고 있는 메뉴를 다시 눌러도 메뉴가 닫히고 제자리로 가게 함
$("#navList").addEventListener("click", e => {
  const link = e.target.closest("a");
  if (link && link.getAttribute("href") === decodeURIComponent(location.hash)) { toggleMenu(false); scrollToPlace(); }
});
$("#homeChips").addEventListener("click", e => {
  const chip = e.target.closest("[data-cat]");
  if (!chip) return;
  homeCategory = chip.dataset.cat;
  renderCollection();
  $(`#homeChips [data-cat="${homeCategory}"]`).focus();
});
document.addEventListener("click", e => {
  const button = e.target.closest("[data-wish]");
  if (!button) return;
  button.setAttribute("aria-pressed", toggleWish(Number(button.dataset.wish)));
  // 찜한 상품만 보는 중이면 목록도 바로 갱신
  if (!$("#page-home").hidden && homeCategory === WISH) renderCollection();
  if (!$("#page-products").hidden && parseRoute().params.get("cat") === WISH) renderProducts(parseRoute().params);
});

$("#cartBody").addEventListener("click", e => {
  if (e.target.closest("#goCheckout")) { location.hash = "#/checkout"; return; }
  const row = e.target.closest(".cart-item");
  if (!row) return;
  const id = Number(row.dataset.id);
  const step = e.target.closest("[data-step]");
  if (step) {
    setCartQty(id, Number(row.querySelector("output").textContent) + Number(step.dataset.step));
  } else if (e.target.closest("[data-remove]")) {
    removeFromCart(id);
    toast("장바구니에서 뺐어요.");
  } else return;
  renderCart();
  renderHeader();
  if (step) refocusStep($(`.cart-item[data-id="${id}"]`), step.dataset.step);
  else $("#main").focus({ preventScroll: true });
});

$("#page-mypage").addEventListener("click", e => {
  if (!e.target.closest("#logoutButton")) return;
  db.setSession(null);
  location.hash = "#/";
  toast("로그아웃했어요.");
});

function finishLogin(member) {
  const target = nextPath();
  mergeGuestCart(member.id);
  db.setSession(member.id);
  $("#loginForm").reset();
  $("#signupForm").reset();
  location.replace(target);
}

$("#signupForm").addEventListener("submit", async e => {
  e.preventDefault();
  const form = e.target;
  const name = $("#signName").value.trim();
  const email = $("#signEmail").value.trim().toLowerCase();
  const pw = $("#signPw").value;
  showError("signName", name ? "" : "이름을 입력해 주세요.");
  showError("signEmail", !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "이메일을 다시 확인해 주세요. 예: mom@example.com"
    : db.findMember(email) ? "이미 가입한 이메일이에요. 로그인해 주세요." : "");
  showError("signPw", pw.length >= 8 ? "" : "비밀번호를 8자 이상 입력해 주세요.");
  showError("signPw2", pw === $("#signPw2").value ? "" : "두 비밀번호가 서로 달라요.");
  if (focusFirstError(form)) return;

  $("#signupSubmit").disabled = true;   // 두 번 눌러 중복 가입되는 것 방지
  try {
    const salt = makeId("S");
    const member = {
      id: makeId("M"), name, email, salt,
      passwordHash: await hashPassword(pw, salt),
      point: JOIN_POINT, totalSpent: 0, createdAt: new Date().toISOString()
    };
    db.saveMember(member);
    db.addPointLog(member.id, JOIN_POINT, "가입 축하");
    finishLogin(member);
    toast(`가입을 축하해요. ${point(JOIN_POINT)}를 드렸어요.`);
  } catch (err) {
    showError("signPw", "이 주소에서는 가입할 수 없어요. https 로 시작하는 주소로 열어주세요.");
  } finally {
    $("#signupSubmit").disabled = false;
  }
});

$("#loginForm").addEventListener("submit", async e => {
  e.preventDefault();
  const member = db.findMember($("#loginEmail").value.trim().toLowerCase());
  const pw = $("#loginPw").value;
  try {
    if (member && await hashPassword(pw, member.salt) === member.passwordHash) {
      finishLogin(member);
      toast(`${member.name} 님, 어서 오세요.`);
      return;
    }
    $("#loginError").textContent = "이메일이나 비밀번호가 맞지 않아요.";
  } catch (err) {
    $("#loginError").textContent = "이 주소에서는 로그인할 수 없어요. https 로 시작하는 주소로 열어주세요.";
  }
});


/* =========================================================
   8. 첫 화면 슬라이드 (6초마다 교차)
   ========================================================= */
(function startSlider() {
  const slides = [...document.querySelectorAll(".slide")];
  const dots = $("#slideDots");
  let index = 0, timer = null, paused = false;

  dots.innerHTML = slides.map((s, i) => `<button type="button" class="slide-dot" aria-label="${i + 1}번째 사진 보기"></button>`).join("");
  const show = i => {
    index = (i + slides.length) % slides.length;
    slides.forEach((s, n) => s.classList.toggle("is-active", n === index));
    [...dots.children].forEach((d, n) => n === index ? d.setAttribute("aria-current", "true") : d.removeAttribute("aria-current"));
  };
  const restart = () => {
    clearInterval(timer);
    if (!paused) timer = setInterval(() => show(index + 1), SLIDE_SECONDS * 1000);
  };
  dots.addEventListener("click", e => {
    const i = [...dots.children].indexOf(e.target.closest(".slide-dot"));
    if (i >= 0) { show(i); restart(); }
  });
  $("#slidePause").addEventListener("click", e => {
    paused = !paused;
    e.target.textContent = paused ? "재생" : "멈춤";
    restart();
  });
  show(0);
  restart();
})();

window.addEventListener("hashchange", onHashChange);
route();
if (parseRoute().path === "/story") window.addEventListener("load", scrollToPlace);
