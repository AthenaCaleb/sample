import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const AdminDashboard = () => {
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [processingId, setProcessingId] = useState(null);

    const { user, logout } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        fetchPendingArticles();
    }, []);

    const fetchPendingArticles = async () => {
        try {
            const response = await api.get('/articles/pending');
            setArticles(response.data.data);
        } catch (err) {
            setError('Failed to load pending articles');
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (articleId) => {
        setProcessingId(articleId);
        setError('');
        setSuccess('');

        try {
            await api.put(`/articles/${articleId}/approve`);
            setSuccess('Article approved and published successfully!');
            fetchPendingArticles(); // Refresh the list
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to approve article');
        } finally {
            setProcessingId(null);
        }
    };

    const handleReject = async (articleId) => {
        setProcessingId(articleId);
        setError('');
        setSuccess('');

        try {
            await api.put(`/articles/${articleId}/reject`);
            setSuccess('Article rejected.');
            fetchPendingArticles(); // Refresh the list
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to reject article');
        } finally {
            setProcessingId(null);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <>
            <nav className="navbar">
                <div className="navbar-brand">📚 Knowledge Base - Admin</div>
                <div className="navbar-nav">
                    <Link to="/published" className="btn btn-secondary btn-sm">View Published</Link>
                    <span className="navbar-user">{user?.email}</span>
                    <button onClick={handleLogout} className="btn btn-secondary btn-sm">Logout</button>
                </div>
            </nav>

            <div className="container">
                <h1>Admin Dashboard</h1>
                <p className="text-muted">Review and manage pending articles</p>

                {error && <div className="alert alert-error">{error}</div>}
                {success && <div className="alert alert-success">{success}</div>}

                <div style={{ marginTop: '2rem' }}>
                    <h2>Pending Articles for Review</h2>

                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '3rem' }}>
                            <div className="spinner" style={{ width: '3rem', height: '3rem' }}></div>
                        </div>
                    ) : articles.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-state-icon">✅</div>
                            <div className="empty-state-text">No pending articles. All caught up!</div>
                        </div>
                    ) : (
                        <div className="grid">
                            {articles.map((article) => (
                                <div key={article._id} className="article-item">
                                    <div className="article-header">
                                        <div>
                                            <h3 className="article-title">{article.title}</h3>
                                            <div className="article-meta">
                                                By {article.author?.email} • {new Date(article.createdAt).toLocaleDateString()}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="article-content">
                                        {article.content}
                                    </div>

                                    <div className="article-actions">
                                        <button
                                            onClick={() => handleApprove(article._id)}
                                            className="btn btn-success"
                                            disabled={processingId === article._id}
                                        >
                                            {processingId === article._id ? (
                                                <span className="spinner"></span>
                                            ) : (
                                                '✓ Approve'
                                            )}
                                        </button>
                                        <button
                                            onClick={() => handleReject(article._id)}
                                            className="btn btn-danger"
                                            disabled={processingId === article._id}
                                        >
                                            {processingId === article._id ? (
                                                <span className="spinner"></span>
                                            ) : (
                                                '✗ Reject'
                                            )}
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};

export default AdminDashboard;
