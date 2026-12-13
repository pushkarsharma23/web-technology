let cart = [];

document.addEventListener("DOMContentLoaded", function () {
    loadCart();
    loadTheme();

    let shopNowBtn = document.getElementById("shop-now-btn");
    if (shopNowBtn) {
        shopNowBtn.addEventListener("click", function () {
            window.location.href = "products.html";
        });
    }

    let themeBtn = document.getElementById("theme-btn");
    if (themeBtn) {
        themeBtn.addEventListener("click", toggleDarkMode);
    }
});

function searchProducts() {
    let input = document.getElementById("search-input").value.toLowerCase();
    let products = document.getElementsByClassName("product-card");

    for (let i = 0; i < products.length; i++) {
        let title = products[i].getElementsByTagName("h3")[0].innerText.toLowerCase();
        if (title.includes(input)) {
            products[i].style.display = "block";
        } else {
            products[i].style.display = "none";
        }
    }
}

function filterCategory(category) {
    let products = document.getElementsByClassName("product-card");

    for (let i = 0; i < products.length; i++) {
        if (category === "all") {
            products[i].style.display = "block";
        } else {
            if (products[i].classList.contains(category)) {
                products[i].style.display = "block";
            } else {
                products[i].style.display = "none";
            }
        }
    }
}

function addToCart(name, price) {
    cart.push({ name: name, price: price });
    updateCartUI();
    saveCart();
    alert(name + " added to cart!");
}

function updateCartUI() {
    let cartCount = document.getElementById("cart-count");
    if (cartCount) {
        cartCount.innerText = cart.length;
    }

    let cartList = document.getElementById("cart-items-list");
    let cartTotal = document.getElementById("cart-total");

    if (cartList && cartTotal) {
        cartList.innerHTML = "";
        let total = 0;

        if (cart.length === 0) {
            cartList.innerHTML = "<li>No items in cart yet.</li>";
        } else {
            for (let i = 0; i < cart.length; i++) {
                let li = document.createElement("li");
                li.innerText = cart[i].name + " - $" + cart[i].price.toFixed(2);
                cartList.appendChild(li);
                total += cart[i].price;
            }
        }
        cartTotal.innerText = total.toFixed(2);
    }
}

function saveCart() {
    localStorage.setItem("shopease_cart", JSON.stringify(cart));
}

function loadCart() {
    let savedCart = localStorage.getItem("shopease_cart");
    if (savedCart) {
        cart = JSON.parse(savedCart);
    }
    updateCartUI();
}

function clearCart() {
    cart = [];
    saveCart();
    updateCartUI();
}

function validateForm(event) {
    event.preventDefault();

    let name = document.getElementById("fullname").value;
    let email = document.getElementById("email").value;
    let phone = document.getElementById("phone").value;
    let subject = document.getElementById("subject").value;
    let message = document.getElementById("message").value;
    let msgBox = document.getElementById("form-message");

    if (name === "" || email === "" || phone === "" || subject === "" || message === "") {
        msgBox.style.color = "red";
        msgBox.innerText = "Please fill in all fields.";
        return;
    }

    if (!email.includes("@") || !email.includes(".")) {
        msgBox.style.color = "red";
        msgBox.innerText = "Please enter a valid email address.";
        return;
    }

    msgBox.style.color = "green";
    msgBox.innerText = "Thank you! Your message has been sent successfully.";
    document.getElementById("contact-form").reset();
}

function openModal(title, price, desc, imgUrl) {
    document.getElementById("modal-title").innerText = title;
    document.getElementById("modal-price").innerText = price;
    document.getElementById("modal-desc").innerText = desc;
    document.getElementById("modal-img").src = imgUrl;

    document.getElementById("product-modal").style.display = "flex";
}

function closeModal() {
    document.getElementById("product-modal").style.display = "none";
}

function toggleDarkMode() {
    document.body.classList.toggle("dark-mode");

    let isDark = document.body.classList.contains("dark-mode");
    localStorage.setItem("shopease_darkmode", isDark);

    let themeBtn = document.getElementById("theme-btn");
    if (themeBtn) {
        themeBtn.innerText = isDark ? "Light Mode" : "Dark Mode";
    }
}

function loadTheme() {
    let savedTheme = localStorage.getItem("shopease_darkmode");
    if (savedTheme === "true") {
        document.body.classList.add("dark-mode");
        let themeBtn = document.getElementById("theme-btn");
        if (themeBtn) {
            themeBtn.innerText = "Light Mode";
        }
    }
}