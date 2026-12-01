(function () {
  "use strict";

  var C = window.ABE_CONFIG;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var money = function (n) { return C.currency + Number(n).toFixed(2).replace(/\.00$/, ""); };
  var money2 = function (n) { return C.currency + Number(n).toFixed(2); };

  var form = $("#orderForm");
  var qtyInput = $("#qty");
  var stateSel = $("#state");

  /* ---------- Harga "dari" & promo ---------- */
  var minPrice = Math.min.apply(null, C.packages.map(function (p) { return p.price; }));
  $("#heroFrom").textContent = money(minPrice);
  $("#stickyFrom").textContent = money(minPrice);
  $("#year").textContent = new Date().getFullYear();

  var promo = $("#promoBar");
  if (C.freeShippingMin) $("#promoText").textContent = "Pos percuma untuk tempahan " + money(C.freeShippingMin) + " ke atas";
  else promo.hidden = true;

  /* ---------- Pakej ---------- */
  var pkgWrap = $("#packages");
  C.packages.forEach(function (p) {
    var label = document.createElement("label");
    label.className = "pkg";
    var perUnit = p.qty > 1 ? money2(p.price / p.qty) + " / pek" : "";
    var save = p.was && p.was > p.price ? "Jimat " + money(p.was - p.price) : "";
    label.innerHTML =
      '<input type="radio" name="package" value="' + p.id + '"' + (p.id === C.defaultPackage ? " checked" : "") + ">" +
      '<span class="pkg-body">' +
        '<span class="pkg-radio" aria-hidden="true"></span>' +
        '<span><span class="pkg-name"><span class="pkg-name-text"></span>' + (p.badge ? '<span class="pkg-badge"></span>' : "") + '</span>' +
        '<span class="pkg-desc"></span></span>' +
        '<span class="pkg-price">' + (p.was ? "<s>" + money(p.was) + "</s>" : "") + "<strong>" + money(p.price) + "</strong>" +
        (save ? '<span class="pkg-save">' + save + "</span>" : "") + "</span>" +
      "</span>";
    $(".pkg-name-text", label).textContent = p.name;
    $(".pkg-desc", label).textContent = [p.desc, perUnit].filter(Boolean).join(" · ");
    if (p.badge) $(".pkg-badge", label).textContent = p.badge;
    pkgWrap.appendChild(label);
  });

  function selectedPackage() {
    var v = (form.querySelector('input[name="package"]:checked') || {}).value;
    return C.packages.find(function (p) { return p.id === v; }) || C.packages[0];
  }

  function zone() {
    var opt = stateSel.options[stateSel.selectedIndex];
    if (!opt || !opt.value) return null;
    return opt.getAttribute("data-zone") || "semenanjung";
  }

  function clampQty() {
    var q = parseInt(qtyInput.value, 10);
    if (isNaN(q) || q < 1) q = 1;
    if (q > 20) q = 20;
    qtyInput.value = q;
    return q;
  }

  function calc() {
    var pkg = selectedPackage();
    var qty = clampQty();
    var subtotal = pkg.price * qty;
    var z = zone();
    var shipping = null;
    if (z) {
      shipping = C.freeShippingMin && subtotal >= C.freeShippingMin ? 0 : C.shipping[z].fee;
    }
    return { pkg: pkg, qty: qty, subtotal: subtotal, zone: z, shipping: shipping, total: subtotal + (shipping || 0) };
  }

  function render() {
    var o = calc();
    $("#sumItem").textContent = o.pkg.name + (o.qty > 1 ? " × " + o.qty : "");
    $("#sumSubtotal").textContent = money2(o.subtotal);
    $("#sumShipping").textContent = o.shipping === null ? "Pilih negeri" : (o.shipping === 0 ? "PERCUMA" : money2(o.shipping));
    $("#sumTotal").textContent = money2(o.total);
  }

  form.addEventListener("change", render);
  qtyInput.addEventListener("input", render);
  $("#qtyMinus").addEventListener("click", function () { qtyInput.value = clampQty() - 1; render(); });
  $("#qtyPlus").addEventListener("click", function () { qtyInput.value = clampQty() + 1; render(); });
  render();

  /* ---------- Validasi ---------- */
  var errBox = $("#formError");
  function showError(msg, el) {
    errBox.textContent = msg;
    errBox.hidden = false;
    if (el) { el.classList.add("invalid"); el.focus({ preventScroll: false }); }
  }
  form.addEventListener("input", function (e) {
    if (e.target.classList) e.target.classList.remove("invalid");
    errBox.hidden = true;
  });

  function normalisePhone(v) {
    var d = v.replace(/[^\d]/g, "");
    if (d.indexOf("60") === 0) return d;
    if (d.indexOf("0") === 0) return "6" + d;
    return d;
  }

  function validate() {
    var fields = [
      ["name", "Sila isi nama penuh."],
      ["phone", "Sila isi nombor telefon yang sah (cth: 0123456789)."],
      ["email", "Format e-mel tidak sah."],
      ["address", "Sila isi alamat."],
      ["postcode", "Poskod mesti 5 digit."],
      ["city", "Sila isi bandar."],
      ["state", "Sila pilih negeri."]
    ];
    for (var i = 0; i < fields.length; i++) {
      var el = form.elements[fields[i][0]];
      el.value = el.value.trim ? el.value.trim() : el.value;
      if (!el.checkValidity()) { showError(fields[i][1], el); return false; }
    }
    var p = normalisePhone(form.elements.phone.value);
    if (p.length < 11 || p.length > 12) { showError(fields[1][1], form.elements.phone); return false; }
    return true;
  }

  /* ---------- Hantar ---------- */
  var submitBtn = $("#submitBtn");
  var submitLabel = $("#submitLabel");
  if (!C.checkoutEndpoint) {
    submitLabel.textContent = "Tempah via WhatsApp";
    $("#secureText").textContent = "Tempahan dihantar terus ke WhatsApp kami";
    $("#secureIcon").setAttribute("href", "#i-chat");
  }

  function buildOrder() {
    var o = calc();
    var f = form.elements;
    return {
      package_id: o.pkg.id,
      package_name: o.pkg.name,
      qty: o.qty,
      subtotal: o.subtotal,
      shipping: o.shipping,
      total: o.total,
      customer: {
        name: f.name.value,
        phone: normalisePhone(f.phone.value),
        email: f.email.value || null,
        address: f.address.value,
        postcode: f.postcode.value,
        city: f.city.value,
        state: f.state.value
      }
    };
  }

  function waUrl(text) {
    return "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(text);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    errBox.hidden = true;
    if (!validate()) return;
    var order = buildOrder();

    if (!C.checkoutEndpoint) {
      var c = order.customer;
      var msg =
        "Salam, saya nak tempah ABE Candy:\n\n" +
        "Pakej: " + order.package_name + " x " + order.qty + "\n" +
        "Jumlah: " + money2(order.total) + " (pos " + (order.shipping ? money2(order.shipping) : "percuma") + ")\n\n" +
        "Nama: " + c.name + "\nTelefon: " + c.phone + (c.email ? "\nE-mel: " + c.email : "") + "\n" +
        "Alamat: " + c.address + ", " + c.postcode + " " + c.city + ", " + c.state;
      window.location.href = waUrl(msg);
      return;
    }

    // Billplz: backend cipta bil (secret key kekal di server) dan pulangkan { url }
    submitBtn.disabled = true;
    submitLabel.textContent = "Sedang proses…";
    fetch(C.checkoutEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(order)
    })
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw d; return d; }); })
      .then(function (d) {
        if (!d || !d.url) throw new Error("no url");
        window.location.href = d.url;
      })
      .catch(function (err) {
        submitBtn.disabled = false;
        submitLabel.textContent = "Teruskan pembayaran";
        var m = err && (err.error || err.message);
        showError(m ? "Maaf, pembayaran gagal dimulakan: " + m : "Maaf, ada masalah. Sila cuba lagi atau WhatsApp kami.");
      });
  });

  /* ---------- WhatsApp link ---------- */
  $("#waLink").href = waUrl("Salam, saya nak tanya tentang ABE Candy.");

  /* ---------- Video: tap untuk bunyi ---------- */
  var video = $("#mascotVideo");
  var soundBtn = $("#soundBtn");
  soundBtn.addEventListener("click", function () {
    video.muted = !video.muted;
    if (!video.muted) { video.currentTime = 0; video.play(); }
    soundBtn.setAttribute("aria-pressed", String(!video.muted));
    $(".sound-icon", soundBtn).setAttribute("href", video.muted ? "#i-mute" : "#i-sound");
    soundBtn.setAttribute("aria-label", video.muted ? "Hidupkan bunyi" : "Matikan bunyi");
  });
  // Main hanya bila kelihatan — jimat bateri & data
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { var p = video.play(); if (p && p.catch) p.catch(function () {}); }
        else video.pause();
      });
    }, { threshold: 0.25 }).observe(video);
  }

  /* ---------- Sticky CTA: sorok bila borang kelihatan ---------- */
  var sticky = $("#stickyCta");
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      sticky.classList.toggle("hide", entries[0].isIntersecting);
    }, { threshold: 0.05 }).observe($("#order"));
  }
})();
