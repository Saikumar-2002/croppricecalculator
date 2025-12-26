import { useState } from 'react';
import { auth, db } from '../../firebase';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';

const Signup = ({ onSwitchToLogin }) => {
    const [formData, setFormData] = useState({ username: '', email: '', password: '', confirmPassword: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!formData.username || !formData.email || !formData.password || !formData.confirmPassword) {
            setError('Please fill in all fields');
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        try {
            setLoading(true);
            // Create user in Firebase Auth
            const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
            const user = userCredential.user;

            // Update basic profile
            await updateProfile(user, {
                displayName: formData.username
            });

            // Create user document in Firestore (optional but good for future ext)
            await setDoc(doc(db, "users", user.uid), {
                username: formData.username,
                email: formData.email,
                createdAt: new Date().toISOString()
            });

        } catch (err) {
            console.error(err);
            if (err.code === 'auth/configuration-not-found' || err.code === 'auth/admin-restricted-operation') {
                setError('Please enable "Email/Password" in your Firebase Project Console -> Authentication -> Sign-in method.');
            } else if (err.code === 'auth/email-already-in-use') {
                setError('Email is already registered.');
            } else {
                setError(err.message.replace('Firebase: ', ''));
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container items-center justify-center">
            <div className="card" style={{ width: '100%', maxWidth: '400px' }}>
                <h2 className="header-title text-center mb-2">Farmer Signup</h2>
                <p className="text-center mb-2" style={{ color: 'var(--gray)' }}>Create an account to start.</p>

                {error && <div className="text-center mb-2" style={{ color: 'red' }}>{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Username</label>
                        <input
                            type="text"
                            className="form-input"
                            value={formData.username}
                            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                            placeholder="Your Name"
                        />
                    </div>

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
                            placeholder="Create password"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Confirm Password</label>
                        <input
                            type="password"
                            className="form-input"
                            value={formData.confirmPassword}
                            onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                            placeholder="Confirm password"
                        />
                    </div>

                    <button type="submit" className="btn btn-primary mt-2" disabled={loading}>
                        {loading ? 'Creating Account...' : 'Sign Up'}
                    </button>
                </form>

                <div className="text-center mt-2">
                    <p style={{ color: 'var(--gray)' }}>
                        Already have an account?{' '}
                        <span
                            onClick={onSwitchToLogin}
                            style={{ color: 'var(--primary)', cursor: 'pointer', fontWeight: 'bold' }}
                        >
                            Login here
                        </span>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Signup;
