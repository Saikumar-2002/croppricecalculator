import { useState, useEffect } from 'react';
import HistoryTable from './HistoryTable';
import { db } from '../../firebase';
import { collection, addDoc, query, onSnapshot, orderBy, serverTimestamp, deleteDoc, doc } from 'firebase/firestore';

const Dashboard = ({ user, onLogout }) => {
    const [crop, setCrop] = useState('');
    const [qty, setQty] = useState('');
    const [price, setPrice] = useState('');
    const [history, setHistory] = useState([]);
    const [todayIncome, setTodayIncome] = useState(0);
    const [loading, setLoading] = useState(true);

    // Reference to user's history collection
    // Structure: users/{uid}/history/{docId}
    const historyCollectionRef = collection(db, `users/${user.uid}/history`);

    useEffect(() => {
        // Real-time listener for history
        const q = query(historyCollectionRef, orderBy('createdAt', 'desc'));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const historyData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                // Convert timestamp to date object or ISO string for display
                date: doc.data().createdAt?.toDate().toISOString() || new Date().toISOString()
            }));
            setHistory(historyData);
            calculateSummary(historyData);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching history:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [user.uid]);

    const calculateSummary = (data) => {
        const today = new Date().toDateString();
        const total = data
            .filter(item => new Date(item.date).toDateString() === today)
            .reduce((sum, item) => sum + item.total, 0);
        setTodayIncome(total);
    };

    const handleCalculate = async (e) => {
        e.preventDefault();
        if (!crop || !qty || !price) return;

        if (parseFloat(qty) < 0 || parseFloat(price) < 0) {
            alert("Values cannot be negative");
            return;
        }

        const total = parseFloat(qty) * parseFloat(price);

        try {
            await addDoc(historyCollectionRef, {
                crop,
                quantity: parseFloat(qty),
                price: parseFloat(price),
                total,
                createdAt: serverTimestamp()
            });

            // Reset form
            setCrop('');
            setQty('');
            setPrice('');
        } catch (error) {
            console.error("Error adding document: ", error);
            alert("Failed to save calculation");
        }
    };

    const handleClearHistory = async () => {
        if (confirm('Are you sure you want to clear history? This cannot be undone.')) {
            // Deleting all documents in a collection from client is not efficient for large datasets
            // but fine for this scale. We have to delete one by one.
            try {
                const deletePromises = history.map(item =>
                    deleteDoc(doc(db, `users/${user.uid}/history`, item.id))
                );
                await Promise.all(deletePromises);
            } catch (error) {
                console.error("Error clearing history:", error);
            }
        }
    };

    return (
        <div className="container">
            <header className="flex justify-between items-center mb-2">
                <div>
                    <h2 className="header-title">Welcome, {user.displayName || user.email.split('@')[0]}</h2>
                    <p style={{ fontSize: '0.9rem', color: 'var(--gray)' }}>Happy Farming!</p>
                </div>
                <button className="btn btn-outline" onClick={onLogout} style={{ padding: '0.5rem 1rem' }}>
                    Logout
                </button>
            </header>

            {/* Summary Card */}
            <div className="card" style={{ background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-hover) 100%)', color: 'white' }}>
                <div className="flex justify-between items-center">
                    <div>
                        <p style={{ opacity: 0.9, fontSize: '0.9rem' }}>Today's Earnings</p>
                        <p className="stat-value" style={{ color: 'white', fontSize: '2rem' }}>
                            ₹{todayIncome.toLocaleString('en-IN')}
                        </p>
                    </div>
                    <div style={{ fontSize: '3rem', opacity: 0.2 }}>₹</div>
                </div>
            </div>

            {/* Calculator Form */}
            <div className="card">
                <h3 className="mb-2" style={{ fontWeight: 'bold' }}>New Calculation</h3>
                <form onSubmit={handleCalculate}>
                    <div className="form-group">
                        <label className="form-label">Crop Name</label>
                        <input
                            type="text"
                            className="form-input"
                            placeholder="e.g. Wheat, Rice"
                            value={crop}
                            onChange={(e) => setCrop(e.target.value)}
                            required
                        />
                    </div>

                    <div className="flex gap-2">
                        <div className="form-group" style={{ flex: 1 }}>
                            <label className="form-label">Quantity (Quintals)</label>
                            <input
                                type="number"
                                className="form-input"
                                placeholder="0"
                                value={qty}
                                onChange={(e) => setQty(e.target.value)}
                                min="0"
                                step="0.01"
                                required
                            />
                        </div>

                        <div className="form-group" style={{ flex: 1 }}>
                            <label className="form-label">Price / Quintal (₹)</label>
                            <input
                                type="number"
                                className="form-input"
                                placeholder="0"
                                value={price}
                                onChange={(e) => setPrice(e.target.value)}
                                min="0"
                                required
                            />
                        </div>
                    </div>

                    <button type="submit" className="btn btn-primary mt-1">
                        Calculate Income
                    </button>
                </form>
            </div>

            {/* History */}
            {loading ? (
                <div className="text-center">Loading history...</div>
            ) : (
                <HistoryTable history={history} onClear={handleClearHistory} />
            )}
        </div>
    );
};
export default Dashboard;
