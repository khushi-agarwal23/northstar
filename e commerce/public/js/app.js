(function ($) {
  const state = {
    user: null,
    products: [],
    cart: []
  };

  const authModalElement = document.getElementById("authModal");
  const authModal = authModalElement ? new bootstrap.Modal(authModalElement) : null;
  const cartCanvasElement = document.getElementById("cartCanvas");
  const cartCanvas = cartCanvasElement ? new bootstrap.Offcanvas(cartCanvasElement) : null;

  function formatCurrency(value) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD"
    }).format(value || 0);
  }

  function setAlert(selector, type, message) {
    const alert = $(selector);
    alert.removeClass("d-none alert-success alert-danger alert-secondary alert-warning").addClass(`alert-${type}`).text(message);
  }

  function clearAlert(selector) {
    $(selector).addClass("d-none").removeClass("alert-success alert-danger alert-secondary alert-warning").text("");
  }

  function setFieldError($field, message) {
    $field.addClass("is-invalid");
    $field.siblings(".invalid-feedback").text(message);
  }

  function clearFieldErrors($form) {
    $form.find(".is-invalid").removeClass("is-invalid");
    $form.find(".invalid-feedback").text("");
  }

  function validateLoginForm() {
    const $form = $("#loginForm");
    clearFieldErrors($form);

    let valid = true;
    const email = $("#loginEmail").val().trim();
    const password = $("#loginPassword").val().trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      setFieldError($("#loginEmail"), "Enter a valid email address.");
      valid = false;
    }

    if (password.length < 6) {
      setFieldError($("#loginPassword"), "Password must be at least 6 characters.");
      valid = false;
    }

    return valid;
  }

  function validateSignupForm() {
    const $form = $("#signupForm");
    clearFieldErrors($form);

    let valid = true;
    const name = $("#signupName").val().trim();
    const email = $("#signupEmail").val().trim();
    const password = $("#signupPassword").val().trim();
    const confirmPassword = $("#signupConfirmPassword").val().trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (name.length < 2) {
      setFieldError($("#signupName"), "Enter your full name.");
      valid = false;
    }

    if (!emailPattern.test(email)) {
      setFieldError($("#signupEmail"), "Enter a valid email address.");
      valid = false;
    }

    if (password.length < 6) {
      setFieldError($("#signupPassword"), "Password must be at least 6 characters.");
      valid = false;
    }

    if (confirmPassword !== password || !confirmPassword) {
      setFieldError($("#signupConfirmPassword"), "Passwords must match.");
      valid = false;
    }

    return valid;
  }

  function validateProductForm() {
    const $form = $("#productUpdateForm");
    if (!$form.length) {
      return true;
    }

    clearFieldErrors($form);
    let valid = true;

    ["#productSelect", "#productName", "#productCategory", "#productImage", "#productDescription", "#productBadge"].forEach((selector) => {
      const $field = $(selector);
      if (!$field.val() || !$field.val().toString().trim()) {
        setFieldError($field, "This field is required.");
        valid = false;
      }
    });

    if ($("#productPrice").length && Number($("#productPrice").val()) < 0) {
      setFieldError($("#productPrice"), "Price must be zero or higher.");
      valid = false;
    }

    if ($("#productStock").length && Number($("#productStock").val()) < 0) {
      setFieldError($("#productStock"), "Stock must be zero or higher.");
      valid = false;
    }

    return valid;
  }

  function renderAuthState() {
    const isLoggedIn = Boolean(state.user);
    $(".guest-only").toggleClass("d-none", isLoggedIn);
    $(".user-only").toggleClass("d-none", !isLoggedIn);

    if ($("#sessionStatus").length) {
      $("#sessionStatus")
        .removeClass("alert-secondary alert-success alert-warning")
        .addClass(isLoggedIn ? "alert-success" : "alert-warning")
        .text(isLoggedIn ? `Logged in as ${state.user.name} (${state.user.email})` : "You are currently logged out. Login is required for updates.");
    }
  }

  function renderProducts() {
    const $productList = $("#productList");
    if (!$productList.length) {
      return;
    }

    if (!state.products.length) {
      $productList.html('<div class="col-12"><div class="empty-state">No products available yet.</div></div>');
      return;
    }

    const cards = state.products.map((product) => `
      <div class="col-md-6 col-xl-3">
        <article class="card border-0 product-card">
          <img src="${product.image}" alt="${product.name}">
          <div class="card-body d-flex flex-column">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <span class="badge rounded-pill">${product.badge}</span>
              <span class="text-secondary small">${product.category}</span>
            </div>
            <h3 class="h5">${product.name}</h3>
            <p class="text-secondary small flex-grow-1">${product.description}</p>
            <div class="d-flex justify-content-between align-items-center mt-3">
              <div>
                <div class="price-tag">${formatCurrency(product.price)}</div>
                <div class="text-secondary small">${product.stock} in stock</div>
              </div>
              <button class="btn btn-brand rounded-pill add-cart-button" data-id="${product._id}" type="button">Add to cart</button>
            </div>
          </div>
        </article>
      </div>
    `).join("");

    $productList.html(cards);
  }

  function renderProductSelect() {
    const $select = $("#productSelect");
    if (!$select.length) {
      return;
    }

    $select.html(state.products.map((product) => `<option value="${product._id}">${product.name}</option>`).join(""));
    populateProductForm($select.val());
  }

  function populateProductForm(productId) {
    const product = state.products.find((item) => item._id === productId);
    if (!product) {
      return;
    }

    $("#productName").val(product.name);
    $("#productCategory").val(product.category);
    $("#productPrice").val(product.price);
    $("#productStock").val(product.stock);
    $("#productImage").val(product.image);
    $("#productDescription").val(product.description);
    $("#productBadge").val(product.badge);
  }

  function renderCart() {
    const $cartItems = $("#cartItems");
    if (!$cartItems.length) {
      return;
    }

    const itemCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = state.cart.reduce((sum, item) => sum + item.quantity * item.price, 0);
    $("#cartCount").text(itemCount);
    $("#cartSubtotal").text(formatCurrency(subtotal));

    if (!state.cart.length) {
      $cartItems.html('<div class="empty-state">Your cart is empty. Add a few essentials to get started.</div>');
      return;
    }

    const markup = state.cart.map((item) => `
      <div class="cart-line">
        <div class="d-flex gap-3">
          <img src="${item.image}" alt="${item.name}">
          <div>
            <h3 class="h6 mb-1">${item.name}</h3>
            <p class="text-secondary small mb-2">${formatCurrency(item.price)} each</p>
            <div class="cart-actions">
              <button class="btn btn-sm btn-outline-dark cart-qty-button" type="button" data-id="${item.productId}" data-qty="${item.quantity - 1}">-</button>
              <span>${item.quantity}</span>
              <button class="btn btn-sm btn-outline-dark cart-qty-button" type="button" data-id="${item.productId}" data-qty="${item.quantity + 1}">+</button>
              <button class="btn btn-sm btn-link text-danger px-0 remove-cart-button" type="button" data-id="${item.productId}">Remove</button>
            </div>
          </div>
        </div>
        <strong>${formatCurrency(item.price * item.quantity)}</strong>
      </div>
    `).join("");

    $cartItems.html(markup);
  }

  function loadSession() {
    return $.getJSON("/api/session").done((response) => {
      state.user = response.user;
      renderAuthState();
    });
  }

  function loadProducts() {
    return $.getJSON("/api/products").done((response) => {
      state.products = response.products;
      renderProducts();
      renderProductSelect();
    });
  }

  function loadCart() {
    return $.getJSON("/api/cart").done((response) => {
      state.cart = response.items;
      renderCart();
    });
  }

  function openCart() {
    if (cartCanvas) {
      cartCanvas.show();
    }
  }

  $(document).on("submit", "#loginForm", function (event) {
    event.preventDefault();
    clearAlert("#authMessage");

    if (!validateLoginForm()) {
      return;
    }

    $.ajax({
      url: "/api/auth/login",
      method: "POST",
      contentType: "application/json",
      data: JSON.stringify({
        email: $("#loginEmail").val().trim(),
        password: $("#loginPassword").val().trim()
      })
    })
      .done((response) => {
        state.user = response.user;
        renderAuthState();
        setAlert("#authMessage", "success", response.message);
        $("#loginForm")[0].reset();
        setTimeout(() => {
          clearAlert("#authMessage");
          if (authModal) {
            authModal.hide();
          }
        }, 1200);
      })
      .fail((xhr) => {
        setAlert("#authMessage", "danger", xhr.responseJSON?.message || "Login failed.");
      });
  });

  $(document).on("submit", "#signupForm", function (event) {
    event.preventDefault();
    clearAlert("#authMessage");

    if (!validateSignupForm()) {
      return;
    }

    $.ajax({
      url: "/api/auth/signup",
      method: "POST",
      contentType: "application/json",
      data: JSON.stringify({
        name: $("#signupName").val().trim(),
        email: $("#signupEmail").val().trim(),
        password: $("#signupPassword").val().trim(),
        confirmPassword: $("#signupConfirmPassword").val().trim()
      })
    })
      .done((response) => {
        state.user = response.user;
        renderAuthState();
        setAlert("#authMessage", "success", response.message);
        $("#signupForm")[0].reset();
        setTimeout(() => {
          clearAlert("#authMessage");
          if (authModal) {
            authModal.hide();
          }
        }, 1200);
      })
      .fail((xhr) => {
        setAlert("#authMessage", "danger", xhr.responseJSON?.message || "Signup failed.");
      });
  });

  $(document).on("click", "#logoutButton", function () {
    $.post("/api/auth/logout").done(() => {
      state.user = null;
      renderAuthState();
      loadCart();
      if ($("#productMessage").length) {
        setAlert("#productMessage", "secondary", "You have been logged out.");
      }
    });
  });

  $(document).on("click", ".add-cart-button", function () {
    const productId = $(this).data("id");

    $.ajax({
      url: "/api/cart/items",
      method: "POST",
      contentType: "application/json",
      data: JSON.stringify({ productId, quantity: 1 })
    }).done(() => {
      loadCart();
      openCart();
    });
  });

  $(document).on("click", ".cart-qty-button", function () {
    const productId = $(this).data("id");
    const quantity = Number($(this).data("qty"));

    $.ajax({
      url: `/api/cart/items/${productId}`,
      method: "PATCH",
      contentType: "application/json",
      data: JSON.stringify({ quantity })
    }).done(() => {
      loadCart();
    });
  });

  $(document).on("click", ".remove-cart-button", function () {
    const productId = $(this).data("id");
    $.ajax({
      url: `/api/cart/items/${productId}`,
      method: "DELETE"
    }).done(() => {
      loadCart();
    });
  });

  $(document).on("click", "#openCartButton", function () {
    openCart();
  });

  $(document).on("change", "#productSelect", function () {
    populateProductForm($(this).val());
  });

  $(document).on("submit", "#productUpdateForm", function (event) {
    event.preventDefault();
    clearAlert("#productMessage");

    if (!validateProductForm()) {
      return;
    }

    const productId = $("#productSelect").val();
    $.ajax({
      url: `/api/products/${productId}`,
      method: "PUT",
      contentType: "application/json",
      data: JSON.stringify({
        name: $("#productName").val().trim(),
        category: $("#productCategory").val().trim(),
        badge: $("#productBadge").val().trim(),
        price: Number($("#productPrice").val()),
        stock: Number($("#productStock").val()),
        image: $("#productImage").val().trim(),
        description: $("#productDescription").val().trim()
      })
    })
      .done((response) => {
        setAlert("#productMessage", "success", response.message);
        loadProducts();
      })
      .fail((xhr) => {
        setAlert("#productMessage", "danger", xhr.responseJSON?.message || "Update failed.");
      });
  });

  $(function () {
    $.when(loadSession(), loadProducts(), loadCart()).always(() => {
      renderAuthState();
      renderProducts();
      renderCart();
    });
  });
})(jQuery);
