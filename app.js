/* ============ Mama Gallery — Storefront App (UAE · AED) ============ */
(() => {
  const C = window.STORE_CONFIG;
  const P = window.PRODUCTS;
  const CATS = window.CATEGORIES;
  const SIZES = window.SIZES;
  const $ = (s, el = document) => el.querySelector(s);
  const app = $("#app");
  const money = (n) => `${C.currencyLabel} ${Math.round(n).toLocaleString("en-US")}`;
  const byId = (id) => P.find((p) => p.id === id);
  const catName = (id) => (CATS.find((c) => c.id === id) || {}).name || "";
  const esc = (s) => String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const DEPTS = window.DEPARTMENTS;
  const dept = (id) => DEPTS.find((d) => d.id === id);
  const deptOf = (p) => window.DEPT_OF(p.category);
  const variant = (p, v) => p.sizes[v] || p.sizes[0];
  const vLabel = (p, v) => { const s = variant(p, v); return [SIZES[s.k].name, s.h].filter(Boolean).join(" · "); };
  const minPrice = (p) => Math.min(...p.sizes.map((s) => s.price));
  const sizeKeys = (p) => [...new Set(p.sizes.map((s) => s.k))];
  const hasSML = (p) => sizeKeys(p).some((k) => k !== "one");

  /* ---------- State ---------- */
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable: keep working in memory */ } };
  let cart = load("mg_cart_v2", []);       // [{id, v, qty}]  v = size index
  let wish = load("mg_wish_v2", []);
  let coupon = load("mg_coupon", null);
  cart = cart.filter((l) => byId(l.id) && byId(l.id).sizes[l.v]);

  /* ---------- Images with graceful fallback ---------- */
  const img = (src, alt) => `<img src="${src}" alt="${esc(alt)}" loading="lazy" onerror="this.outerHTML='<div class=&quot;img-fallback&quot;>${esc(String(alt).replace(/['"]/g, ""))}</div>'">`;

  /* ---------- Totals ---------- */
  // emirate: null = not chosen yet → delivery shown as "from" the lowest fee
  function totals(method = "online", emirate = null) {
    const sub = cart.reduce((s, l) => s + variant(byId(l.id), l.v).price * l.qty, 0);
    const disc = coupon ? Math.round(sub * coupon.pct / 100) : 0;
    const after = sub - disc;
    const known = !!emirate;
    const ship = sub === 0 ? 0 : C.deliveryFee(emirate || C.emirates[0], after);
    const cod = method === "cod" ? C.codFee : 0;
    return { sub, disc, ship, shipKnown: known, emirate, cod, total: after + ship + cod, count: cart.reduce((s, l) => s + l.qty, 0) };
  }
  const minFee = Math.min(C.otherEmiratesFee, ...Object.values(C.deliveryFees));
  const feeText = () => `${money(minFee)} to Dubai, Sharjah &amp; Ajman · ${money(C.otherEmiratesFee)} to other emirates`;

  /* ---------- UI helpers ---------- */
  let toastT;
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2400);
  }
  function bump(el) { el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); }
  function stars(r, n) { if (!n) return ""; const f = Math.round(r); return `<span class="stars">${"★".repeat(f)}${"☆".repeat(5 - f)}<small>${r} (${n})</small></span>`; }
  function priceHTML(price, mrp, from = false) {
    const off = mrp > price ? Math.round((1 - price / mrp) * 100) : 0;
    return `<div class="price">${from ? `<small class="from">From</small>` : ""}<b>${money(price)}</b>${off ? `<s>${money(mrp)}</s><span class="off">${off}% off</span>` : ""}</div>`;
  }
  const heart = `<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>`;

  function card(p) {
    const tagCls = /new|trending/i.test(p.tag) ? "new" : /premium|signature/i.test(p.tag) ? "sale" : "";
    const cheapest = p.sizes.reduce((a, b) => (b.price < a.price ? b : a));
    const one = p.sizes.length === 1;
    return `<article class="card reveal">
      <div class="media">
        ${p.tag ? `<span class="tag ${tagCls}">${p.tag}</span>` : ""}
        <button class="wish ${wish.includes(p.id) ? "on" : ""}" data-wish="${p.id}" aria-label="Add to wishlist">${heart}</button>
        <a href="#/product/${p.id}">${img(p.image, p.name)}</a>
        <div class="quick">${one ? `<button class="add" data-add="${p.id}">Add to Bag</button>` : `<button class="add" data-quick="${p.id}">${hasSML(p) ? "Choose Size" : "Choose Option"}</button>`}</div>
      </div>
      <div class="info">
        <div class="cat">${catName(p.category)}</div>
        <a href="#/product/${p.id}"><h3>${esc(p.name)}</h3></a>
        ${priceHTML(cheapest.price, cheapest.mrp, p.sizes.length > 1)}
        ${hasSML(p) ? `<div class="size-dots">${["s", "m", "l"].map((k) => `<span class="${sizeKeys(p).includes(k) ? "" : "na"}">${SIZES[k].name[0]}</span>`).join("")}</div>` : `<div class="size-dots one">${esc(cheapest.h)}${one ? "" : " +"}</div>`}
      </div>
    </article>`;
  }

  function sizePicker(p, sel) {
    return `<div class="sizes" data-sizes="${p.id}">${p.sizes.map((s, i) => `
      <button type="button" class="size ${i === sel ? "on" : ""}" data-v="${i}">
        ${SIZES[s.k].name ? `<b>${SIZES[s.k].name}</b>` : ""}<span>${s.h}</span><em>${money(s.price)}</em>
      </button>`).join("")}</div>`;
  }

  /* ---------- Cart ---------- */
  function addToCart(id, v = 0, qty = 1, open = true) {
    const l = cart.find((x) => x.id === id && x.v === v);
    l ? (l.qty += qty) : cart.push({ id, v, qty });
    save("mg_cart_v2", cart); renderCart(); bump($("#cartCount"));
    toast(`Added ${byId(id).name} (${vLabel(byId(id), v)})`);
    if (open) openCart();
  }
  function setQty(id, v, q) {
    cart = q <= 0 ? cart.filter((l) => !(l.id === id && l.v === v)) : cart.map((l) => (l.id === id && l.v === v ? { ...l, qty: q } : l));
    save("mg_cart_v2", cart); renderCart();
    if (location.hash.startsWith("#/checkout")) refreshCheckoutSummary();
  }
  function renderCart() {
    const em = load("mg_addr_v2", {}).emirate || null;
    const t = totals("online", em);
    $("#cartCount").textContent = t.count;
    $("#wishCount").textContent = wish.length;
    const left = C.freeDeliveryAbove - (t.sub - t.disc);
    $("#shipProgress").innerHTML = C.freeDeliveryAbove && t.sub
      ? (left > 0 ? `You're <b>${money(left)}</b> away from free delivery` : `You've unlocked <b>free delivery</b>`)
        + `<div class="bar"><i style="width:${Math.min(100, ((t.sub - t.disc) / C.freeDeliveryAbove) * 100)}%"></i></div>`
      : `Courier: ${feeText()}`;
    $("#cartItems").innerHTML = cart.length ? cart.map((l) => {
      const p = byId(l.id), s = variant(p, l.v);
      return `<div class="line">
        <a class="thumb" href="#/product/${p.id}">${img(p.image, p.name)}</a>
        <div><h4>${esc(p.name)}</h4><div class="variant">${vLabel(p, l.v)}</div>
          <div class="qty"><button data-dec="${p.id}:${l.v}">−</button><span>${l.qty}</span><button data-inc="${p.id}:${l.v}">+</button></div><br>
          <button class="rm" data-rm="${p.id}:${l.v}">Remove</button></div>
        <div class="lp">${money(s.price * l.qty)}</div>
      </div>`;
    }).join("") : `<div class="empty"><h3>Your bag is empty</h3><p>Let's find something beautiful.</p><a class="btn" href="#/dept/trees">Shop Trees</a></div>`;
    $("#cartFoot").innerHTML = cart.length ? `
      <div class="sum-row"><span>Subtotal</span><span>${money(t.sub)}</span></div>
      ${t.disc ? `<div class="sum-row" style="color:var(--terracotta)"><span>Discount (${coupon.code})</span><span>−${money(t.disc)}</span></div>` : ""}
      <div class="sum-row"><span>Delivery${t.shipKnown ? ` (${t.emirate})` : ""}</span><span>${t.shipKnown ? (t.ship ? money(t.ship) : "FREE") : "from " + money(minFee)}</span></div>
      <div class="sum-row total"><span>${t.shipKnown ? "Total" : "Total (before delivery)"}</span><span>${money(t.shipKnown ? t.total : t.total - t.ship)}</span></div>
      <a class="btn btn-block" href="#/checkout" style="margin-top:14px">Secure Checkout</a>
      <p class="note">Visa · Mastercard · Apple Pay · Google Pay · Cash on Delivery</p>` : "";
  }
  function openCart() { $("#cartDrawer").classList.add("open"); $("#overlay").classList.add("show"); }
  function closeAll() {
    ["#cartDrawer", "#mobileMenu"].forEach((s) => $(s).classList.remove("open"));
    $("#overlay").classList.remove("show"); $("#modal").classList.remove("show");
  }

  function toggleWish(id) {
    wish = wish.includes(id) ? wish.filter((x) => x !== id) : [...wish, id];
    save("mg_wish_v2", wish); renderCart(); bump($("#wishCount"));
    document.querySelectorAll(`[data-wish="${id}"]`).forEach((b) => b.classList.toggle("on", wish.includes(id)));
    toast(wish.includes(id) ? "Saved to your wishlist ♡" : "Removed from wishlist");
    if (location.hash === "#/wishlist") route();
  }

  /* ---------- Size selection (quick view + product page) ---------- */
  function wireSizes(root, p, onChange) {
    root.querySelectorAll(".size").forEach((b) => b.addEventListener("click", () => {
      root.querySelectorAll(".size").forEach((x) => x.classList.remove("on"));
      b.classList.add("on"); onChange(+b.dataset.v);
    }));
  }

  function quickView(id) {
    const p = byId(id); let v = 0;
    const s0 = variant(p, 0);
    $("#modalCard").innerHTML = `
      <button class="icon-btn x" data-close aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
      <div class="gallery">${img(p.image, p.name)}</div>
      <div class="body">
        <span class="eyebrow">${catName(p.category)}</span>
        <h2>${esc(p.name)}</h2>${stars(p.rating, p.reviews)}
        <div style="margin:16px 0" id="qvPrice">${priceHTML(s0.price, s0.mrp)}</div>
        <h4 class="pick-label">${hasSML(p) ? "Choose your size" : "Choose an option"}</h4>
        ${sizePicker(p, 0)}
        <p style="color:var(--muted)">${esc(p.desc)}</p>
        <div class="buy-row"><button class="btn" id="qvAdd">Add to Bag</button><a class="btn btn-outline" href="#/product/${p.id}">Full Details</a></div>
      </div>`;
    wireSizes($("#modalCard"), p, (nv) => { v = nv; const s = variant(p, v); $("#qvPrice").innerHTML = priceHTML(s.price, s.mrp); });
    $("#qvAdd").onclick = () => { $("#modal").classList.remove("show"); addToCart(p.id, v); };
    $("#modal").classList.add("show");
  }

  /* ---------- Pages ---------- */
  const pages = {};
  const fromBySize = (k, d) => Math.min(...P.filter((p) => !d || deptOf(p) === d).flatMap((p) => p.sizes.filter((s) => s.k === k).map((s) => s.price)));

  pages.home = () => {
    const inDept = (d) => P.filter((p) => deptOf(p) === d);
    const trees = inDept("trees"), pots = inDept("pots"), decor = inDept("decor").concat(inDept("flowers"));
    const bestTrees = trees.filter((p) => p.tag).concat(trees).filter((v, i, a) => a.indexOf(v) === i).slice(0, 8);
    const set = byId("v01");
    const sizeImg = { s: byId("t12").image, m: byId("t03").image, l: byId("t05").image };
    return `
    <section class="hero">
      <div class="blob b1"></div><div class="blob b2"></div>
      <div class="container hero-inner">
        <div class="reveal">
          <span class="eyebrow">Trees · Pots · Home Décor · UAE</span>
          <h1>Beautiful homes, <em>effortlessly green</em></h1>
          <p>Lifelike artificial trees in small, medium and large, paired with planters, orchid vase sets and décor chosen for UAE homes. No water, no wilting, delivered to all seven emirates.</p>
          <div class="hero-cta">
            <a class="btn" href="#/dept/trees">Shop Trees</a>
            <a class="btn btn-outline" href="#/dept/pots">Pots &amp; Planters</a>
          </div>
          <div class="hero-stats">
            <div><b>${trees.length}</b><span>Tree styles</span></div>
            <div><b>${P.length}+</b><span>Products</span></div>
            <div><b>1–3 days</b><span>UAE delivery</span></div>
          </div>
        </div>
        <div class="hero-art reveal">
          <div class="arch a1">${img(set.image, set.name)}</div>
          <div class="arch a2">${img(byId("t01").image, "Classic Olive Tree")}</div>
          <a class="chip" href="#/product/v01"><div class="dot">✦</div><div><b>${esc(set.name)}</b><br><span style="color:var(--muted)">From ${money(minPrice(set))}</span></div></a>
        </div>
      </div>
    </section>

    <section class="trust"><div class="container trust-grid">
      ${[["M3 7h13v10H3zM16 10h4l1 3v4h-5", "UAE-wide Courier", `From ${money(minFee)} · 1–3 days`],
         ["M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z", "Secure Payments", "Cards, Apple Pay & COD"],
         ["M12 3v18M5 8c3 0 7 2 7 6M19 8c-3 0-7 2-7 6", "Ultra-Realistic", "Real-touch, UV-resistant leaves"],
         ["M4 12a8 8 0 1 0 3-6.2M4 4v4h4", "Easy Returns", "7 days on unused items"]]
        .map(([d, b, s]) => `<div class="trust-item"><div class="ic"><svg viewBox="0 0 24 24"><path d="${d}"/></svg></div><div><b>${b}</b><span>${s}</span></div></div>`).join("")}
    </div></section>

    <section class="section"><div class="container">
      <div class="section-head reveal"><span class="eyebrow">Shop the Gallery</span><h2>Everything for a beautiful home</h2></div>
      <div class="dept-grid">${DEPTS.map((d, i) => `
        <a class="dept-card reveal ${i < 2 ? "big" : ""}" href="#/dept/${d.id}">
          ${img(d.image, d.name)}
          <div class="txt"><h3>${d.name}</h3><span>${d.blurb} · ${inDept(d.id).length} items</span></div>
        </a>`).join("")}</div>
    </div></section>

    <section class="section section-alt"><div class="container">
      <div class="section-head reveal"><span class="eyebrow">Trees by Size</span><h2>The right tree for every space</h2><p>From desk-sized bonsai to two-metre statement trees.</p></div>
      <div class="size-grid">${["s", "m", "l"].map((k) => `
        <a class="size-card reveal" href="#/size/${k}">
          <div class="img">${img(sizeImg[k], SIZES[k].name + " trees")}</div>
          <div class="txt"><span class="eyebrow">${SIZES[k].range}</span><h3>${SIZES[k].name} Trees</h3><p>${SIZES[k].use}</p><b>From ${money(fromBySize(k, "trees"))} →</b></div>
        </a>`).join("")}</div>
    </div></section>

    <section class="section"><div class="container">
      <div class="row-head reveal"><div><span class="eyebrow">Most Loved</span><h2>Bestselling Trees</h2></div><a class="link-arrow" href="#/dept/trees">All Trees →</a></div>
      <div class="grid">${bestTrees.map(card).join("")}</div>
    </div></section>

    <section class="section" style="padding-top:0"><div class="container">
      <div class="feature reveal">
        <div class="pic">${img(set.image, set.name)}</div>
        <div class="txt">
          <span class="eyebrow">Signature Set</span>
          <h2>${esc(set.name)}</h2>
          <p>${esc(set.desc)}</p>
          <div class="set-sizes">${set.sizes.map((s, i) => `<button class="set-size" data-addv="v01:${i}"><b>${SIZES[s.k].name}</b><span>${esc(s.h)}</span><em>${money(s.price)}</em></button>`).join("")}</div>
          <div class="hero-cta"><button class="btn" data-addall="v01">Add All 3 · ${money(set.sizes.reduce((a, s) => a + s.price, 0))}</button><a class="btn btn-outline" href="#/product/v01">View Details</a></div>
        </div>
      </div>
    </div></section>

    <section class="section section-alt"><div class="container">
      <div class="row-head reveal"><div><span class="eyebrow">The Perfect Pair</span><h2>Pots &amp; Planters</h2></div><a class="link-arrow" href="#/dept/pots">All Pots →</a></div>
      <div class="grid">${pots.slice(0, 4).map(card).join("")}</div>
    </div></section>

    <section class="section"><div class="container">
      <div class="row-head reveal"><div><span class="eyebrow">Finishing Touches</span><h2>Décor &amp; Flowers</h2></div><a class="link-arrow" href="#/dept/decor">All Décor →</a></div>
      <div class="grid">${decor.slice(0, 4).map(card).join("")}</div>
    </div></section>

    <section class="section" style="padding-top:0"><div class="container">
      <div class="banner reveal">
        <div class="txt">
          <span class="eyebrow">For Business</span>
          <h2>Offices, hotels <em>&amp; events</em></h2>
          <p>Bulk pricing, custom heights and styled installations for lobbies, restaurants, malls and weddings across the UAE.</p>
          <div class="countdown" id="countdown"></div>
          <div class="hero-cta"><a class="btn btn-olive" target="_blank" rel="noopener" href="https://wa.me/${C.whatsapp}?text=${encodeURIComponent("Hi Mama Gallery! I'd like a bulk / business quote.")}">Get a Bulk Quote</a></div>
        </div>
        <div class="pic" style="background-image:url('${byId("t07").image}')"></div>
      </div>
    </div></section>

    ${window.TESTIMONIALS.length ? `<section class="section"><div class="container">
      <div class="section-head reveal"><span class="eyebrow">Kind Words</span><h2>Loved in homes across the UAE</h2></div>
      <div class="testi-grid">${window.TESTIMONIALS.map((t) => `<div class="testi reveal"><span class="stars">★★★★★</span><p>${esc(t.text)}</p><div class="who"><div class="av">${esc(t.name[0])}</div><div><b>${esc(t.name)}</b><span>${esc(t.city)}</span></div></div></div>`).join("")}</div>
    </div></section>` : ""}

    <section class="section section-alt"><div class="container">
      <div class="section-head reveal"><span class="eyebrow">@mamagallery.store</span><h2>Styled in your spaces</h2><p>Tag us on Instagram for a chance to be featured.</p></div>
      <div class="insta reveal">${["v01", "t01", "p02", "t14", "d01", "t12"].map((id) => `<a href="#/product/${id}">${img(byId(id).image, byId(id).name)}</a>`).join("")}</div>
    </div></section>`;
  };

  pages.shop = (cat, q, size, dep) => {
    const c = CATS.find((x) => x.id === cat), d = dept(dep) || (c && dept(window.DEPT_OF(c.id)));
    const sizeTitle = size && `${SIZES[size].name} ${dep === "pots" ? "Pots" : "Trees & Pots"}`;
    const title = q ? `Results for “${esc(q)}”` : size ? sizeTitle : c && d && d.cats.length > 1 ? c.name : d ? d.name : "Shop Everything";
    const sub = size ? `${SIZES[size].range} · ${SIZES[size].use}` : c ? c.blurb : d ? d.blurb : "Trees, pots, vase sets, flowers and décor, hand-picked for UAE homes.";
    const maxP = Math.ceil(Math.max(...P.flatMap((p) => p.sizes.map((s) => s.price))) / 50) * 50;
    const count = (f) => P.filter(f).length;
    return `
    <section class="page-hero"><div class="container">
      <div class="crumbs"><a href="#/">Home</a> / <a href="#/shop">Shop</a>${d ? ` / <a href="#/dept/${d.id}">${d.name}</a>` : ""}${c && d && d.cats.length > 1 ? " / " + c.name : ""}${size ? " / " + SIZES[size].name : ""}</div>
      <h1>${title}</h1><p>${sub}</p>
    </div></section>
    <div class="container shop-layout">
      <aside class="filters">
        <div class="group"><h4>Shop</h4>
          <a class="f ${!cat && !size && !dep && !q ? "on" : ""}" href="#/shop">Everything <small>${P.length}</small></a>
          ${DEPTS.map((x) => `<a class="f ${dep === x.id || (d && d.id === x.id && !size) ? "on" : ""}" href="#/dept/${x.id}">${x.name} <small>${count((p) => deptOf(p) === x.id)}</small></a>
            ${x.cats.length > 1 && d && d.id === x.id ? x.cats.map((cid) => `<a class="f sub ${cat === cid ? "on" : ""}" href="#/shop/${cid}">${catName(cid)} <small>${count((p) => p.category === cid)}</small></a>`).join("") : ""}`).join("")}
        </div>
        <div class="group"><h4>Size (Trees &amp; Pots)</h4>
          ${["s", "m", "l"].map((k) => `<a class="f ${size === k ? "on" : ""}" href="#/size/${k}">${SIZES[k].name} <small>${SIZES[k].range}</small></a>`).join("")}
        </div>
        <div class="group"><h4>Max Price: <span id="priceVal">${money(maxP)}</span></h4>
          <input type="range" id="priceRange" min="50" max="${maxP}" step="25" value="${maxP}" />
        </div>
      </aside>
      <div>
        <div class="toolbar"><span id="resultCount" style="color:var(--muted)"></span>
          <select id="sortSel"><option value="feat">Sort: Featured</option><option value="low">Price: Low to High</option><option value="high">Price: High to Low</option></select>
        </div>
        <div class="grid" id="shopGrid"></div>
      </div>
    </div>`;
  };
  function shopFilter(cat, q, size, dep) {
    const max = +$("#priceRange").value, sort = $("#sortSel").value;
    $("#priceVal").textContent = money(max);
    const priceIn = (p) => Math.min(...p.sizes.filter((s) => !size || s.k === size).map((s) => s.price));
    let list = P.filter((p) => (!cat || p.category === cat) && (!dep || deptOf(p) === dep) && (!size || sizeKeys(p).includes(size)) && priceIn(p) <= max &&
      (!q || (p.name + " " + p.desc + " " + catName(p.category)).toLowerCase().includes(q.toLowerCase())));
    if (sort === "low") list.sort((a, b) => priceIn(a) - priceIn(b));
    if (sort === "high") list.sort((a, b) => priceIn(b) - priceIn(a));
    $("#resultCount").textContent = `${list.length} product${list.length === 1 ? "" : "s"}`;
    $("#shopGrid").innerHTML = list.length ? list.map(card).join("") : `<div class="empty" style="grid-column:1/-1"><h3>Nothing matches</h3><p>Try another size or a higher price.</p></div>`;
    reveal();
  }

  pages.product = (id) => {
    const p = byId(id);
    if (!p) return pages.notfound();
    const s0 = variant(p, 0), dp = deptOf(p);
    // Trees → suggest pots; pots → suggest trees; others → same department first
    const pairDept = { trees: "pots", pots: "trees" }[dp];
    const related = (pairDept ? P.filter((x) => deptOf(x) === pairDept) : P.filter((x) => deptOf(x) === dp && x.id !== p.id).concat(P.filter((x) => deptOf(x) === "trees"))).slice(0, 4);
    const INFO = {
      trees: ["The tree arrives fully assembled in a weighted black nursery pot that fits inside most decorative planters. Large trees have bendable branches: simply shape and fluff them after unboxing.", "No water or sunlight needed. Dust with a soft cloth or a hairdryer on cool every few weeks. UV-resistant leaves stay vibrant in bright UAE rooms."],
      pots: ["One planter, as pictured. Trees and plants are sold separately: pick a tree one size smaller than the pot so its nursery pot sits inside.", "Wipe with a damp cloth. Indoor use recommended; woven baskets should be kept away from water."],
      sets: ["Vase and stems exactly as listed for the size you choose, arranged and ready to place.", "Dust the stems gently with a soft brush or a hairdryer on cool. Keep woven vases dry."],
      flowers: ["Stems as listed. Vase not included unless stated.", "Dust with a soft brush. Stems can be gently bent and shaped."],
      decor: ["One item (or set) as listed.", "Wipe with a soft dry cloth. Never leave candles burning unattended."]
    }[dp] || ["", ""];
    return `
    <div class="container">
      <div class="pdp">
        <div class="gallery">${img(p.image.replace("w=800", "w=1100"), p.name)}</div>
        <div>
          <div class="crumbs"><a href="#/">Home</a> / <a href="#/shop/${p.category}">${catName(p.category)}</a></div>
          ${p.tag ? `<span class="eyebrow">${p.tag}</span>` : ""}
          <h1>${esc(p.name)}</h1>
          ${stars(p.rating, p.reviews)}
          <div style="margin-top:16px" id="pdpPrice">${priceHTML(s0.price, s0.mrp)}</div>
          <small style="color:var(--muted)">${C.vatNote}</small>
          <p class="desc">${esc(p.desc)}</p>
          <h4 class="pick-label">${hasSML(p) ? "Choose your size" : p.sizes.length > 1 ? "Choose an option" : "Option"}</h4>
          ${sizePicker(p, 0)}
          <div class="qty" id="pdpQty"><button data-pq="-1">−</button><span>1</span><button data-pq="1">+</button></div>
          <div class="buy-row">
            <button class="btn btn-olive" id="pdpAdd">Add to Bag</button>
            <button class="btn" id="pdpBuy">Buy It Now</button>
            <button class="icon-btn wish ${wish.includes(p.id) ? "on" : ""}" data-wish="${p.id}" style="position:static;border:1px solid var(--line);width:52px;height:52px" aria-label="Wishlist">${heart}</button>
          </div>
          <div class="perks">
            <div><svg viewBox="0 0 24 24"><path d="M3 7h13v10H3zM16 10h4l1 3v4h-5"/></svg>Delivery in ${C.deliveryTime}</div>
            <div><svg viewBox="0 0 24 24"><path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z"/></svg>Pay by card, Apple Pay, Google Pay or Cash on Delivery</div>
            <div><svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 3-6.2M4 4v4h4"/></svg>Easy 7-day returns on unused items</div>
          </div>
          <div class="acc">
            <details open><summary>What's included</summary><p>${INFO[0]}</p></details>
            ${dp === "trees" ? `<details><summary>Size guide</summary><p>${["s", "m", "l"].map((k) => `<b>${SIZES[k].name}</b> (${SIZES[k].range}): ${SIZES[k].use}`).join("<br>")}</p></details>` : ""}
            <details><summary>Care</summary><p>${INFO[1]}</p></details>
            <details><summary>Delivery &amp; Returns</summary><p>Courier charges: ${feeText()}. Returns accepted within 7 days of delivery on unused items in original packaging.</p></details>
          </div>
        </div>
      </div>
      <div class="section" style="padding-top:0"><div class="row-head"><h2>${pairDept === "pots" ? "Pair it with a planter" : pairDept === "trees" ? "Trees that fit this pot" : "You may also love"}</h2></div><div class="grid">${related.map(card).join("")}</div></div>
    </div>`;
  };

  pages.wishlist = () => {
    const list = wish.map(byId).filter(Boolean);
    return `<section class="page-hero"><div class="container"><h1>Your Wishlist</h1><p>Trees you've fallen for.</p></div></section>
      <div class="container section">${list.length ? `<div class="grid">${list.map(card).join("")}</div>` : `<div class="empty"><h3>No favourites yet</h3><p>Tap the ♡ on any tree to save it here.</p><a class="btn" href="#/shop">Browse Trees</a></div>`}</div>`;
  };

  pages.checkout = () => {
    if (!cart.length) return `<div class="container"><div class="empty" style="padding:120px 0"><h3>Your bag is empty</h3><p>Add something before checking out.</p><a class="btn" href="#/shop">Continue Shopping</a></div></div>`;
    const saved = load("mg_addr_v2", {});
    const f = (id, label, type = "text", full = false, extra = "", hint = "") => `<div class="field ${full ? "full" : ""}"><label for="${id}">${label}</label><input id="${id}" name="${id}" type="${type}" value="${esc(saved[id] || "")}" ${extra} required /><span class="err">${hint || "Please enter your " + label.toLowerCase()}</span></div>`;
    return `
    <section class="page-hero" style="padding:44px 0 36px"><div class="container"><div class="crumbs"><a href="#/">Home</a> / Checkout</div><h1>Checkout</h1></div></section>
    <div class="container checkout">
      <form id="checkoutForm" novalidate>
        <div class="panel">
          <h3>Delivery Details</h3>
          <div class="field-grid">
            ${f("name", "Full Name")}
            ${f("phone", "UAE Mobile Number", "tel", false, 'pattern="(\\+?971|0)?5[0-9]{8}" placeholder="05X XXX XXXX" inputmode="tel"', "Enter a UAE mobile, e.g. 050 123 4567")}
            ${f("email", "Email Address", "email", true, "", "Enter a valid email address")}
            <div class="field"><label for="emirate">Emirate</label><select id="emirate" required><option value="">Select emirate</option>${C.emirates.map((e) => `<option ${saved.emirate === e ? "selected" : ""}>${e}</option>`).join("")}</select><span class="err">Please choose your emirate</span></div>
            ${f("area", "Area / Community", "text", false, 'placeholder="e.g. Dubai Marina"')}
            ${f("address", "Building / Villa, Flat No., Street", "text", true)}
            <div class="field full"><label for="landmark">Landmark or delivery note (optional)</label><input id="landmark" value="${esc(saved.landmark || "")}" placeholder="e.g. Near Spinneys, call on arrival" /></div>
          </div>
        </div>
        <div class="panel" style="margin-top:24px">
          <h3>Payment Method</h3>
          <div class="pay-opts">
            <label class="pay-opt"><input type="radio" name="pay" value="online" checked /><div><b>Pay Online</b><span>Card, Apple Pay or Google Pay · secured by Stripe</span></div><div class="logos"><i>VISA</i><i>MC</i><i>Apple Pay</i><i>G Pay</i></div></label>
            <label class="pay-opt"><input type="radio" name="pay" value="cod" /><div><b>Cash on Delivery</b><span>${C.codFee ? money(C.codFee) + " COD fee · cash or card on delivery" : "No extra charge"}</span></div></label>
          </div>
        </div>
      </form>
      <aside>
        <div class="panel" style="position:sticky;top:100px">
          <h3>Order Summary</h3>
          <div id="miniLines"></div>
          <div class="coupon"><input id="couponIn" placeholder="Coupon code" value="${coupon ? coupon.code : ""}" /><button type="button" id="couponBtn">${coupon ? "Remove" : "Apply"}</button></div>
          <div id="sumBox"></div>
          <button class="btn btn-block" id="placeBtn" style="margin-top:18px">Place Order</button>
          <div class="secure"><svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>100% secure checkout · ${C.vatNote}</div>
        </div>
      </aside>
    </div>`;
  };
  function payMethod() { return ($("input[name=pay]:checked") || {}).value || "online"; }
  function refreshCheckoutSummary() {
    if (!$("#sumBox")) return;
    if (!cart.length) return route();
    $("#miniLines").innerHTML = cart.map((l) => { const p = byId(l.id), s = variant(p, l.v); return `<div class="mini-line"><div class="thumb">${img(p.image, p.name)}<span class="q">${l.qty}</span></div><div>${esc(p.name)}<br><small style="color:var(--muted)">${vLabel(p, l.v)}</small></div><b>${money(s.price * l.qty)}</b></div>`; }).join("");
    const m = payMethod(), em = ($("#emirate") || {}).value || null, t = totals(m, em);
    $("#sumBox").innerHTML = `
      <div class="sum-row"><span>Subtotal</span><span>${money(t.sub)}</span></div>
      ${t.disc ? `<div class="sum-row" style="color:var(--terracotta)"><span>Discount (${coupon.code})</span><span>−${money(t.disc)}</span></div>` : ""}
      <div class="sum-row"><span>Courier${em ? ` to ${em}` : ""}</span><span>${em ? (t.ship ? money(t.ship) : "FREE") : "Choose emirate"}</span></div>
      ${t.cod ? `<div class="sum-row"><span>COD fee</span><span>${money(t.cod)}</span></div>` : ""}
      <div class="sum-row total"><span>Total</span><span>${em ? money(t.total) : "—"}</span></div>`;
    $("#placeBtn").textContent = !em ? "Place Order" : m === "cod" ? `Place COD Order · ${money(t.total)}` : `Pay Securely · ${money(t.total)}`;
  }
  function validate() {
    let ok = true;
    document.querySelectorAll("#checkoutForm [required]").forEach((i) => {
      const v = i.value.trim().length > 0 && i.checkValidity();
      i.closest(".field").classList.toggle("invalid", !v);
      if (!v) ok = false;
    });
    if (!ok) { const first = $(".field.invalid input, .field.invalid select"); first && first.focus(); toast("Please check the highlighted fields"); }
    return ok;
  }
  function readAddress() {
    const a = {}; ["name", "phone", "email", "emirate", "area", "address", "landmark"].forEach((k) => (a[k] = ($("#" + k) || {}).value?.trim() || ""));
    save("mg_addr_v2", a); return a;
  }

  async function placeOrder() {
    if (!validate()) return;
    const addr = readAddress(), method = payMethod(), t = totals(method, addr.emirate);
    const order = {
      id: "MG" + Date.now().toString(36).toUpperCase(),
      date: new Date().toISOString(), method, addr, totals: t, coupon: coupon?.code || null, status: method === "cod" ? "cod" : "awaiting_payment",
      items: cart.map((l) => { const p = byId(l.id), s = variant(p, l.v); return { id: l.id, v: l.v, name: p.name, size: vLabel(p, l.v), qty: l.qty, price: s.price }; })
    };
    const btn = $("#placeBtn"); btn.disabled = true;
    const orders = load("mg_orders_v2", []); orders.unshift(order); save("mg_orders_v2", orders);

    if (method === "cod") return finishOrder(order.id);

    if (!C.paymentApiUrl) {
      btn.disabled = false;
      toast("Demo mode: card payment simulated (no money taken)");
      return finishOrder(order.id);
    }
    try {
      const base = location.href.split("#")[0];
      const r = await fetch(C.paymentApiUrl.replace(/\/$/, "") + "/create-checkout-session", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ref: order.id, items: cart, coupon: order.coupon, customer: addr,
          successUrl: `${base}#/success/${order.id}`, cancelUrl: `${base}#/checkout` })
      });
      const data = await r.json();
      if (!r.ok || !data.url) throw new Error(data.error || "Payment could not start");
      location.href = data.url;   // Stripe-hosted secure payment page
    } catch (e) { btn.disabled = false; toast(e.message || "Couldn't start payment. Please try again."); }
  }

  function finishOrder(id) {
    const orders = load("mg_orders_v2", []); const o = orders.find((x) => x.id === id);
    if (o && o.status === "awaiting_payment") o.status = "paid";
    save("mg_orders_v2", orders);
    cart = []; coupon = null; save("mg_cart_v2", cart); save("mg_coupon", null); renderCart();
    if (location.hash !== "#/success/" + id) location.hash = "#/success/" + id;
  }

  pages.success = (id) => {
    const o = load("mg_orders_v2", []).find((x) => x.id === id);
    if (!o) return pages.notfound();
    if (o.status === "awaiting_payment") setTimeout(() => finishOrder(id)); // returned from Stripe
    const paid = o.method !== "cod";
    const msg = encodeURIComponent(`Hi ${C.storeName}! I just placed order ${o.id}.\n\n` +
      o.items.map((i) => `• ${i.name} (${i.size}) × ${i.qty}`).join("\n") +
      `\n\nTotal: ${money(o.totals.total)} (${paid ? "Paid online" : "Cash on Delivery"})\n\nDeliver to: ${o.addr.name}, ${o.addr.address}, ${o.addr.area}, ${o.addr.emirate}. Mobile ${o.addr.phone}`);
    return `<div class="container"><div class="success">
      <div class="tick"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
      <span class="eyebrow">Order ${o.id}</span>
      <h1>Thank you, ${esc(o.addr.name.split(" ")[0])}!</h1>
      <p>Your order is confirmed${paid ? " and paid" : " for Cash on Delivery"}. We'll send updates to <b>${esc(o.addr.email)}</b> and deliver in ${C.deliveryTime}.</p>
      <div class="order-box">
        ${o.items.map((i) => `<div class="sum-row"><span>${esc(i.name)} <small style="color:var(--muted)">(${i.size})</small> × ${i.qty}</span><span>${money(i.price * i.qty)}</span></div>`).join("")}
        ${o.totals.disc ? `<div class="sum-row" style="color:var(--terracotta)"><span>Discount (${o.coupon})</span><span>−${money(o.totals.disc)}</span></div>` : ""}
        <div class="sum-row"><span>Courier to ${esc(o.addr.emirate)}</span><span>${o.totals.ship ? money(o.totals.ship) : "FREE"}</span></div>
        ${o.totals.cod ? `<div class="sum-row"><span>COD fee</span><span>${money(o.totals.cod)}</span></div>` : ""}
        <div class="sum-row total"><span>Total ${paid ? "paid" : "(pay on delivery)"}</span><span>${money(o.totals.total)}</span></div>
      </div>
      <div class="hero-cta" style="justify-content:center">
        <a class="btn btn-olive" target="_blank" rel="noopener" href="https://wa.me/${C.whatsapp}?text=${msg}">Confirm on WhatsApp</a>
        <a class="btn btn-outline" href="#/shop">Continue Shopping</a>
      </div>
    </div></div>`;
  };

  pages.about = () => `
    <section class="page-hero"><div class="container"><span class="eyebrow">Our Story</span><h1>Green spaces, made easy</h1><p>Why we started Mama Gallery.</p></div></section>
    <section class="section"><div class="container story">
      <div class="pic reveal">${img("images/u/1725454918154-1b66ec63aaf0.jpg", "Living room with an olive tree")}</div>
      <div class="reveal"><span class="eyebrow">Made for UAE homes</span><h2>Every home deserves a tree</h2>
        <p>Real trees struggle with UAE heat, air-conditioning and busy schedules. We started Mama Gallery so everyone can enjoy lush greenery that stays perfect all year, without watering, pests or brown leaves.</p>
        <p>Every tree is hand-checked for realism: natural trunks, real-touch leaves and UV-resistant colour. From a 30 cm bonsai to a 2-metre olive, we deliver to all seven emirates.</p>
        <a class="btn" href="#/shop" style="margin-top:12px">Explore the Trees</a></div>
    </div></section>
    <section class="section section-alt"><div class="container values">
      ${[["🌿", "Ultra-Realistic", "Natural trunks, real-touch leaves and true-to-life colour."], ["☀", "Built for the UAE", "UV-resistant materials that won't fade in bright rooms."], ["♡", "Customer First", "Real people on WhatsApp, fast delivery and easy returns."]]
        .map(([i, h, p]) => `<div class="value reveal"><div class="ic" style="font-size:26px">${i}</div><h3>${h}</h3><p>${p}</p></div>`).join("")}
    </div></section>`;

  pages.contact = () => `
    <section class="page-hero"><div class="container"><span class="eyebrow">We'd love to hear from you</span><h1>Get in Touch</h1><p>Questions, bulk orders or help choosing a size? Just ask.</p></div></section>
    <div class="container contact-grid">
      <div>
        <div class="contact-card"><div class="ic"><svg viewBox="0 0 24 24"><path d="M4 6h16v12H4z"/><path d="m4 7 8 6 8-6"/></svg></div><div><b>Email</b><a href="mailto:${C.email}">${C.email}</a></div></div>
        <div class="contact-card"><div class="ic"><svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg></div><div><b>Phone / WhatsApp</b><a href="https://wa.me/${C.whatsapp}" target="_blank" rel="noopener">${C.phone}</a></div></div>
        <div class="contact-card"><div class="ic"><svg viewBox="0 0 24 24"><path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg></div><div><b>Address</b><span>${esc(C.address)}</span></div></div>
        <div class="contact-card"><div class="ic"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></div><div><b>Hours</b><span>Sat–Thu, 10am – 8pm (GST)</span></div></div>
      </div>
      <form class="panel" id="contactForm">
        <h3>Send us a message</h3>
        <div class="field-grid">
          <div class="field"><label>Your Name</label><input id="cName" required /></div>
          <div class="field"><label>Email</label><input id="cEmail" type="email" required /></div>
          <div class="field full"><label>Message</label><textarea id="cMsg" rows="6" required></textarea></div>
        </div>
        <button class="btn" style="margin-top:20px">Send Message</button>
      </form>
    </div>`;

  const POLICIES = {
    shipping: ["Delivery Policy", `<p>We deliver to all seven emirates: Dubai, Abu Dhabi, Sharjah, Ajman, Ras Al Khaimah, Fujairah and Umm Al Quwain. Orders are usually delivered in ${C.deliveryTime}.</p><h2>Courier charges</h2><ul>${C.emirates.map((e) => `<li>${e}: ${money(C.deliveryFee(e, 0))}</li>`).join("")}</ul>${C.freeDeliveryAbove ? `<p>Delivery is free on orders above ${money(C.freeDeliveryAbove)}.</p>` : ""}<p>Cash on Delivery orders carry an extra fee of ${money(C.codFee)}.</p><h2>Large trees &amp; floor planters</h2><p>We will call you to arrange a convenient delivery slot.</p><h2>Damaged in transit?</h2><p>Please share a photo within 48 hours of delivery and we will send a free replacement.</p>`],
    refund: ["Returns & Refunds", `<p>If something isn't right, you can request a return within <b>7 days</b> of delivery.</p><h2>Eligibility</h2><ul><li>Items must be unused and in original packaging.</li><li>Custom-made or bulk business orders cannot be returned.</li></ul><h2>Refunds</h2><p>Once we receive and inspect the item, refunds are issued within 5–10 business days to the original payment method. Cash on Delivery orders are refunded by bank transfer.</p><h2>How to request</h2><p>Email ${C.email} or WhatsApp ${C.phone} with your order ID.</p>`],
    privacy: ["Privacy Policy", `<p>${C.storeName} ("we") respects your privacy. This policy explains what we collect and why.</p><h2>What we collect</h2><p>Your name, contact details and delivery address when you place an order, and basic browsing data to improve the store.</p><h2>Payments</h2><p>Online payments are processed securely by Stripe. We never see or store your card details.</p><h2>How we use it</h2><p>Only to fulfil orders, provide support and, if you opt in, send offers. We never sell your data.</p><h2>Contact</h2><p>For any privacy request, email ${C.email}.</p>`],
    terms: ["Terms & Conditions", `<p>By using ${C.domain} you agree to these terms.</p><h2>Products &amp; Pricing</h2><p>All prices are in UAE Dirhams (AED) and include 5% VAT. Heights are approximate (±5 cm) and include the pot. Colours may vary slightly between screens.</p><h2>Orders</h2><p>We may cancel orders in case of stock unavailability or pricing errors, with a full refund.</p><h2>Governing Law</h2><p>These terms are governed by the laws of the United Arab Emirates.</p>`]
  };
  pages.policy = (k) => {
    const p = POLICIES[k]; if (!p) return pages.notfound();
    return `<section class="page-hero"><div class="container"><h1>${p[0]}</h1><p>Last updated ${new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</p></div></section><div class="container"><div class="prose">${p[1]}</div></div>`;
  };

  pages.notfound = () => `<div class="container"><div class="empty" style="padding:120px 0"><h3>Page not found</h3><p>This page wandered off.</p><a class="btn" href="#/">Back Home</a></div></div>`;

  /* ---------- Router ---------- */
  function route() {
    const [, page = "", a] = location.hash.split("/");
    let html, after;
    switch (page) {
      case "": html = pages.home(); after = startCountdown; break;
      case "shop": html = pages.shop(a); after = () => wireShop(a); break;
      case "dept": { const d = dept(a) ? a : null; html = pages.shop(null, null, null, d); after = () => wireShop(null, null, null, d); break; }
      case "size": { const k = SIZES[a] ? a : null; html = pages.shop(null, null, k); after = () => wireShop(null, null, k); break; }
      case "search": { const q = decodeURIComponent(a || ""); html = pages.shop(null, q); after = () => wireShop(null, q); break; }
      case "product": html = pages.product(a); after = () => wirePDP(a); break;
      case "wishlist": html = pages.wishlist(); break;
      case "checkout": html = pages.checkout(); after = wireCheckout; break;
      case "success": html = pages.success(a); break;
      case "about": html = pages.about(); break;
      case "contact": html = pages.contact(); after = wireContact; break;
      case "policy": html = pages.policy(a); break;
      default: html = pages.notfound();
    }
    app.innerHTML = html;
    after && after();
    closeAll(); window.scrollTo({ top: 0, behavior: "instant" });
    const h = location.hash || "#/";
    document.querySelectorAll(".nav a").forEach((l) => l.classList.toggle("active", l.getAttribute("href") === h));
    reveal();
  }

  function wireShop(cat, q, size, dep) {
    $("#priceRange").addEventListener("input", () => shopFilter(cat, q, size, dep));
    $("#sortSel").addEventListener("change", () => shopFilter(cat, q, size, dep));
    shopFilter(cat, q, size, dep);
  }
  function wirePDP(id) {
    const p = byId(id); if (!p) return;
    let q = 1, v = 0; const span = $("#pdpQty span");
    wireSizes($(".pdp"), p, (nv) => { v = nv; const s = variant(p, v); $("#pdpPrice").innerHTML = priceHTML(s.price, s.mrp); });
    $("#pdpQty").addEventListener("click", (e) => { const d = +e.target.dataset.pq; if (d) { q = Math.max(1, q + d); span.textContent = q; } });
    $("#pdpAdd").onclick = () => addToCart(id, v, q);
    $("#pdpBuy").onclick = () => { addToCart(id, v, q, false); location.hash = "#/checkout"; };
  }
  function wireCheckout() {
    if (!cart.length) return;
    refreshCheckoutSummary();
    document.querySelectorAll("input[name=pay]").forEach((r) => r.addEventListener("change", refreshCheckoutSummary));
    document.querySelectorAll("#checkoutForm .field input, #checkoutForm .field select").forEach((i) => i.addEventListener("input", () => { i.closest(".field").classList.remove("invalid"); readAddress(); }));
    $("#emirate").addEventListener("change", () => { readAddress(); refreshCheckoutSummary(); renderCart(); });
    $("#couponBtn").onclick = () => {
      if (coupon) {
        coupon = null; save("mg_coupon", null); $("#couponIn").value = ""; $("#couponBtn").textContent = "Apply";
        toast("Coupon removed");
      } else {
        const code = $("#couponIn").value.trim().toUpperCase(), pct = C.coupons[code];
        if (!pct) return toast("That coupon code isn't valid");
        coupon = { code, pct }; save("mg_coupon", coupon); $("#couponIn").value = code; $("#couponBtn").textContent = "Remove";
        toast(`🎉 ${code} applied: ${pct}% off`);
      }
      renderCart(); refreshCheckoutSummary();
    };
    $("#placeBtn").onclick = placeOrder;
  }
  function wireContact() {
    $("#contactForm").onsubmit = (e) => {
      e.preventDefault();
      const body = encodeURIComponent(`${$("#cMsg").value}\n\n— ${$("#cName").value} (${$("#cEmail").value})`);
      location.href = `mailto:${C.email}?subject=${encodeURIComponent("Website enquiry")}&body=${body}`;
      toast("Opening your email app…");
    };
  }

  let cdTimer;
  function startCountdown() {
    const el = $("#countdown"); if (!el) return;
    el.innerHTML = [["100+", "Trees per order"], ["Custom", "Heights"], ["Free", "Placement*"]].map(([b, s]) => `<div><b>${b}</b><span>${s}</span></div>`).join("");
  }

  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .12 });
  function reveal() { document.querySelectorAll(".reveal:not(.in)").forEach((el) => io.observe(el)); }

  /* ---------- Global events ---------- */
  const line = (key) => { const [id, v] = key.split(":"); return [id, +v, (cart.find((l) => l.id === id && l.v === +v) || {}).qty || 0]; };
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-quick],[data-add],[data-addv],[data-addall],[data-wish],[data-inc],[data-dec],[data-rm],[data-close]");
    if (!t) return;
    const d = t.dataset;
    if (d.quick) { e.preventDefault(); quickView(d.quick); }
    else if (d.add) { e.preventDefault(); addToCart(d.add, 0); }
    else if (d.addv) { const [id, v] = d.addv.split(":"); addToCart(id, +v); }
    else if (d.addall) { const p = byId(d.addall); p.sizes.forEach((_, i) => addToCart(p.id, i, 1, i === p.sizes.length - 1)); }
    else if (d.wish) { e.preventDefault(); toggleWish(d.wish); }
    else if (d.inc) { const [id, v, q] = line(d.inc); setQty(id, v, q + 1); }
    else if (d.dec) { const [id, v, q] = line(d.dec); setQty(id, v, q - 1); }
    else if (d.rm) { const [id, v] = line(d.rm); setQty(id, v, 0); }
    else if ("close" in d) closeAll();
  });
  $("#cartBtn").onclick = openCart;
  $("#closeCart").onclick = closeAll;
  $("#overlay").onclick = closeAll;
  $("#modal").onclick = (e) => { if (e.target.id === "modal") closeAll(); };
  $("#menuBtn").onclick = () => { $("#mobileMenu").classList.add("open"); $("#overlay").classList.add("show"); };
  $("#closeMenu").onclick = closeAll;
  $("#mobileNav").innerHTML = $("#nav").innerHTML;
  $("#searchBtn").onclick = () => { $("#searchBar").classList.toggle("open"); $("#searchInput").focus(); };
  $("#searchInput").addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.value.trim()) { location.hash = "#/search/" + encodeURIComponent(e.target.value.trim()); $("#searchBar").classList.remove("open"); } });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeAll(); });
  window.addEventListener("scroll", () => $("#header").classList.toggle("scrolled", scrollY > 10), { passive: true });
  window.addEventListener("hashchange", route);

  $("#waFloat").href = `https://wa.me/${C.whatsapp}?text=${encodeURIComponent("Hi Mama Gallery! I have a question about your trees.")}`;
  $("#year").textContent = new Date().getFullYear();

  window.Store = {
    subscribe(e) { e.preventDefault(); e.target.reset(); toast("Welcome! Use MAMA10 for 10% off your first tree 🌿"); return false; }
  };

  renderCart();
  route();
})();
