import { useState } from 'react';
import { auth } from '../../firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';

const Login = ({ onSwitchToSignup }) => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!formData.email || !formData.password) {
            setError('Please fill in all fields');
            return;
        }

        try {
            setLoading(true);
            await signInWithEmailAndPassword(auth, formData.email, formData.password);
            // Auth state listener in App.jsx will handle navigation
        } catch (err) {
            console.error(err);
            if (err.code === 'auth/configuration-not-found' || err.code === 'auth/admin-restricted-operation') {
                setError('Email/Password login is not enabled in Firebase Console.');
            } else if (err.code === 'auth/invalid-credential') {
                setError('Invalid email or password.');
            } else {
                setError('Login failed: ' + err.message);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container items-center justify-center">
            <div className="card" style={{ width: '100%', maxWidth: '400px' }}>
                <h2 className="header-title text-center mb-2">Farmer Login</h2>
                <p className="text-center mb-2" style={{ color: 'var(--gray)' }}>Welcome back! Login to calculate income.</p>

                {error && <div className="text-center mb-2" style={{ color: 'red' }}>{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Email</label>
                        <input
                            type="email"
                            className="form-input"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            placeholder="farmer@example.com"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <input
                            type="password"
                            className="form-input"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            placeholder="Enter password"
                        />
                    </div>

                    <button type="submit" className="btn btn-primary mt-2" disabled={loading}>
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>

                <div className="text-center mt-2">
                    <p style={{ color: 'var(--gray)' }}>
                        New user?{' '}
                        <span
                            onClick={onSwitchToSignup}
                            style={{ color: 'var(--primary)', cursor: 'pointer', fontWeight: 'bold' }}
                        >
                            Sign Up here
                        </span>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
