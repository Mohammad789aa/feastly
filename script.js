
// ============================================
// 1. API CONFIGURATION
// ============================================

const API_BASE_URL = (window.FEASTLY_API_BASE_URL || window.location.origin).replace(/\/$/, "");


// ============================================
// 2. LOCATION POPUP
// ============================================

const locationButton = document.querySelector(".btn");
const popup = document.querySelector("#location-popup");
const closeButton = document.querySelector("#close-popup");
const allowLocation = document.querySelector("#allow-location");

locationButton.addEventListener("click", () => {
    popup.style.display = "block";
});

document.addEventListener("click", (event) => {
    if (
        !popup.contains(event.target) &&
        !locationButton.contains(event.target)
    ) {
        popup.style.display = "none";
    }
});

closeButton.addEventListener("click", () => {
    popup.style.display = "none";
});

allowLocation.addEventListener("click", () => {
    if (!navigator.geolocation) {
        alert("Geolocation is not supported by your browser.");
        return;
    }

    navigator.geolocation.getCurrentPosition(
        (position) => {
            console.log("Latitude:", position.coords.latitude);
            console.log("Longitude:", position.coords.longitude);

            popup.style.display = "none";
        },
        (error) => {
            console.error("Location error:", error.message);
            alert("Unable to get your location. Please allow location access.");
        }
    );
});


// ============================================
// 3. CART INITIALIZATION
// ============================================

function loadCart() {
    try {
        const savedCart = JSON.parse(localStorage.getItem("cart"));

        if (!Array.isArray(savedCart)) {
            return [];
        }

        return savedCart.filter(item =>
            item &&
            typeof item.name === "string" &&
            Number.isFinite(item.price) &&
            item.price >= 0 &&
            Number.isInteger(item.quantity) &&
            item.quantity >= 1
        );

    } catch (error) {
        console.error("Cart loading error:", error);
        return [];
    }
}

let cart = loadCart();

const cartPopup = document.querySelector("#cart-popup");


// Save cart to LocalStorage
function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
}


// ============================================
// 4. RENDER CART
// ============================================

function renderCart() {
    const cartItems = document.querySelector("#cart-items");
    const cartTotal = document.querySelector("#cart-total");

    cartItems.replaceChildren();

    if (cart.length === 0) {
        const emptyMessage = document.createElement("p");

        emptyMessage.textContent = "Your cart is empty.";

        cartItems.appendChild(emptyMessage);

    } else {

        cart.forEach((item, index) => {
            const itemElement = document.createElement("p");

            itemElement.textContent =
                `${item.name} - ₹${item.price} × ${item.quantity} `;

            const removeButton = document.createElement("button");

            removeButton.type = "button";
            removeButton.textContent = "Remove";
            removeButton.dataset.index = index;

            itemElement.appendChild(removeButton);
            cartItems.appendChild(itemElement);
        });
    }

    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    cartTotal.textContent = total;
}


// ============================================
// 5. ADD FOOD TO CART
// ============================================

const foodContainer = document.querySelector("#food-cards");

foodContainer.addEventListener("click", (event) => {

    const addButton = event.target.closest(".food-card button");

    if (!addButton || !foodContainer.contains(addButton)) {
        return;
    }

    const foodCard = addButton.closest(".food-card");

    const foodName = foodCard.dataset.name;
    const foodPrice = Number(foodCard.dataset.price);

    if (
        !foodName ||
        !Number.isFinite(foodPrice) ||
        foodPrice < 0
    ) {
        alert("Invalid food item.");
        return;
    }

    const existingItem = cart.find(
        item => item.name === foodName
    );

    if (existingItem) {

        if (existingItem.quantity >= 20) {
            alert("Maximum quantity reached.");
            return;
        }

        existingItem.quantity++;

    } else {

        cart.push({
            name: foodName,
            price: foodPrice,
            quantity: 1
        });
    }

    saveCart();
    renderCart();

    cartPopup.style.display = "block";
});


// ============================================
// 6. REMOVE FOOD / DECREASE QUANTITY
// ============================================

document.querySelector("#cart-items").addEventListener("click", (event) => {

    const removeButton = event.target.closest("button");

    if (!removeButton) return;

    const index = Number(removeButton.dataset.index);

    if (!Number.isInteger(index) || !cart[index]) {
        return;
    }

    const selectedItem = cart[index];

    if (selectedItem.quantity > 1) {
        selectedItem.quantity--;
    } else {
        cart.splice(index, 1);
    }

    saveCart();
    renderCart();
});


// ============================================
// 7. CLOSE CART POPUP
// ============================================

const closeCart = document.querySelector("#close-cart");

closeCart.addEventListener("click", () => {
    cartPopup.style.display = "none";
});


// ============================================
// 8. CHECKOUT
// ============================================

const checkoutButton = document.querySelector("#checkout-btn");

checkoutButton.addEventListener("click", async () => {

    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    checkoutButton.disabled = true;
    checkoutButton.textContent = "Placing Order...";

    try {

        const response = await fetch(`${API_BASE_URL}/api/orders`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                items: cart.map(item => ({
                    name: item.name,
                    quantity: item.quantity
                }))
            })
        });

        const contentType = response.headers.get("content-type") || "";
        if (!contentType.includes("application/json")) {
            throw new Error("Live order placement is not connected in this preview yet. The menu and demo cart are available.");
        }

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Order failed.");
        }

        alert(data.message);

        console.log("Order response:", data);

        // Clear cart only after successful order
        cart = [];

        saveCart();
        renderCart();

        cartPopup.style.display = "none";

    } catch (error) {

        console.error("Order error:", error);

        alert(error.message || "Could not place order!");

    } finally {

        checkoutButton.disabled = false;
        checkoutButton.textContent = "place order";
    }
});


// ============================================
// 9. MENU NAVIGATION
// ============================================

const menuButton = document.querySelector(".menu-btn");
const menu = document.querySelector(".menu");

const homeLink1 = document.querySelector("#home-link1");
const homeLink2 = document.querySelector("#home-link2");
const nav = document.querySelector(".nav");

menuButton.addEventListener("click", () => {
    menu.scrollIntoView({
        behavior: "smooth"
    });
});

homeLink2.addEventListener("click", () => {
    menu.scrollIntoView({
        behavior: "smooth"
    });
});

homeLink1.addEventListener("click", () => {
    nav.scrollIntoView({
        behavior: "smooth"
    });
});


// Menu category filters work with both the static preview and MongoDB data.
const menuFilters = document.querySelector(".menu-filters");
let activeMenuCategory = "all";

function applyMenuFilter() {
    foodContainer.querySelectorAll(".food-card").forEach(card => {
        const category = card.dataset.category || "other";
        card.hidden = activeMenuCategory !== "all" && category !== activeMenuCategory;
    });
}

if (menuFilters) {
    menuFilters.addEventListener("click", event => {
        const selectedFilter = event.target.closest("[data-filter]");
        if (!selectedFilter) return;

        activeMenuCategory = selectedFilter.dataset.filter;

        menuFilters.querySelectorAll("[data-filter]").forEach(button => {
            const isActive = button === selectedFilter;
            button.classList.toggle("active", isActive);
            button.setAttribute("aria-pressed", String(isActive));
        });

        applyMenuFilter();
    });
}


// ============================================
// 10. FETCH FOOD DATA FROM BACKEND
// ============================================

async function fetchFoods() {
    try {

        const response = await fetch(`${API_BASE_URL}/api/foods`);

        if (!response.ok) {
            throw new Error("Failed to fetch food data.");
        }

        const foods = await response.json();

        if (!Array.isArray(foods) || foods.length === 0) {
            throw new Error("The API returned an empty menu.");
        }

        foodContainer.replaceChildren();

        foods.forEach(food => {

            const foodCard = document.createElement("div");

            foodCard.className = "food-card";
            foodCard.dataset.name = food.name;
            foodCard.dataset.price = food.price;
            foodCard.dataset.category = (food.category || "other").toLowerCase();

            const image = document.createElement("img");
            image.className = "food-image";
            image.src = food.image || "";
            image.alt = food.name;
            image.loading = "lazy";

            const details = document.createElement("div");
            details.className = "food-card-details";

            const category = document.createElement("span");
            category.className = "food-category";
            const categoryKey = (food.category || "other").toLowerCase();
            const categoryLabels = {
                pizza: "Pizza",
                burger: "Burgers",
                pasta: "Pasta",
                mains: "Chef Special",
                sides: "Sides",
                dessert: "Dessert",
                drinks: "Drinks",
                salad: "Fresh & Healthy"
            };
            category.textContent = categoryLabels[categoryKey] || "Chef Special";

            const heading = document.createElement("h3");
            heading.textContent = food.name;

            const price = document.createElement("p");
            price.className = "food-price";
            price.textContent = `₹${food.price}`;

            const addButton = document.createElement("button");
            addButton.type = "button";
            addButton.className = "add-to-cart";
            addButton.textContent = "Add to Cart";

            details.append(category, heading, price, addButton);
            foodCard.append(image, details);
            foodContainer.appendChild(foodCard);
        });

        applyMenuFilter();

    } catch (error) {

        // Keep the pre-rendered menu visible when this frontend is hosted
        // without its Node.js API (for example, on GitHub Pages).
        console.warn("Food API unavailable; showing the built-in menu preview.", error);
        applyMenuFilter();
    }
}


// ============================================
// 11. INITIALIZE APPLICATION
// ============================================

renderCart();
fetchFoods();
