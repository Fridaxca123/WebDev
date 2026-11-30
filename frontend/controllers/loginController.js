import Session from '../config/session.js';

class LoginController {
    constructor(view, model) {
        this.view = view;
        this.model = model;

        //connect the form and the header buttons with the controller
        this.view.bindSubmit(this.handleSubmit.bind(this));
        this.view.bindLogin(() => this.view.openModal());
        this.view.bindLogout(() => this.handleLogout());

        //restore the header state on page load
        this.restoreSession();
    }

    restoreSession() {
        const session = Session.get();
        if (session?.user) {
            this.view.renderLoggedIn(session.user);
        } else {
            this.view.renderLoggedOut();
        }
    }

    async handleSubmit() {
        const { email, password } = this.view.getFormData();
        if (!email.trim() || !password.trim()) {
            this.view.showError('Email and password are required');
            return;
        }

        try {
            const data = await this.model.loginUser(email, password);
            Session.save(data);
            this.view.renderLoggedIn(data.user);
            this.view.showSuccess();
            //let other controllers (products) refresh based on the new role
            document.dispatchEvent(new CustomEvent('auth:changed'));
        } catch (err) {
            this.view.showError(err.message);
        }
    }

    handleLogout() {
        Session.clear();
        this.view.renderLoggedOut();
        document.dispatchEvent(new CustomEvent('auth:changed'));
    }
}

export default LoginController;
