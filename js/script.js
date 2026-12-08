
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

        const filterButtons = categoryFilters.querySelectorAll(
            "[data-filter]"
        );

        const productCards = productsGrid.querySelectorAll(
            ".product-card"
        );

        function filterProducts(category) {

            productCards.forEach(card => {

                const productCategory = card.dataset.category;

                const shouldShow =
                    category === "todos" ||
                    productCategory === category;

                card.hidden = !shouldShow;

            });

            filterButtons.forEach(button => {

                const isActive = button.dataset.filter === category;

                button.classList.toggle("active", isActive);

                button.setAttribute(
                    "aria-pressed",
                    String(isActive)
                );

            });

        }

        filterButtons.forEach(button => {

            button.addEventListener("click", () => {

                const selectedCategory = button.dataset.filter;
                filterProducts(selectedCategory);

                productsGrid.scrollIntoView({
                    behavior: prefersReducedMotion ? "auto" : "smooth",
                    block: "start"
                });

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

        // Seleccionar todos al iniciar.
        filterProducts("todos");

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
   12. APERTURA Y CIERRE DEL CARRITO
===================================================== */

const cartToggle = document.getElementById("cartToggle");
const cartPanel = document.getElementById("cartPanel");
const cartClose = document.getElementById("cartClose");
const cartOverlay = document.getElementById("cartOverlay");

function openCart() {
    cartPanel.classList.add("open");
    cartOverlay.classList.add("open");

    cartPanel.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
}

function closeCart() {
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
        if (event.key === "Escape") {
            closeCart();
        }
    });

}

/* =====================================================
   13. SELECCIÓN DE PRECIOS Y PRESENTACIONES
===================================================== */

const productCards = document.querySelectorAll(
    "#productsGrid .product-card"
);

productCards.forEach(card => {

    const productName = card.querySelector("h3")?.textContent.trim();
    const priceContainer = card.querySelector(".product-prices");

    if (!productName || !priceContainer) return;

    const originalPrices = priceContainer.querySelectorAll("span");

    originalPrices.forEach((priceElement, index) => {

        const originalText = priceElement.textContent.trim();

        const priceButton = document.createElement("button");

        priceButton.type = "button";
        priceButton.className = "price-option";

        priceButton.textContent = `Presentación ${index + 1} · ${originalText}`;

        priceButton.dataset.product = productName;
        priceButton.dataset.price = originalText.replace(/\D/g, "");

        priceButton.setAttribute("aria-pressed", "false");

        priceButton.addEventListener("click", () => {

            // Solo una presentación seleccionada por producto.
            priceContainer.querySelectorAll(".price-option").forEach(option => {
                option.classList.remove("selected");
                option.setAttribute("aria-pressed", "false");
            });

            priceButton.classList.add("selected");
            priceButton.setAttribute("aria-pressed", "true");

            console.log(
                "Producto:", productName,
                "Precio:", priceButton.dataset.price
            );

        });

        priceElement.replaceWith(priceButton);

    });

});

    /* =====================================================
       14. MENSAJE DE INICIO
    ===================================================== */

    console.log(
        "%cPanadería La Fina",
        "font-size: 20px; font-weight: bold; color: #a87950;"
    );

    console.log(
        "Sitio web iniciado correctamente."
    );

});

