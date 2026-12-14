
"use strict";

/* =========================================================
   PANADERÍA LA FINA
   JavaScript principal
   Adaptable a PC, tablets y celulares
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================================
       1. ELEMENTOS PRINCIPALES
    ===================================================== */

    const body = document.body;

    const menuToggle = document.getElementById("menuToggle");
    const navigation = document.getElementById("navigation");

    const categoryFilters = document.getElementById("categoryFilters");
    const productsGrid = document.getElementById("productsGrid");
    const featuredSection = document.getElementById("featuredSection");
    const featuredProductsGrid = document.getElementById("featuredProductsGrid");
    const seasonalPromotionsSection = document.getElementById("seasonalPromotionsSection");
    const promotionsGrid = document.getElementById("promotionsGrid");
    const reviewsGrid = document.getElementById("reviewsGrid");
    const reviewForm = document.getElementById("reviewForm");
    const reviewFormMessage = document.getElementById("reviewFormMessage");
    let updateCategoryFilters = null;
    let publicSupabaseClient = null;

    const backToTop = document.getElementById("backToTop");
    const currentYear = document.getElementById("currentYear");

    const prefersReducedMotion = window.matchMedia
        ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
        : false;


    /* =====================================================
       2. AÑO AUTOMÁTICO DEL FOOTER
    ===================================================== */

    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }


    /* =====================================================
       3. MENÚ RESPONSIVO
    ===================================================== */

    function closeMenu() {
        if (!menuToggle || !navigation) return;

        navigation.classList.remove("open");

        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Abrir menú");

        menuToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
    }

    function openMenu() {
        if (!menuToggle || !navigation) return;

        navigation.classList.add("open");

        menuToggle.setAttribute("aria-expanded", "true");
        menuToggle.setAttribute("aria-label", "Cerrar menú");

        menuToggle.innerHTML = '<i class="fa-solid fa-xmark"></i>';
    }

    if (menuToggle && navigation) {

        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Abrir menú");

        menuToggle.addEventListener("click", () => {

            const isOpen = navigation.classList.contains("open");

            if (isOpen) {
                closeMenu();
            } else {
                openMenu();
            }

        });

        // Cerrar al seleccionar un enlace del menú.
        navigation.querySelectorAll("a").forEach(link => {

            link.addEventListener("click", () => {
                closeMenu();
            });

        });

        // Cerrar cuando se toca fuera del menú.
        document.addEventListener("click", event => {

            const clickedInsideMenu = navigation.contains(event.target);
            const clickedToggle = menuToggle.contains(event.target);

            if (!clickedInsideMenu && !clickedToggle) {
                closeMenu();
            }

        });

        // Cerrar con Escape.
        document.addEventListener("keydown", event => {

            if (event.key === "Escape") {
                closeMenu();
                menuToggle.focus();
            }

        });

        // Si se cambia a escritorio, cerrar el menú móvil.
        window.addEventListener("resize", () => {

            if (window.innerWidth > 760) {
                closeMenu();
            }

        });

    }


    /* =====================================================
       4. MODO CLARO Y OSCURO
    ===================================================== */

    function createThemeButton() {

        const navbar = document.querySelector(".navbar");

        if (!navbar) return null;

        // Evitar crear botones duplicados.
        let existingButton = document.getElementById("themeToggle");

        if (existingButton) return existingButton;

        const button = document.createElement("button");

        button.id = "themeToggle";
        button.className = "theme-toggle";

        button.type = "button";

        button.setAttribute("aria-label", "Cambiar tema");
        button.setAttribute("aria-pressed", "false");
        button.setAttribute("title", "Cambiar tema");

        button.innerHTML = '<i class="fa-solid fa-moon"></i>';

        if (menuToggle && menuToggle.parentElement === navbar) {
            navbar.insertBefore(button, menuToggle);
        } else {
            navbar.appendChild(button);
        }

        return button;
    }

    const themeToggle = createThemeButton();

/** @param {"light" | "dark"} theme */
    function applyTheme(theme) {

        const isDark = theme === "dark";

        body.classList.toggle("dark", isDark);

        if (themeToggle) {

            themeToggle.innerHTML = isDark
                ? '<i class="fa-solid fa-sun"></i>'
                : '<i class="fa-solid fa-moon"></i>';

            themeToggle.setAttribute(
                "aria-label",
                isDark ? "Activar modo claro" : "Activar modo oscuro"
            );

            themeToggle.setAttribute(
                "title",
                isDark ? "Activar modo claro" : "Activar modo oscuro"
            );

            themeToggle.setAttribute(
                "aria-pressed",
                String(isDark)
            );

        }

    }

    let savedTheme = null;

    try {
        savedTheme = localStorage.getItem("laFinaTheme");
    } catch (error) {
        console.warn("No se pudo recuperar el tema guardado.");
    }

    const systemPrefersDark = window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches;

    const initialTheme = savedTheme ||
        (systemPrefersDark ? "dark" : "light");

    applyTheme(initialTheme);

    if (themeToggle) {

        themeToggle.addEventListener("click", () => {

            const newTheme = body.classList.contains("dark")
                ? "light"
                : "dark";

            applyTheme(newTheme);

            try {
                localStorage.setItem("laFinaTheme", newTheme);
            } catch (error) {
                console.warn("No se pudo guardar la preferencia de tema.");
            }

        });

    }


    /* =====================================================
       5. FILTROS DE PRODUCTOS
    ===================================================== */

    if (categoryFilters && productsGrid) {

/** @param {string} category */
        function filterProducts(category) {

            productsGrid.querySelectorAll(".product-card").forEach(card => {

                const productCategory = card.dataset.category;

                const shouldShow =
                    category === "todos" ||
                    productCategory === category;

                card.hidden = !shouldShow;

            });

            categoryFilters.querySelectorAll("[data-filter]").forEach(button => {

                const isActive = button.dataset.filter === category;

                button.classList.toggle("active", isActive);

                button.setAttribute(
                    "aria-pressed",
                    String(isActive)
                );

            });

        }

        categoryFilters.addEventListener("click", event => {
            const button = event.target.closest("[data-filter]");
            if (!button) return;
            filterProducts(button.dataset.filter);
            productsGrid.scrollIntoView({
                behavior: prefersReducedMotion ? "auto" : "smooth",
                block: "start"
            });
        });

        // Los accesos del catálogo filtran la categoría y llevan a sus productos.
        document.querySelectorAll("[data-category-link]").forEach(link => {

            link.addEventListener("click", event => {

                event.preventDefault();
                filterProducts(link.dataset.categoryLink);
                history.replaceState(null, "", "#panes");

                productsGrid.scrollIntoView({
                    behavior: prefersReducedMotion ? "auto" : "smooth",
                    block: "start"
                });

            });

        });

        filterProducts("todos");

        updateCategoryFilters = categories => {
            const activeFilter = categoryFilters.querySelector("[data-filter].active")?.dataset.filter || "todos";
            categoryFilters.innerHTML = `
                <button class="filter-btn" data-filter="todos" aria-pressed="false">Todos</button>
                ${categories.map(category => `
                    <button class="filter-btn" data-filter="${escapeHTML(category.slug)}" aria-pressed="false">${escapeHTML(category.name)}</button>
                `).join("")}
            `;
            filterProducts(categories.some(category => category.slug === activeFilter) ? activeFilter : "todos");
        };

    }


    /* =====================================================
       6. BOTÓN VOLVER ARRIBA
    ===================================================== */

    function updateBackToTop() {

        if (!backToTop) return;

        const shouldShow = window.scrollY > 450;

        backToTop.classList.toggle("visible", shouldShow);

    }

    if (backToTop) {

        backToTop.addEventListener("click", () => {

            window.scrollTo({
                top: 0,
                behavior: prefersReducedMotion ? "auto" : "smooth"
            });

        });

        window.addEventListener(
            "scroll",
            updateBackToTop,
            { passive: true }
        );

        updateBackToTop();

    }


    /* =====================================================
       7. DESPLAZAMIENTO SUAVE DE LOS ENLACES
    ===================================================== */

    document.querySelectorAll('a[href^="#"]').forEach(link => {

        link.addEventListener("click", event => {

            // Estos enlaces ya tienen su propio comportamiento:
            // filtran una categoría y desplazan hasta el catálogo.
            if (link.hasAttribute("data-category-link")) return;

            const targetId = link.getAttribute("href");

            if (!targetId || targetId === "#") return;

            let target = null;

            try {
                target = document.querySelector(targetId);
            } catch (error) {
                return;
            }

            if (!target) return;

            event.preventDefault();

            target.scrollIntoView({
                behavior: prefersReducedMotion ? "auto" : "smooth",
                block: "start"
            });

        });

    });


    /* =====================================================
       8. ANIMACIONES AL APARECER EN PANTALLA
    ===================================================== */

    const animatedElements = document.querySelectorAll(
        ".feature-item, .product-card, .about-content, " +
        ".about-image, .special-banner, .contact-card"
    );

    if ("IntersectionObserver" in window && !prefersReducedMotion) {

        const observer = new IntersectionObserver((entries, obs) => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add("is-visible");

                    obs.unobserve(entry.target);

                }

            });

        }, {
            threshold: 0.12,
            rootMargin: "0px 0px -40px 0px"
        });

        animatedElements.forEach(element => {

            element.classList.add("reveal");

            observer.observe(element);

        });

    } else {

        animatedElements.forEach(element => {
            element.classList.add("is-visible");
        });

    }


    /* =====================================================
       9. NAVEGACIÓN ACTIVA SEGÚN LA SECCIÓN
    ===================================================== */

    const pageSections = document.querySelectorAll(
        "main section[id]"
    );

    const navigationLinks = document.querySelectorAll(
        '#navigation a[href^="#"]'
    );

    if ("IntersectionObserver" in window && pageSections.length) {

        const sectionObserver = new IntersectionObserver(entries => {

            entries.forEach(entry => {

                if (!entry.isIntersecting) return;

                const sectionId = entry.target.id;

                navigationLinks.forEach(link => {

                    const isCurrent =
                        link.getAttribute("href") === `#${sectionId}`;

                    link.classList.toggle("active", isCurrent);

                    if (isCurrent) {
                        link.setAttribute("aria-current", "location");
                    } else {
                        link.removeAttribute("aria-current");
                    }

                });

            });

        }, {
            rootMargin: "-35% 0px -55% 0px"
        });

        pageSections.forEach(section => {
            sectionObserver.observe(section);
        });

    }


    /* =====================================================
       10. IMÁGENES DE PRODUCTOS
    ===================================================== */

    document.querySelectorAll(".product-image img").forEach(img => {

        img.loading = "lazy";
        img.decoding = "async";

        img.addEventListener("error", () => {

            img.classList.add("image-error");

            img.alt = "Imagen del producto no disponible";

        });

    });


    /* =====================================================
       11. PREVENIR CLICS ACCIDENTALES EN BOTONES VACÍOS
    ===================================================== */

    document.querySelectorAll('a[href="#"]').forEach(link => {

        link.addEventListener("click", event => {
            event.preventDefault();
        });

    });


/* =====================================================
   12. CARRITO DE COMPRAS
===================================================== */

const cartToggle = document.getElementById("cartToggle");
const cartPanel = document.getElementById("cartPanel");
const cartClose = document.getElementById("cartClose");
const cartOverlay = document.getElementById("cartOverlay");

const cartItemsContainer = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");
const clearCartButton = document.getElementById("clearCartButton");
const clearCartDialog = document.getElementById("clearCartDialog");
const cancelClearCartButton = document.getElementById("cancelClearCartButton");
const confirmClearCartButton = document.getElementById("confirmClearCartButton");

const cartStorageKey = "la-fina-cart-v1";

function loadSavedCart() {
    try {
        const savedCart = JSON.parse(window.localStorage.getItem(cartStorageKey) || "[]");
        if (!Array.isArray(savedCart)) {
            console.warn("El carrito guardado no tenía un formato válido.");
            return [];
        }
        return savedCart
            .filter(item =>
                item &&
                typeof item.product === "string" &&
                Number.isSafeInteger(item.price) &&
                item.price > 0 &&
                typeof item.presentation === "string" &&
                Number.isSafeInteger(item.quantity) &&
                item.quantity > 0
            )
            .map(({ product, price, presentation, quantity }) => ({ product, price, presentation, quantity }));
    } catch (error) {
        console.warn("No se pudo recuperar el carrito guardado:", error.message);
        return [];
    }
}

function saveCart() {
    try {
        window.localStorage.setItem(cartStorageKey, JSON.stringify(cart));
    } catch (error) {
        console.warn("No se pudo guardar el carrito en este dispositivo:", error.message);
    }
}

let cart = loadSavedCart();

/** @param {number} value */
function formatCOP(value) {
    return new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP",
        maximumFractionDigits: 0
    }).format(value);
}

function openCart() {
    if (!cartPanel || !cartOverlay) return;

    cartPanel.classList.add("open");
    cartOverlay.classList.add("open");
    cartPanel.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
}

function closeCart() {
    if (!cartPanel || !cartOverlay) return;

    cartPanel.classList.remove("open");
    cartOverlay.classList.remove("open");
    cartPanel.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
}

if (cartToggle && cartPanel && cartClose && cartOverlay) {
    cartToggle.addEventListener("click", openCart);
    cartClose.addEventListener("click", closeCart);
    cartOverlay.addEventListener("click", closeCart);

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") closeCart();
    });
}

/* Añadir un producto */

/**
 * @param {string} product
 * @param {number} price
 * @param {string} presentation
 */
function addToCart(product, price, presentation) {
    const existingItem = cart.find(item =>
        item.product === product &&
        item.price === price &&
        item.presentation === presentation
    );

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            product,
            price,
            presentation,
            quantity: 1
        });
    }

    renderCart();
}

/* Dibujar el contenido del carrito */

function renderCart() {
    if (!cartItemsContainer) return;

    saveCart();

    if (clearCartButton) {
        clearCartButton.hidden = cart.length === 0;
        clearCartButton.disabled = cart.length === 0;
    }

    const totalQuantity = cart.reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    const totalPrice = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    if (cartCount) {
        cartCount.textContent = totalQuantity;
    }

    if (cartTotal) {
        cartTotal.textContent = formatCOP(totalPrice);
    }

    // Estado del carrito vacío.
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="cart-empty">
                <i class="fa-solid fa-basket-shopping"></i>
                <h3>Tu carrito está vacío</h3>
                <p>¡Agrega tus panes favoritos!</p>
            </div>
        `;
        return;
    }

    // Mostrar productos y sus subtotales.
    cartItemsContainer.innerHTML = cart.map((item, index) => {
        const subtotal = item.price * item.quantity;

        return `
            <article class="cart-item">
                <div class="cart-item-info">
                    <h3>${escapeHTML(item.product)}</h3>
                    <p>${escapeHTML(item.presentation)}</p>

                    <span class="cart-unit-price">
                        Precio unitario: ${formatCOP(item.price)}
                    </span>

                    <strong class="cart-item-subtotal">
                        Subtotal: ${formatCOP(subtotal)}
                    </strong>
                </div>

                <div class="cart-item-controls">
                    <button type="button"
                        data-action="decrease"
                        data-index="${index}"
                        aria-label="Disminuir cantidad">−</button>

                    <span>${item.quantity}</span>

                    <button type="button"
                        data-action="increase"
                        data-index="${index}"
                        aria-label="Aumentar cantidad">+</button>

                    <button type="button"
                        class="cart-remove"
                        data-action="remove"
                        data-index="${index}"
                        aria-label="Eliminar producto">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            </article>
        `;
    }).join("");
}

if (clearCartButton) {
    clearCartButton.addEventListener("click", () => {
        if (!cart.length || !clearCartDialog) return;
        clearCartDialog.showModal();
    });
}

if (clearCartDialog && cancelClearCartButton) {
    cancelClearCartButton.addEventListener("click", () => clearCartDialog.close());
}

if (clearCartDialog && confirmClearCartButton) {
    confirmClearCartButton.addEventListener("click", () => {
        if (!cart.length) {
            clearCartDialog.close();
            return;
        }
        cart = [];
        clearCartDialog.close();
        renderCart();
        cartClose?.focus();
    });
}

/* Evitar insertar texto como HTML */

/** @param {string} value */
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

/* Controles de cantidad y eliminación */

if (cartItemsContainer) {
    cartItemsContainer.addEventListener("click", event => {
        const button = event.target.closest("[data-action]");
        if (!button) return;

        const index = Number(button.dataset.index);
        const action = button.dataset.action;
        const item = cart[index];

        if (!item) return;

        if (action === "increase") {
            item.quantity++;
        }

        if (action === "decrease") {
            item.quantity--;

            if (item.quantity <= 0) {
                cart.splice(index, 1);
            }
        }

        if (action === "remove") {
            cart.splice(index, 1);
        }

        renderCart();
    });
}

/* =====================================================
   13. PRODUCTOS Y PRESENTACIONES
===================================================== */

// Determinar el tamaño según el precio.
function getSizeLabel(price) {
    if (price === 500) return "Pequeño";
    if (price <= 3000) return "Mediano";
    return "Grande";
}

function prepareStaticPriceButtons() {
    document.querySelectorAll("#productsGrid .product-prices span").forEach(priceElement => {
        const originalText = priceElement.textContent.trim();
        const price = Number(originalText.replace(/\D/g, ""));
        if (!price) return;

        let presentation = getSizeLabel(price);
        if (/con queso salado/i.test(originalText)) {
            presentation = `Con queso salado · ${presentation}`;
        }

        const priceButton = document.createElement("button");
        priceButton.type = "button";
        priceButton.className = "price-option";
        priceButton.dataset.price = String(price);
        priceButton.dataset.presentation = presentation;
        priceButton.textContent = `${presentation} · ${formatCOP(price)}`;
        priceElement.replaceWith(priceButton);
    });
}

prepareStaticPriceButtons();

[
    productsGrid,
    featuredProductsGrid,
    promotionsGrid
].filter(Boolean).forEach(grid => {
    grid.addEventListener("click", event => {
        const priceButton = event.target.closest(".price-option");
        if (!priceButton) return;

        const card = priceButton.closest(".product-card");
        const productName = card?.querySelector("h3")?.textContent.trim();
        const price = Number(priceButton.dataset.price);
        const presentation = priceButton.dataset.presentation || getSizeLabel(price);
        if (!productName || !Number.isInteger(price) || price <= 0) return;

        addToCart(productName, price, presentation);
        priceButton.classList.add("selected");
        setTimeout(() => priceButton.classList.remove("selected"), 500);
    });
});

function renderStoreProductCard(product, categoryLabels, badge) {
    let imageUrl = "";
    try {
        const parsedImageUrl = new URL(product.image_url);
        if (["http:", "https:"].includes(parsedImageUrl.protocol)) {
            imageUrl = parsedImageUrl.href;
        }
    } catch {
        imageUrl = "";
    }

    const available = product.is_available !== false && product.is_active !== false;
    const prices = Array.isArray(product.prices) ? product.prices : [];
    const labels = Array.isArray(product.price_labels) ? product.price_labels : [];
    const priceButtons = prices
        .map((price, index) => {
            if (!Number.isInteger(price) || price <= 0) return "";
            const basePresentation = getSizeLabel(price);
            const presentation = labels[index]
                ? `${labels[index]} · ${basePresentation}`
                : basePresentation;
            return `<button type="button" class="price-option" data-price="${price}" data-presentation="${escapeHTML(presentation)}" ${available ? "" : "disabled"}>${escapeHTML(presentation)} · ${formatCOP(price)}</button>`;
        }).join("");
    const categoryLabel = product.category
        ? categoryLabels[product.category] || product.category
        : "Edición limitada";
    const categoryAttribute = product.category ? `data-category="${escapeHTML(product.category)}"` : "";

    return `<article class="product-card is-visible${available ? "" : " is-sold-out"}" ${categoryAttribute}>
        <div class="product-image">
            ${imageUrl ? `<img src="${escapeHTML(imageUrl)}" alt="${escapeHTML(product.name)}" loading="lazy" decoding="async">` : ""}
            <span class="product-tag">${escapeHTML(categoryLabel)}</span>
            ${badge ? `<span class="product-special-badge">${escapeHTML(badge)}</span>` : ""}
            ${available ? "" : `<span class="product-stock-badge">Agotado</span>`}
        </div>
        <div class="product-info">
            <h3>${escapeHTML(product.name)}</h3>
            <p>${escapeHTML(product.description)}</p>
            <div class="product-prices">${priceButtons}</div>
        </div>
    </article>`;
}

function renderSupabaseProducts(products, categories) {
    const categoryLabels = Object.fromEntries(categories.map(category => [category.slug, category.name]));

    productsGrid.innerHTML = products.map(product =>
        renderStoreProductCard(product, categoryLabels, "")
    ).join("");

    const featuredProducts = products.filter(product =>
        product.is_featured && product.is_available !== false
    );
    if (featuredProductsGrid && featuredSection) {
        featuredProductsGrid.innerHTML = featuredProducts.map(product =>
            renderStoreProductCard(product, categoryLabels, "Recomendado")
        ).join("");
        featuredSection.hidden = featuredProducts.length === 0;
    }

    if (categoryFilters) {
        const activeFilter = categoryFilters.querySelector("[data-filter].active")?.dataset.filter || "todos";
        productsGrid.querySelectorAll(".product-card").forEach(card => {
            card.hidden = activeFilter !== "todos" && card.dataset.category !== activeFilter;
        });
    }
}

function renderPublicReviews(reviews) {
    if (!reviewsGrid) return;
    reviewsGrid.innerHTML = reviews.length
        ? reviews.map(review => {
            const stars = Array.from({ length: 5 }, (_, index) =>
                `<i class="fa-solid fa-star${index < review.rating ? "" : " is-empty"}" aria-hidden="true"></i>`
            ).join("");
            const name = review.is_anonymous ? "Cliente anónimo" : review.display_name;
            return `<article class="review-card">
                <div class="review-stars" aria-label="${review.rating} de 5 estrellas">${stars}</div>
                <blockquote>${escapeHTML(review.review_text)}</blockquote>
                <p class="review-author">${escapeHTML(name)}</p>
            </article>`;
        }).join("")
        : `<p class="reviews-empty">Aún no hay reseñas publicadas.</p>`;
}

async function loadManagedContent() {
    const config = window.LA_FINA_SUPABASE_CONFIG;
    if (!window.supabase || !config?.url || !config?.anonKey) return;

    const client = window.supabase.createClient(config.url, config.anonKey);
    publicSupabaseClient = client;
    const [contentResult, categoriesResult, productsResult, promotionsResult, reviewsResult] = await Promise.all([
        client.from("site_content").select("key,value"),
        client.from("store_categories").select("slug,name").order("name"),
        client.from("store_products")
            .select("name,description,category,image_url,prices,price_labels,display_order,is_available,is_featured,created_at")
            .order("display_order", { ascending: true })
            .order("created_at", { ascending: true }),
        client.from("store_promotions")
            .select("name,description,image_url,prices,price_labels,is_active,created_at")
            .eq("is_active", true)
            .order("created_at", { ascending: false }),
        client.from("store_reviews")
            .select("display_name,is_anonymous,rating,review_text,created_at")
            .eq("is_approved", true)
            .order("created_at", { ascending: false })
    ]);

    if (contentResult.error) {
        console.warn("No se pudieron cargar los textos administrables:", contentResult.error.message);
    } else {
        contentResult.data.forEach(({ key, value }) => {
            document.querySelectorAll(`[data-content-key="${CSS.escape(key)}"]`).forEach(element => {
                element.textContent = value;
            });
        });
        const phoneLink = document.querySelector('[data-content-key="business_phone"]');
        const phoneDigits = phoneLink?.textContent.replace(/\D/g, "");
        if (phoneDigits) {
            phoneLink.href = `tel:+${phoneDigits.startsWith("57") ? phoneDigits : `57${phoneDigits}`}`;
        }
    }

    if (categoriesResult.error) {
        console.warn("No se pudieron cargar las categorías:", categoriesResult.error.message);
    } else if (updateCategoryFilters && categoriesResult.data.length) {
        updateCategoryFilters(categoriesResult.data);
    }

    if (productsResult.error) {
        console.warn("No se pudo cargar el catálogo de Supabase:", productsResult.error.message);
    } else if (productsResult.data.length) {
        renderSupabaseProducts(productsResult.data, categoriesResult.data || []);
    }

    if (promotionsResult.error) {
        console.warn("No se pudieron cargar las promociones:", promotionsResult.error.message);
    } else if (promotionsGrid && seasonalPromotionsSection) {
        promotionsGrid.innerHTML = promotionsResult.data.map(promotion =>
            renderStoreProductCard(promotion, {}, "Por tiempo limitado")
        ).join("");
        seasonalPromotionsSection.hidden = promotionsResult.data.length === 0;
    }

    if (reviewsResult.error) {
        console.warn("No se pudieron cargar las reseñas:", reviewsResult.error.message);
    } else {
        renderPublicReviews(reviewsResult.data);
    }
}

if (reviewForm) {
    const reviewNameInput = document.getElementById("reviewName");
    const anonymousCheckbox = document.getElementById("reviewAnonymous");
    const reviewTextInput = document.getElementById("reviewText");
    const submitReviewButton = document.getElementById("submitReviewButton");
    let isSubmittingReview = false;

    const prohibitedReviewPatterns = [
        /\bhijue\s*put[ao]s?\b/,
        /\bhijo\s+de\s+put[ao]s?\b/,
        /\bmal\s*parid[oa]s?\b/,
        /\bmal\s*pario\b/,
        /\bh\s*p\b/,
        /\bh\s*d\s*p\b/,
        /\bput[ao]s?\b/,
        /\b(?:gonorrea|maric[ao]s?|idiot[ao]s?|imbecil(?:es)?|estupid[oa]s?|pendej[oa]s?|babos[oa]s?|bobot[ao]s?|malnacid[oa]s?|mierd[ae]|care\s*chimba|care\s*verga|verga|fuck(?:er)?|shit)\b/
    ];

    function reviewContainsProfanity(text) {
        const normalizedText = text.normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .replace(/[013457]/g, character => ({
                "0": "o",
                "1": "i",
                "3": "e",
                "4": "a",
                "5": "s",
                "7": "t"
            })[character])
            .replace(/[^\p{L}\p{N}]+/gu, " ")
            .replace(/(.)\1{2,}/g, "$1$1")
            .trim();
        return prohibitedReviewPatterns.some(pattern => pattern.test(normalizedText));
    }

    function updateReviewTextValidation() {
        const containsProfanity = reviewContainsProfanity(reviewTextInput.value);
        submitReviewButton.disabled = isSubmittingReview || containsProfanity;
        if (containsProfanity) {
            reviewFormMessage.textContent = "La reseña contiene palabras ofensivas. Cámbialas para poder enviarla.";
            reviewFormMessage.className = "review-form-message is-error";
        } else if (reviewFormMessage.textContent.startsWith("La reseña contiene palabras ofensivas.")) {
            reviewFormMessage.textContent = "";
            reviewFormMessage.className = "review-form-message";
        }
        return !containsProfanity;
    }

    reviewNameInput.required = true;
    reviewTextInput.addEventListener("input", updateReviewTextValidation);
    anonymousCheckbox.addEventListener("change", () => {
        reviewNameInput.disabled = anonymousCheckbox.checked;
        reviewNameInput.required = !anonymousCheckbox.checked;
        if (anonymousCheckbox.checked) reviewNameInput.value = "";
    });

    reviewForm.addEventListener("submit", async event => {
        event.preventDefault();
        if (!updateReviewTextValidation()) return;
        if (!publicSupabaseClient) {
            reviewFormMessage.textContent = "No se pudo conectar con el sistema de reseñas. Inténtalo más tarde.";
            reviewFormMessage.className = "review-form-message is-error";
            return;
        }

        const isAnonymous = anonymousCheckbox.checked;
        const displayName = reviewNameInput.value.trim();
        if (!isAnonymous && !displayName) {
            reviewFormMessage.textContent = "Escribe tu nombre o selecciona publicar de manera anónima.";
            reviewFormMessage.className = "review-form-message is-error";
            return;
        }

        isSubmittingReview = true;
        updateReviewTextValidation();
        let error;
        try {
            ({ error } = await publicSupabaseClient.from("store_reviews").insert({
                display_name: isAnonymous ? null : displayName,
                is_anonymous: isAnonymous,
                rating: Number(document.getElementById("reviewRating").value),
                review_text: document.getElementById("reviewText").value.trim()
            }));
        } catch (requestError) {
            error = requestError;
        } finally {
            isSubmittingReview = false;
            updateReviewTextValidation();
        }

        if (error) {
            reviewFormMessage.textContent = `No se pudo enviar la reseña: ${error.message || "error de conexión"}`;
            reviewFormMessage.className = "review-form-message is-error";
            return;
        }

        reviewForm.reset();
        reviewNameInput.disabled = false;
        reviewNameInput.required = true;
        updateReviewTextValidation();
        reviewFormMessage.textContent = "¡Gracias! Tu reseña quedó pendiente de aprobación antes de publicarse.";
        reviewFormMessage.className = "review-form-message is-success";
    });
}

loadManagedContent().catch(error => {
    console.warn("No se pudo sincronizar el contenido administrable:", error.message);
});


/* Dibujar carrito vacío al iniciar */

renderCart();

/* =====================================================
   13. ENVIAR PEDIDO POR WHATSAPP
===================================================== */

const checkoutButton = document.getElementById("checkoutButton");

if (checkoutButton) {
    checkoutButton.addEventListener("click", () => {

        if (cart.length === 0) {
            alert("Tu carrito está vacío. Añade productos primero.");
            return;
        }

        const phone = "573147172313";

        const messageLines = [
            "*PANADERIA LA FINA*",
            "",
            "Hola, quiero realizar el siguiente pedido.",
            "",
            "*DETALLE DEL PEDIDO*",
            ""
        ];

        cart.forEach((item, index) => {

            const subtotal = item.price * item.quantity;

            messageLines.push(
                `*${index + 1}. ${item.product}*`,
                `Presentacion: ${item.presentation}`,
                `Cantidad: ${item.quantity}`,
                `Precio unitario: ${formatCOP(item.price)}`,
                `Subtotal: ${formatCOP(subtotal)}`,
                ""
            );
        });

        const total = cart.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
        );

        messageLines.push(
            "------------------------------",
            "*TOTAL DEL PEDIDO*",
            `*${formatCOP(total)}*`,
            "",
            "Quedo pendiente de la confirmacion de mi pedido.",
            "Muchas gracias."
        );

        // Codificar cada linea por separado
        const message = messageLines.join("\n");
        const whatsappURL =
          
        `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

        window.open(whatsappURL, "_blank");
    });
}

/* =====================================================
   14. FUTURO SISTEMA DE DOMICILIOS
   ESTADO: DESACTIVADO
===================================================== */

/*

PENDIENTE PARA CUANDO SE HABILITE EL SERVICIO:

1. Solicitar nombre del cliente.
2. Solicitar dirección de entrega.
3. Solicitar barrio o sector.
4. Solicitar referencias para encontrar la dirección.
5. Calcular el costo del domicilio.
6. Añadir el costo al total del pedido.
7. Incluir todos los datos en el mensaje de WhatsApp.

IMPORTANTE:
No activar hasta que la panadería tenga
definidas las zonas de cobertura y tarifas.

*/

    /* =====================================================
       15. MENSAJE DE INICIO
    ===================================================== */

    console.log(
        "%cPanadería La Fina",
        "font-size: 20px; font-weight: bold; color: #a87950;"
    );

    console.log(
        "Sitio web iniciado correctamente."
    );

});