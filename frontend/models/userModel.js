import API_URL from '../config/api.js';

class UserModel {
    async registerUser(name, email, password) {
        const response = await fetch(`${API_URL}/user`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ name, email, password }),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
            throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
        }

        return response.json();
    }
    //define method 
    async loginUser(email, password) {
        //send http request
        //url
        const response = await fetch(`${API_URL}/user/login`, {
            //mthod
            method: 'POST',
            //headers: additional information about the HTTP request
            headers: { 'Content-Type': 'application/json' },
            //request body
            body: JSON.stringify({ email, password }),
        });
        //check if req was sucessful
        if (!response.ok) {
            //extract error response
            const errorData = await response.json().catch(() => ({
                error:
                    'Unknown error'
            }));
            throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
        }
        //return succesful response
        return response.json();
    }

}

export default UserModel;
