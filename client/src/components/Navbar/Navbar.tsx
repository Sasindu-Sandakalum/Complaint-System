import "./Navbar.css";
import { NavLink } from "react-router";
import type { NavigationLink } from "../../types/navType";

type NavbarProps = {
  links: NavigationLink[];
};

export default function Navbar( { links } : NavbarProps ) {
  return (
    <nav className="site-navbar" aria-label="Main navigation">
      <div className="site-navbar__inner">
        <a className="site-navbar__brand" href="/user/dashboard">
          <img src="/nibm-logo.png" alt="NIBM" width="3509" height="900" />
          <span>Complaint System</span>
        </a>

        {/* <ul className="site-navbar__links">
          <li><a className="site-navbar__item" href="/user/dashboard">Home</a></li>
          <li>
            <details className="site-navbar__dropdown" name="site-navbar-dropdowns">
              <summary className="site-navbar__item">Explore</summary>
              <ul className="site-navbar__panel">
                <li><a href="/user/complaints">Complaints</a></li>
                <li><a href="/user/suggestions">Suggestions</a></li>
                <li><a href="/user/feedback">Feedback</a></li>
                <li><a href="/user/notices">Notices</a></li>
              </ul>
            </details>
          </li>
          <li><a className="site-navbar__item" href="/user/submissions">My Submissions</a></li>
        </ul> */}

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
            <span>Username</span>
          </summary>
          <div className="site-navbar__panel">
            <button type="button">Log out</button>
          </div>
        </details>
      </div>
    </nav>
  );
}
