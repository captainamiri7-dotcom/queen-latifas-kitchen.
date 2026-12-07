(function () {
  'use strict';

  var root = document.documentElement;
  var THEME_KEY = 'qlk-theme';
  var INTRO_KEY = 'qlk-intro-seen';
  var CART_KEY = 'qlk-cart';
  var CUSTOMER_KEY = 'qlk-customer';
  var LAST_PAYMENT_KEY = 'qlk-last-payment';

  // Public key only. Never put the secret key in this file.
  var PAYSTACK_PUBLIC_KEY = 'pk_test_33792b52bf255ce184940e7de83c42522d4d88b3';
  var PAYSTACK_SCRIPT_URL = 'https://js.paystack.co/v1/inline.js';

  // Restaurant WhatsApp number: country code, no spaces, plus or dashes
  var WHATSAPP_NUMBER = '2348035853531';

  // Supabase public values (Project URL and publishable key). Same as the admin pages.
  var SUPABASE_URL = 'https://ajfuerybvxyyxmxesoud.supabase.co';
  var SUPABASE_KEY = 'sb_publishable_-UxrLm2GCYGuc476ojDitQ_rtirnyRc';

  // Pre-filled messages. The customer only fills in the blanks.
  var TEMPLATES = {
    general: "Hi Queen Lateefa's Kitchen! I have an inquiry.\n\nMessage:\nName:",
    reserve: "Hi Queen Lateefa's Kitchen! I'd like to reserve a table.\n\nDate:\nTime:\nNumber of guests:\nName:",
    order: "Hi Queen Lateefa's Kitchen! I'd like to place an order from your website.\n\nOrder item(s):\nQuantity:\nPickup/Delivery location:\nName:",
    catering: "Hi Queen Lateefa's Kitchen! I'd like to enquire about catering for an event.\n\nEvent type:\nDate:\nNumber of guests:\nName:"
  };

  // Shared bottom bar, cart, checkout and More sheet, added to every page
  var SHELL_HTML = [
    '<div class="cart-bar" id="cart-bar" aria-live="polite">',
    '  <div class="cart-bar-info">',
    '    <span id="cart-count">0 items</span>',
    '    <span id="cart-total">&#8358;0</span>',
    '  </div>',
    '  <button class="cart-bar-btn" id="cart-open" type="button">View order</button>',
    '</div>',
    '<nav class="bottom-nav" aria-label="Main navigation">',
    '  <a class="tab" href="index.html" data-section="home">',
    '    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.8V19a1 1 0 0 0 1 1H10v-5h4v5h3.5a1 1 0 0 0 1-1V9.8"/></svg>',
    '    <span>Home</span>',
    '  </a>',
    '  <a class="tab" href="menu.html" data-section="menu">',
    '    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 4v16"/><path d="M4.5 4v4.5a2.5 2.5 0 0 0 5 0V4"/><path d="M17 20V4c-2.2 1.4-3 4-3 7.2 0 1.2.9 2 2 2h1"/></svg>',
    '    <span>Menu</span>',
    '  </a>',
    '  <a class="tab" href="gallery.html" data-section="gallery">',
    '    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="m4.5 17.5 5-4.5 3.5 3 2.5-2 4 3.5"/></svg>',
    '    <span>Gallery</span>',
    '  </a>',
    '  <a class="tab" href="about.html" data-section="about">',
    '    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5"/><circle cx="12" cy="7.9" r="0.8" fill="currentColor" stroke="none"/></svg>',
    '    <span>About</span>',
    '  </a>',
    '  <button class="tab" type="button" id="more-button" aria-expanded="false" aria-controls="more-sheet">',
    '    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="5.5" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="18.5" cy="12" r="1.7" fill="currentColor" stroke="none"/></svg>',
    '    <span>More</span>',
    '  </button>',
    '</nav>',
    '<div class="sheet cart-sheet is-empty" id="cart-sheet" role="dialog" aria-modal="true" aria-labelledby="cart-title" aria-hidden="true">',
    '  <div class="sheet-handle"></div>',
    '  <h2 id="cart-title">Your Order</h2>',
    '  <p class="cart-empty">Your order is empty. Add a dish to begin.</p>',
    '  <ul class="cart-list" id="cart-list"></ul>',
    '  <div class="cart-summary">',
    '    <span>Total</span>',
    '    <strong id="cart-sheet-total">&#8358;0</strong>',
    '  </div>',
    '  <button class="cart-clear" id="cart-clear" type="button">Clear order</button>',
    '  <button class="cart-checkout" id="checkout-open" type="button">Checkout</button>',
    '</div>',
    '<div class="sheet checkout-sheet" id="checkout-sheet" role="dialog" aria-modal="true" aria-labelledby="checkout-title" aria-hidden="true">',
    '  <div class="sheet-handle"></div>',
    '  <h2 id="checkout-title">Checkout</h2>',
    '  <p class="checkout-note">Enter your details so we can confirm your order.</p>',
    '  <form id="checkout-form" class="checkout-form" novalidate>',
    '    <label class="field">',
    '      <span>Full name</span>',
    '      <input type="text" id="cust-name" name="name" autocomplete="name">',
    '    </label>',
    '    <p class="field-error" id="err-name"></p>',
    '    <label class="field">',
    '      <span>Phone number</span>',
    '      <input type="tel" id="cust-phone" name="phone" autocomplete="tel" inputmode="tel">',
    '    </label>',
    '    <p class="field-error" id="err-phone"></p>',
    '    <label class="field">',
    '      <span>Email address</span>',
    '      <input type="email" id="cust-email" name="email" autocomplete="email" inputmode="email">',
    '    </label>',
    '    <p class="field-error" id="err-email"></p>',
    '    <label class="field">',
    '      <span>Delivery address</span>',
    '      <textarea id="cust-address" name="address" rows="3"></textarea>',
    '    </label>',
    '    <p class="field-error" id="err-address"></p>',
    '    <div class="cart-summary">',
    '      <span>Order total</span>',
    '      <strong id="checkout-total">&#8358;0</strong>',
    '    </div>',
    '    <button class="checkout-submit" type="submit">Make payment</button>',
    '    <button class="cart-clear" id="checkout-back" type="button">Back to order</button>',
    '    <p class="checkout-status" id="checkout-status" aria-live="polite"></p>',
    '  </form>',
    '</div>',
    '<div class="sheet-backdrop" id="sheet-backdrop"></div>',
    '<div class="sheet" id="more-sheet" role="dialog" aria-modal="true" aria-labelledby="more-title" aria-hidden="true">',
    '  <div class="sheet-handle"></div>',
    '  <h2 id="more-title">More</h2>',
    '  <div class="sheet-links">',
    '    <a href="about.html#contact">Contact</a>',
    '    <a href="about.html#location">Location</a>',
    '    <a href="reservations.html">Reservations</a>',
    '  </div>',
    '  <h3 class="sheet-label">Appearance</h3>',
    '  <div class="theme-options" role="group" aria-label="Theme">',
    '    <button class="theme-option" type="button" data-theme-choice="light" aria-pressed="false">Light</button>',
    '    <button class="theme-option" type="button" data-theme-choice="dark" aria-pressed="false">Dark</button>',
    '    <button class="theme-option" type="button" data-theme-choice="system" aria-pressed="false">System</button>',
    '  </div>',
    '</div>'
  ].join('');

  function injectShell() {
    var wrapper = document.createElement('div');
    wrapper.innerHTML = SHELL_HTML;
    while (wrapper.firstChild) {
      document.body.appendChild(wrapper.firstChild);
    }
  }

  // Must run before the elements below are looked up
  injectShell();

  var darkQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  var themeTimer = null;
  var activeSheet = null;

  var tabs = document.querySelectorAll('.tab[data-section]');
  var themeChoices = document.querySelectorAll('[data-theme-choice]');
  var moreButton = document.getElementById('more-button');
  var moreSheet = document.getElementById('more-sheet');
  var cartSheet = document.getElementById('cart-sheet');
  var checkoutSheet = document.getElementById('checkout-sheet');
  var backdrop = document.getElementById('sheet-backdrop');
  var cartBar = document.getElementById('cart-bar');
  var cartOpenButton = document.getElementById('cart-open');
  var cartCount = document.getElementById('cart-count');
  var cartTotal = document.getElementById('cart-total');
  var cartSheetTotal = document.getElementById('cart-sheet-total');
  var cartList = document.getElementById('cart-list');
  var cartClear = document.getElementById('cart-clear');
  var checkoutOpenButton = document.getElementById('checkout-open');
  var checkoutBackButton = document.getElementById('checkout-back');
  var checkoutForm = document.getElementById('checkout-form');
  var checkoutTotal = document.getElementById('checkout-total');
  var checkoutStatus = document.getElementById('checkout-status');
  var reserveForm = document.getElementById('reserve-form');

  /* ---------- Storage helpers (safe in private browsing) ---------- */

  function readLocal(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (err) {
      return null;
    }
  }

  function writeLocal(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (err) {
      // Storage unavailable: the choice simply won't be remembered
    }
  }

  function readSession(key) {
    try {
      return window.sessionStorage.getItem(key);
    } catch (err) {
      return null;
    }
  }

  function writeSession(key, value) {
    try {
      window.sessionStorage.setItem(key, value);
    } catch (err) {
      // Storage unavailable: the intro may replay on refresh
    }
  }

  function formatNaira(amount) {
    return '\u20A6' + String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function findAncestor(el, className) {
    var node = el;
    while (node && node.nodeType === 1) {
      if (node.classList && node.classList.contains(className)) {
        return node;
      }
      node = node.parentNode;
    }
    return null;
  }

  function findTag(el, tagName) {
    var node = el;
    while (node && node.nodeType === 1) {
      if (node.tagName === tagName) {
        return node;
      }
      node = node.parentNode;
    }
    return null;
  }

  function pageName() {
    return document.body.getAttribute('data-page') || 'home';
  }

  /* ---------- WhatsApp links ---------- */

  function isAndroid() {
    return /Android/i.test(navigator.userAgent || '');
  }

  // Android opens the WhatsApp app straight away with the message typed.
  // Other devices use the standard WhatsApp link.
  function whatsappUrl(message) {
    var encoded = encodeURIComponent(message);

    if (isAndroid()) {
      return 'intent://send?phone=' + WHATSAPP_NUMBER + '&text=' + encoded +
        '#Intent;scheme=whatsapp;package=com.whatsapp;end';
    }

    return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encoded;
  }

  // Picks the right pre-filled message from the button's wording
  function templateFor(label) {
    var text = (label || '').toLowerCase();

    if (text.indexOf('reserv') !== -1) {
      return TEMPLATES.reserve;
    }
    if (text.indexOf('order') !== -1) {
      return TEMPLATES.order;
    }
    if (text.indexOf('cater') !== -1) {
      return TEMPLATES.catering;
    }
    return TEMPLATES.general;
  }

  // The order message. If the cart has items, they are listed for the customer.
  function orderMessage() {
    var cart = loadCart();

    if (!cart.length) {
      return TEMPLATES.order;
    }

    var totals = cartTotals(cart);
    var lines = [
      "Hi Queen Lateefa's Kitchen! I'd like to place an order.",
      '',
      'Order item(s):'
    ];

    for (var i = 0; i < cart.length; i++) {
      lines.push(
        cart[i].qty + ' x ' + cart[i].name + ' (' + formatNaira(cart[i].price * cart[i].qty) + ')'
      );
    }

    lines.push('Total: ' + formatNaira(totals.total));
    lines.push('');
    lines.push('Pickup/Delivery location:');
    lines.push('Name:');

    return lines.join('\n');
  }

  // Keeps the "Order on WhatsApp" links up to date with the current cart
  function refreshOrderLinks() {
    var links = document.querySelectorAll('a[data-wa-order]');
    for (var i = 0; i < links.length; i++) {
      links[i].setAttribute('href', whatsappUrl(orderMessage()));
    }
  }

  // Rewrites every WhatsApp link on the page with its pre-filled message
  function upgradeWhatsAppLinks() {
    var links = document.querySelectorAll('a[href*="wa.me/"]');

    for (var i = 0; i < links.length; i++) {
      var link = links[i];
      var message = link.hasAttribute('data-wa-order') ? orderMessage() : templateFor(link.textContent);
      link.setAttribute('href', whatsappUrl(message));

      if (!isAndroid()) {
        link.setAttribute('target', '_blank');
        link.setAttribute('rel', 'noopener');
      } else {
        link.removeAttribute('target');
      }
    }
  }

  // Refreshes the order link on tap, so the latest cart is always sent
  function handleOrderLinkClick(event) {
    var link = findTag(event.target, 'A');
    if (link && link.hasAttribute('data-wa-order')) {
      link.setAttribute('href', whatsappUrl(orderMessage()));
    }
  }

  /* ---------- Theme ---------- */

  function storedMode() {
    return readLocal(THEME_KEY) || 'system';
  }

  function resolveTheme(mode) {
    if (mode === 'dark' || mode === 'light') {
      return mode;
    }
    return darkQuery && darkQuery.matches ? 'dark' : 'light';
  }

  function applyTheme(mode, animate) {
    if (animate) {
      root.classList.add('theme-switching');
      window.clearTimeout(themeTimer);
      themeTimer = window.setTimeout(function () {
        root.classList.remove('theme-switching');
      }, 650);
    }

    root.setAttribute('data-theme', resolveTheme(mode));

    for (var i = 0; i < themeChoices.length; i++) {
      var isCurrent = themeChoices[i].getAttribute('data-theme-choice') === mode;
      themeChoices[i].setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
    }
  }

  function handleThemeClick(event) {
    var mode = event.currentTarget.getAttribute('data-theme-choice');
    writeLocal(THEME_KEY, mode);
    applyTheme(mode, true);
  }

  function handleSystemThemeChange() {
    if (storedMode() === 'system') {
      applyTheme('system', true);
    }
  }

  function initTheme() {
    applyTheme(storedMode(), false);

    for (var i = 0; i < themeChoices.length; i++) {
      themeChoices[i].addEventListener('click', handleThemeClick);
    }

    if (darkQuery) {
      if (darkQuery.addEventListener) {
        darkQuery.addEventListener('change', handleSystemThemeChange);
      } else if (darkQuery.addListener) {
        darkQuery.addListener(handleSystemThemeChange);
      }
    }
  }

  /* ---------- Bottom navigation (each tab is its own page) ---------- */

  function setActiveTab(id) {
    for (var i = 0; i < tabs.length; i++) {
      var isCurrent = tabs[i].getAttribute('data-section') === id;
      if (isCurrent) {
        tabs[i].classList.add('is-active');
        tabs[i].setAttribute('aria-current', 'page');
      } else {
        tabs[i].classList.remove('is-active');
        tabs[i].removeAttribute('aria-current');
      }
    }
  }

  // Tab order on the bottom bar: Home 0, Menu 1, Gallery 2, About 3
  var TAB_INDEX = { home: 0, menu: 1, gallery: 2, about: 3 };
  var TAB_KEY = 'qlk-last-tab';

  function initNavigation() {
    var page = pageName();
    setActiveTab(page);

    var nav = document.querySelector('.bottom-nav');
    if (!nav) {
      return;
    }

    // Pages without a tab (such as Reservations) leave the stored position alone
    if (!TAB_INDEX.hasOwnProperty(page)) {
      return;
    }

    var current = TAB_INDEX[page];
    var previous = parseInt(readSession(TAB_KEY), 10);

    // Remember this page for the next one, so the highlight can glide from here
    writeSession(TAB_KEY, String(current));

    if (isNaN(previous) || previous === current || previous < 0 || previous > 3) {
      return;
    }

    // Start the highlight at the previous tab, force the browser to draw it,
    // then move it to the current tab so the CSS transition glides across
    nav.style.setProperty('--tab-i', String(previous));
    void nav.offsetWidth;
    nav.style.setProperty('--tab-i', String(current));
  }

  /* ---------- Sheets: More, Cart and Checkout ---------- */

  function sheetFor(which) {
    if (which === 'more') {
      return moreSheet;
    }
    if (which === 'checkout') {
      return checkoutSheet;
    }
    return cartSheet;
  }

  function closeSheet() {
    if (!activeSheet) {
      return;
    }

    var el = sheetFor(activeSheet);
    if (el) {
      el.classList.remove('is-open');
      el.setAttribute('aria-hidden', 'true');
    }

    if (activeSheet === 'more' && moreButton) {
      moreButton.setAttribute('aria-expanded', 'false');
      moreButton.classList.remove('is-active');
    }

    backdrop.classList.remove('is-open');
    activeSheet = null;
    setActiveTab(pageName());
  }

  function openSheet(which) {
    if (which === 'checkout' && cartTotals(loadCart()).count === 0) {
      return;
    }

    closeSheet();

    var el = sheetFor(which);
    if (!el) {
      return;
    }

    if (which === 'checkout') {
      prepareCheckout();
      // Load Paystack in the background so payment opens without waiting
      loadPaystack(function () {});
    }

    el.classList.add('is-open');
    el.setAttribute('aria-hidden', 'false');

    if (which === 'more' && moreButton) {
      moreButton.setAttribute('aria-expanded', 'true');
      moreButton.classList.add('is-active');
    }

    backdrop.classList.add('is-open');
    activeSheet = which;
    setActiveTab(null);
  }

  function handleMoreClick() {
    if (activeSheet === 'more') {
      closeSheet();
    } else {
      openSheet('more');
    }
  }

  function handleKeydown(event) {
    if (event.key === 'Escape') {
      closeSheet();
    }
  }

  function initSheets() {
    if (moreButton) {
      moreButton.addEventListener('click', handleMoreClick);
    }

    if (backdrop) {
      backdrop.addEventListener('click', closeSheet);
    }

    document.addEventListener('keydown', handleKeydown);

    if (moreSheet) {
      var links = moreSheet.querySelectorAll('a');
      for (var i = 0; i < links.length; i++) {
        links[i].addEventListener('click', closeSheet);
      }
    }
  }

  /* ---------- Cart ---------- */

  function loadCart() {
    var raw = readLocal(CART_KEY);
    if (!raw) {
      return [];
    }

    try {
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  function saveCart(cart) {
    writeLocal(CART_KEY, JSON.stringify(cart));
  }

  function cartTotals(cart) {
    var count = 0;
    var total = 0;
    for (var i = 0; i < cart.length; i++) {
      count += cart[i].qty;
      total += cart[i].qty * cart[i].price;
    }
    return { count: count, total: total };
  }

  function addToCart(name, price) {
    var cart = loadCart();
    var found = false;

    for (var i = 0; i < cart.length; i++) {
      if (cart[i].name === name) {
        cart[i].qty += 1;
        found = true;
        break;
      }
    }

    if (!found) {
      cart.push({ name: name, price: price, qty: 1 });
    }

    saveCart(cart);
    renderCart();
  }

  // Quantity changes. Removing an item plays its exit animation first, then saves.
  function changeQty(index, delta) {
    var cart = loadCart();
    if (!cart[index]) {
      return;
    }

    var willRemove = cart[index].qty + delta <= 0;
    var row = cartList ? cartList.children[index] : null;

    if (willRemove && row && !row.classList.contains('is-removing')) {
      row.classList.add('is-removing');
      window.setTimeout(function () {
        applyQtyChange(index, delta);
      }, 300);
      return;
    }

    applyQtyChange(index, delta);
  }

  function applyQtyChange(index, delta) {
    var cart = loadCart();
    if (!cart[index]) {
      return;
    }

    cart[index].qty += delta;
    if (cart[index].qty <= 0) {
      cart.splice(index, 1);
    }

    saveCart(cart);
    renderCart();
  }

  function clearCart() {
    saveCart([]);
    renderCart();
    closeSheet();
  }

  function buildCartRow(item, index) {
    var li = document.createElement('li');
    li.className = 'cart-item';

    var info = document.createElement('div');
    var name = document.createElement('div');
    name.className = 'cart-item-name';
    name.textContent = item.name;

    var price = document.createElement('div');
    price.className = 'cart-item-price';
    price.textContent = formatNaira(item.price) + ' each';

    info.appendChild(name);
    info.appendChild(price);

    var qty = document.createElement('div');
    qty.className = 'qty';

    var minus = document.createElement('button');
    minus.type = 'button';
    minus.textContent = '\u2212';
    minus.setAttribute('aria-label', 'Decrease ' + item.name);
    minus.setAttribute('data-index', String(index));
    minus.setAttribute('data-delta', '-1');

    var count = document.createElement('span');
    count.textContent = String(item.qty);

    var plus = document.createElement('button');
    plus.type = 'button';
    plus.textContent = '+';
    plus.setAttribute('aria-label', 'Increase ' + item.name);
    plus.setAttribute('data-index', String(index));
    plus.setAttribute('data-delta', '1');

    qty.appendChild(minus);
    qty.appendChild(count);
    qty.appendChild(plus);

    li.appendChild(info);
    li.appendChild(qty);
    return li;
  }

  function renderCart() {
    var cart = loadCart();
    var totals = cartTotals(cart);

    if (cartCount) {
      cartCount.textContent = totals.count + (totals.count === 1 ? ' item' : ' items');
    }
    if (cartTotal) {
      cartTotal.textContent = formatNaira(totals.total);
    }
    if (cartSheetTotal) {
      cartSheetTotal.textContent = formatNaira(totals.total);
    }

    if (cartBar) {
      if (totals.count > 0) {
        cartBar.classList.add('is-visible');
      } else {
        cartBar.classList.remove('is-visible');
      }
    }

    if (cartSheet) {
      if (totals.count > 0) {
        cartSheet.classList.remove('is-empty');
      } else {
        cartSheet.classList.add('is-empty');
      }
    }

    if (cartList) {
      while (cartList.firstChild) {
        cartList.removeChild(cartList.firstChild);
      }
      for (var i = 0; i < cart.length; i++) {
        cartList.appendChild(buildCartRow(cart[i], i));
      }
    }

    refreshOrderLinks();
  }

  // One click listener handles every Add button and every quantity button
  function handleDocumentClick(event) {
    var target = event.target;

    var addBtn = findAncestor(target, 'add-btn');
    if (addBtn) {
      var card = findAncestor(addBtn, 'dish');
      if (card) {
        addToCart(card.getAttribute('data-name'), parseInt(card.getAttribute('data-price'), 10));

        // Brief pulse so the customer sees the item was added
        addBtn.classList.add('is-added');
        window.setTimeout(function () {
          addBtn.classList.remove('is-added');
        }, 600);
      }
      return;
    }

    if (target.tagName === 'BUTTON' && target.hasAttribute('data-delta')) {
      changeQty(
        parseInt(target.getAttribute('data-index'), 10),
        parseInt(target.getAttribute('data-delta'), 10)
      );
    }
  }

  function initCart() {
    document.addEventListener('click', handleDocumentClick);
    document.addEventListener('click', handleOrderLinkClick);

    if (cartOpenButton) {
      cartOpenButton.addEventListener('click', function () {
        openSheet('cart');
      });
    }

    if (cartClear) {
      cartClear.addEventListener('click', clearCart);
    }

    renderCart();
  }

  /* ---------- Table reservations ---------- */

  // Today's date in local time, formatted for the date field (yyyy-mm-dd)
  function todayIso() {
    var d = new Date();
    var month = d.getMonth() + 1;
    var day = d.getDate();
    return d.getFullYear() + '-' + (month < 10 ? '0' : '') + month + '-' + (day < 10 ? '0' : '') + day;
  }

  // Converts yyyy-mm-dd into dd/mm/yyyy for the WhatsApp message
  function formatDate(iso) {
    var parts = iso.split('-');
    return parts[2] + '/' + parts[1] + '/' + parts[0];
  }

  function setReserveError(message) {
    var el = document.getElementById('res-error');
    if (el) {
      el.textContent = message || '';
    }
  }

  // Saves a reservation to the database. WhatsApp still opens afterwards.
  // If saving fails, the customer can still send the booking on WhatsApp.
  function saveReservation(values) {
    return fetch(SUPABASE_URL + '/rest/v1/reservations', {
      method: 'POST',
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: 'Bearer ' + SUPABASE_KEY,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal'
      },
      body: JSON.stringify({
        reservation_date: values.date,
        reservation_time: values.time,
        guests: values.guests,
        customer_name: values.name,
        customer_phone: values.phone,
        notes: values.notes || null,
        status: 'awaiting'
      })
    }).then(function (res) {
      return res.ok;
    }).catch(function () {
      return false;
    });
  }

  function handleReserveSubmit(event) {
    event.preventDefault();

    var dateField = document.getElementById('res-date');
    var timeField = document.getElementById('res-time');
    var guestsField = document.getElementById('res-guests');
    var nameField = document.getElementById('res-name');
    var phoneField = document.getElementById('res-phone');
    var notesField = document.getElementById('res-notes');

    var date = dateField.value;
    var time = timeField.value;
    var guests = guestsField.value;
    var name = nameField.value.trim();
    var phone = phoneField.value.trim();
    var notes = notesField.value.trim();
    var digits = phone.replace(/[\s\-+()]/g, '');

    if (!date) {
      setReserveError('Please choose a date.');
      dateField.focus();
      return;
    }

    if (date < todayIso()) {
      setReserveError('Please choose today or a future date.');
      dateField.focus();
      return;
    }

    if (!time) {
      setReserveError('Please choose a time.');
      timeField.focus();
      return;
    }

    if (!guests) {
      setReserveError('Please choose the number of guests.');
      guestsField.focus();
      return;
    }

    if (name.length < 2) {
      setReserveError('Please enter your name.');
      nameField.focus();
      return;
    }

    if (!/^\d{10,15}$/.test(digits)) {
      setReserveError('Please enter a valid phone number.');
      phoneField.focus();
      return;
    }

    setReserveError('');

    var message = [
      "Hi Queen Lateefa's Kitchen! I'd like to reserve a table.",
      '',
      'Date: ' + formatDate(date),
      'Time: ' + time,
      'Number of guests: ' + guests,
      'Name: ' + name,
      'Phone: ' + phone,
      'Special requests: ' + (notes || 'None')
    ].join('\n');

    // Save to the database first, then open WhatsApp with the booking typed
    saveReservation({
      date: date,
      time: time,
      guests: guests,
      name: name,
      phone: phone,
      notes: notes
    }).then(function () {
      window.location.href = whatsappUrl(message);
    });
  }

  function initReservations() {
    if (!reserveForm) {
      return;
    }

    // Stops customers choosing a date that has already passed
    var dateField = document.getElementById('res-date');
    if (dateField) {
      dateField.min = todayIso();
    }

    reserveForm.addEventListener('submit', handleReserveSubmit);
  }

  /* ---------- Checkout ---------- */

  function loadCustomer() {
    var raw = readLocal(CUSTOMER_KEY);
    var empty = { name: '', phone: '', email: '', address: '' };

    if (!raw) {
      return empty;
    }

    try {
      var parsed = JSON.parse(raw);
      return {
        name: typeof parsed.name === 'string' ? parsed.name : '',
        phone: typeof parsed.phone === 'string' ? parsed.phone : '',
        email: typeof parsed.email === 'string' ? parsed.email : '',
        address: typeof parsed.address === 'string' ? parsed.address : ''
      };
    } catch (err) {
      return empty;
    }
  }

  function setError(id, message) {
    var el = document.getElementById(id);
    if (el) {
      el.textContent = message || '';
    }
  }

  function clearErrors() {
    setError('err-name', '');
    setError('err-phone', '');
    setError('err-email', '');
    setError('err-address', '');
  }

  function setStatus(message) {
    if (checkoutStatus) {
      checkoutStatus.textContent = message || '';
    }
  }

  // Shows "Processing..." on the Make payment button while Paystack is open.
  // This only changes the button. It never marks an order as paid.
  function setPaying(isPaying) {
    if (!checkoutForm) {
      return;
    }

    var button = checkoutForm.querySelector('.checkout-submit');
    if (!button) {
      return;
    }

    button.disabled = isPaying;
    button.textContent = isPaying ? 'Processing...' : 'Make payment';
    button.setAttribute('aria-busy', isPaying ? 'true' : 'false');
  }

  function removeWhatsAppLink() {
    var existing = document.getElementById('wa-order-link');
    if (existing && existing.parentNode) {
      existing.parentNode.removeChild(existing);
    }
  }

  function prepareCheckout() {
    var totals = cartTotals(loadCart());
    var saved = loadCustomer();

    if (checkoutTotal) {
      checkoutTotal.textContent = formatNaira(totals.total);
    }

    var nameField = document.getElementById('cust-name');
    var phoneField = document.getElementById('cust-phone');
    var emailField = document.getElementById('cust-email');
    var addressField = document.getElementById('cust-address');

    if (nameField) {
      nameField.value = saved.name;
    }
    if (phoneField) {
      phoneField.value = saved.phone;
    }
    if (emailField) {
      emailField.value = saved.email;
    }
    if (addressField) {
      addressField.value = saved.address;
    }

    clearErrors();
    setStatus('');
    setPaying(false);
    removeWhatsAppLink();
  }

  function validateCustomer(values) {
    var errors = {};
    var digits = values.phone.replace(/[\s\-+()]/g, '');

    if (values.name.length < 2) {
      errors.name = 'Please enter your full name.';
    }

    if (!/^\d{10,15}$/.test(digits)) {
      errors.phone = 'Please enter a valid phone number.';
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (values.address.length < 5) {
      errors.address = 'Please enter your delivery address.';
    }

    return errors;
  }

  // Loads Paystack's payment script only when a customer actually pays
  function loadPaystack(done) {
    if (window.PaystackPop) {
      done();
      return;
    }

    var script = document.createElement('script');
    script.src = PAYSTACK_SCRIPT_URL;
    script.onload = done;
    script.onerror = function () {
      setPaying(false);
      setStatus('Could not reach the payment service. Check your connection and try again.');
    };
    document.head.appendChild(script);
  }

  // Order message in the same layout as the pre-filled templates
  function buildPaidOrderMessage(items, total, values, reference) {
    var itemCount = 0;
    var lines = [
      "Hi Queen Lateefa's Kitchen! I've paid for an order from your website.",
      '',
      'Reference: ' + reference,
      '',
      'Order item(s):'
    ];

    for (var i = 0; i < items.length; i++) {
      itemCount += items[i].qty;
      lines.push(
        items[i].qty + ' x ' + items[i].name + ' (' + formatNaira(items[i].price * items[i].qty) + ')'
      );
    }

    lines.push('Quantity: ' + itemCount);
    lines.push('Total paid: ' + formatNaira(total));
    lines.push('');
    lines.push('Pickup/Delivery location: ' + values.address);
    lines.push('Name: ' + values.name);
    lines.push('Phone: ' + values.phone);
    lines.push('Email: ' + values.email);

    return lines.join('\n');
  }

  // Button the customer taps to send the paid order to the restaurant on WhatsApp.
  // A tap is used rather than an automatic open, because phone browsers block pop-ups.
  function showWhatsAppLink(message) {
    removeWhatsAppLink();

    if (!checkoutForm) {
      return;
    }

    var link = document.createElement('a');
    link.id = 'wa-order-link';
    link.className = 'button';
    link.setAttribute('href', whatsappUrl(message));

    if (!isAndroid()) {
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener');
    }

    link.textContent = 'Send order to WhatsApp';
    checkoutForm.appendChild(link);
  }

  function handlePaymentSuccess(reference, values, items, total) {
    writeLocal(LAST_PAYMENT_KEY, reference);

    // The order is paid, so empty the cart
    saveCart([]);
    renderCart();

    if (checkoutTotal) {
      checkoutTotal.textContent = formatNaira(0);
    }

    setPaying(false);

    var firstName = values.name.split(' ')[0];
    setStatus('Thank you, ' + firstName + '. Payment received. Reference: ' + reference);

    showWhatsAppLink(buildPaidOrderMessage(items, total, values, reference));
  }

  function startPayment(values) {
    var items = loadCart();
    var totals = cartTotals(items);

    if (totals.count === 0) {
      setPaying(false);
      setStatus('Your order is empty.');
      return;
    }

    var reference = 'QLK-' + Date.now() + '-' + Math.floor(Math.random() * 10000);
    var amountInKobo = Math.round(totals.total * 100);

    loadPaystack(function () {
      if (!window.PaystackPop) {
        setPaying(false);
        setStatus('Payment is unavailable right now. Please try again.');
        return;
      }

      var handler = window.PaystackPop.setup({
        key: PAYSTACK_PUBLIC_KEY,
        email: values.email,
        amount: amountInKobo,
        currency: 'NGN',
        ref: reference,
        metadata: {
          custom_fields: [
            { display_name: 'Customer name', variable_name: 'customer_name', value: values.name },
            { display_name: 'Phone', variable_name: 'phone', value: values.phone },
            { display_name: 'Delivery address', variable_name: 'delivery_address', value: values.address }
          ]
        },
        callback: function (response) {
          handlePaymentSuccess(response.reference, values, items, totals.total);
        },
        onClose: function () {
          setPaying(false);
          setStatus('Payment window closed. Your order is not paid yet.');
        }
      });

      // Hand over to Paystack's own window, so the overlay steps aside
      setPaying(false);
      setStatus('');
      handler.openIframe();
    });
  }

  function handleCheckoutSubmit(event) {
    event.preventDefault();

    var nameField = document.getElementById('cust-name');
    var phoneField = document.getElementById('cust-phone');
    var emailField = document.getElementById('cust-email');
    var addressField = document.getElementById('cust-address');

    var values = {
      name: nameField.value.trim(),
      phone: phoneField.value.trim(),
      email: emailField.value.trim(),
      address: addressField.value.trim()
    };

    var errors = validateCustomer(values);

    setError('err-name', errors.name);
    setError('err-phone', errors.phone);
    setError('err-email', errors.email);
    setError('err-address', errors.address);

    if (errors.name || errors.phone || errors.email || errors.address) {
      setStatus('');
      if (errors.name) {
        nameField.focus();
      } else if (errors.phone) {
        phoneField.focus();
      } else if (errors.email) {
        emailField.focus();
      } else {
        addressField.focus();
      }
      return;
    }

    writeLocal(CUSTOMER_KEY, JSON.stringify(values));
    setPaying(true);
    setStatus('Opening secure payment...');
    startPayment(values);
  }

  function makeErrorClearer(errorId) {
    return function () {
      setError(errorId, '');
    };
  }

  function initCheckout() {
    if (checkoutOpenButton) {
      checkoutOpenButton.addEventListener('click', function () {
        openSheet('checkout');
      });
    }

    if (checkoutBackButton) {
      checkoutBackButton.addEventListener('click', function () {
        openSheet('cart');
      });
    }

    if (checkoutForm) {
      checkoutForm.addEventListener('submit', handleCheckoutSubmit);

      // Clear each message as the customer starts correcting the field
      var pairs = [
        ['cust-name', 'err-name'],
        ['cust-phone', 'err-phone'],
        ['cust-email', 'err-email'],
        ['cust-address', 'err-address']
      ];

      for (var i = 0; i < pairs.length; i++) {
        var field = document.getElementById(pairs[i][0]);
        if (field) {
          field.addEventListener('input', makeErrorClearer(pairs[i][1]));
        }
      }
    }
  }

  // Opens early connections to Paystack, so the payment window starts sooner
  function warmPaymentConnection() {
    var hosts = ['https://js.paystack.co', 'https://api.paystack.co'];

    for (var i = 0; i < hosts.length; i++) {
      var link = document.createElement('link');
      link.rel = 'preconnect';
      link.href = hosts[i];
      link.crossOrigin = 'anonymous';
      document.head.appendChild(link);
    }
  }

  /* ---------- Loading screen (Home page only) ---------- */

  function splitNameIntoLetters(nameEl) {
    var text = nameEl.textContent;
    var words = text.split(' ');
    var letterIndex = 0;

    nameEl.setAttribute('aria-label', text);
    nameEl.textContent = '';

    for (var w = 0; w < words.length; w++) {
      var wordEl = document.createElement('span');
      wordEl.className = 'word';
      wordEl.setAttribute('aria-hidden', 'true');

      for (var i = 0; i < words[w].length; i++) {
        var letter = document.createElement('span');
        letter.className = 'letter';
        letter.textContent = words[w].charAt(i);
        // Gentle drift: letters settle into place rather than flying in from the edges
        letter.style.setProperty('--x', Math.round((Math.random() * 2 - 1) * 24) + 'px');
        letter.style.setProperty('--y', Math.round((Math.random() * 2 - 1) * 12 - 4) + 'px');
        letter.style.setProperty('--r', Math.round((Math.random() * 2 - 1) * 12) + 'deg');
        letter.style.setProperty('--i', letterIndex);
        wordEl.appendChild(letter);
        letterIndex++;
      }

      nameEl.appendChild(wordEl);

      if (w < words.length - 1) {
        nameEl.appendChild(document.createTextNode(' '));
        letterIndex++;
      }
    }
  }

  function removeLoader(loader) {
    if (loader && loader.parentNode) {
      loader.parentNode.removeChild(loader);
    }
  }

  function initLoader() {
    var loader = document.getElementById('loader');

    // Other pages have no loader, so content is shown straight away
    if (!loader) {
      root.classList.remove('is-loading');
      return;
    }

    // Returning visitors in the same tab skip the intro
    if (readSession(INTRO_KEY) === '1') {
      removeLoader(loader);
      root.classList.remove('is-loading');
      root.classList.add('no-intro');
      return;
    }

    var nameEl = document.querySelector('.loader-name');
    if (nameEl) {
      splitNameIntoLetters(nameEl);
    }

    var MIN_TIME = 3700;
    var MAX_TIME = 5500;
    var HERO_START = 1000;
    var EXIT_TIME = 1150;

    var pageReady = new Promise(function (resolve) {
      if (document.readyState === 'complete') {
        resolve();
      } else {
        window.addEventListener('load', resolve);
      }
    });

    var fallback = new Promise(function (resolve) {
      window.setTimeout(resolve, MAX_TIME);
    });

    var minimum = new Promise(function (resolve) {
      window.setTimeout(resolve, MIN_TIME);
    });

    function hideLoader() {
      loader.classList.add('is-hidden');
      writeSession(INTRO_KEY, '1');

      window.setTimeout(function () {
        root.classList.remove('is-loading');
      }, HERO_START);

      window.setTimeout(function () {
        removeLoader(loader);
      }, EXIT_TIME);
    }

    Promise.race([pageReady, fallback])
      .then(function () { return minimum; })
      .then(hideLoader);
  }

  /* ---------- Start ---------- */

  upgradeWhatsAppLinks();
  warmPaymentConnection();
  initTheme();
  initNavigation();
  initSheets();
  initCart();
  initCheckout();
  initReservations();
  initLoader();
})();
