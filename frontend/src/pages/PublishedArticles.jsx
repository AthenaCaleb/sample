import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const PublishedArticles = () => {
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const { user, logout } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        fetchPublishedArticles();
    }, []);

    const fetchPublishedArticles = async () => {
        try {
            const response = await api.get('/articles/published');
            setArticles(response.data.data);
        } catch (err) {
            setError('Failed to load published articles');
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const handleBackToDashboard = () => {
        if (user?.role === 'ADMIN') {
            navigate('/admin');
        } else {
            navigate('/contributor');
        }
    };

    return (
        <>
            <nav className="navbar">
                <div className="navbar-brand">📚 Knowledge Base</div>
                <div className="navbar-nav">
                    <button onClick={handleBackToDashboard} className="btn btn-secondary btn-sm">
                        Back to Dashboard
                    </button>
                    <span className="navbar-user">{user?.email}</span>
                    <button onClick={handleLogout} className="btn btn-secondary btn-sm">Logout</button>
                </div>
            </nav>

            <div className="container">
                <h1>Published Articles</h1>
                <p className="text-muted">Browse approved knowledge base articles</p>

                {error && <div className="alert alert-error">{error}</div>}

                <div style={{ marginTop: '2rem' }}>
                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '3rem' }}>
                            <div className="spinner" style={{ width: '3rem', height: '3rem' }}></div>
                        </div>
                    ) : articles.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-state-icon">📚</div>
                            <div className="empty-state-text">
                                No published articles yet. Check back soon!
                            </div>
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
                                        <span className="badge badge-approved">Published</span>
                                    </div>

                                    <div className="article-content">
                                        {article.content}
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

export default PublishedArticles;
