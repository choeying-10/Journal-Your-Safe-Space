// Frontend/src/App.jsx
import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login.jsx'; 
import JournalSpace from './components/JournalSpace.jsx';
import './App.css'; 

// Manages token state and persistence
const useAuth = () => {
  const [token, setToken] = useState(localStorage.getItem('token'));

  const login = (newToken) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
  };

  return { token, login, logout };
};

// Redirects to login if no token is found
const ProtectedRoute = ({ children, auth }) => {
  if (!auth.token) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

function App() {
  const auth = useAuth();

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login auth={auth} />} />
        <Route path="/" element={
          <ProtectedRoute auth={auth}>
            <JournalSpace auth={auth} />
          </ProtectedRoute>
        } />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;