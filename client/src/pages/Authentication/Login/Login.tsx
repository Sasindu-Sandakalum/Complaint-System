import './Login.css';

import { useState, type FormEvent } from "react";
import { useNavigate } from 'react-router';

export default function Login() {

  const navigate = useNavigate();

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  //Frontend validation

  const validateForm = (username: string, password: string) => {

    let newError: string | null = null;

    if(!username.trim()){
      newError = "Username is required";
    }
    else if(!password.trim()){
      newError = "Password is required"
    }

    setError(newError);

    return newError === null;
  } 


  //Handle login

  const [success, setSuccess] = useState(false);

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);

    const enteredUsername = String(formData.get("username") ?? "");
    const enteredPassword = String(formData.get("password") ?? "");

    setSuccess(false);

    if(!validateForm(enteredUsername,enteredPassword)){
      return;
    }

    setLoading(true);

    try{

      const response = await fetch(
        "http://127.0.0.1:3000/api/login",
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify({
            username: enteredUsername,
            password: enteredPassword
          })
        }
      );

      const data = await response.json();

      if(!response.ok) {
        setError(data.message);
        return;
      }

      setError(null);
      setSuccess(true);

      console.log("Account ID:", data.account.acc_id);
      console.log("Username:", data.account.username);
      console.log("Role:", data.account.role);

      switch(data.account.role){

        case "User":
          navigate("/user/dashboard", {replace: true});
          break;

        case "Moderator":
          navigate("/moderator/dashboard", {replace: true});
          break;
        
        case "Authoritative":
          navigate("/authoritative/dashboard", {replace: true});
          break;
          
        case "Administrator":
          navigate("/administrator/dashboard", {replace: true});
          break;

        default:
          setError("Invalid account role");
          break;
      }

    } catch(error) {
      console.error("Logging error : ", error);
      setError("Unable to connect to the server");
    } finally {
      setLoading(false);
    }

    
  };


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
              <div className={error === 'Username is required' ? "input-box invalid" : "input-box"}>
                <input name="username" aria-label="Username" placeholder="Enter your username" autoComplete="username" autoCapitalize="none" spellCheck={false} required />
              </div>
              {error === 'Username is required' && (
                <p className="validation-error">{error}</p>
              )}
            </div>
            <div className="field">
              <div className={error === 'Password is required' ? "input-box invalid" : "input-box"}>
                <input type="password" name="password" aria-label="Password" placeholder="Enter your password" autoComplete="current-password" required />
                <svg className="password-eye" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/></svg>
              </div>
              {error && 
                error !== "Username is required" &&
                error !== "Password is required" && (
                  <p className="validation-error">{error}</p>
                )}
              {error === 'Password is required' && (
                <p className="validation-error">{error}</p>
              )}
              {success && (<p className="validation-success">Successfully Validated</p>)}
            </div>
            <button className="login-button" type="submit" disabled={loading}>{loading? "Logging in..." : "Login"}</button>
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
