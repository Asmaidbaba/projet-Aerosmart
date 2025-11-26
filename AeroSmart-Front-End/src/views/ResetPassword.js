import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import '../styles/AeroSmart.css';

function ResetPassword({ onNavigate }) {
  const [formData, setFormData] = useState({ 
    password: '', 
    confirmPassword: '' 
  });
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    // Récupérer le token depuis l'URL ou localStorage
    const tokenFromUrl = searchParams.get('token');
    const tokenFromStorage = localStorage.getItem('resetToken');
    
    if (tokenFromUrl) {
      setToken(tokenFromUrl);
    } else if (tokenFromStorage) {
      setToken(tokenFromStorage);
    } else {
      setError('Token de réinitialisation manquant ou expiré');
    }
  }, [searchParams]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (formData.password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }

    if (!token) {
      setError('Token de réinitialisation manquant');
      return;
    }

    setLoading(true);

    try {
      const email = localStorage.getItem('resetEmail');
      
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          email,
          newPassword: formData.password,
        }),
      });

      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || `Erreur serveur (${res.status})`);
      }

      setSuccess(true);
      
      // Nettoyer le localStorage
      localStorage.removeItem('resetToken');
      localStorage.removeItem('resetEmail');

      // Rediriger vers la page de connexion après 3 secondes
      setTimeout(() => {
        navigate('/');
        onNavigate?.('login');
      }, 3000);
    } catch (err) {
      setError(err.message || 'Erreur lors de la réinitialisation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="aeroport-container">
      {/* Bandeau bleu */}
      <header className="header-section" role="banner">
        <h1 className="company-title">Aero Smart</h1>
        <p className="company-subtitle">
          Réinitialisez votre mot de passe
        </p>
      </header>

      {/* Formulaire */}
      <section className="form-section">
        <h2 className="form-subtitle">Nouveau mot de passe</h2>

        {success ? (
          <div style={{ 
            backgroundColor: '#d4edda', 
            color: '#155724', 
            padding: '15px', 
            borderRadius: '5px',
            marginBottom: '20px',
            textAlign: 'center'
          }}>
            ✅ Votre mot de passe a été réinitialisé avec succès !
            Redirection vers la page de connexion...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="aeroport-form" autoComplete="on">
            <div className="input-section">
              <label htmlFor="password" className="input-label">Nouveau mot de passe</label>
              <input
                id="password"
                name="password"
                type="password"
                className="form-input"
                placeholder="Entrez votre nouveau mot de passe"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
                required
                minLength={6}
              />
            </div>

            <div className="input-section">
              <label htmlFor="confirmPassword" className="input-label">Confirmer le mot de passe</label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                className="form-input"
                placeholder="Confirmez votre nouveau mot de passe"
                value={formData.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
                required
                minLength={6}
              />
            </div>

            {error && (
              <div style={{ color: '#b00020', marginTop: 8, textAlign: 'center' }}>
                {error}
              </div>
            )}

            <div className="input-section">
              <button 
                type="submit" 
                className="submit-btn" 
                disabled={loading || !token}
              >
                {loading ? 'Réinitialisation en cours...' : 'Réinitialiser le mot de passe'}
              </button>
            </div>
          </form>
        )}

        <div className="auth-redirect">
          <p>
            Vous vous souvenez de votre mot de passe ?{' '}
            <span onClick={() => onNavigate?.('login') || navigate('/')} className="auth-link">
              Se connecter
            </span>
          </p>
        </div>
      </section>

      <div className="footer-section" />
    </div>
  );
}

export default ResetPassword;







