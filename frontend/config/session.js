//defining key storage
const KEY = 'auth';
//export object
export default {
    //save method
    save({ token, user }) { localStorage.setItem(KEY, JSON.stringify({ token, user })); },
    get() { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } },
    token() { return this.get()?.token ?? null; },
    clear() { localStorage.removeItem(KEY); },
};