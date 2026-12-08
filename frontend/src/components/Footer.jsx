import React from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Brand } from "./Navbar";

export default function Footer() {
  const { pathname } = useLocation();
  if (["/login", "/signup", "/admin", "/rider"].includes(pathname)) return null;
  return (
    <footer className="craft-footer">
      <div className="footer-main">
        <div>
          <Brand light />
          <p>
            For the love of a good slice.
            <br />
            And a really good burger.
          </p>
        </div>
        <nav aria-label="Footer navigation">
          <Link to="/menu">
            The menu <ArrowUpRight size={14} />
          </Link>
          <Link to="/about">
            Our story <ArrowUpRight size={14} />
          </Link>
          <Link to="/track">
            Track your order <ArrowUpRight size={14} />
          </Link>
          <Link to="/history">
            Order history <ArrowUpRight size={14} />
          </Link>
        </nav>
        <div className="footer-note">
          <span>A LITTLE CRAFT. A LOT OF FLAVOR.</span>
          <b>
            See you at
            <br />
            the next bite.
          </b>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} CrustCraft.</span>
        <span>A student-built food ordering experience.</span>
        <a href="#main-content">Back to top ↑</a>
      </div>
    </footer>
  );
}
