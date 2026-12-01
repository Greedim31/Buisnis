(() => {
  "use strict";
  const products = window.GAS_PRODUCTS;
  const company = window.GAS_COMPANY;
  const categoryNames = {
    semua: "Semua",
    tbr: "Ban Truk / TBR",
    otr: "Ban Alat Berat / OTR",
    niaga: "Ban Niaga / Light Truck",
    aksesori: "Aksesori / Velg",
  };
  const shortNames = { tbr: "TBR", otr: "OTR", niaga: "Light Truck", aksesori: "Aksesori" };
  const bySku = new Map(products.map(product => [product.sku, product]));
  const select = selector => document.querySelector(selector);
  const esc = value => String(value).replace(/[&<>"']/g, character =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character]));
  const icon = name => '<svg class="ico" aria-hidden="true"><use href="#i-' + name + '"></use></svg>';
  const original = product => "product/" + encodeURIComponent(product.image);
  const priceNote = "Harga estimasi — Hubungi admin untuk penawaran resmi";
  const detail = select("#detail");
  function show(dialog) {
    document.body.classList.add("lock");
    dialog.showModal();
  }
  for (const dialog of document.querySelectorAll("dialog")) {
    dialog.querySelector(".close").addEventListener("click", () => dialog.close());
    dialog.addEventListener("close", () => {
      document.body.classList.toggle("lock", Boolean(select("dialog[open]")));
    });
    dialog.addEventListener("click", event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
  }
  function whatsappURL(product, destination = company.whatsapp) {
    const text = product
      ? 'Halo tim GAS, saya ingin meminta penawaran untuk ' + product.name + ' (' + product.sku + ').\nFoto produk: ' + product.image + '\nMohon informasi harga dan ketersediaannya.'
      : 'Halo tim GAS, saya ingin berkonsultasi tentang kebutuhan ban dan meminta penawaran.';
    const params = new URLSearchParams({ phone: destination.replace(/\D/g, ""), text });
    return "https://api.whatsapp.com/send?" + params;
  }
  function quoteLink(label, product) {
    return '<a class="btn primary" target="_blank" rel="noopener noreferrer" href="' +
      esc(whatsappURL(product)) + '">' + label + '</a>';
  }
  for (const link of document.querySelectorAll("a[data-wa]")) link.href = whatsappURL();
  if (company.hours) select("[data-hours]").textContent = company.hours;
  if (company.whatsapp) select("[data-contact]").textContent = company.whatsapp;
  select("[data-owner-contact]").textContent = company.ownerWhatsapp;
  select("[data-owner]").href = whatsappURL(null, company.ownerWhatsapp);
  function card(product) {
    const sku = esc(product.sku);
    return `<article class="card">
      <button class="card-media" data-view="${sku}" aria-label="Lihat detail ${esc(product.name)}">
        <img src="${esc(product.thumbnail || original(product))}" alt="${esc(product.name)}" loading="lazy">
      </button>
      <div class="card-info"><div class="card-meta"><span>${esc(shortNames[product.category] || product.category)}</span><span>${sku}</span></div>
        <h3>${esc(product.name)}</h3><p class="price">${esc(product.price)}</p>
        <p class="price-note">${priceNote}</p><div class="card-actions">
          <button class="btn secondary" data-view="${sku}">View Product</button>
          ${quoteLink("Tanya Harga", product)}
        </div></div></article>`;
  }
  function showProduct(product) {
    detail.classList.remove("zoomed");
    const rows = Object.entries(product.specs).map(([key, value]) =>
      "<tr><th scope='row'>" + esc(key) + "</th><td>" + esc(value) + "</td></tr>").join("");
    select("#detail-body").innerHTML = `<div class="detail-layout"><div class="detail-photo">
      <img src="${esc(original(product))}" alt="Lembar produk ${esc(product.name)}">
      <button class="zoom-button" type="button" data-zoom aria-pressed="false">${icon("zoom")}<span>Perbesar gambar</span></button></div>
      <div class="detail-info"><div class="eyebrow">${esc(categoryNames[product.category] || product.category)}</div>
      <h2 id="detail-title">${esc(product.name)}</h2><p class="sku">${esc(product.sku)} · ${esc(product.series)}</p>
      <p class="price">${esc(product.price)}</p><p class="price-note">${priceNote}</p>
      <table aria-label="Spesifikasi produk"><tbody>${rows}</tbody></table>
      ${quoteLink(icon("wa") + "Pesan / Minta Penawaran via WhatsApp", product)}</div></div>`;
    show(detail);
    detail.scrollTop = 0;
  }
  document.addEventListener("click", event => {
    const view = event.target.closest("[data-view]");
    const zoom = event.target.closest("[data-zoom]");
    if (view) showProduct(bySku.get(view.dataset.view));
    if (zoom) {
      const on = detail.classList.toggle("zoomed");
      zoom.setAttribute("aria-pressed", String(on));
      zoom.querySelector("span").textContent = on ? "Kembali ke detail" : "Perbesar gambar";
      detail.scrollTop = 0;
    }
  });
  const menu = select("#menu");
  const toggle = select("#toggle");
  function setMenu(open) {
    menu.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
    toggle.innerHTML = icon(open ? "close" : "menu");
  }
  toggle.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
  menu.addEventListener("click", () => setMenu(false));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && menu.classList.contains("open")) {
      setMenu(false);
      toggle.focus();
    }
  });
  const warehouseButton = select("#show-warehouse");
  if (warehouseButton) warehouseButton.addEventListener("click", () => show(select("#warehouse")));
  const featured = select("#featured");
  if (featured) {
    const picks = ["001", "022", "005", "027", "011", "025", "033", "036"];
    featured.innerHTML = picks.map(id => bySku.get("GAS-PRD-" + id)).filter(Boolean).map(card).join("");
  }
  const catalog = select("#catalog");
  if (!catalog) return;
  const query = select("#query");
  const filters = select(".filters");
  const initial = new URLSearchParams(location.search).get("kategori");
  let category = Object.hasOwn(categoryNames, initial) ? initial : "semua";
  filters.innerHTML = Object.entries(categoryNames).map(([key, name]) =>
    '<button type="button" data-category="' + key + '">' + name + "</button>").join("");
  function render() {
    const term = query.value.trim().toLocaleLowerCase("id");
    const results = products.filter(product => {
      const matchesCategory = category === "semua" || product.category === category;
      const searchText = [product.name, product.sku, product.series, categoryNames[product.category]].join(" ").toLocaleLowerCase("id");
      return matchesCategory && searchText.includes(term);
    });
    for (const button of filters.children) {
      button.setAttribute("aria-pressed", String(button.dataset.category === category));
    }
    select("#result-count").textContent = results.length + " dari " + products.length + " produk";
    catalog.innerHTML = results.map(card).join("") ||
      '<div class="empty"><h3>Produk tidak ditemukan</h3><p>Coba kata kunci lain atau pilih semua kategori.</p><button class="btn secondary" data-reset>Reset pencarian</button></div>';
  }
  function setCategory(key) {
    category = key;
    const url = new URL(location.href);
    if (key === "semua") url.searchParams.delete("kategori");
    else url.searchParams.set("kategori", key);
    if (location.protocol !== "file:") history.replaceState(null, "", url);
    render();
  }
  filters.addEventListener("click", event => {
    const button = event.target.closest("[data-category]");
    if (button) setCategory(button.dataset.category);
  });
  query.addEventListener("input", render);
  catalog.addEventListener("click", event => {
    if (!event.target.closest("[data-reset]")) return;
    query.value = "";
    setCategory("semua");
    query.focus();
  });
  render();
})();
