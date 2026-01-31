import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const ContributorDashboard = () => {
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const { user, logout } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        fetchMyArticles();
    }, []);

    const fetchMyArticles = async () => {
        try {
            const response = await api.get('/articles/my-articles');
            setArticles(response.data.data);
        } catch (err) {
            setError('Failed to load articles');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setSubmitting(true);

        try {
            await api.post('/articles', { title, content });
            setSuccess('Article submitted successfully! Waiting for admin approval.');
            setTitle('');
            setContent('');
            fetchMyArticles(); // Refresh the list
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create article');
        } finally {
            setSubmitting(false);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const getStatusBadge = (status) => {
        const badges = {
            PENDING: 'badge-pending',
            APPROVED: 'badge-approved',
            REJECTED: 'badge-rejected'
        };
        return badges[status] || 'badge-pending';
    };

    return (
        <>
            <nav className="navbar">
                <div className="navbar-brand">📚 Knowledge Base</div>
                <div className="navbar-nav">
                    <Link to="/published" className="btn btn-secondary btn-sm">View Published</Link>
                    <span className="navbar-user">{user?.email}</span>
                    <button onClick={handleLogout} className="btn btn-secondary btn-sm">Logout</button>
                </div>
            </nav>

            <div className="container">
                <h1>Contributor Dashboard</h1>
                <p className="text-muted">Create and manage your knowledge articles</p>

                <div className="grid" style={{ gridTemplateColumns: '1fr 2fr', gap: '2rem', marginTop: '2rem' }}>
                    {/* Create Article Form */}
                    <div>
                        <div className="card">
                            <div className="card-header">
                                <h3 className="card-title">Create New Article</h3>
                            </div>

                            {error && <div className="alert alert-error">{error}</div>}
                            {success && <div className="alert alert-success">{success}</div>}

                            <form onSubmit={handleSubmit}>
                                <div className="form-group">
                                    <label className="form-label" htmlFor="title">Article Title</label>
                                    <input
                                        type="text"
                                        id="title"
                                        className="form-input"
                                        placeholder="Enter a descriptive title"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label" htmlFor="content">Content</label>
                                    <textarea
                                        id="content"
                                        className="form-textarea"
                                        placeholder="Write your article content here..."
                                        value={content}
                                        onChange={(e) => setContent(e.target.value)}
                                        required
                                        rows="10"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    className="btn btn-primary btn-block"
                                    disabled={submitting}
                                >
                                    {submitting ? <span className="spinner"></span> : 'Submit Article'}
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* My Articles List */}
                    <div>
                        <h2>My Articles</h2>

                        {loading ? (
                            <div style={{ textAlign: 'center', padding: '3rem' }}>
                                <div className="spinner" style={{ width: '3rem', height: '3rem' }}></div>
                            </div>
                        ) : articles.length === 0 ? (
                            <div className="empty-state">
                                <div className="empty-state-icon">📝</div>
                                <div className="empty-state-text">No articles yet. Create your first one!</div>
                            </div>
                        ) : (
                            <div className="grid">
                                {articles.map((article) => (
                                    <div key={article._id} className="article-item">
                                        <div className="article-header">
                                            <div>
                                                <h3 className="article-title">{article.title}</h3>
                                                <div className="article-meta">
                                                    {new Date(article.createdAt).toLocaleDateString()}
                                                </div>
                                            </div>
                                            <span className={`badge ${getStatusBadge(article.status)}`}>
                                                {article.status}
                                            </span>
                                        </div>
                                        <div className="article-content">
                                            {article.content.substring(0, 150)}
                                            {article.content.length > 150 && '...'}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
};

export default ContributorDashboard;
