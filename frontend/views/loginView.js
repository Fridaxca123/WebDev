//creates the login modal and handles the auth area in the header
class LoginView {
    constructor() {
        //injects the modal so it works on every page
        this.injectModal();

        this.modal = document.getElementById("login-modal");
        this.closeBtn = document.getElementById("close-login-modal");
        this.form = document.getElementById("login-form");
        this.modalContent = this.modal.querySelector(".modal-content");
        this.authArea = document.getElementById("auth-area");

        this.bindModalEvents();
    }

    injectModal() {
        //skip if the page already has a login modal
        if (document.getElementById("login-modal")) return;

        const modal = document.createElement("div");
        modal.id = "login-modal";
        modal.className = "modal";
        modal.innerHTML = `
            <div class="modal-content">
                <span id="close-login-modal" class="close">&times;</span>
                <h2>Welcome back!</h2>
                <p>Log in to your account.</p>

                <form id="login-form">
                    <label for="login-email">Email</label>
                    <input type="email" id="login-email" required>

                    <label for="login-password">Password</label>
                    <input type="password" id="login-password" required>

                    <button type="submit">Log in</button>
                </form>
            </div>
        `;
        document.body.appendChild(modal);
    }

    bindModalEvents() {
        this.closeBtn.addEventListener("click", () => this.closeModal());
        this.modal.addEventListener("click", (event) => {
            if (event.target === this.modal) {
                this.closeModal();
            }
        });
    }

    openModal() {
        this.clearError();
        this.modal.style.display = "flex";
    }

    closeModal() {
        this.modal.style.display = "none";
    }

    getFormData() {
        return {
            email: document.getElementById("login-email").value,
            password: document.getElementById("login-password").value,
        };
    }

    bindSubmit(handler) {
        this.form.addEventListener("submit", (event) => {
            event.preventDefault();
            this.clearError();
            handler();
        });
    }

    //the header area is re-rendered, so listen on the container (event delegation)
    bindLogin(handler) {
        this.authArea.addEventListener("click", (event) => {
            if (event.target.closest("#login-btn")) handler();
        });
    }

    bindLogout(handler) {
        this.authArea.addEventListener("click", (event) => {
            if (event.target.closest("#logout-btn")) handler();
        });
    }

    clearError() {
        const existingError = this.modalContent.querySelector(".error-message");
        if (existingError) {
            existingError.remove();
        }
    }

    showError(message) {
        this.clearError();
        const errorEl = document.createElement("p");
        errorEl.className = "error-message";
        errorEl.textContent = message;
        this.form.insertBefore(errorEl, this.form.querySelector('button[type="submit"]'));
    }

    showSuccess() {
        this.form.reset();
        this.closeModal();
    }

    renderLoggedIn(user) {
        this.authArea.innerHTML = `
            <span class="nav-user">Hi, ${this.escapeHtml(user.name)}</span>
            <button id="logout-btn" class="nav-auth-btn" type="button">Logout</button>
        `;
    }

    renderLoggedOut() {
        this.authArea.innerHTML = `
            <button id="login-btn" class="nav-auth-btn" type="button">Login</button>
        `;
    }

    //user names come from the database, so escape them before inserting HTML
    escapeHtml(value) {
        return String(value)
            .replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;")
            .replaceAll('"', "&quot;")
            .replaceAll("'", "&#039;");
    }
}

export default LoginView;
