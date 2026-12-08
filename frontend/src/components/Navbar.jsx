import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  Heart,
  LogOut,
  Menu,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { cartStore } from "../store/cartStore";
import CustomerNotificationBell from "./CustomerNotificationBell";
import axios from "axios";
import API_BASE from "../config";
import "./chrome.css";

export function Brand({ light = false }) {
  return (
    <Link
      to="/"
      className={`craft-brand ${light ? "craft-brand--light" : ""}`}
      aria-label="CrustCraft home"
    >
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 40 40" fill="none">
          <path
            d="M9 28 21 7l13 22c-8 5-17 5-25-1Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M9 28c8 5 17 6 25 1M12 25c6 4 13 5 20 1"
            stroke="currentColor"
            strokeWidth="2"
          />
          <circle cx="21" cy="18" r="2" fill="currentColor" />
          <circle cx="17" cy="25" r="1.5" fill="currentColor" />
          <circle cx="27" cy="25" r="1.8" fill="currentColor" />
        </svg>
      </span>
      <span>
        <b>
          CrustCraft<span className="brand-period">.</span>
        </b>
        <small>PIZZA & BURGERS</small>
      </span>
    </Link>
  );
}

const links = [
  { to: "/", label: "Home" },
  { to: "/menu", label: "The menu" },
  { to: "/about", label: "Our story" },
  { to: "/track", label: "Track order" },
];
export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [favoriteCount, setFavoriteCount] = useState(0);
  const [orderCount, setOrderCount] = useState(0);
  const { currentUser, logout, isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const account = useRef(null);
  const menuButton = useRef(null);
  useEffect(() => {
    const update = (cart) =>
      setCartCount(cart.reduce((sum, item) => sum + item.quantity, 0));
    update(cartStore.getCart());
    return cartStore.subscribe(update);
  }, []);
  useEffect(() => {
    setOpen(false);
    setAccountOpen(false);
  }, [location.pathname]);
  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      if (!currentUser?.id) {
        setFavoriteCount(0);
        setOrderCount(0);
        return;
      }
      const results = await Promise.allSettled([
        axios.get(`${API_BASE}/api/users/${currentUser.id}/favorites`, {
          signal: controller.signal,
        }),
        axios.get(
          `${API_BASE}/api/orders/email/${encodeURIComponent(currentUser.email)}`,
          { signal: controller.signal },
        ),
      ]);
      if (controller.signal.aborted) return;
      setFavoriteCount(
        results[0].status === "fulfilled"
          ? (results[0].value.data.data || []).length
          : 0,
      );
      setOrderCount(
        results[1].status === "fulfilled"
          ? (results[1].value.data.data || []).length
          : 0,
      );
    };
    load();
    window.addEventListener("favorites-updated", load);
    return () => {
      controller.abort();
      window.removeEventListener("favorites-updated", load);
    };
  }, [currentUser?.id, currentUser?.email]);
  useEffect(() => {
    const dismiss = (event) => {
      if (account.current && !account.current.contains(event.target))
        setAccountOpen(false);
    };
    const escape = (event) => {
      if (event.key === "Escape") {
        setAccountOpen(false);
        if (open) {
          setOpen(false);
          menuButton.current?.focus();
        }
      }
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  if (["/login", "/signup", "/admin", "/rider"].includes(location.pathname))
    return null;
  const signOut = () => {
    logout();
    setAccountOpen(false);
    setOpen(false);
    navigate("/");
  };
  return (
    <header className="craft-header">
      <div className="kitchen-strip">
        <span>A little craft. A lot of flavor.</span>
        <span>
          Pizza & burgers, all in good taste <span aria-hidden="true">✳</span>
        </span>
      </div>
      <div className="craft-nav-inner">
        <Brand />
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === "/"}>
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="nav-actions">
          {currentUser && (
            <div className="customer-notifications">
              <CustomerNotificationBell />
            </div>
          )}
          <Link
            to="/favorites"
            className="nav-icon favorites-nav"
            aria-label={`Favorites, ${favoriteCount} items`}
          >
            <Heart size={18} />
            {favoriteCount > 0 && (
              <span className="nav-count">{favoriteCount}</span>
            )}
          </Link>
          <Link
            to="/cart"
            className="nav-cart"
            aria-label={`Shopping bag, ${cartCount} items`}
          >
            <ShoppingBag size={18} />
            <span className="cart-number">{cartCount}</span>
          </Link>
          {currentUser ? (
            <div ref={account} className="account-nav">
              <button
                className="nav-icon"
                aria-label="Your account"
                aria-expanded={accountOpen}
                aria-controls="account-menu"
                onClick={() => setAccountOpen(!accountOpen)}
              >
                <User size={18} />
              </button>
              {accountOpen && (
                <div id="account-menu" className="account-dropdown">
                  <span className="account-name">{currentUser.name}</span>
                  <Link to="/profile">My profile</Link>
                  <Link to="/history">
                    Order history <span>{orderCount}</span>
                  </Link>
                  {isAdmin && <Link to="/admin">Admin dashboard</Link>}
                  <button onClick={signOut}>
                    <LogOut size={14} /> Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link className="nav-login" to="/login">
              Sign in
            </Link>
          )}
          <Link className="nav-order" to="/order">
            Order now <ArrowUpRight size={15} />
          </Link>
          <button
            ref={menuButton}
            className="mobile-menu-toggle"
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>
      {open && (
        <nav
          id="mobile-navigation"
          className="mobile-navigation"
          aria-label="Mobile navigation"
        >
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === "/"}>
              {link.label}
              <ArrowUpRight size={16} />
            </NavLink>
          ))}
          <Link to="/favorites">
            Favorites <span>{favoriteCount}</span>
          </Link>
          {currentUser ? (
            <>
              <Link to="/profile">My profile</Link>
              <Link to="/history">
                Order history <span>{orderCount}</span>
              </Link>
              {isAdmin && <Link to="/admin">Admin dashboard</Link>}
              <button onClick={signOut}>Sign out</button>
            </>
          ) : (
            <>
              <Link to="/login">Sign in</Link>
              <Link to="/signup">Create an account</Link>
            </>
          )}
          <Link to="/order" className="mobile-order">
            Order something good <ArrowUpRight size={16} />
          </Link>
        </nav>
      )}
    </header>
  );
}
