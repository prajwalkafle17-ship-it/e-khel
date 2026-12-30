const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", function (event) {
        const fullName = document.getElementById("fullName").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const role = document.getElementById("role").value;

        if (!fullName || !email || !password || !role) {
            event.preventDefault();
            alert("Please complete all fields.");
            return;
        }

        if (password.length < 8) {
            event.preventDefault();
            alert("Password must contain at least 8 characters.");
            return;
        }

        if (!/\d/.test(password)) {
            event.preventDefault();
            alert("Password must contain at least one number.");
        }
    });
}