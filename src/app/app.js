const menuToggle = document.getElementById("menuToggle");
const mainMenu = document.getElementById("mainMenu");
const revealItems = document.querySelectorAll(".reveal");
const filterButtons = document.querySelectorAll(".filter-btn");
const productCards = document.querySelectorAll(".product-card");
const saleForm = document.getElementById("saleForm");
const productSelect = document.getElementById("productSelect");
const qtyInput = document.getElementById("qtyInput");
const saleResult = document.getElementById("saleResult");
const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("emailInput");
const passInput = document.getElementById("passInput");
const togglePass = document.getElementById("togglePass");
const loginStatus = document.getElementById("loginStatus");

if (menuToggle && mainMenu) {
    menuToggle.addEventListener("click", () => {
        const isOpen = mainMenu.classList.toggle("is-open");
        menuToggle.setAttribute("aria-expanded", String(isOpen));
    });
}

if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("in-view");
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.18 }
    );

    revealItems.forEach((item) => observer.observe(item));
} else {
    revealItems.forEach((item) => item.classList.add("in-view"));
}

if (filterButtons.length > 0) {
    filterButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            const selected = btn.dataset.filter;

            filterButtons.forEach((b) => b.classList.remove("is-active"));
            btn.classList.add("is-active");

            productCards.forEach((card) => {
                const cardType = card.dataset.category;
                const visible = selected === "all" || selected === cardType;
                card.hidden = !visible;
            });
        });
    });
}

if (saleForm && productSelect && qtyInput && saleResult) {
    saleForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const unitPrice = Number(productSelect.value);
        const quantity = Number(qtyInput.value);

        if (!unitPrice || quantity < 1) {
            saleResult.textContent = "Completa los campos correctamente para calcular la venta.";
            saleResult.style.color = "#a4492c";
            return;
        }

        const total = unitPrice * quantity;
        saleResult.textContent = `Total estimado: $${total.toFixed(2)}. Venta lista para confirmar.`;
        saleResult.style.color = "#2a1e18";
    });
}

if (togglePass && passInput) {
    togglePass.addEventListener("click", () => {
        const isHidden = passInput.type === "password";
        passInput.type = isHidden ? "text" : "password";
        togglePass.textContent = isHidden ? "Ocultar" : "Ver";
        togglePass.setAttribute("aria-label", isHidden ? "Ocultar clave" : "Mostrar clave");
    });
}

if (loginForm && emailInput && passInput && loginStatus) {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email = emailInput.value.trim();
        const pass = passInput.value.trim();
        const submitBtn = loginForm.querySelector("button[type='submit']");

        if (!email || !pass) {
            loginStatus.textContent = "Completa correo y clave para continuar.";
            loginStatus.style.color = "#a4492c";
            return;
        }

        if (submitBtn) {
            submitBtn.classList.add("is-loading");
            submitBtn.disabled = true;
        }

        loginStatus.textContent = "Validando acceso...";
        loginStatus.style.color = "#5b4a3f";

        try {
            // Enviar credenciales a la API
            const response = await fetch('../../api/login.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email: email,
                    password: pass
                })
            });

            let data;
            const contentType = response.headers.get('content-type') || '';
            if (contentType.includes('application/json')) {
                data = await response.json();
            } else {
                throw new Error('Respuesta invalida del servidor (no JSON)');
            }

            if (!response.ok) {
                loginStatus.textContent = data.error || "Error en la autenticación";
                loginStatus.style.color = "#a4492c";
                if (submitBtn) {
                    submitBtn.classList.remove("is-loading");
                    submitBtn.disabled = false;
                }
                return;
            }

            // Guardar token y datos del usuario
            localStorage.setItem('authToken', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));

            loginStatus.textContent = "Acceso concedido. Redirigiendo al panel...";
            loginStatus.style.color = "#2a1e18";

            // Redirigir al dashboard después de 1s
            setTimeout(() => {
                window.location.href = './dashboard.html';
            }, 1000);

        } catch (error) {
            console.error('Error:', error);
            loginStatus.textContent = "Error de conexión. Intenta nuevamente.";
            loginStatus.style.color = "#a4492c";

            if (submitBtn) {
                submitBtn.classList.remove("is-loading");
                submitBtn.disabled = false;
            }
        }
    });
}
