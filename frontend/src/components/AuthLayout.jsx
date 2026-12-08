import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Brand } from "./Navbar";
import "./auth.css";

export default function AuthLayout({ title, description, children }) {
  return (
    <div className="craft-auth">
      <section className="auth-form-side">
        <Brand />
        <div className="auth-form-content">
          <p className="eyebrow">GOOD TO HAVE YOU AT THE TABLE</p>
          <h1>{title}</h1>
          <p className="auth-description">{description}</p>
          {children}
          <Link to="/" className="auth-back">
            <ArrowLeft size={15} /> Back to the good stuff
          </Link>
        </div>
        <span className="auth-signoff">A LITTLE CRAFT. A LOT OF FLAVOR.</span>
      </section>
      <aside className="auth-art" aria-label="CrustCraft cheeseburger">
        <span className="auth-art-kicker">PIZZA & BURGERS / CRUSTCRAFT</span>
        <h2>
          More good
          <br />
          <em>things await.</em>
        </h2>
        <img
          src="/food/artisan-burger.webp"
          alt="Golden cheeseburger with fresh vegetables and melted cheese"
          width="1200"
          height="1200"
        />
        <p>
          Come for the food.
          <br />
          Stay for another bite.
        </p>
        <span className="auth-art-star" aria-hidden="true">
          ✳
        </span>
      </aside>
    </div>
  );
}
