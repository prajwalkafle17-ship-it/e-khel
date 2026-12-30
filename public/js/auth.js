
// ==============================
// PASSWORD VISIBILITY
// ==============================

const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");

if (passwordInput && togglePassword) {
    togglePassword.addEventListener("click", () => {
        const isPassword = passwordInput.type === "password";

        passwordInput.type = isPassword ? "text" : "password";
        togglePassword.textContent = isPassword ? "Hide" : "Show";

        togglePassword.setAttribute(
            "aria-label",
            isPassword ? "Hide password" : "Show password"
        );
    });
}

// ==============================
// EMAIL FORMAT FEEDBACK
// ==============================

const emailInput = document.getElementById("email");
const emailMessage = document.getElementById("emailMessage");

if (emailInput && emailMessage) {
    emailInput.addEventListener("input", () => {
        if (emailInput.value === "") {
            emailMessage.textContent = "";
            return;
        }

        if (emailInput.validity.valid) {
            emailMessage.textContent = "✓ Valid email format";
            emailMessage.style.color = "#65e8b5";
        } else {
            emailMessage.textContent = "Please enter a valid email address.";
            emailMessage.style.color = "#ff8585";
        }
    });
}

// ==============================
// LOGIN FORM
// ==============================

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", (event) => {
        if (!loginForm.checkValidity()) {
            event.preventDefault();
            loginForm.reportValidity();
        }

        // Valid form submits normally to POST /login.
    });
}
