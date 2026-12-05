import Header from './components/header.js';
import Footer from './components/footer.js';
import ProductView from './views/productView.js';
import LoginView from './views/loginView.js';
import ChatbotView from './views/chatbotView.js';
import ProductModel from './models/productModel.js';
import UserModel from './models/userModel.js';
import ChatModel from './models/chatModel.js';
import CartModel from './models/cartModel.js';
import ProductController from './controllers/productController.js';
import LoginController from './controllers/loginController.js';
import ChatbotController from './controllers/chatbotController.js';

document.addEventListener('DOMContentLoaded', () => {
    const header = new Header();
    header.render('header');

    const footer = new Footer();
    footer.render('footer');

    //login modal + header state
    const loginView = new LoginView();
    new LoginController(loginView, new UserModel());

    const view = new ProductView();
    const model = new ProductModel();
    new ProductController(view, model, new CartModel(), loginView);

    //floating assistant bubble
    new ChatbotController(new ChatbotView(), new ChatModel());
});
