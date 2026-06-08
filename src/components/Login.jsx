import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { SparklesIcon } from './Icons';

export default function Login() {
  const { loginUser, registerUser, resetPasswordByEmail, registeredUsers, addToast } = useApp();
  
  // View states: 'login', 'register', 'recover', 'reset'
  const [view, setView] = useState('login');
  
  // Common states
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [sentCode, setSentCode] = useState('');
  const [loading, setLoading] = useState(false);

  // Login inputs
  const [loginKey, setLoginKey] = useState(''); // username or email
  const [loginPassword, setLoginPassword] = useState('');

  // Register inputs
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  // Recovery & Reset inputs
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoveryCode, setRecoveryCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  const validatePassword = (pwd) => {
    if (pwd.length < 6) return 'Password must be at least 6 characters long.';
    if (!/[A-Z]/.test(pwd)) return 'Password must contain at least one uppercase letter.';
    if (!/\d/.test(pwd)) return 'Password must contain at least one digit.';
    return null;
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setError('');
    
    if (!loginKey.trim() || !loginPassword) {
      setError('Please fill in all fields.');
      return;
    }

    const result = loginUser(loginKey, loginPassword);
    if (!result.success) {
      setError(result.message);
    }
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!regUsername.trim() || !regEmail.trim() || !regPassword) {
      setError('Please fill in all fields.');
      return;
    }

    const passwordError = validatePassword(regPassword);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    const result = registerUser(regUsername, regEmail, regPassword);
    if (result.success) {
      setSuccess('Account created successfully! Please sign in.');
      setLoginKey(regUsername);
      setRegUsername('');
      setRegEmail('');
      setRegPassword('');
      setView('login');
    } else {
      setError(result.message);
    }
  };

  const handleRecoverySubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (!recoveryEmail.trim()) {
      setError('Please enter your email address.');
      setLoading(false);
      return;
    }

    const emailMatch = registeredUsers.some(u => u.email.toLowerCase() === recoveryEmail.trim().toLowerCase());
    if (!emailMatch) {
      setError('No account is registered with this email address.');
      setLoading(false);
      return;
    }

    const code = Math.floor(10000 + Math.random() * 90000).toString();
    setSentCode(code);
    console.log('[Nexus System] Password Reset Verification Code:', code);

    try {
      const response = await fetch(`https://formsubmit.co/ajax/${recoveryEmail.trim().toLowerCase()}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          'System Message': 'Nexus OS Password Recovery Request',
          'Verification Code': code,
          'Instructions': 'Please enter this 5-digit verification code in the password reset form in your browser to complete your password reset.',
          '_subject': 'Nexus OS Password Recovery Verification Code',
          '_captcha': 'false'
        })
      });

      if (response.ok) {
        addToast(`Recovery code email dispatched to ${recoveryEmail}`, 'success');
        setSuccess(`Verification code sent to ${recoveryEmail}. Please check your inbox (and spam folder). Note: First-time users will receive a quick verification email from FormSubmit to activate delivery. Click 'Activate' to release the code!`);
        setView('reset');
      } else {
        throw new Error('Failed to send email via mail server.');
      }
    } catch (err) {
      console.error(err);
      addToast(`[Fallback] Verification Code: ${code}`, 'warning');
      setSuccess(`Could not connect to the email server. Fallback Code: ${code}`);
      setView('reset');
    } finally {
      setLoading(false);
    }
  };

  const handleResetSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!recoveryCode.trim() || !newPassword || !confirmNewPassword) {
      setError('Please fill in all fields.');
      return;
    }

    if (recoveryCode.trim() !== sentCode) {
      setError('Invalid recovery code. Please check the code sent to your notifications.');
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setError('Passwords do not match.');
      return;
    }

    const passwordError = validatePassword(newPassword);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    const result = resetPasswordByEmail(recoveryEmail, newPassword);
    if (result.success) {
      setSuccess('Password successfully reset! Please login with your new credentials.');
      setNewPassword('');
      setConfirmNewPassword('');
      setRecoveryCode('');
      setView('login');
    } else {
      setError(result.message);
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100vw',
        height: '100vh',
        background: 'var(--bg-dark)',
        backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(157, 78, 221, 0.08) 0%, transparent 50%)'
      }}
    >
      <div className="glass-panel" style={{ width: '100%', maxWidth: '400px', padding: '2.5rem 2rem' }}>
        
        {/* Header segment */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '1.75rem' }}>
          <div
            style={{
              width: '52px',
              height: '52px',
              borderRadius: '12px',
              background: 'var(--accent-purple-glow)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--accent-purple)',
              border: '1px solid rgba(157, 78, 221, 0.3)',
              marginBottom: '0.75rem'
            }}
          >
            <SparklesIcon size={28} />
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700, fontFamily: 'var(--font-display)' }}>
            {view === 'login' && 'Sign In to Nexus'}
            {view === 'register' && 'Create Account'}
            {view === 'recover' && 'Password Recovery'}
            {view === 'reset' && 'Reset Password'}
          </h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            Your world, perfectly connected
          </p>
        </div>

        {/* Status Messages */}
        {error && (
          <div
            style={{
              padding: '0.65rem 0.85rem',
              background: 'rgba(244, 63, 94, 0.1)',
              border: '1px solid rgba(244, 63, 94, 0.3)',
              borderRadius: '8px',
              color: 'var(--accent-rose)',
              fontSize: '0.8rem',
              marginBottom: '1rem',
              fontWeight: 500
            }}
          >
            {error}
          </div>
        )}
        {success && (
          <div
            style={{
              padding: '0.65rem 0.85rem',
              background: 'rgba(16, 185, 129, 0.1)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              borderRadius: '8px',
              color: 'var(--accent-emerald)',
              fontSize: '0.8rem',
              marginBottom: '1rem',
              fontWeight: 500
            }}
          >
            {success}
          </div>
        )}

        {/* 1. SIGN IN FORM */}
        {view === 'login' && (
          <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label>Username or Email Address</label>
              <input
                type="text"
                required
                className="form-control"
                placeholder="Enter Username or Email"
                value={loginKey}
                onChange={(e) => setLoginKey(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                <label style={{ margin: 0 }}>Password</label>
                <button
                  type="button"
                  onClick={() => { setError(''); setSuccess(''); setView('recover'); }}
                  style={{ background: 'transparent', border: 'none', color: 'var(--accent-purple)', fontSize: '0.75rem', cursor: 'pointer', fontWeight: 500 }}
                >
                  Forgot Password?
                </button>
              </div>
              <input
                type="password"
                required
                className="form-control"
                placeholder="Enter Password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.7rem', marginTop: '0.5rem' }}>
              Sign In
            </button>

            <div style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
              New user?{' '}
              <button
                type="button"
                onClick={() => { setError(''); setSuccess(''); setView('register'); }}
                style={{ background: 'transparent', border: 'none', color: 'var(--accent-cyan)', cursor: 'pointer', fontWeight: 600 }}
              >
                Create an account
              </button>
            </div>
          </form>
        )}

        {/* 2. SIGN UP / REGISTER FORM */}
        {view === 'register' && (
          <form onSubmit={handleRegisterSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label>Username</label>
              <input
                type="text"
                required
                className="form-control"
                placeholder="Choose Username"
                value={regUsername}
                onChange={(e) => setRegUsername(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label>Email Address</label>
              <input
                type="email"
                required
                className="form-control"
                placeholder="Enter Email Address"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label>Password</label>
              <input
                type="password"
                required
                className="form-control"
                placeholder="Choose Password"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                style={{ width: '100%' }}
              />
            </div>

            {/* Password Rules Indicators */}
            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '0.5rem 0.75rem', borderRadius: '6px', border: '1px solid var(--border-color)', fontSize: '0.725rem', color: 'var(--text-secondary)' }}>
              <span style={{ fontWeight: 600, display: 'block', marginBottom: '0.2rem' }}>🔑 Password requirements:</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                <span style={{ color: regPassword.length >= 6 ? 'var(--accent-emerald)' : 'var(--text-muted)' }}>
                  ✓ Minimum 6 characters
                </span>
                <span style={{ color: /[A-Z]/.test(regPassword) ? 'var(--accent-emerald)' : 'var(--text-muted)' }}>
                  ✓ At least one uppercase letter
                </span>
                <span style={{ color: /\d/.test(regPassword) ? 'var(--accent-emerald)' : 'var(--text-muted)' }}>
                  ✓ At least one numeric digit
                </span>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.7rem', marginTop: '0.25rem' }}>
              Register & Sign Up
            </button>

            <div style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Already registered?{' '}
              <button
                type="button"
                onClick={() => { setError(''); setSuccess(''); setView('login'); }}
                style={{ background: 'transparent', border: 'none', color: 'var(--accent-purple)', cursor: 'pointer', fontWeight: 600 }}
              >
                Sign In
              </button>
            </div>
          </form>
        )}

        {/* 3. FORGOT PASSWORD / EMAIL RECOVERY FORM */}
        {view === 'recover' && (
          <form onSubmit={handleRecoverySubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
              Enter your registered Email Address below. A 5-digit verification code will be sent to your inbox to reset your password.
            </p>
            <div className="form-group" style={{ margin: 0 }}>
              <label>Email Address</label>
              <input
                type="email"
                required
                className="form-control"
                placeholder="e.g. admin@nexus.com"
                value={recoveryEmail}
                onChange={(e) => setRecoveryEmail(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{
                width: '100%',
                justifyContent: 'center',
                padding: '0.7rem',
                opacity: loading ? 0.7 : 1,
                cursor: loading ? 'not-allowed' : 'pointer'
              }}
            >
              {loading ? 'Sending Code...' : 'Send Recovery Code'}
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => { setError(''); setSuccess(''); setView('login'); }}
              style={{
                width: '100%',
                justifyContent: 'center',
                padding: '0.5rem',
                background: 'transparent',
                border: 'none',
                color: 'var(--text-secondary)',
                fontSize: '0.8rem',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.5 : 1
              }}
            >
              ← Back to Sign In
            </button>
          </form>
        )}

        {/* 4. CODE VERIFICATION & RESET NEW PASSWORD FORM */}
        {view === 'reset' && (
          <form onSubmit={handleResetSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label>Recovery Code (Sent to Email)</label>
              <input
                type="text"
                required
                className="form-control"
                placeholder="Enter 5-digit code (e.g. 12345)"
                value={recoveryCode}
                onChange={(e) => setRecoveryCode(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label>New Password</label>
              <input
                type="password"
                required
                className="form-control"
                placeholder="Enter New Password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label>Confirm New Password</label>
              <input
                type="password"
                required
                className="form-control"
                placeholder="Confirm New Password"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
              />
            </div>

            {/* Password Rules Indicators */}
            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '0.5rem 0.75rem', borderRadius: '6px', border: '1px solid var(--border-color)', fontSize: '0.725rem', color: 'var(--text-secondary)' }}>
              <span style={{ fontWeight: 600, display: 'block', marginBottom: '0.2rem' }}>🔑 Password requirements:</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                <span style={{ color: newPassword.length >= 6 ? 'var(--accent-emerald)' : 'var(--text-muted)' }}>
                  ✓ Minimum 6 characters
                </span>
                <span style={{ color: /[A-Z]/.test(newPassword) ? 'var(--accent-emerald)' : 'var(--text-muted)' }}>
                  ✓ At least one uppercase letter
                </span>
                <span style={{ color: /\d/.test(newPassword) ? 'var(--accent-emerald)' : 'var(--text-muted)' }}>
                  ✓ At least one numeric digit
                </span>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.7rem' }}>
              Reset Password
            </button>

            <button
              type="button"
              onClick={() => { setError(''); setSuccess(''); setView('login'); }}
              style={{ width: '100%', justifyContent: 'center', padding: '0.5rem', background: 'transparent', border: 'none', color: 'var(--text-secondary)', fontSize: '0.8rem', cursor: 'pointer' }}
            >
              Cancel
            </button>
          </form>
        )}

      </div>
    </div>
  );
}
