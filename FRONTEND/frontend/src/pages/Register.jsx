import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Register() {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password1: '',
        password2: '',
        role: 'CASHIER',
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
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
            const response = await axios.post('http://localhost:8000/api/register/', formData);
            console.log("success",response.data);
                // Save tokens and redirect to home
                if (response.data && response.data.token) {
                    localStorage.setItem('access_token', response.data.token.access);
                    localStorage.setItem('refresh_token', response.data.token.refresh);
                }
                setSuccess('Registration successful! Redirecting...');
                navigate('/', { replace: true });
        } catch (error) {
            console.error('Error registering user:', error.response ? error.response.data : error);
            if (error.response && error.response.data) {
                // Show server validation errors
                try {
                    setError(JSON.stringify(error.response.data));
                } catch {
                    setError('Registration failed');
                }
            } else {
                setError('Registration failed');
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-card">
                <h1>Register</h1>
                <p className="subtitle">Create a new account with a secure role-based profile.</p>

                {error && <div className="message error">{error}</div>}
                {success && <div className="message">{success}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="field">
                        <label htmlFor="username">Username</label>
                        <input
                            id="username"
                            autoComplete="username"
                            type="text"
                            name="username"
                            value={formData.username}
                            onChange={handleChange}
                            required
                        />
                    </div>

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
                        <label htmlFor="password1">Password</label>
                        <input
                            id="password1"
                            autoComplete="new-password"
                            type="password"
                            name="password1"
                            value={formData.password1}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="field">
                        <label htmlFor="password2">Confirm Password</label>
                        <input
                            id="password2"
                            autoComplete="new-password"
                            type="password"
                            name="password2"
                            value={formData.password2}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="field">
                        <label htmlFor="role">Select Role</label>
                        <select
                            id="role"
                            name="role"
                            value={formData.role}
                            onChange={handleChange}
                        >
                            <option value="ADMIN">Admin</option>
                            <option value="MANAGER">Manager</option>
                            <option value="CASHIER">Cashier</option>
                        </select>
                    </div>

                    <button type="submit" disabled={Isloading}>Create Account</button>
                </form>
            </div>
        </div>
    )
}