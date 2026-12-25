
const registerForm = document.getElementById("registerForm");

registerForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const fullName = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const role = document.getElementById("role").value;

    // Check required fields
    if (!fullName || !email || !password || !role) {
        alert("Please complete all fields.");
        return;
    }

    // Check password length
    if (password.length < 8) {
        alert("Password must contain at least 8 characters.");
        return;
    }

    // Check password contains a number
    if (!/\d/.test(password)) {
        alert("Password must contain at least one number.");
        return;
    }

    // Display demonstration message
    alert("Registration form validated successfully!");

    registerForm.reset();
});
