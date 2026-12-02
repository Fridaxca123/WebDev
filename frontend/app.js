import Header from './components/header.js';
import Footer from './components/footer.js';
import SubscribeView from './views/subscribeView.js';
import LoginView from './views/loginView.js';
import ChatbotView from './views/chatbotView.js';
import UserModel from './models/userModel.js';
import ChatModel from './models/chatModel.js';
import SubscribeController from './controllers/subscribeController.js';
import LoginController from './controllers/loginController.js';
import ChatbotController from './controllers/chatbotController.js';

document.addEventListener('DOMContentLoaded', () => {
    const header = new Header();
    header.render('header');

    const footer = new Footer();
    footer.render('footer');

    //login modal + header state
    const loginView = new LoginView();
    const userModel = new UserModel();
    new LoginController(loginView, userModel);

    const view = new SubscribeView();
    new SubscribeController(view, userModel);

    //floating assistant bubble
    new ChatbotController(new ChatbotView(), new ChatModel());
});
