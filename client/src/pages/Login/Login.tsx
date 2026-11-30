import './Login.css';

import { useState } from 'react';

import type { FormEvent } from 'react';


type LoginField = 'username' | 'password'

type ValidationError = {
  field: LoginField;
  message: string;
}

export default function Login() {

  const [error, setError] = useState<ValidationError | null>(null);
  
  function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const username = formData.get('username');
    const password = formData.get('password');

    if (typeof username !== 'string') {

      setError({
        field: 'username',
        message: 'Please enter a valid username.'
      });

      return;
    }
    if (username === '') {

      setError({
        field: 'username',
        message: 'Username is required.'
      });

      return;
    }
    if (typeof password !== 'string') {
      setError({
        field: 'password',
        message: 'Please enter a valid password.'
      });
      return;
    }
    if (password === '') {
      setError({
        field: 'password',
        message: 'Password is required.'
      });
      return;
    }

    setError(null);

    console.log("Successfully Validated")


  }

  return (
    <div className="login-page">
    <main className="login-layout">
      <section className="campus-panel" aria-labelledby="system-name">
        <div className="campus-copy">
          <h1 id="system-name">Anonymous Complaint System</h1>
          <p>Your voice matters. Share your concerns, feedback, and ideas to help improve the NIBM community.</p>
        </div>
      </section>
      <section className="auth-panel" aria-labelledby="login-heading">
        <div className="auth-content">
          <img className="nibm-logo" src="/nibm-logo.png" alt="NIBM The City University" width="3509" height="900" />
          <h2 id="login-heading">Welcome Back</h2>
          <form method="post" noValidate onSubmit={handleLogin}>
            <div className="field">
              <div className={error?.field === 'username' ? "input-box invalid" : "input-box"}>
                <input name="username" aria-label="Username" placeholder="Enter your username" autoComplete="username" autoCapitalize="none" spellCheck={false} required />
              </div>
              {error?.field === 'username' && (
                <p className="validation-error">{error.message}</p>
              )}
            </div>
            <div className="field">
              <div className={error?.field === 'password' ? "input-box invalid" : "input-box"}>
                <input type="password" name="password" aria-label="Password" placeholder="Enter your password" autoComplete="current-password" required />
                <svg className="password-eye" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/></svg>
              </div>
              {error?.field === 'password' && (
                <p className="validation-error">{error.message}</p>
              )}
            </div>
            <button className="login-button" type="submit">Login</button>
          </form>
          <p className="register-line">Don't have an account? <a href="/register">Register</a></p>
        </div>
      </section>
    </main>
    <footer className="login-footer">
      <span>© 2026 NIBM. All rights reserved.</span>
      <div className="policy-links">
        <a role="link" aria-disabled="true">Privacy Policy</a>
        <a role="link" aria-disabled="true">Terms of Use</a>
      </div>
    </footer>
  </div>
  )
}
