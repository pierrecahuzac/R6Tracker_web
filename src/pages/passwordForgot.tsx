import axios from "axios";
import { useState, type ChangeEvent } from "react";
import baseURL from "../functions/baseURL.tsx"
import { isApiSuccess, getErrorMessage } from "../services/apiResponse.ts";

const PasswordForgot = () => {
    

    const [email, setEmail] = useState('')
    const handleEmail = (e: ChangeEvent<HTMLInputElement>) => {
        setEmail(e.target.value)
    }
    const handleSubmit = async () => {
        try {
           const response = await axios.post(`${baseURL}/player/forgotPassword`, { email });
           
           if (isApiSuccess(response.data)) {
               console.log("Email de réinitialisation envoyé");
           }
        } catch (error) {
            console.error("Erreur:", getErrorMessage(error));
        }
    }
    return (
        <div>
            <h1>Mot de passe oublié</h1>
            <form action={handleSubmit}>
                <input type="text" placeholder="Email" name="email" value={email} onChange={handleEmail} />
            </form>
        </div>
    )

}

export default PasswordForgot;