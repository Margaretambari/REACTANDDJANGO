
import {Outlet, Link} from 'react-router-dom';

export default function Layout() {
    return (
        <div>
            <header className="app-header">
                <div className="header-inner">
                    <h1 className="brand">Hub</h1>
                    <nav>
                        <ul className="nav-list">
                            <li><Link to="/">Home</Link></li>
                            <li><Link to="/login">Login</Link></li>
                            <li><Link to="/register">Register</Link></li>
                        </ul>
                    </nav>
                </div>
            </header>
            <main>
                <Outlet />
            </main>
        </div>
    )
}