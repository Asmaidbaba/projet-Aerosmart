import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/AeroSmart.css';

function ForgotPassword({ onNavigate }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || `Erreur serveur (${res.status})`);
      }

      const data = await res.json();
      setSuccess(true);
      
      // Stocker le token temporairement pour la page de reset
      if (data.resetToken) {
        localStorage.setItem('resetToken', data.resetToken);
        localStorage.setItem('resetEmail', email);
      }

      // Rediriger vers la page de réinitialisation après 2 secondes
      setTimeout(() => {
        navigate('/reset-password');
      }, 2000);
    } catch (err) {
      setError(err.message || 'Erreur réseau');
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
          Réinitialisez votre mot de passe en toute sécurité
        </p>
      </header>

      {/* Formulaire */}
      <section className="form-section">
        <h2 className="form-subtitle">Mot de passe oublié ?</h2>
        <p style={{ textAlign: 'center', marginBottom: '20px', color: '#666' }}>
          Entrez votre adresse email et nous vous enverrons un lien pour réinitialiser votre mot de passe.
        </p>

        {success ? (
          <div style={{ 
            backgroundColor: '#d4edda', 
            color: '#155724', 
            padding: '15px', 
            borderRadius: '5px',
            marginBottom: '20px',
            textAlign: 'center'
          }}>
            ✅ Un lien de réinitialisation a été envoyé à votre adresse email.
            Redirection en cours...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="aeroport-form" autoComplete="on">
            <div className="input-section">
              <label htmlFor="email" className="input-label">Adresse email</label>
              <input
                id="email"
                name="email"
                type="email"
                className="form-input"
                placeholder="Votre adresse email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            {error && (
              <div style={{ color: '#b00020', marginTop: 8, textAlign: 'center' }}>
                {error}
              </div>
            )}

            <div className="input-section">
              <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? 'Envoi en cours...' : 'Envoyer le lien de réinitialisation'}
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

export default ForgotPassword;







