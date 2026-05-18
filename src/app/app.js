const menuToggle = document.getElementById("menuToggle");
const mainMenu = document.getElementById("mainMenu");
const revealItems = document.querySelectorAll(".reveal");
const filterButtons = document.querySelectorAll(".filter-btn");
const productCards = document.querySelectorAll(".product-card");
const saleForm = document.getElementById("saleForm");
const productSelect = document.getElementById("productSelect");
const qtyInput = document.getElementById("qtyInput");
const saleResult = document.getElementById("saleResult");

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
