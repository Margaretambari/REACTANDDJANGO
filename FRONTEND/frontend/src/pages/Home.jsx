
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Home() {
    const [username, setUsername] = useState("");
    const [role, setRole] = useState("");
    const [IsLoggedIn, setLoggedIn] = useState(false);
    const navigate = useNavigate();

    const checkLoggedInUser = async () => {
        try {
            const token = localStorage.getItem("access_token");
            if (token) {
                const config = {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                };
                const response = await axios.get('http://localhost:8000/api/user/', config);
                setLoggedIn(true);
                setUsername(response.data.username);
                setRole(response.data.role || "");
            } else {
                setLoggedIn(false);
                setUsername("");
                setRole("");
            }
        } catch {
            setLoggedIn(false);
            setUsername("");
            setRole("");
        }
    };

    useEffect(() => {
        checkLoggedInUser();
    }, []);

    const handleLogout = async () => {
        try {
            const refreshToken = localStorage.getItem("refresh_token");
            const accessToken = localStorage.getItem("access_token");
            if (refreshToken) {
                const config = accessToken ? {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    },
                } : {};
                await axios.post('http://localhost:8000/api/logout/', { refresh: refreshToken }, config);
            }
        } catch (error) {
            console.log("failed to logout", error);
        } finally {
            localStorage.removeItem("access_token");
            localStorage.removeItem("refresh_token");
            setLoggedIn(false);
            setUsername("");
            setRole("");
            navigate('/', { replace: true });
            checkLoggedInUser();
        }
    }

    const prettyRole = role ? role.charAt(0) + role.slice(1).toLowerCase() : '';
    const welcomeText = role ? `Welcome ${prettyRole}` : `Welcome ${username}`;

    return (
        <div className="home-page">
            <div className="home-card">
                {IsLoggedIn ? (
                    <>
                        <h1 className="home-title">{welcomeText}</h1>
                        {username && !role && <p className="home-sub">You are logged in as {username}.</p>}
                        <button className="home-logout" onClick={handleLogout}>Logout</button>
                    </>
                ) : (
                    <>
                        <h1 className="home-title">Welcome to Hub</h1>
                        <p className="home-sub">Please login or register to continue. Securely manage your account and access your dashboard with clear role-based access.</p>
                        <div className="home-actions">
                            <Link className="home-btn primary" to="/login">Login</Link>
                            <Link className="home-btn secondary" to="/register">Register</Link>
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}
