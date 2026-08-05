/* StudentHub's small client-side interactions. Data is kept only in this browser. */
document.addEventListener("DOMContentLoaded", () => {
    const userKey = "studentHubUser";

    function showMessage(form, message, type = "success") {
        let notice = form.querySelector(".form-message");
        if (!notice) {
            notice = document.createElement("p");
            notice.className = "form-message";
            notice.setAttribute("role", "status");
            form.append(notice);
        }
        notice.textContent = message;
        notice.className = `form-message ${type}`;
    }

    const registerForm = document.querySelector(".auth-form");
    if (registerForm) {
        registerForm.addEventListener("submit", (event) => {
            event.preventDefault();
            const name = registerForm.fullname.value.trim();
            const email = registerForm.email.value.trim().toLowerCase();
            const password = registerForm.password.value;
            const confirmPassword = registerForm["confirm-password"].value;

            if (password.length < 6) {
                showMessage(registerForm, "Password must contain at least 6 characters.", "error");
                return;
            }
            if (password !== confirmPassword) {
                showMessage(registerForm, "Passwords do not match.", "error");
                return;
            }

            // Demo-only storage: a real portal must register users through a secure server.
            localStorage.setItem(userKey, JSON.stringify({ name, email, password }));
            showMessage(registerForm, "Account created. Redirecting to login…");
            window.setTimeout(() => { window.location.href = "login.html"; }, 700);
        });
    }

    const loginForm = document.querySelector(".login-form");
    if (loginForm) {
        loginForm.addEventListener("submit", (event) => {
            event.preventDefault();
            const savedUser = JSON.parse(localStorage.getItem(userKey) || "null");
            const email = loginForm.email.value.trim().toLowerCase();
            const password = loginForm.password.value;

            if (!savedUser || savedUser.email !== email || savedUser.password !== password) {
                showMessage(loginForm, "Email or password is incorrect. Please register first.", "error");
                return;
            }
            sessionStorage.setItem("studentHubSignedIn", "true");
            showMessage(loginForm, `Welcome back, ${savedUser.name}! Redirecting…`);
            window.setTimeout(() => { window.location.href = "dashboard.html"; }, 700);
        });
    }

    const savedUser = JSON.parse(localStorage.getItem(userKey) || "null");
    if (savedUser) {
        document.querySelectorAll("[data-student-name]").forEach((element) => { element.textContent = savedUser.name; });
        document.querySelectorAll("[data-student-email]").forEach((element) => { element.textContent = savedUser.email; });
    }

    document.querySelectorAll(".assignment-item").forEach((item) => {
        item.tabIndex = 0;
        item.setAttribute("role", "button");
        item.setAttribute("aria-pressed", "false");
        const toggleComplete = () => {
            const completed = item.classList.toggle("completed");
            item.setAttribute("aria-pressed", String(completed));
        };
        item.addEventListener("click", toggleComplete);
        item.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                toggleComplete();
            }
        });
    });

    const marks = [...document.querySelectorAll(".result-table tr:not(:first-child) td:nth-child(2)")]
        .map((cell) => Number(cell.textContent));
    if (marks.length) {
        const average = marks.reduce((total, mark) => total + mark, 0) / marks.length;
        const summary = document.createElement("p");
        summary.className = "result-summary";
        summary.textContent = `Average marks: ${average.toFixed(1)}%`;
        document.querySelector(".result-table").after(summary);
    }
});
