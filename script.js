(function () {
  // ---------- CART STATE ----------
  let cart = []; // each item: { id, name, price, quantity, icon? optional }

  // DOM elements
  const cartSidebar = document.getElementById("cartSidebar");
  const openCartBtn = document.getElementById("openCartBtn");
  const closeCartBtn = document.getElementById("closeCartBtn");
  const cartItemsContainer = document.getElementById("cartItemsContainer");
  const cartTotalPriceSpan = document.getElementById("cartTotalPrice");
  const cartItemCountSpan = document.getElementById("cartItemCount");
  const toast = document.getElementById("toastNotification");
  let toastTimeout = null;

  // Helper: Show toast message
  function showToast(message, duration = 1800) {
    if (!toast) return;
    if (toastTimeout) clearTimeout(toastTimeout);
    toast.textContent = message;
    toast.classList.add("show");
    toastTimeout = setTimeout(() => {
      toast.classList.remove("show");
      toastTimeout = null;
    }, duration);
  }

  // Save cart to localStorage
  function saveCart() {
    localStorage.setItem("lumoraCart", JSON.stringify(cart));
  }

  // Load cart from localStorage
  function loadCart() {
    const saved = localStorage.getItem("lumoraCart");
    if (saved) {
      try {
        cart = JSON.parse(saved);
      } catch (e) {
        cart = [];
      }
    }
    renderCart();
  }

  // Add item to cart (increment if exists)
  function addToCart(productId, productName, productPrice) {
    const existing = cart.find((item) => item.id === productId);
    if (existing) {
      existing.quantity += 1;
      showToast(
        `🛒 ${productName} quantity increased to ${existing.quantity}`,
        1500,
      );
    } else {
      cart.push({
        id: productId,
        name: productName,
        price: productPrice,
        quantity: 1,
      });
      showToast(`✨ ${productName} added to cart`, 1500);
    }
    saveCart();
    renderCart();
  }

  // Update item quantity
  function updateQuantity(id, newQuantity) {
    const item = cart.find((i) => i.id === id);
    if (item) {
      if (newQuantity <= 0) {
        // remove item
        cart = cart.filter((i) => i.id !== id);
        showToast(`🗑️ Item removed`, 1200);
      } else {
        item.quantity = newQuantity;
      }
      saveCart();
      renderCart();
    }
  }

  // Remove item completely
  function removeItem(id) {
    cart = cart.filter((i) => i.id !== id);
    saveCart();
    renderCart();
    showToast(`Removed from cart`, 1200);
  }

  // Render cart UI + update badge + total
  function renderCart() {
    // Update cart badge count (total items)
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartItemCountSpan.textContent = totalItems;

    // Calculate total price
    let total = 0;
    if (cartItemsContainer) {
      if (cart.length === 0) {
        cartItemsContainer.innerHTML = `<div class="empty-cart">Your cart is empty ✨<br>Add some amazing products!</div>`;
      } else {
        let itemsHtml = "";
        cart.forEach((item) => {
          const itemTotal = item.price * item.quantity;
          total += itemTotal;
          // Simple icon mapping based on name
          let iconEmoji = "📦";
          if (item.name.includes("Aether")) iconEmoji = "🎧";
          else if (item.name.includes("Luminar")) iconEmoji = "🕶️";
          else if (item.name.includes("Orbtron")) iconEmoji = "⌚";

          itemsHtml += `
              <div class="cart-item" data-id="${item.id}">
                <div class="cart-item-img">${iconEmoji}</div>
                <div class="cart-item-info">
                  <div class="cart-item-name">${escapeHtml(item.name)}</div>
                  <div class="cart-item-price">$${item.price}</div>
                  <div class="cart-item-quantity">
                    <button class="qty-btn dec-qty" data-id="${item.id}">−</button>
                    <span class="cart-item-qty">${item.quantity}</span>
                    <button class="qty-btn inc-qty" data-id="${item.id}">+</button>
                    <button class="remove-item" data-id="${item.id}" title="Remove">🗑️</button>
                  </div>
                </div>
              </div>
            `;
        });
        cartItemsContainer.innerHTML = itemsHtml;

        // Attach event listeners for dynamically created buttons
        document.querySelectorAll(".dec-qty").forEach((btn) => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const id = parseInt(btn.getAttribute("data-id"));
            const item = cart.find((i) => i.id === id);
            if (item) updateQuantity(id, item.quantity - 1);
          });
        });
        document.querySelectorAll(".inc-qty").forEach((btn) => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const id = parseInt(btn.getAttribute("data-id"));
            const item = cart.find((i) => i.id === id);
            if (item) updateQuantity(id, item.quantity + 1);
          });
        });
        document.querySelectorAll(".remove-item").forEach((btn) => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const id = parseInt(btn.getAttribute("data-id"));
            removeItem(id);
          });
        });
      }
    }
    cartTotalPriceSpan.textContent = `$${total.toFixed(2)}`;
  }

  // simple escape for XSS safety
  function escapeHtml(str) {
    return str.replace(/[&<>]/g, function (m) {
      if (m === "&") return "&amp;";
      if (m === "<") return "&lt;";
      if (m === ">") return "&gt;";
      return m;
    });
  }

  // ---------- CART SIDEBAR TOGGLE ----------
  function openCart() {
    cartSidebar.classList.add("open");
  }
  function closeCart() {
    cartSidebar.classList.remove("open");
  }

  // ---------- THEME TOGGLE ----------
  const themeToggleBtn = document.getElementById("themeToggleBtn");
  const toggleIconSpan = document.getElementById("toggleIcon");
  const toggleTextSpan = document.getElementById("toggleText");
  const storedTheme = localStorage.getItem("theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  let currentTheme = "light";
  if (storedTheme) currentTheme = storedTheme;
  else if (prefersDark) currentTheme = "dark";

  function applyTheme(theme) {
    if (theme === "dark") {
      document.body.classList.add("dark");
      if (toggleIconSpan) toggleIconSpan.textContent = "☀️";
      if (toggleTextSpan) toggleTextSpan.textContent = "Light mode";
    } else {
      document.body.classList.remove("dark");
      if (toggleIconSpan) toggleIconSpan.textContent = "🌙";
      if (toggleTextSpan) toggleTextSpan.textContent = "Dark mode";
    }
    localStorage.setItem("theme", theme);
    currentTheme = theme;
  }
  applyTheme(currentTheme);
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const newTheme = currentTheme === "light" ? "dark" : "light";
      applyTheme(newTheme);
    });
  }

  // ---------- ADD TO CART BUTTONS (product grid) ----------
  const addButtons = document.querySelectorAll(".add-to-cart");
  addButtons.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = parseInt(btn.getAttribute("data-id"));
      const name = btn.getAttribute("data-name");
      const price = parseInt(btn.getAttribute("data-price"));
      addToCart(id, name, price);

      // micro interaction: scale effect
      btn.style.transform = "scale(0.96)";
      setTimeout(() => {
        btn.style.transform = "";
      }, 150);
    });
  });

  // ---------- CART EVENT LISTENERS ----------
  openCartBtn.addEventListener("click", openCart);
  closeCartBtn.addEventListener("click", closeCart);
  // close when clicking overlay background? optional but not needed, but clicking outside could be nice
  cartSidebar.addEventListener("click", (e) => {
    if (e.target === cartSidebar) closeCart();
  });

  // Checkout simulation
  const checkoutBtn = document.getElementById("checkoutBtn");
  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", () => {
      if (cart.length === 0) {
        showToast("Your cart is empty! Add some items first.", 1500);
        return;
      }
      const totalItems = cart.reduce((sum, i) => sum + i.quantity, 0);
      showToast(
        `🎉 Thank you! ${totalItems} item(s) purchased. Cart cleared.`,
        2500,
      );
      cart = [];
      saveCart();
      renderCart();
      closeCart();
    });
  }

  // Initial load of cart
  loadCart();

  // reduced motion preference
  const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (mediaQuery.matches) {
    const styleSheet = document.createElement("style");
    styleSheet.textContent = `.product-card { animation: none !important; opacity: 1 !important; }`;
    document.head.appendChild(styleSheet);
  }

  // additional: product-card click preview (optional)
  const cards = document.querySelectorAll(".product-card");
  cards.forEach((card) => {
    card.addEventListener("click", (e) => {
      if (e.target.closest(".add-to-cart")) return;
      const title = card.querySelector(".product-title")?.innerText;
      if (title) showToast(`🔍 ${title} — tap 'Add to cart'`, 1200);
    });
  });
})();
