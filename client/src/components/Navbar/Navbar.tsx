import "./Navbar.css";
import { NavLink, useNavigate } from "react-router";
import type { NavigationLink } from "../../types/navType";
import { useEffect, useState } from "react";

type NavbarProps = {
  links: NavigationLink[];
  homePath: string;
};

export default function Navbar( { links, homePath } : NavbarProps ) {

  const [username, setUsername] = useState<string | null>(null);
  const [usernameError, setUsernameError] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const navigate = useNavigate();

  useEffect (() => {
    const loadUsername = async () => {
      try {
        const response = await fetch(
          "http://127.0.0.1:3000/api/auth/me",
          {
            credentials: "include"
          }
        );

        if(!response.ok) {
          throw new Error("Unable to load username");
        }

        const data = await response.json();
        setUsername(data.user.username);

      } catch(error) {
        console.error(error);
        setUsernameError(true);
      }
    };

    loadUsername();
  }, []);

  async function handleLogout() {

    setLoggingOut(true);

    try {

      const response = await fetch(
        "http://127.0.0.1:3000/api/auth/logout",
        {
          method: "POST",
          credentials: "include"
        }
      );

      if (response.ok) {

        navigate("/login", { replace: true });

      } else {

        alert("Logout failed. Please try again.");

      }

    } catch (error) {

      console.error("Logout error:", error);

      alert("Unable to connect to the server.");

    } finally {

      setLoggingOut(false);

    }
  }

  return (
    <nav className="site-navbar" aria-label="Main navigation">
      <div className="site-navbar__inner">
        <NavLink className="site-navbar__brand" to={homePath}>
          <img src="/nibm-logo.png" alt="NIBM" width="3509" height="900" />
          <span>Complaint System</span>
        </NavLink>
        <div className="site-navbar__links">
          {links.map((link) => (
            "path" in link ? (
              <NavLink className={"site-navbar__item"} key={link.path} to={link.path} end>
                {link.label}
              </NavLink>
            ) : (
              <details className="site-navbar__dropdown" name="site-navbar-dropdowns" key={link.label}>
                <summary className="site-navbar__item">{link.label}</summary>
                <ul className="site-navbar__panel">
                  {link.SubLinks.map((subLink) => (
                    <li key={subLink.path}>
                      <NavLink to={subLink.path} end>{subLink.label}</NavLink>
                    </li>
                  ))}
                </ul>
              </details>
            )
          ))}
        </div>

        <details className="site-navbar__dropdown site-navbar__profile" name="site-navbar-dropdowns">
          <summary className="site-navbar__item">
            <span className="site-navbar__avatar" aria-hidden="true" />
            <span>{usernameError ? "User" : username ?? "Loading..."}</span>
          </summary>
          <div className="site-navbar__panel">
            <button 
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
            >
              {loggingOut ? "Logging out..." : "Logout"}
            </button>
          </div>
        </details>
      </div>
    </nav>
  );
}
