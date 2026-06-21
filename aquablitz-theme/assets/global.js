document.addEventListener('DOMContentLoaded', function () {

  /* ---------- Mobile menu ---------- */
  var mobileToggle = document.getElementById('mobile-menu-toggle');
  var mobileNav = document.getElementById('mobile-nav');
  if (mobileToggle && mobileNav) {
    mobileToggle.addEventListener('click', function () {
      mobileNav.classList.toggle('is-open');
    });
  }

  /* ---------- Cart drawer ---------- */
  var cartDrawer = document.getElementById('cart-drawer');
  var cartToggle = document.getElementById('cart-toggle');
  var cartCloseEls = document.querySelectorAll('[data-cart-close]');
  var cartBody = document.getElementById('cart-drawer-body');
  var cartCount = document.getElementById('cart-count');

  function openCart() {
    if (!cartDrawer) return;
    cartDrawer.classList.add('is-open');
    cartDrawer.setAttribute('aria-hidden', 'false');
    refreshCartDrawer();
  }
  function closeCart() {
    if (!cartDrawer) return;
    cartDrawer.classList.remove('is-open');
    cartDrawer.setAttribute('aria-hidden', 'true');
  }
  if (cartToggle) cartToggle.addEventListener('click', openCart);
  cartCloseEls.forEach(function (el) { el.addEventListener('click', closeCart); });

  function money(cents) {
    return (cents / 100).toLocaleString(undefined, { style: 'currency', currency: (window.Shopify && Shopify.currency && Shopify.currency.active) || 'EUR' });
  }

  function refreshCartDrawer() {
    if (!cartBody) return;
    fetch('/cart.js')
      .then(function (res) { return res.json(); })
      .then(function (cart) {
        if (cartCount) cartCount.textContent = cart.item_count;

        if (cart.item_count === 0) {
          cartBody.innerHTML = '<p style="text-align:center;color:rgba(10,26,51,0.55);padding:32px 0;">Votre panier est vide.</p>';
          return;
        }

        var html = '<div class="cart-table">';
        cart.items.forEach(function (item) {
          html += '' +
            '<div class="cart-line">' +
            '  <div class="cart-line__image"><img src="' + item.image + '&width=160" alt="" width="80" height="80"></div>' +
            '  <div class="cart-line__info">' +
            '    <span class="cart-line__title">' + item.product_title + '</span>' +
            (item.variant_title ? '<span class="cart-line__variant">' + item.variant_title + '</span>' : '') +
            '    <span class="cart-line__price-mobile">' + money(item.final_line_price) + '</span>' +
            '  </div>' +
            '  <div class="cart-line__qty">' +
            '    <div class="quantity-stepper">' +
            '      <button type="button" class="quantity-stepper__btn" data-cart-qty-minus data-key="' + item.key + '">−</button>' +
            '      <input type="number" class="quantity-stepper__input" value="' + item.quantity + '" min="0" data-cart-qty-input data-key="' + item.key + '">' +
            '      <button type="button" class="quantity-stepper__btn" data-cart-qty-plus data-key="' + item.key + '">+</button>' +
            '    </div>' +
            '  </div>' +
            '  <div class="cart-line__price">' + money(item.final_line_price) + '</div>' +
            '</div>';
        });
        html += '</div>';
        html += '<div class="cart-summary" style="margin-top:20px;max-width:none;">' +
          '<div class="cart-summary__row cart-summary__row--total"><span>Sous-total</span><span>' + money(cart.total_price) + '</span></div>' +
          '<p class="cart-summary__note">Frais de livraison calculés à l\'étape suivante.</p>' +
          '<a href="/checkout" class="btn btn--primary btn--lg btn--full">Passer la commande</a>' +
          '</div>';
        cartBody.innerHTML = html;
        bindCartQtyEvents();
      });
  }

  function changeCartItem(key, quantity) {
    fetch('/cart/change.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: key, quantity: quantity })
    })
      .then(function (res) { return res.json(); })
      .then(function () {
        refreshCartDrawer();
        if (document.querySelector('.cart-page')) window.location.reload();
      });
  }

  function bindCartQtyEvents() {
    document.querySelectorAll('[data-cart-qty-minus]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var input = document.querySelector('[data-cart-qty-input][data-key="' + btn.dataset.key + '"]');
        var newVal = Math.max(0, parseInt(input.value, 10) - 1);
        changeCartItem(btn.dataset.key, newVal);
      });
    });
    document.querySelectorAll('[data-cart-qty-plus]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var input = document.querySelector('[data-cart-qty-input][data-key="' + btn.dataset.key + '"]');
        var newVal = parseInt(input.value, 10) + 1;
        changeCartItem(btn.dataset.key, newVal);
      });
    });
    document.querySelectorAll('[data-cart-remove]').forEach(function (btn) {
      btn.addEventListener('click', function () { changeCartItem(btn.dataset.key, 0); });
    });
  }
  bindCartQtyEvents();

  /* ---------- Add to cart (AJAX) ---------- */
  var productForm = document.getElementById('product-form');
  if (productForm) {
    productForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var formData = new FormData(productForm);
      fetch('/cart/add.js', {
        method: 'POST',
        body: formData
      })
        .then(function (res) { return res.json(); })
        .then(function () { openCart(); })
        .catch(function (err) { console.error('Erreur ajout panier', err); });
    });
  }

  var buyNowBtn = document.getElementById('buy-now-btn');
  if (buyNowBtn && productForm) {
    buyNowBtn.addEventListener('click', function () {
      var formData = new FormData(productForm);
      fetch('/cart/add.js', { method: 'POST', body: formData })
        .then(function () { window.location.href = '/checkout'; });
    });
  }

  /* ---------- Quantity stepper (product page) ---------- */
  document.querySelectorAll('.product-form__quantity, .quantity-stepper').forEach(function (wrap) {
    var minus = wrap.querySelector('[data-qty-minus]');
    var plus = wrap.querySelector('[data-qty-plus]');
    var input = wrap.querySelector('.quantity-stepper__input:not([data-cart-qty-input])');
    if (minus && input) {
      minus.addEventListener('click', function () {
        input.value = Math.max(1, parseInt(input.value, 10) - 1);
      });
    }
    if (plus && input) {
      plus.addEventListener('click', function () {
        input.value = parseInt(input.value, 10) + 1;
      });
    }
  });

  /* ---------- Product gallery thumbnails ---------- */
  var mainImage = document.getElementById('product-gallery-image');
  document.querySelectorAll('.product-gallery__thumb').forEach(function (thumb) {
    thumb.addEventListener('click', function () {
      if (mainImage) mainImage.src = thumb.dataset.fullSrc;
      document.querySelectorAll('.product-gallery__thumb').forEach(function (t) { t.classList.remove('is-active'); });
      thumb.classList.add('is-active');
    });
  });

  /* ---------- Variant swatches (visual selection) ---------- */
  document.querySelectorAll('.product-form__option-values').forEach(function (group) {
    group.querySelectorAll('.product-form__swatch').forEach(function (swatch) {
      swatch.addEventListener('click', function () {
        group.querySelectorAll('.product-form__swatch').forEach(function (s) { s.classList.remove('is-selected'); });
        swatch.classList.add('is-selected');
      });
    });
  });

});
