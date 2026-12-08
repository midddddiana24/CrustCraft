import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  ArrowDownRight,
  ArrowRight,
  Flame,
  Leaf,
  UtensilsCrossed,
} from "lucide-react";
import { motion } from "framer-motion";
import useMediaQuery from "../hooks/useMediaQuery";
import API_BASE from "../config";
import FoodCarousel from "../components/FoodCarousel";
import "./home.css";

const collections = [
  {
    name: "For the slice lovers.",
    category: "Pizza",
    image: "/menu-images/pizza/pepperoni-pizza.png",
    detail: "Golden crusts. Generous toppings.",
  },
  {
    name: "Built for big bites.",
    category: "Burgers",
    image: "/menu-images/burgers/classic-burger.png",
    detail: "All the layers you came for.",
  },
  {
    name: "Better on the side.",
    category: "Sides",
    image: "/menu-images/sides/loaded-fries.png",
    detail: "A little extra goes a long way.",
  },
];

function Reveal({ children, className }) {
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export default function HomePage() {
  const [items, setItems] = useState([]);
  const [state, setState] = useState("loading");
  useEffect(() => {
    const controller = new AbortController();
    axios
      .get(`${API_BASE}/api/menu?active=true`, {
        signal: controller.signal,
        timeout: 8000,
      })
      .then(({ data }) => {
        setItems((data.data || []).filter((item) => item.status === "active"));
        setState("ready");
      })
      .catch((error) => {
        if (error.code !== "ERR_CANCELED") setState("error");
      });
    return () => controller.abort();
  }, []);

  return (
    <div className="artisan-home">
      <FoodCarousel />
      <div
        className="flavor-ribbon"
        aria-label="Pizza, burgers, and good company"
      >
        <span>Good food.</span>
        <i>✳</i>
        <span>Good mood.</span>
        <i>✳</i>
        <span>One more bite.</span>
        <i>✳</i>
        <span className="ribbon-extra">Crust us on this.</span>
        <i className="ribbon-extra">✳</i>
      </div>
      <section id="the-menu" className="home-section menu-editorial">
        <Reveal className="section-heading">
          <div>
            <p className="eyebrow">01 / FIND YOUR FAVORITE</p>
            <h2>
              A good kind
              <br />
              of difficult choice.
            </h2>
          </div>
          <div className="section-heading-aside">
            <p>
              Pizza person? Burger person?
              <br />
              There's room for both at this table.
            </p>
            <Link to="/menu" className="craft-text-link">
              The full menu <ArrowRight size={16} />
            </Link>
          </div>
        </Reveal>
        <div className="collection-grid">
          {collections.map((collection, index) => {
            const featured = items.find(
              (item) =>
                item.category?.toLowerCase() ===
                  collection.category.toLowerCase() && item.stock > 0,
            );
            return (
              <Reveal className="collection" key={collection.category}>
                <Link
                  to="/menu"
                  className="collection-image-link"
                  aria-label={`Explore ${collection.category.toLowerCase()}`}
                >
                  <img
                    src={featured?.imageUrl || collection.image}
                    alt={featured?.name || collection.category}
                    loading="lazy"
                    width="600"
                    height="600"
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src = collection.image;
                    }}
                  />
                  <span className="collection-index">
                    0{index + 1} / {collection.category.toUpperCase()}
                  </span>
                  <span className="collection-arrow">
                    <ArrowDownRight size={21} />
                  </span>
                </Link>
                <div className="collection-copy">
                  <h3>{collection.name}</h3>
                  <p>{collection.detail}</p>
                  {featured && (
                    <p className="featured-menu-item">
                      {featured.name}{" "}
                      <span>
                        ₱{Number(featured.price).toLocaleString("en-PH")}
                      </span>
                    </p>
                  )}
                </div>
              </Reveal>
            );
          })}
        </div>
        <p className="menu-availability" role="status">
          {state === "loading"
            ? "Checking the kitchen’s current menu…"
            : state === "error"
              ? "The live menu is currently unavailable. These images introduce our food collections; prices and availability appear when the kitchen reconnects."
              : items.length
                ? "Current prices come straight from the kitchen. Explore the menu for availability and options."
                : "The kitchen’s menu is being updated. Check the menu again soon."}
        </p>
      </section>
      <section className="craft-story-section">
        <div className="home-section craft-story-grid">
          <Reveal className="craft-story-image">
            <img
              src="/menu-images/pizza/margherita-pizza.png"
              alt="Golden margherita pizza topped with tomatoes, mozzarella and basil"
              loading="lazy"
              width="700"
              height="800"
            />
            <span className="image-footnote">
              THE DETAILS MAKE THE DIFFERENCE.
            </span>
          </Reveal>
          <Reveal className="craft-story-copy">
            <p className="eyebrow">02 / A LITTLE MORE CRAFT</p>
            <h2>
              Nothing good
              <br />
              happens
              <br />
              <em>by accident.</em>
            </h2>
            <p>
              It starts with the crust. Then the sauce, the cheese, and the
              toppings that make it yours. Every part has a place. Every bite
              brings it together.
            </p>
            <div className="craft-values">
              {[
                {
                  Icon: Flame,
                  title: "Golden at the edges",
                  copy: "That last bite of crust matters, too.",
                },
                {
                  Icon: Leaf,
                  title: "Full of the good stuff",
                  copy: "Color, texture, and flavor in every layer.",
                },
                {
                  Icon: UtensilsCrossed,
                  title: "Made to be shared",
                  copy: "Bring your people. Find your favorites.",
                },
              ].map(({ Icon, title, copy }) => (
                <div key={title}>
                  <Icon size={20} strokeWidth={1.5} />
                  <div>
                    <h3>{title}</h3>
                    <p>{copy}</p>
                  </div>
                </div>
              ))}
            </div>
            <Link to="/about" className="craft-text-link">
              A little about CrustCraft <ArrowRight size={16} />
            </Link>
          </Reveal>
        </div>
      </section>
      <section className="home-section closing-section">
        <Reveal>
          <p className="eyebrow">03 / FOLLOW YOUR CRAVING</p>
          <h2>
            Your next
            <br />
            <em>“one more bite.”</em>
          </h2>
          <p>Round up your favorites. We'll meet you at the menu.</p>
          <Link className="craft-button" to="/order">
            Let's order something good <ArrowRight size={18} />
          </Link>
        </Reveal>
        <span className="closing-star" aria-hidden="true">
          ✳
        </span>
      </section>
    </div>
  );
}
