
// ==============================
// PASSWORD VISIBILITY
// ==============================

const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");

togglePassword.addEventListener("click", () => {

    const isPassword = passwordInput.type === "password";

    passwordInput.type = isPassword ? "text" : "password";

    togglePassword.textContent = isPassword ? "Hide" : "Show";

    togglePassword.setAttribute(
        "aria-label",
        isPassword ? "Hide password" : "Show password"
    );

});


// ==============================
// EMAIL FORMAT FEEDBACK
// ==============================

const emailInput = document.getElementById("email");
const emailMessage = document.getElementById("emailMessage");

emailInput.addEventListener("input", () => {

    if (emailInput.value === "") {
        emailMessage.textContent = "";
        return;
    }

    if (emailInput.validity.valid) {
        emailMessage.textContent = "✓ Valid email format";
    } else {
        emailMessage.textContent = "Please enter a valid email address.";
        emailMessage.style.color = "#ff8585";
        return;
    }

    emailMessage.style.color = "#65e8b5";

});


// ==============================
// LOGIN FORM DEMONSTRATION
// ==============================

const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", (event) => {

    event.preventDefault();

    if (!loginForm.checkValidity()) {
        loginForm.reportValidity();
        return;
    }

    alert("Login interface is ready. Backend authentication will be implemented later.");

});
