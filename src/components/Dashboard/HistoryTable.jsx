const HistoryTable = ({ history, onClear }) => {
    if (!history || history.length === 0) {
        return (
            <div className="card text-center">
                <p style={{ color: 'var(--gray)' }}>No calculations yet.</p>
            </div>
        );
    }

    return (
        <div className="card" style={{ overflowX: 'auto' }}>
            <div className="flex justify-between items-center mb-2">
                <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>History</h3>
                <button
                    onClick={onClear}
                    style={{
                        background: 'none',
                        border: 'none',
                        color: 'red',
                        cursor: 'pointer',
                        fontSize: '0.9rem'
                    }}
                >
                    Clear All
                </button>
            </div>

            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '300px' }}>
                <thead>
                    <tr style={{ borderBottom: '2px solid #e0e0e0' }}>
                        <th style={{ textAlign: 'left', padding: '0.5rem' }}>Date</th>
                        <th style={{ textAlign: 'left', padding: '0.5rem' }}>Crop</th>
                        <th style={{ textAlign: 'right', padding: '0.5rem' }}>Qty (Q)</th>
                        <th style={{ textAlign: 'right', padding: '0.5rem' }}>Price (₹)</th>
                        <th style={{ textAlign: 'right', padding: '0.5rem' }}>Total (₹)</th>
                    </tr>
                </thead>
                <tbody>
                    {history.map((item) => (
                        <tr key={item.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                            <td style={{ padding: '0.5rem' }}>
                                {new Date(item.date).toLocaleDateString()}
                            </td>
                            <td style={{ padding: '0.5rem', fontWeight: '500' }}>{item.crop}</td>
                            <td style={{ padding: '0.5rem', textAlign: 'right' }}>{item.quantity}</td>
                            <td style={{ padding: '0.5rem', textAlign: 'right' }}>{item.price}</td>
                            <td style={{ padding: '0.5rem', textAlign: 'right', fontWeight: 'bold', color: 'var(--primary)' }}>
                                {parseFloat(item.total).toLocaleString('en-IN')}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default HistoryTable;
