// Frontend/src/components/Login.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const API_URL = 'http://localhost:5000/api'; // Link to your running Node.js server

const Login = ({ auth }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        const endpoint = isLogin ? 'login' : 'signup';
        
        try {
            const response = await fetch(`${API_URL}/${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                // Display error message from the backend
                setError(data.message || 'An error occurred.');
                return;
            }

            if (isLogin) {
                auth.login(data.token); // Store JWT and set state
                navigate('/'); // Redirect to protected JournalSpace
            } else {
                alert('Signup successful! Please log in.');
                setIsLogin(true); // Switch to login view
                setEmail('');
                setPassword('');
            }
        } catch (err) {
            setError('Network error or server unavailable (Is your backend running?).');
        }
    };

    return (
        <div className="login-container">
            <h1>{isLogin ? 'Login' : 'Sign Up'} to Your Safe Space</h1>
            <form onSubmit={handleSubmit} className="login-form">
                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />
                <button type="submit">{isLogin ? 'Login' : 'Sign Up'}</button>
                {error && <p className="error-message">{error}</p>}
                <button 
                    type="button" 
                    onClick={() => { setIsLogin(!isLogin); setError(''); }}
                    className="switch-button"
                >
                    {isLogin ? 'Need an account? Sign Up' : 'Already have an account? Login'}
                </button>
            </form>
        </div>
    );
};

export default Login;