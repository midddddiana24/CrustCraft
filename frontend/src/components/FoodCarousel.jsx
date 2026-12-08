import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import useMediaQuery from "../hooks/useMediaQuery";
import { ArrowDown, ArrowLeft, ArrowRight, ChevronDown } from "lucide-react";
import "./food-carousel.css";

const PIZZA = "/food/artisan-pizza.webp";
const BURGER = "/food/artisan-burger.webp";
const stops = [0, 0.28, 0.66, 0.9];
const chapters = [
  "The whole good thing",
  "A slice of something special",
  "Meet your other craving",
  "Good from top to bottom",
];

function Pizza({ progress }) {
  const x = useTransform(progress, [0.05, 0.29], ["0%", "7%"]);
  const y = useTransform(progress, [0.05, 0.29], ["0%", "-11%"]);
  const rotate = useTransform(progress, [0.05, 0.29], [0, 9]);
  const cheeseOpacity = useTransform(
    progress,
    [0.04, 0.11, 0.36, 0.46],
    [0, 0.85, 0.85, 0],
  );
  const strand = useTransform(progress, [0.05, 0.29], [0, 11]);
  const d1 = useTransform(
    strand,
    (v) => `M 50 21 Q ${53 + v / 2} 29 ${50 + v * 0.65} ${21 - v}`,
  );
  const d2 = useTransform(
    strand,
    (v) => `M 50 34 Q ${51 + v / 2} 40 ${50 + v * 0.65} ${34 - v}`,
  );
  const d3 = useTransform(
    strand,
    (v) => `M 67 33 Q ${66 + v / 2} 35 ${67 + v * 0.65} ${33 - v}`,
  );
  return (
    <div
      className="pizza-parts"
      role="img"
      aria-label="Artisan pepperoni pizza with a slice that separates as you scroll"
    >
      <img
        className="pizza-base"
        src={PIZZA}
        alt=""
        width="1280"
        height="1280"
        fetchpriority="high"
      />
      <motion.svg
        className="cheese-strands"
        viewBox="0 0 100 100"
        style={{ opacity: cheeseOpacity }}
        aria-hidden="true"
      >
        <motion.path d={d1} />
        <motion.path d={d2} />
        <motion.path d={d3} />
      </motion.svg>
      <motion.img
        className="pizza-slice"
        src={PIZZA}
        alt=""
        width="1280"
        height="1280"
        style={{ x, y, rotate }}
      />
    </div>
  );
}

function Burger({ progress }) {
  const top = useTransform(progress, [0.67, 0.91, 1], ["0%", "-13%", "0%"]);
  const middle = useTransform(progress, [0.67, 0.91, 1], ["0%", "-5%", "0%"]);
  const patty = useTransform(progress, [0.67, 0.91, 1], ["0%", "3%", "0%"]);
  const bottom = useTransform(progress, [0.67, 0.91, 1], ["0%", "10%", "0%"]);
  return (
    <div
      className="burger-parts"
      role="img"
      aria-label="Cheeseburger with toasted bun, fresh vegetables, melted cheddar and a grilled patty"
    >
      <motion.img
        src={BURGER}
        className="burger-top"
        alt=""
        width="1280"
        height="1280"
        style={{ y: top }}
      />
      <motion.img
        src={BURGER}
        className="burger-middle"
        alt=""
        width="1280"
        height="1280"
        style={{ y: middle }}
      />
      <motion.img
        src={BURGER}
        className="burger-patty"
        alt=""
        width="1280"
        height="1280"
        style={{ y: patty }}
      />
      <motion.img
        src={BURGER}
        className="burger-bottom"
        alt=""
        width="1280"
        height="1280"
        style={{ y: bottom }}
      />
    </div>
  );
}

export default function FoodCarousel() {
  const scene = useRef(null);
  const touch = useRef(null);
  const [chapter, setChapter] = useState(0);
  const [manualProduct, setManualProduct] = useState(0);
  const prefersReducedMotion = useMediaQuery(
    "(prefers-reduced-motion: reduce)",
  );
  const compactViewport = useMediaQuery(
    "(max-height: 644px), (min-width: 761px) and (max-width: 900px) and (max-height: 740px)",
  );
  const reduceMotion = prefersReducedMotion || compactViewport;
  const { scrollYProgress: rawProgress } = useScroll({
    target: scene,
    offset: ["start start", "end end"],
  });
  const scrollYProgress = useSpring(rawProgress, {
    stiffness: 90,
    damping: 26,
    mass: 0.35,
  });
  const pizzaX = useTransform(
    scrollYProgress,
    [0, 0.37, 0.64, 1],
    ["0%", "0%", "-155%", "-155%"],
  );
  const burgerX = useTransform(
    scrollYProgress,
    [0, 0.37, 0.64, 1],
    ["155%", "155%", "0%", "0%"],
  );
  const pizzaRotate = useTransform(
    scrollYProgress,
    [0, 0.37, 0.64],
    [-9, 0, -28],
  );
  const burgerRotate = useTransform(scrollYProgress, [0.37, 0.64], [18, -5]);
  const background = useTransform(
    scrollYProgress,
    [0.35, 0.65],
    ["#f5ebdd", "#e9e9d8"],
  );
  const detailOpacity = useTransform(
    scrollYProgress,
    [0.08, 0.2, 0.36, 0.43],
    [0, 1, 1, 0],
  );
  const burgerDetail = useTransform(
    scrollYProgress,
    [0.67, 0.82, 0.96, 1],
    [0, 1, 1, 0],
  );
  const pizzaOpacity = useTransform(scrollYProgress, [0.4, 0.57], [1, 0]);
  const burgerOpacity = useTransform(scrollYProgress, [0.43, 0.61], [0, 1]);
  const progressWidth = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  const isBurger = reduceMotion ? manualProduct === 1 : chapter >= 2;

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const next = value < 0.15 ? 0 : value < 0.5 ? 1 : value < 0.77 ? 2 : 3;
    setChapter((old) => (old === next ? old : next));
  });
  useEffect(() => {
    if (reduceMotion) setManualProduct(0);
  }, [reduceMotion]);

  const goTo = (index) => {
    if (reduceMotion) {
      setManualProduct(index >= 2 ? 1 : 0);
      return;
    }
    const el = scene.current;
    if (!el) return;
    const start = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({
      top:
        start +
        (el.offsetHeight - window.innerHeight) *
          stops[Math.max(0, Math.min(3, index))],
      behavior: "smooth",
    });
  };
  const changeProduct = () => {
    if (reduceMotion) setManualProduct((old) => (old === 0 ? 1 : 0));
    else goTo(isBurger ? 0 : 2);
  };
  const onTouchEnd = (event) => {
    if (!touch.current) return;
    const dx = event.changedTouches[0].clientX - touch.current.x;
    const dy = event.changedTouches[0].clientY - touch.current.y;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) changeProduct();
    touch.current = null;
  };

  return (
    <section
      ref={scene}
      className={`food-story ${reduceMotion ? "food-story--reduced" : ""}`}
      aria-label="Pizza and burger showcase"
    >
      <motion.div
        className="food-stage"
        style={{
          backgroundColor: reduceMotion
            ? isBurger
              ? "#e9e9d8"
              : "#f5ebdd"
            : background,
        }}
      >
        <div className="food-stage-inner">
          <div className="hero-topline">
            <span>Pizza. Burgers. The good stuff.</span>
            <span className="hero-edition">The CrustCraft kitchen / 01</span>
          </div>
          <div className="food-layout">
            <div className="food-copy">
              <p className="eyebrow">
                <span className="tiny-star">✳</span> A little craft. A lot of
                flavor.
              </p>
              <h1 className={isBurger ? "burger-title" : ""}>
                {isBurger ? (
                  <>
                    Stacked
                    <br />
                    with <em>good</em>
                    <br /> intentions.
                  </>
                ) : (
                  <>
                    Good things
                    <br />
                    come in
                    <br /> <em>slices.</em>
                  </>
                )}
              </h1>
              <p className="food-description">
                {isBurger
                  ? "Golden buns. Melty cheese. A proper, juicy bite. Meet the other half of your cravings."
                  : "Golden edges, melty middles, and one more slice. Pizza and burgers worth slowing down for."}
              </p>
              <div className="hero-actions">
                <Link className="craft-button" to="/menu">
                  Find your favorite <ArrowRight size={18} />
                </Link>
                <a className="craft-text-link" href="#the-menu">
                  Explore the menu <ChevronDown size={15} />
                </a>
              </div>
              <div className="hero-footnote">
                <span className="small-rule" /> Big flavor. No small details.
              </div>
            </div>
            <div
              className="food-art"
              onTouchStart={(event) => {
                touch.current = {
                  x: event.touches[0].clientX,
                  y: event.touches[0].clientY,
                };
              }}
              onTouchEnd={onTouchEnd}
            >
              <div className="art-orbit" aria-hidden="true" />
              <span className="food-watermark" aria-hidden="true">
                {isBurger ? "STACK" : "SLICE"}
              </span>
              <div className="craft-seal" aria-hidden="true">
                <span>MADE OF</span>
                <b>
                  good
                  <br />
                  things.
                </b>
                <span>CRUSTCRAFT</span>
              </div>
              <motion.div
                className="food-slide pizza-slide"
                style={{
                  x: reduceMotion ? "0%" : pizzaX,
                  rotate: reduceMotion ? -9 : pizzaRotate,
                  opacity: reduceMotion ? (isBurger ? 0 : 1) : pizzaOpacity,
                }}
                aria-hidden={isBurger}
              >
                {reduceMotion ? (
                  <img
                    src={PIZZA}
                    alt="Whole artisan pepperoni pizza"
                    width="1280"
                    height="1280"
                  />
                ) : (
                  <Pizza progress={scrollYProgress} />
                )}
              </motion.div>
              <motion.div
                className="food-slide burger-slide"
                style={{
                  x: reduceMotion ? "0%" : burgerX,
                  rotate: reduceMotion ? -5 : burgerRotate,
                  opacity: reduceMotion ? (isBurger ? 1 : 0) : burgerOpacity,
                }}
                aria-hidden={!isBurger}
              >
                {reduceMotion ? (
                  <img
                    src={BURGER}
                    alt="Artisan cheeseburger"
                    width="1280"
                    height="1280"
                  />
                ) : (
                  <Burger progress={scrollYProgress} />
                )}
              </motion.div>
              {!reduceMotion && (
                <>
                  <motion.div
                    className="ingredient-note pizza-note"
                    style={{ opacity: detailOpacity }}
                  >
                    <span>01 / THE PULL</span>
                    <b>Go on. Take a slice.</b>
                    <i>Golden crust. Melted mozzarella.</i>
                  </motion.div>
                  <motion.div
                    className="ingredient-note burger-note"
                    style={{ opacity: burgerDetail }}
                  >
                    <span>02 / THE STACK</span>
                    <b>Every layer earns its place.</b>
                    <i>Toasted bun. Cheddar. Grilled patty.</i>
                  </motion.div>
                </>
              )}
              <div className="food-caption">
                <span>{isBurger ? "02" : "01"} / THE CRAVING COLLECTION</span>
                <b>{isBurger ? "The burger" : "The pepperoni"}</b>
              </div>
            </div>
          </div>
          <div className="carousel-bottom">
            <a href="#the-menu" className="scroll-cue">
              <span className="scroll-circle">
                <ArrowDown size={17} />
              </span>
              <span>
                {reduceMotion
                  ? "Discover the menu"
                  : "Scroll for the good part"}
              </span>
            </a>
            <div
              className="carousel-controls"
              role="group"
              aria-label="Choose featured food"
              onKeyDown={(event) => {
                if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
                  event.preventDefault();
                  changeProduct();
                }
              }}
            >
              <button
                className="carousel-arrow"
                onClick={changeProduct}
                aria-label="Previous food"
              >
                <ArrowLeft size={18} />
              </button>
              <button
                className={
                  !isBurger ? "product-select is-active" : "product-select"
                }
                aria-pressed={!isBurger}
                onClick={() => goTo(0)}
              >
                01 <span>Pizza</span>
              </button>
              <span className="control-divider" />
              <button
                className={
                  isBurger ? "product-select is-active" : "product-select"
                }
                aria-pressed={isBurger}
                onClick={() => goTo(2)}
              >
                02 <span>Burger</span>
              </button>
              <button
                className="carousel-arrow"
                onClick={changeProduct}
                aria-label="Next food"
              >
                <ArrowRight size={18} />
              </button>
            </div>
            <span
              className="chapter-label"
              aria-live="polite"
              aria-atomic="true"
            >
              {reduceMotion
                ? isBurger
                  ? chapters[2]
                  : chapters[0]
                : chapters[chapter]}
            </span>
          </div>
        </div>
        {!reduceMotion && (
          <div className="scene-progress" aria-hidden="true">
            <motion.div style={{ width: progressWidth }} />
          </div>
        )}
      </motion.div>
    </section>
  );
}
