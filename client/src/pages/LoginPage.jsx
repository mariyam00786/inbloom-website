import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext.jsx';
import styles from './AuthPage.module.css';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');
  const [loadingForm, setLoadingForm] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return;
    setFormError('');
    setLoadingForm(true);

    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setFormError(err.response?.data?.message || 'Invalid email or password.');
    } finally {
      setLoadingForm(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className={styles.fullScreenContainer}
    >
      <div className={styles.authCard}>
        <h1 className={styles.heading}>Welcome Back</h1>

        {formError && <div className={styles.errorMsg}>{formError}</div>}

        <form onSubmit={handleSubmit} className={styles.form}>
          {/* Email */}
          <div className={styles.inputGroup}>
            <label className={styles.label}>Email Address</label>
            <input
              type="email"
              required
              className={styles.input}
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {/* Password */}
          <div className={styles.inputGroup}>
            <label className={styles.label}>Password</label>
            <input
              type={showPassword ? 'text' : 'password'}
              required
              className={styles.input}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              className={styles.togglePassword}
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          <button
            type="submit"
            disabled={loadingForm}
            className={styles.submitBtn}
          >
            {loadingForm ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className={styles.linksContainer}>
          <Link to="/register" className={styles.linkItem}>
            Don't have an account? <span className={styles.linkHighlight}>Create an account</span>
          </Link>
          <a href="#forgot" className={styles.linkItem} onClick={(e) => e.preventDefault()}>
            Forgot password?
          </a>
        </div>
      </div>
    </motion.div>
  );
};

export default LoginPage;
