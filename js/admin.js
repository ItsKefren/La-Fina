"use strict";

document.addEventListener("DOMContentLoaded", () => {
    const config = window.LA_FINA_SUPABASE_CONFIG;
    const loginView = document.getElementById("loginView");
    const passwordRecoveryView = document.getElementById("passwordRecoveryView");
    const dashboardView = document.getElementById("dashboardView");
    const loginForm = document.getElementById("loginForm");
    const passwordResetRequestForm = document.getElementById("passwordResetRequestForm");
    const passwordUpdateForm = document.getElementById("passwordUpdateForm");
    const loginMessage = document.getElementById("loginMessage");
    const passwordUpdateMessage = document.getElementById("passwordUpdateMessage");
    const productsMessage = document.getElementById("productsMessage");
    const categoriesMessage = document.getElementById("categoriesMessage");
    const promotionsMessage = document.getElementById("promotionsMessage");
    const reviewsMessage = document.getElementById("reviewsMessage");
    const contentMessage = document.getElementById("contentMessage");
    const productDialog = document.getElementById("productDialog");
    const productForm = document.getElementById("productForm");
    const productsTable = document.getElementById("productsTable");
    const categoriesTable = document.getElementById("categoriesTable");
    const promotionsTable = document.getElementById("promotionsTable");
    const promotionDialog = document.getElementById("promotionDialog");
    const promotionForm = document.getElementById("promotionForm");
    const reviewsTable = document.getElementById("reviewsTable");
    const reviewDialog = document.getElementById("reviewDialog");
    const reviewFormAdmin = document.getElementById("reviewFormAdmin");
    const categoryForm = document.getElementById("categoryForm");
    const contentFields = document.getElementById("contentFields");
    const contentForm = document.getElementById("contentForm");
    let categories = [];
    let products = [];
    let promotions = [];
    let reviews = [];
    const contentGroups = [
        {
            title: "Barra superior",
            fields: [
                ["top_message", "Mensaje de la barra superior", "Hecho con cariño, recién horneado para ti", "Aparece en la franja delgada de la parte más alta de la página."]
            ]
        },
        {
            title: "Portada",
            fields: [
                ["hero_eyebrow", "Frase pequeña sobre el título", "EL SABOR DE LO RECIÉN HORNEADO", "Es la etiqueta que aparece encima del título principal."],
                ["hero_title_accent", "Parte final resaltada del título", "algo delicioso.", "Cambia solo esta frase; “Un buen día comienza con” permanece fija."],
                ["hero_description", "Descripción de la portada", "En Panadería La Fina encontrarás ese sabor especial que convierte cualquier momento en algo delicioso.", "Es el párrafo que aparece debajo del título principal."],
                ["hero_note", "Nota con el icono de corazón", "Preparado con cariño para ti", "Aparece debajo de los botones de la portada."]
            ]
        },
        {
            title: "Beneficios",
            fields: [
                ["feature_variety_title", "Título del beneficio: variedad", "Variedad", "Encabezado del primer beneficio."],
                ["feature_variety_text", "Texto del beneficio: variedad", "Productos para todos los gustos.", "Descripción que aparece debajo de “Variedad”."],
                ["feature_tradition_title", "Título del beneficio: tradición", "Tradición", "Encabezado del segundo beneficio."],
                ["feature_tradition_text", "Texto del beneficio: tradición", "El sabor que siempre provoca volver.", "Descripción que aparece debajo de “Tradición”."],
                ["feature_prices_title", "Título del beneficio: precios", "Buenos precios", "Encabezado del tercer beneficio."],
                ["feature_prices_text", "Texto del beneficio: precios", "Delicias para diferentes presupuestos.", "Descripción que aparece debajo de “Buenos precios”."]
            ]
        },
        {
            title: "Catálogo",
            fields: [
                ["catalog_title_accent", "Parte final resaltada del título", "del horno", "Cambia solo “del horno”; “Delicias que salen” permanece fija."],
                ["catalog_description", "Descripción del catálogo", "Explora nuestra variedad de panes y productos. ¡Seguro encontrarás tu favorito!", "Aparece debajo del título del catálogo."]
            ]
        },
        {
            title: "Antojo especial",
            fields: [
                ["special_title_accent", "Parte final resaltada del título", "grandes sabores.", "Cambia solo esta frase; “Pequeños momentos,” permanece fija."],
                ["special_description", "Descripción del antojo especial", "Encuentra ese pan o dulce que hace especial cualquier momento del día.", "Aparece debajo del título de esta sección."]
            ]
        },
        {
            title: "Bebidas",
            fields: [
                ["drinks_title_accent", "Palabra final resaltada del título", "beber", "Cambia solo “beber”; “Algo delicioso para” permanece fijo."],
                ["drinks_description", "Descripción de bebidas", "Estamos preparando esta sección para ofrecerte más opciones.", "Aparece debajo del título de la sección."],
                ["drinks_note", "Mensaje de próximamente", "Próximamente encontrarás aquí nuestras bebidas para acompañar tus productos favoritos.", "Aparece dentro del recuadro de bebidas."]
            ]
        },
        {
            title: "Nosotros",
            fields: [
                ["about_title_accent", "Parte final resaltada del título", "bien hecho.", "Cambia solo esta frase; “El gusto por lo” permanece fija."],
                ["about_description", "Descripción de la panadería", "En Panadería La Fina nos encanta compartir productos deliciosos para acompañar tus días. Queremos que encuentres variedad, buenos precios y ese sabor que siempre provoca volver.", "Es el párrafo principal de la sección “Conócenos”."],
                ["about_note", "Mensaje final de la sección", "Te esperamos para que descubras tus favoritos.", "Aparece debajo de la descripción principal."]
            ]
        },
        {
            title: "Contacto",
            fields: [
                ["contact_title_accent", "Parte final resaltada del título", "algo delicioso?", "Cambia solo esta frase; “¿Se te antojó” permanece fija."],
                ["contact_description", "Descripción de contacto", "Ven a conocer nuestra variedad de panes y productos. ¡Será un gusto atenderte!", "Aparece debajo del título de contacto."],
                ["business_address", "Dirección del local", "CL 1B CR 8 6 Martínez, Cereté", "Dirección que se muestra en la página. El enlace de Maps abre el perfil actual del negocio."],
                ["business_hours", "Horario de atención", "Lunes a sábado: 6:30 a. m. - 9:30 p. m.\nDomingos: 8:00 a. m. - 9:30 p. m.", "Usa una línea por cada horario; los saltos de línea se conservan."],
                ["business_phone", "Celular de contacto", "314 717 2313", "Los clientes podrán tocar el número para llamarte desde su celular."]
            ]
        }
    ];
    const contentDefinitions = contentGroups.flatMap(group => group.fields.map(([key, label, value, help]) => ({
        key, label, value, help
    })));
    function setMessage(element, message, type) {
        element.textContent = message;
        element.className = `notice${type ? ` ${type}` : ""}`;
    }

    function showPasswordRecovery() {
        passwordRecoveryMode = true;
        loginView.hidden = true;
        dashboardView.hidden = true;
        passwordRecoveryView.hidden = false;
    }

    if (!window.supabase || !config?.url || !config?.anonKey) {
        loginForm.hidden = true;
        setMessage(loginMessage, "Configura la URL y la clave pública de Supabase en js/supabase-config.js para habilitar el panel.", "error");
        return;
    }

    const client = window.supabase.createClient(config.url, config.anonKey);
    let passwordRecoveryMode = false;

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
        })[character]);
    }

    function formatCOP(value) {
        return new Intl.NumberFormat("es-CO", {
            style: "currency",
            currency: "COP",
            maximumFractionDigits: 0
        }).format(value);
    }

    function safeImageUrl(value) {
        try {
            const url = new URL(value);
            return ["http:", "https:"].includes(url.protocol) ? url.href : "";
        } catch {
            return "";
        }
    }

    function renderContentFields(values) {
        contentFields.innerHTML = contentGroups.map(group => `
            <fieldset class="content-group">
                <legend>${escapeHTML(group.title)}</legend>
                <div class="content-group-fields">
                    ${group.fields.map(([key, label, value, help]) => `
                        <div class="content-field">
                            <label for="content-${key}">${escapeHTML(label)}</label>
                            <textarea id="content-${key}" name="${key}" rows="2" maxlength="1000" required>${escapeHTML(values[key] ?? value)}</textarea>
                            <small class="muted">${escapeHTML(help)}</small>
                        </div>
                    `).join("")}
                </div>
            </fieldset>
        `).join("");
    }

    async function loadContent() {
        const defaults = contentDefinitions.map(({ key, label, value }) => ({ key, label, value }));
        const { error: seedError } = await client
            .from("site_content")
            .upsert(defaults, { onConflict: "key", ignoreDuplicates: true });
        if (seedError) throw seedError;

        const { data, error } = await client.from("site_content").select("key,value").order("key");
        if (error) throw error;
        const values = Object.fromEntries(data.map(row => [row.key, row.value]));
        renderContentFields(values);
    }

    function renderProducts(products) {
        productsTable.innerHTML = products.length
            ? products.map(product => {
                const image = safeImageUrl(product.image_url);
                const prices = Array.isArray(product.prices) ? product.prices : [];
                const categoryName = categories.find(category => category.slug === product.category)?.name || product.category;
                return `<tr>
                    <td>${product.display_order}</td>
                    <td><div class="product-cell">${image ? `<img src="${escapeHTML(image)}" alt="">` : `<span class="brand-icon"><i class="fa-solid fa-bread-slice"></i></span>`}
                        <span><strong>${escapeHTML(product.name)}</strong><small>${escapeHTML(product.description)}</small>
                            <small class="product-admin-flags">${product.is_available !== false ? "Disponible" : "Agotado"}${product.is_featured ? " · Recomendado" : ""}</small>
                        </span></div></td>
                    <td>${escapeHTML(categoryName)}</td>
                    <td>${prices.map(formatCOP).join(" · ")}</td>
                    <td><div class="row-actions">
                        <button class="button button-light" type="button" data-edit="${product.id}"><i class="fa-solid fa-pen"></i> Editar</button>
                        <button class="button button-danger" type="button" data-delete="${product.id}" aria-label="Eliminar ${escapeHTML(product.name)}"><i class="fa-solid fa-trash"></i></button>
                    </div></td>
                </tr>`;
            }).join("")
            : `<tr><td colspan="5">Aún no hay productos. Importa el catálogo actual o agrega un producto.</td></tr>`;
    }

    async function loadProducts() {
        const { data, error } = await client
            .from("store_products")
            .select("id,name,description,category,image_url,prices,price_labels,display_order,is_available,is_featured,created_at")
            .order("display_order", { ascending: true })
            .order("created_at", { ascending: true });
        if (error) {
            setMessage(productsMessage, `No se pudieron cargar los productos: ${error.message}`, "error");
            return;
        }
        products = data;
        renderProducts(data);
    }

    function renderPromotions() {
        promotionsTable.innerHTML = promotions.length
            ? promotions.map(promotion => {
                const image = safeImageUrl(promotion.image_url);
                const prices = Array.isArray(promotion.prices) ? promotion.prices : [];
                return `<tr>
                    <td><div class="product-cell">${image ? `<img src="${escapeHTML(image)}" alt="">` : `<span class="brand-icon"><i class="fa-solid fa-bullhorn"></i></span>`}
                        <span><strong>${escapeHTML(promotion.name)}</strong><small>${escapeHTML(promotion.description)}</small></span></div></td>
                    <td>${prices.map(formatCOP).join(" · ")}</td>
                    <td><span class="admin-status ${promotion.is_active ? "is-active" : "is-inactive"}">${promotion.is_active ? "Publicada" : "Oculta"}</span></td>
                    <td><div class="row-actions">
                        <button class="button button-light" type="button" data-edit-promotion="${promotion.id}"><i class="fa-solid fa-pen"></i> Editar</button>
                        <button class="button button-danger" type="button" data-delete-promotion="${promotion.id}" aria-label="Eliminar ${escapeHTML(promotion.name)}"><i class="fa-solid fa-trash"></i></button>
                    </div></td>
                </tr>`;
            }).join("")
            : `<tr><td colspan="4">Aún no hay promociones. Agrega un producto de temporada para mostrarlo aquí.</td></tr>`;
    }

    async function loadPromotions() {
        const { data, error } = await client
            .from("store_promotions")
            .select("id,name,description,image_url,prices,price_labels,is_active,created_at")
            .order("created_at", { ascending: false });
        if (error) {
            setMessage(promotionsMessage, `No se pudieron cargar las promociones: ${error.message}`, "error");
            return;
        }
        promotions = data;
        renderPromotions();
    }

    function renderReviews() {
        reviewsTable.innerHTML = reviews.length
            ? reviews.map(review => {
                const name = review.is_anonymous ? "Anónimo" : review.display_name;
                const stars = Array.from({ length: 5 }, (_, index) =>
                    `<i class="fa-solid fa-star${index < review.rating ? "" : " is-empty"}" aria-hidden="true"></i>`
                ).join("");
                return `<tr>
                    <td><strong>${escapeHTML(name)}</strong><small class="admin-date">${escapeHTML(new Date(review.created_at).toLocaleDateString("es-CO"))}</small></td>
                    <td><span class="admin-review-stars" aria-label="${review.rating} de 5 estrellas">${stars}</span></td>
                    <td class="admin-review-text">${escapeHTML(review.review_text)}</td>
                    <td><span class="admin-status ${review.is_approved ? "is-active" : "is-pending"}">${review.is_approved ? "Publicada" : "Pendiente"}</span></td>
                    <td><div class="row-actions">
                        <button class="button button-light" type="button" data-edit-review="${review.id}"><i class="fa-solid fa-pen"></i> Editar</button>
                        <button class="button button-primary" type="button" data-review-approval="${review.id}" data-approved="${!review.is_approved}">${review.is_approved ? "Ocultar" : "Aprobar"}</button>
                        <button class="button button-danger" type="button" data-delete-review="${review.id}" aria-label="Eliminar reseña de ${escapeHTML(name)}"><i class="fa-solid fa-trash"></i></button>
                    </div></td>
                </tr>`;
            }).join("")
            : `<tr><td colspan="5">Todavía no han llegado reseñas.</td></tr>`;
    }

    async function loadReviews() {
        const { data, error } = await client
            .from("store_reviews")
            .select("id,display_name,is_anonymous,rating,review_text,is_approved,created_at")
            .order("created_at", { ascending: false });
        if (error) {
            setMessage(reviewsMessage, `No se pudieron cargar las reseñas: ${error.message}`, "error");
            return;
        }
        reviews = data;
        renderReviews();
    }

    function renderCategories() {
        categoriesTable.innerHTML = categories.length
            ? categories.map(category => `<tr>
                <td>${escapeHTML(category.name)}</td>
                <td><code>${escapeHTML(category.slug)}</code></td>
                <td><div class="row-actions">
                    <button class="button button-light" type="button" data-edit-category="${escapeHTML(category.slug)}">
                        <i class="fa-solid fa-pen"></i> Editar
                    </button>
                    <button class="button button-danger" type="button" data-delete-category="${escapeHTML(category.slug)}" aria-label="Eliminar categoría ${escapeHTML(category.name)}">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div></td>
            </tr>`).join("")
            : `<tr><td colspan="3">Aún no hay categorías.</td></tr>`;

        const categorySelect = document.getElementById("productCategory");
        categorySelect.innerHTML = categories.length
            ? categories.map(category => `<option value="${escapeHTML(category.slug)}">${escapeHTML(category.name)}</option>`).join("")
            : `<option value="">Primero agrega una categoría</option>`;
    }

    async function loadCategories() {
        const { data, error } = await client
            .from("store_categories")
            .select("slug,name")
            .order("name");
        if (error) {
            setMessage(categoriesMessage, `No se pudieron cargar las categorías: ${error.message}`, "error");
            return;
        }
        categories = data;
        renderCategories();
    }

    async function showDashboard(session) {
        if (passwordRecoveryMode) return;
        if (!session) {
            dashboardView.hidden = true;
            passwordRecoveryView.hidden = true;
            loginView.hidden = false;
            return;
        }

        const { data: admin, error: adminError } = await client
            .from("admin_users")
            .select("user_id")
            .eq("user_id", session.user.id)
            .maybeSingle();

        if (adminError) {
            setMessage(loginMessage, "No se pudo verificar el permiso de administrador. Revisa las políticas de Supabase.", "error");
            return;
        }
        if (!admin) {
            await client.auth.signOut();
            setMessage(loginMessage, "Esta cuenta no tiene permisos de administrador.", "error");
            return;
        }

        loginView.hidden = true;
        dashboardView.hidden = false;
        await loadCategories();
        const [productsResult, promotionsResult, reviewsResult, contentResult] = await Promise.allSettled([
            loadProducts(),
            loadPromotions(),
            loadReviews(),
            loadContent()
        ]);
        if (productsResult.status === "rejected") {
            setMessage(productsMessage, `No se pudieron cargar los productos: ${productsResult.reason.message}`, "error");
        }
        if (promotionsResult.status === "rejected") {
            setMessage(promotionsMessage, `No se pudieron cargar las promociones: ${promotionsResult.reason.message}`, "error");
        }
        if (reviewsResult.status === "rejected") {
            setMessage(reviewsMessage, `No se pudieron cargar las reseñas: ${reviewsResult.reason.message}`, "error");
        }
        if (contentResult.status === "rejected") {
            setMessage(contentMessage, `No se pudieron cargar los textos: ${contentResult.reason.message}`, "error");
        }
    }

    loginForm.addEventListener("submit", async event => {
        event.preventDefault();
        const button = document.getElementById("loginButton");
        button.disabled = true;
        setMessage(loginMessage, "Ingresando…");
        const formData = new FormData(loginForm);
        const { data, error } = await client.auth.signInWithPassword({
            email: formData.get("email"),
            password: formData.get("password")
        });
        button.disabled = false;
        if (error) {
            setMessage(loginMessage, error.message, "error");
            return;
        }
        await showDashboard(data.session);
    });

    document.getElementById("forgotPasswordButton").addEventListener("click", () => {
        document.getElementById("resetEmail").value = document.getElementById("email").value;
        loginForm.hidden = true;
        document.getElementById("forgotPasswordButton").hidden = true;
        passwordResetRequestForm.hidden = false;
        setMessage(loginMessage, "");
    });

    document.getElementById("backToLoginButton").addEventListener("click", () => {
        passwordResetRequestForm.hidden = true;
        loginForm.hidden = false;
        document.getElementById("forgotPasswordButton").hidden = false;
        setMessage(loginMessage, "");
    });

    passwordResetRequestForm.addEventListener("submit", async event => {
        event.preventDefault();
        const button = document.getElementById("sendResetEmailButton");
        button.disabled = true;
        const email = document.getElementById("resetEmail").value.trim();
        const redirectTo = new URL("admin.html", window.location.href).toString();
        const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo });
        button.disabled = false;
        if (error) {
            setMessage(loginMessage, `No se pudo enviar el enlace: ${error.message}`, "error");
            return;
        }
        setMessage(loginMessage, "Si el correo está registrado, recibirás un enlace para cambiar la contraseña.", "success");
    });

    passwordUpdateForm.addEventListener("submit", async event => {
        event.preventDefault();
        const password = document.getElementById("newPassword").value;
        const confirmation = document.getElementById("confirmPassword").value;
        if (password !== confirmation) {
            setMessage(passwordUpdateMessage, "Las contraseñas no coinciden.", "error");
            return;
        }

        const button = document.getElementById("updatePasswordButton");
        button.disabled = true;
        const { data, error } = await client.auth.updateUser({ password });
        button.disabled = false;
        if (error) {
            setMessage(passwordUpdateMessage, `No se pudo cambiar la contraseña: ${error.message}`, "error");
            return;
        }

        passwordRecoveryMode = false;
        passwordRecoveryView.hidden = true;
        setMessage(loginMessage, "Contraseña actualizada. Ya puedes iniciar sesión.", "success");
        await client.auth.signOut();
        loginView.hidden = false;
        loginForm.hidden = false;
        document.getElementById("forgotPasswordButton").hidden = false;
        passwordResetRequestForm.hidden = true;
        document.getElementById("password").value = "";
        document.getElementById("email").value = data.user.email || "";
        document.getElementById("newPassword").value = "";
        document.getElementById("confirmPassword").value = "";
    });

    document.getElementById("logoutButton").addEventListener("click", async () => {
        const { error } = await client.auth.signOut();
        if (error) {
            setMessage(productsMessage, `No se pudo cerrar sesión: ${error.message}`, "error");
            return;
        }
        dashboardView.hidden = true;
        loginView.hidden = false;
    });

    client.auth.onAuthStateChange((event, session) => {
        if (event === "PASSWORD_RECOVERY") {
            showPasswordRecovery();
            return;
        }
        if (!session) {
            dashboardView.hidden = true;
            passwordRecoveryView.hidden = true;
            loginView.hidden = false;
        }
    });

    document.querySelectorAll(".tab").forEach(tab => {
        tab.addEventListener("click", () => {
            document.querySelectorAll(".tab").forEach(item => {
                const selected = item === tab;
                item.classList.toggle("active", selected);
                item.setAttribute("aria-selected", String(selected));
            });
            document.querySelectorAll(".panel").forEach(panel => {
                panel.hidden = panel.id !== tab.dataset.tab;
            });
        });
    });

    function slugifyCategoryName(name) {
        return name.normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");
    }

    function resetCategoryForm() {
        categoryForm.reset();
        document.getElementById("categorySlug").value = "";
        document.getElementById("cancelCategoryEdit").hidden = true;
        document.getElementById("saveCategoryButton").innerHTML =
            '<i class="fa-solid fa-plus"></i> Agregar categoría';
    }

    document.getElementById("cancelCategoryEdit").addEventListener("click", resetCategoryForm);

    categoryForm.addEventListener("submit", async event => {
        event.preventDefault();
        const name = document.getElementById("categoryName").value.trim();
        const categorySlugInput = document.getElementById("categorySlug");
        const slug = categorySlugInput.value || slugifyCategoryName(name);
        if (!slug) {
            setMessage(categoriesMessage, "Escribe un nombre válido para la categoría.", "error");
            return;
        }

        const saveButton = document.getElementById("saveCategoryButton");
        saveButton.disabled = true;
        const query = categorySlugInput.value
            ? client.from("store_categories").update({ name }).eq("slug", slug)
            : client.from("store_categories").insert({ slug, name });
        const { error } = await query;
        saveButton.disabled = false;
        if (error) {
            setMessage(categoriesMessage, `No se pudo guardar la categoría: ${error.message}`, "error");
            return;
        }

        setMessage(categoriesMessage, categorySlugInput.value ? "Categoría actualizada." : "Categoría agregada.", "success");
        resetCategoryForm();
        await loadCategories();
        await loadProducts();
    });

    categoriesTable.addEventListener("click", async event => {
        const editButton = event.target.closest("[data-edit-category]");
        const deleteButton = event.target.closest("[data-delete-category]");
        if (!editButton && !deleteButton) return;

        const slug = (editButton || deleteButton).dataset.editCategory ||
            (editButton || deleteButton).dataset.deleteCategory;
        const category = categories.find(item => item.slug === slug);
        if (!category) return;

        if (editButton) {
            document.getElementById("categorySlug").value = category.slug;
            document.getElementById("categoryName").value = category.name;
            document.getElementById("cancelCategoryEdit").hidden = false;
            document.getElementById("saveCategoryButton").innerHTML =
                '<i class="fa-solid fa-floppy-disk"></i> Guardar cambios';
            document.getElementById("categoryName").focus();
            return;
        }

        const { count, error: countError } = await client
            .from("store_products")
            .select("id", { count: "exact", head: true })
            .eq("category", category.slug);
        if (countError) {
            setMessage(categoriesMessage, `No se pudo comprobar si tiene productos: ${countError.message}`, "error");
            return;
        }
        if (count > 0) {
            setMessage(categoriesMessage, `No se puede borrar «${category.name}» porque tiene ${count} producto(s). Cambia esos productos a otra categoría primero.`, "error");
            return;
        }
        if (!window.confirm(`¿Eliminar la categoría «${category.name}»?`)) return;

        const { error } = await client
            .from("store_categories")
            .delete()
            .eq("slug", category.slug);
        if (error) {
            setMessage(categoriesMessage, `No se pudo eliminar la categoría: ${error.message}`, "error");
            return;
        }
        setMessage(categoriesMessage, "Categoría eliminada.", "success");
        await loadCategories();
    });

    function openPromotionForm(promotion) {
        promotionForm.reset();
        document.getElementById("promotionId").value = promotion?.id || "";
        document.getElementById("promotionName").value = promotion?.name || "";
        document.getElementById("promotionDescription").value = promotion?.description || "";
        document.getElementById("promotionPrices").value = promotion?.prices?.join(", ") || "";
        document.getElementById("promotionImage").value = promotion?.image_url || "";
        document.getElementById("promotionActive").checked = promotion ? promotion.is_active : true;
        document.getElementById("promotionDialogTitle").textContent = promotion ? "Editar promoción" : "Agregar promoción";
        document.getElementById("savePromotionButton").textContent = promotion ? "Guardar cambios" : "Guardar promoción";
        setMessage(document.getElementById("promotionFormMessage"), "");
        promotionDialog.showModal();
    }

    document.getElementById("newPromotionButton").addEventListener("click", () => openPromotionForm());
    document.getElementById("closePromotionDialog").addEventListener("click", () => promotionDialog.close());
    document.getElementById("cancelPromotion").addEventListener("click", () => promotionDialog.close());

    promotionForm.addEventListener("submit", async event => {
        event.preventDefault();
        const prices = document.getElementById("promotionPrices").value
            .split(",")
            .map(value => Number(value.trim().replace(/\D/g, "")))
            .filter(value => Number.isInteger(value) && value > 0);
        if (!prices.length) {
            setMessage(document.getElementById("promotionFormMessage"), "Ingresa al menos un precio mayor que cero.", "error");
            return;
        }

        const promotionId = document.getElementById("promotionId").value;
        const promotion = {
            name: document.getElementById("promotionName").value.trim(),
            description: document.getElementById("promotionDescription").value.trim(),
            prices,
            price_labels: [],
            image_url: document.getElementById("promotionImage").value.trim() || null,
            is_active: document.getElementById("promotionActive").checked
        };
        const saveButton = document.getElementById("savePromotionButton");
        saveButton.disabled = true;
        const query = promotionId
            ? client.from("store_promotions").update(promotion).eq("id", promotionId)
            : client.from("store_promotions").insert(promotion);
        const { error } = await query;
        saveButton.disabled = false;
        if (error) {
            setMessage(document.getElementById("promotionFormMessage"), `No se pudo guardar la promoción: ${error.message}`, "error");
            return;
        }

        promotionDialog.close();
        setMessage(promotionsMessage, promotionId ? "Promoción actualizada." : "Promoción agregada.", "success");
        await loadPromotions();
    });

    promotionsTable.addEventListener("click", async event => {
        const editButton = event.target.closest("[data-edit-promotion]");
        const deleteButton = event.target.closest("[data-delete-promotion]");
        if (editButton) {
            const promotion = promotions.find(item => item.id === editButton.dataset.editPromotion);
            if (promotion) openPromotionForm(promotion);
            return;
        }
        if (!deleteButton || !window.confirm("¿Eliminar esta promoción?")) return;

        const { error } = await client.from("store_promotions").delete().eq("id", deleteButton.dataset.deletePromotion);
        if (error) {
            setMessage(promotionsMessage, `No se pudo eliminar la promoción: ${error.message}`, "error");
            return;
        }
        setMessage(promotionsMessage, "Promoción eliminada.", "success");
        await loadPromotions();
    });

    function syncAdminReviewName() {
        const anonymous = document.getElementById("adminReviewAnonymous").checked;
        const nameInput = document.getElementById("adminReviewName");
        nameInput.disabled = anonymous;
        nameInput.required = !anonymous;
        if (anonymous) nameInput.value = "";
    }

    function openReviewForm(review) {
        document.getElementById("adminReviewId").value = review.id;
        document.getElementById("adminReviewName").value = review.display_name || "";
        document.getElementById("adminReviewAnonymous").checked = review.is_anonymous;
        document.getElementById("adminReviewRating").value = String(review.rating);
        document.getElementById("adminReviewText").value = review.review_text;
        document.getElementById("adminReviewApproved").checked = review.is_approved;
        syncAdminReviewName();
        setMessage(document.getElementById("reviewEditMessage"), "");
        reviewDialog.showModal();
    }

    document.getElementById("adminReviewAnonymous").addEventListener("change", syncAdminReviewName);
    document.getElementById("closeReviewDialog").addEventListener("click", () => reviewDialog.close());
    document.getElementById("cancelReviewEdit").addEventListener("click", () => reviewDialog.close());

    reviewFormAdmin.addEventListener("submit", async event => {
        event.preventDefault();
        const isAnonymous = document.getElementById("adminReviewAnonymous").checked;
        const displayName = document.getElementById("adminReviewName").value.trim();
        if (!isAnonymous && !displayName) {
            setMessage(document.getElementById("reviewEditMessage"), "Escribe un nombre o selecciona publicar anónimamente.", "error");
            return;
        }

        const saveButton = document.getElementById("saveReviewButton");
        saveButton.disabled = true;
        const { error } = await client.from("store_reviews")
            .update({
                display_name: isAnonymous ? null : displayName,
                is_anonymous: isAnonymous,
                rating: Number(document.getElementById("adminReviewRating").value),
                review_text: document.getElementById("adminReviewText").value.trim(),
                is_approved: document.getElementById("adminReviewApproved").checked
            })
            .eq("id", document.getElementById("adminReviewId").value);
        saveButton.disabled = false;
        if (error) {
            setMessage(document.getElementById("reviewEditMessage"), `No se pudo guardar la reseña: ${error.message}`, "error");
            return;
        }
        reviewDialog.close();
        setMessage(reviewsMessage, "Reseña actualizada.", "success");
        await loadReviews();
    });

    reviewsTable.addEventListener("click", async event => {
        const editButton = event.target.closest("[data-edit-review]");
        const approvalButton = event.target.closest("[data-review-approval]");
        const deleteButton = event.target.closest("[data-delete-review]");
        if (editButton) {
            const review = reviews.find(item => item.id === editButton.dataset.editReview);
            if (review) openReviewForm(review);
            return;
        }
        if (approvalButton) {
            const approved = approvalButton.dataset.approved === "true";
            const { error } = await client.from("store_reviews")
                .update({ is_approved: approved })
                .eq("id", approvalButton.dataset.reviewApproval);
            if (error) {
                setMessage(reviewsMessage, `No se pudo actualizar la reseña: ${error.message}`, "error");
                return;
            }
            setMessage(reviewsMessage, approved ? "Reseña aprobada y publicada." : "Reseña ocultada.", "success");
            await loadReviews();
            return;
        }
        if (!deleteButton || !window.confirm("¿Eliminar esta reseña definitivamente?")) return;

        const { error } = await client.from("store_reviews").delete().eq("id", deleteButton.dataset.deleteReview);
        if (error) {
            setMessage(reviewsMessage, `No se pudo eliminar la reseña: ${error.message}`, "error");
            return;
        }
        setMessage(reviewsMessage, "Reseña eliminada.", "success");
        await loadReviews();
    });

    function openProductForm(product) {
        if (!categories.length) {
            setMessage(productsMessage, "Agrega una categoría antes de crear productos.", "error");
            return;
        }
        productForm.reset();
        document.getElementById("productId").value = product?.id || "";
        document.getElementById("productName").value = product?.name || "";
        document.getElementById("productDescription").value = product?.description || "";
        document.getElementById("productCategory").value = product?.category || categories[0].slug;
        const positionInput = document.getElementById("productPosition");
        positionInput.max = String(products.length + (product ? 0 : 1));
        positionInput.value = String(product?.display_order || products.length + 1);
        document.getElementById("productPrices").value = product?.prices?.join(", ") || "";
        document.getElementById("productPriceLabels").value = JSON.stringify(product?.price_labels || []);
        document.getElementById("productImage").value = product?.image_url || "";
        document.getElementById("productAvailable").checked = product?.is_available !== false;
        document.getElementById("productFeatured").checked = product?.is_featured || false;
        document.getElementById("productDialogTitle").textContent = product ? "Editar producto" : "Agregar producto";
        setMessage(document.getElementById("productFormMessage"), "");
        productDialog.showModal();
    }

    document.getElementById("newProductButton").addEventListener("click", () => openProductForm());
    document.getElementById("closeProductDialog").addEventListener("click", () => productDialog.close());
    document.getElementById("cancelProduct").addEventListener("click", () => productDialog.close());

    productsTable.addEventListener("click", async event => {
        const editButton = event.target.closest("[data-edit]");
        const deleteButton = event.target.closest("[data-delete]");
        if (!editButton && !deleteButton) return;

        if (editButton) {
            const { data, error } = await client.from("store_products").select("*").eq("id", editButton.dataset.edit).single();
            if (error) {
                setMessage(productsMessage, `No se pudo abrir el producto: ${error.message}`, "error");
                return;
            }
            openProductForm(data);
        } else if (window.confirm("¿Eliminar este producto del catálogo?")) {
            const { error } = await client.rpc("delete_store_product", {
                p_product_id: deleteButton.dataset.delete
            });
            if (error) {
                setMessage(productsMessage, `No se pudo eliminar: ${error.message}`, "error");
                return;
            }
            setMessage(productsMessage, "Producto eliminado.", "success");
            await loadProducts();
        }
    });

    productForm.addEventListener("submit", async event => {
        event.preventDefault();
        const saveButton = document.getElementById("saveProductButton");
        const prices = document.getElementById("productPrices").value
            .split(",")
            .map(value => Number(value.trim().replace(/\D/g, "")))
            .filter(value => Number.isInteger(value) && value > 0);
        if (!prices.length) {
            setMessage(document.getElementById("productFormMessage"), "Ingresa al menos un precio mayor que cero.", "error");
            return;
        }

        const productId = document.getElementById("productId").value;
        const position = Number(document.getElementById("productPosition").value);
        const productCount = products.length + (productId ? 0 : 1);
        if (!Number.isInteger(position) || position < 1 || position > productCount) {
            setMessage(document.getElementById("productFormMessage"), `La posición debe estar entre 1 y ${productCount}.`, "error");
            return;
        }

        const product = {
            name: document.getElementById("productName").value.trim(),
            description: document.getElementById("productDescription").value.trim(),
            category: document.getElementById("productCategory").value,
            prices,
            price_labels: prices.map((_, index) => {
                const labels = JSON.parse(document.getElementById("productPriceLabels").value || "[]");
                return labels[index] || "";
            }),
            image_url: document.getElementById("productImage").value.trim() || null,
            is_available: document.getElementById("productAvailable").checked,
            is_featured: document.getElementById("productFeatured").checked
        };
        if (!product.price_labels.some(Boolean)) product.price_labels = [];
        saveButton.disabled = true;
        let savedProductId = productId;
        let saveError;
        if (productId) {
            const { error } = await client.from("store_products").update(product).eq("id", productId);
            saveError = error;
        } else {
            const { data, error } = await client.from("store_products")
                .insert({ ...product, display_order: products.length + 1 })
                .select("id")
                .single();
            saveError = error;
            savedProductId = data?.id || "";
        }
        saveButton.disabled = false;
        if (saveError) {
            setMessage(document.getElementById("productFormMessage"), `No se pudo guardar: ${saveError.message}`, "error");
            return;
        }

        const { error: positionError } = await client.rpc("move_store_product", {
            p_product_id: savedProductId,
            p_position: position
        });
        if (positionError) {
            setMessage(document.getElementById("productFormMessage"), `El producto se guardó, pero no se pudo cambiar su posición: ${positionError.message}`, "error");
            await loadProducts();
            return;
        }

        productDialog.close();
        setMessage(productsMessage, productId ? "Producto actualizado." : "Producto agregado.", "success");
        await loadProducts();
    });

    document.getElementById("importProductsButton").addEventListener("click", async event => {
        const button = event.currentTarget;
        button.disabled = true;
        setMessage(productsMessage, "Importando el catálogo actual…");
        try {
            const response = await fetch("index.html", { cache: "no-store" });
            if (!response.ok) throw new Error("No se pudo leer index.html desde el sitio publicado.");
            const page = new DOMParser().parseFromString(await response.text(), "text/html");
            const products = [...page.querySelectorAll("#productsGrid .product-card")].map(card => {
                const priceOptions = [...card.querySelectorAll(".product-prices span")]
                    .map(element => ({
                        price: Number(element.textContent.replace(/\D/g, "")),
                        label: element.textContent.replace(/\$?[\d.,]+/g, "").trim()
                    }))
                    .filter(option => Number.isInteger(option.price) && option.price > 0);
                return {
                    name: card.querySelector("h3")?.textContent.trim(),
                    description: card.querySelector(".product-info > p")?.textContent.trim() || "",
                    category: card.dataset.category,
                    image_url: card.querySelector(".product-image img")?.getAttribute("src") || null,
                    prices: priceOptions.map(option => option.price),
                    price_labels: priceOptions.map(option => option.label)
                };
            }).filter(product => product.name && product.prices.length);
            if (!products.length) throw new Error("No se encontraron productos para importar.");

            const { count, error: countError } = await client.from("store_products").select("id", { count: "exact", head: true });
            if (countError) throw countError;
            if (count > 0 && !window.confirm(`Ya hay ${count} productos en la base de datos. ¿Agregar también los ${products.length} del catálogo actual?`)) {
                setMessage(productsMessage, "Importación cancelada.");
                return;
            }
            const orderedProducts = products.map((product, index) => ({
                ...product,
                display_order: count + index + 1
            }));
            const { error } = await client.from("store_products").insert(orderedProducts);
            if (error) throw error;
            setMessage(productsMessage, `Se importaron ${products.length} productos.`, "success");
            await loadProducts();
        } catch (error) {
            setMessage(productsMessage, `No se pudo importar el catálogo: ${error.message}`, "error");
        } finally {
            button.disabled = false;
        }
    });

    contentForm.addEventListener("submit", async event => {
        event.preventDefault();
        const saveButton = document.getElementById("saveContentButton");
        const values = new FormData(contentForm);
        const rows = contentDefinitions.map(({ key, label }) => ({ key, label, value: values.get(key).toString().trim() }));
        saveButton.disabled = true;
        const { error } = await client.from("site_content").upsert(rows, { onConflict: "key" });
        saveButton.disabled = false;
        if (error) {
            setMessage(contentMessage, `No se pudieron guardar los textos: ${error.message}`, "error");
            return;
        }
        setMessage(contentMessage, "Textos guardados. Se verán en la página al actualizarla.", "success");
    });

    client.auth.getSession().then(({ data, error }) => {
        if (error) {
            setMessage(loginMessage, `No se pudo verificar la sesión: ${error.message}`, "error");
            return;
        }
        const hashParams = new URLSearchParams(window.location.hash.slice(1));
        const searchParams = new URLSearchParams(window.location.search);
        const recoveryError = hashParams.get("error_description") || searchParams.get("error_description");
        if (recoveryError) {
            setMessage(loginMessage, "El enlace no es válido o venció. Pulsa «Olvidé mi contraseña» para solicitar uno nuevo.", "error");
        } else if (hashParams.get("type") === "recovery" || searchParams.get("type") === "recovery") {
            showPasswordRecovery();
        } else if (data.session) {
            showDashboard(data.session);
        }
    });
});
