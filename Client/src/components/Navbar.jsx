import React, { useEffect, useRef, useState } from "react";
import { navbarCSS, navbarStyles } from "../assets/dummyStyles";
import {
  Calendar,
  Clapperboard,
  Film,
  Home,
  Menu,
  Phone,
  Ticket,
  User,
  X,
} from "lucide-react";
import { useNavigate, NavLink } from "react-router-dom";

const Navbar = () => {
  //navigate
  const navigate = useNavigate();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userEmail, setUserEmail] = useState();

  const menuRef = useRef(null);

  // handle scroll with fully smoothness
  // 1st useEffect to add scroll listener
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Read auth state from localStorage
  useEffect(() => {
    const readAuthFromStorage = () => {
      const json = localStorage.getItem("cine_auth");
      if (json) {
        try {
          const parsed = JSON.parse(json);
          setIsLoggedIn(Boolean(parsed?.isLoggedIn));
          setUserEmail(parsed?.email || "");
          return;
        } catch (err) {}
      }

      const simpleFlag = localStorage.getItem("isLoggedIn");
      const email =
        localStorage.getItem("userEmail") ||
        localStorage.getItem("cine_user_email");
      if (simpleFlag === "true") {
        setIsLoggedIn(true);
        setUserEmail(email || "");
        return;
      }

      if (email) {
        setIsLoggedIn(true);
        setUserEmail(email);
        return;
      }

      setIsLoggedIn(false);
      setUserEmail("");
    };

    readAuthFromStorage();
    const onStorage = (e) => {
      if (
        ["cine_auth", "isLoggedIn", "userEmail", "cine_user_email"].includes(
          e.key,
        )
      ) {
        readAuthFromStorage();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // 3rd useEffect to close menu on outside click or escape key

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 768 && isMenuOpen) {
        setIsMenuOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === "Escape") setIsMenuOpen(false);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKey);
    };
  }, [isMenuOpen]);

  // handlelogout

  const handleLogout = () => {
    localStorage.removeItem("cine_auth");
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("cine_user_email");
    setIsLoggedIn(false);
    setUserEmail("");
    navigate("/login");
  };

  const navItems = [
    { id: "home", label: "Home", icon: Home, path: "/" },
    { id: "movies", label: "Movies", icon: Film, path: "/movies" },
    { id: "releases", label: "Releases", icon: Calendar, path: "/releases" },
    { id: "contact", label: "Contact", icon: Phone, path: "/contact" },
    { id: "bookings", label: "Bookings", icon: Ticket, path: "/bookings" },
  ];

  return (
    <nav
      className={`${navbarStyles.nav.base} ${
        isScrolled ? navbarStyles.nav.scrolled : navbarStyles.nav.notScrolled
      }`}
    >
      <div className={navbarStyles.container}>
        {/* Logo */}
        <div className={navbarStyles.logoContainer}>
          <div className={navbarStyles.logoIconContainer}>
            <Clapperboard className={navbarStyles.logoIcon} />
          </div>
          <span className={navbarStyles.logoText}>EasyTicket</span>
        </div>

        {/* Desktop Nav */}
        <div className={navbarStyles.desktopNav}>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.id}
                to={item.path}
                end
                className={({ isActive }) =>
                  `${navbarStyles.desktopNavLink.base} ${
                    isActive
                      ? navbarStyles.desktopNavLink.active
                      : navbarStyles.desktopNavLink.inactive
                  }`
                }
              >
                <Icon className={navbarStyles.desktopNavIcon} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </div>

        {/* Tablet/Mobile Nav */}

        <div className={navbarStyles.rightSection}>
          <div className={navbarStyles.tabletNav}>
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.id}
                  to={item.path}
                  end
                  className={({ isActive }) =>
                    `${navbarStyles.tabletNavLink.base} ${
                      isActive
                        ? navbarStyles.tabletNavLink.active
                        : navbarStyles.tabletNavLink.inactive
                    }`
                  }
                >
                  <Icon className={navbarStyles.tabletNavIcon} />
                  <span className={navbarStyles.tabletNavText}>
                    {item.label}
                  </span>
                </NavLink>
              );
            })}
          </div>

          {/* AUTH SECTION */}
          <div className={navbarStyles.authSection}>
            <div className={navbarStyles.desktopAuth}>
              {/* Log In Button */}
              {isLoggedIn ? (
                <button
                  title={userEmail || "Logout"}
                  onClick={handleLogout}
                  className={navbarStyles.logoutButton}
                >
                  <span>Logout</span>
                </button>
              ) : (
                <NavLink to="/login" className={navbarStyles.loginButton}>
                  <User className={navbarStyles.authIcon} />
                  <span>Login</span>
                </NavLink>
              )}
            </div>

            {/* toggle veiw */}
            <div className={navbarStyles.mobileMenuToggle}>
              <button
                onClick={() => setIsMenuOpen((s) => !s)}
                className={navbarStyles.mobileMenuButton}
              >
                {isMenuOpen ? (
                  <X className={navbarStyles.mobileMenuIcon} />
                ) : (
                  <Menu className={navbarStyles.mobileMenuIcon} />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div ref={menuRef} className={navbarStyles.mobileMenuPanel}>
            <div className={navbarStyles.mobileMenuItems}>
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.id}
                    to={item.path}
                    end
                    onClick={() => setIsMenuOpen(false)}
                    className={({ isActive }) =>
                      `${navbarStyles.mobileNavLink.base} ${
                        isActive
                          ? navbarStyles.mobileNavLink.active
                          : navbarStyles.mobileNavLink.inactive
                      }`
                    }
                  >
                    <Icon className={navbarStyles.mobileNavIcon} />
                    <span className={navbarStyles.mobileNavText}>
                      {item.label}
                    </span>
                  </NavLink>
                );
              })}

              <div className={navbarStyles.mobileAuthSection}>
                {isLoggedIn ? (
                  <button
                    onClick={() => {
                      setIsMenuOpen(false);
                      handleLogout();
                    }}
                    className={navbarStyles.mobileAuthIcon}
                  >
                    Logout
                  </button>
                ) : (
                  <a
                    href="/login"
                    className={navbarStyles.mobileLoginButton}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <User className={navbarStyles.mobileAuthIcon} />
                    <span>Login</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
      <style>{navbarCSS}</style>
    </nav>
  );
};

export default Navbar;
