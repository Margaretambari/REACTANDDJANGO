import {useState} from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Login() {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };
        const [Isloading, setIsLoading] = useState(false);
      const[success, setSuccess] = useState(null);
    const [error, setError] = useState(null);
        const navigate = useNavigate();
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (Isloading) return;
        setIsLoading(true);
        setSuccess(null);
        setError(null);
        try {
            const response = await axios.post('http://localhost:8000/api/login/', formData);
            console.log("Login successful", response.data);
            setSuccess('Login successful! You are now logged in.');
            if (response.data && response.data.token) {
                localStorage.setItem ("access_token", response.data.token.access);
                localStorage.setItem ("refresh_token", response.data.token.refresh);
            }
            // redirect after successful login
            navigate('/');
        } catch (error) {
            console.error('Error logging in:', error.response ? error.response.data : error);
            setError('Invalid email or password.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-card">
                <h1>Login</h1>
                <p className="subtitle">Enter your email and password to access your account.</p>

                {error && <div className="message error">{error}</div>}
                {success && <div className="message">{success}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="field">
                        <label htmlFor="email">Email</label>
                        <input
                            id="email"
                            autoComplete="email"
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="field">
                        <label htmlFor="password">Password</label>
                        <input
                            id="password"
                            autoComplete="current-password"
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <button type="submit" disabled={Isloading}>Login</button>
                </form>

                <div className="footer">Don’t have an account? Register to get started.</div>
            </div>
        </div>
    )
}
    
