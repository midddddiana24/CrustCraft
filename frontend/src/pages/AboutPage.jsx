import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Flame, Heart, Leaf } from "lucide-react";
import "./about.css";

export default function AboutPage() {
  return (
    <div className="artisan-about">
      <section className="about-intro">
        <div>
          <p className="eyebrow">THE CRUSTCRAFT WAY</p>
          <h1>
            Good food.
            <br />
            Little details.
            <br />
            <em>Big difference.</em>
          </h1>
          <p>
            A golden edge. A generous layer. That first bite you wish could last
            a little longer. That's the idea behind CrustCraft.
          </p>
          <Link className="craft-button" to="/menu">
            Find your kind of good <ArrowRight size={17} />
          </Link>
        </div>
        <div className="about-image">
          <img
            src="/menu-images/pizza/margherita-pizza.png"
            alt="Margherita pizza with mozzarella and fresh basil"
            width="700"
            height="800"
          />
          <span className="about-image-label">
            A LITTLE CRAFT. A LOT OF FLAVOR.
          </span>
        </div>
      </section>
      <section className="about-values">
        <p className="eyebrow">WHAT BRINGS IT ALL TOGETHER</p>
        <h2>All the right ingredients.</h2>
        <div>
          {[
            {
              Icon: Flame,
              title: "A love for the crust",
              copy: "Golden, a little crisp, and just as good at the last bite as the first.",
            },
            {
              Icon: Leaf,
              title: "Something in every layer",
              copy: "Sauce, cheese, toppings, and the balance that makes a favorite worth coming back to.",
            },
            {
              Icon: Heart,
              title: "Room for everyone",
              copy: "A pizza for the table, a burger all to yourself, and sides for the person who always steals a fry.",
            },
          ].map(({ Icon, title, copy }) => (
            <article key={title}>
              <Icon size={26} strokeWidth={1.5} />
              <h3>{title}</h3>
              <p>{copy}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="about-help">
        <div>
          <p className="eyebrow">A FEW GOOD THINGS TO KNOW</p>
          <h2>
            Before your
            <br />
            next bite.
          </h2>
          <Link className="craft-text-link" to="/order">
            Ready to order? <ArrowRight size={16} />
          </Link>
        </div>
        <div className="about-questions">
          <details>
            <summary>Can I make it my own?</summary>
            <p>
              Open <Link to="/menu">the menu</Link> and choose Customize on an
              item to see its available options before adding it to your cart.
            </p>
          </details>
          <details>
            <summary>Where can I check my order?</summary>
            <p>
              Visit <Link to="/track">Track order</Link> and enter your order
              details. Signed-in customers can also open their{" "}
              <Link to="/history">order history</Link>.
            </p>
          </details>
          <details>
            <summary>How do I save my favorites?</summary>
            <p>
              Sign in to your account, then use the heart on a menu item. Your
              saved choices are available on the{" "}
              <Link to="/favorites">favorites page</Link>.
            </p>
          </details>
          <details>
            <summary>What are my delivery and payment options?</summary>
            <p>
              Available choices and delivery details are shown during checkout.
              Review your order summary before placing your order.
            </p>
          </details>
        </div>
      </section>
      <section className="about-closing">
        <p>Enough about us.</p>
        <h2>Let's find your favorite.</h2>
        <Link className="craft-button" to="/menu">
          Explore the menu <ArrowRight size={17} />
        </Link>
      </section>
    </div>
  );
}
