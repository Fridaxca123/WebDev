import Header from './components/header.js';
import Footer from './components/footer.js';
import LoginView from './views/loginView.js';
import CartView from './views/cartView.js';
import UserModel from './models/userModel.js';
import CartModel from './models/cartModel.js';
import LoginController from './controllers/loginController.js';
import CartController from './controllers/cartController.js';

document.addEventListener('DOMContentLoaded', () => {
    const header = new Header();
    header.render('header');

    const footer = new Footer();
    footer.render('footer');

    //login modal + header state
    const loginView = new LoginView();
    new LoginController(loginView, new UserModel());

    new CartController(new CartView(), new CartModel(), loginView);
});
