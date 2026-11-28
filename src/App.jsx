/**
 * Cocina Artesana: single-page site for a craft kitchen in Zamboanga City.
 *
 * The page is a short story, told in this order:
 *   Hero (square photo) > Values > Flavors (photo cards) > Signature dishes >
 *   How it works > Our story (contour-map backdrop) > Order
 *
 * Structure
 *   1. Content    - all copy, images and business details live in SITE, VALUES,
 *                   FLAVORS, MENU and STEPS. Replace the [BRACKETED] values.
 *   2. Utilities  - cx(), isPlaceholder(), useInView(), contour generator
 *   3. Primitives - Icon, Reveal, Section, SectionHeading, PhotoFrame
 *   4. Sections   - Header, Hero, Values, Flavors, Menu, HowItWorks, Story,
 *                   Order, Footer
 *   5. App
 *
 * Requires React 17+ (automatic JSX runtime). Photos are served from
 * public/images (Vite). Styles are in ./App.css.
 */
import { memo, useEffect, useRef, useState } from "react";
import "./App.css";

// Photos live in public/images, which Vite serves from the site root.
const sakuraCanal = "/images/sakura-canal.png";
const tokyoSunset = "/images/tokyo-sunset.png";
const boatSakura = "/images/boat-sakura.png";
const toriiAutumn = "/images/torii-autumn.png";

// Dish photos. Save your pictures in public/images with these exact names
// (or change the file names / extensions here).
const sattiPhoto = "/images/satti.png";
const curachaPhoto = "/images/curacha-alavar.png";
const knickerbockerPhoto = "/images/knickerbocker.png";
const pastelPhoto = "/images/pastel.png";

/* -------------------------------------------------------------------------- */
/* 1. Content                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * @typedef {"granite" | "bordeaux" | "mauve" | "blank"} Tone
 * @typedef {{ id: string, name: string, description: string, price: string, tone: Tone, image?: string, alt?: string, position?: string }} MenuItem
 * @typedef {{ id: string, title: string, text: string }} Step
 * @typedef {{ id: string, title: string, text: string, src: string, alt: string, width: number, height: number, position?: string }} Flavor
 */

const SITE = Object.freeze({
  name: "Cocina Artesana",
  city: "Zamboanga City",
  country: "Philippines",
  greeting: "Bienvenidos",
  nav: [
    { href: "#flavors", label: "Flavors" },
    { href: "#signature", label: "Signature dishes" },
    { href: "#story", label: "Our story" },
  ],
  contact: [
    { id: "phone", label: "Phone", value: "[YOUR PHONE NUMBER]", href: (v) => `tel:${v.replace(/[^\d+]/g, "")}` },
    { id: "facebook", label: "Facebook", value: "[YOUR FACEBOOK PAGE]", href: (v) => v },
    { id: "address", label: "Kitchen", value: "[YOUR ADDRESS], Zamboanga City" },
    { id: "hours", label: "Hours", value: "[YOUR OPENING HOURS]" },
  ],
});

const HERO_IMAGE = Object.freeze({
  src: tokyoSunset,
  alt: "White monument with statues in front of a historic building with a clock tower, surrounded by pink flowers",
  width: 678,
  height: 452,
});

const STORY_IMAGE = Object.freeze({
  src: sakuraCanal,
  alt: "Cherry blossom trees leaning over a quiet canal at dusk",
  width: 670,
  height: 458,
});

const VALUES = Object.freeze([
  { id: "hand", icon: "heart", title: "Made by hand", text: "Every dish is cooked in our own kitchen, never reheated from a freezer." },
  { id: "batch", icon: "flame", title: "Small batches", text: "We cook in small amounts so each order gets our full attention." },
  { id: "order", icon: "clock", title: "Cooked to order", text: "Tell us the date and time, and your food is ready when you are." },
]);

/** @type {readonly Flavor[]} */
const FLAVORS = Object.freeze([
  {
    id: "smoked",
    title: "Grilled & Smoked",
    text: "Satti and other skewers, charred over the fire.",
    src: toriiAutumn,
    alt: "Meat grilling over hot coals with smoke rising",
    width: 554,
    height: 361,
    position: "28% center",
  },
  {
    id: "sea",
    title: "From the Sea",
    text: "Curacha and seafood in rich, savory sauces.",
    src: boatSakura,
    alt: "Fresh squid on a wooden board with a lime wedge",
    width: 554,
    height: 554,
    position: "center",
  },
  {
    id: "sweet",
    title: "Sweet Endings",
    text: "Knickerbocker and cold desserts to close the meal.",
    src: sakuraCanal,
    alt: "Chocolate dessert topped with strawberries, raspberries and blueberries",
    width: 670,
    height: 458,
    position: "80% center",
  },
]);

/** @type {readonly MenuItem[]} */
const MENU = Object.freeze([
  {
    id: "satti",
    name: "Satti",
    tone: "granite",
    image: sattiPhoto,
    alt: "Grilled satti skewers served with rice and sweet, spicy sauce",
    position: "center",
    description: "Grilled skewers with the sweet, spicy Zamboanga sauce, served with rice.",
    price: "₱400",
  },
  {
    id: "curacha-alavar",
    name: "Curacha Alavar",
    tone: "bordeaux",
    image: curachaPhoto,
    alt: "Curacha Alavar, spanner crab in a rich, savory sauce",
    position: "center",
    description: "Spanner crab in a rich, savory sauce, a Zamboanga favorite for sharing.",
    price: "₱500",
  },
  {
    id: "knickerbocker",
    name: "Knickerbocker",
    tone: "mauve",
    image: knickerbockerPhoto,
    alt: "Knickerbocker dessert layered with fruit, ice cream and jelly",
    position: "center",
    description: "The layered fruit dessert with ice cream, jelly and sweet syrup, served cold.",
    price: "₱400",
  },
  {
    id: "pastel",
    name: "Pastel de Zamboanga",
    tone: "mauve",
    image: pastelPhoto,
    alt: "Pastel de Zamboanga, a baked savory pastry",
    position: "center",
    description: "Flaky baked pastry with a savory chicken filling, made fresh to order.",
    price: "₱350",
  },
]);

/** @type {readonly Step[]} */
const STEPS = Object.freeze([
  { id: "choose", title: "Choose your dishes", text: "Pick from the menu and tell us how many people you are feeding." },
  { id: "send", title: "Send us your order", text: "Message us with your date and time. We confirm the total and the schedule." },
  { id: "receive", title: "Pick up or get it delivered", text: "Collect from our kitchen or ask about delivery to [YOUR DELIVERY AREA]." },
]);

const CURRENT_YEAR = new Date().getFullYear();

/* -------------------------------------------------------------------------- */
/* 2. Utilities                                                                */
/* -------------------------------------------------------------------------- */

/** Joins truthy class names. */
const cx = (...parts) => parts.filter(Boolean).join(" ");

/** True while a value is still an unfilled [BRACKETED] placeholder. */
const isPlaceholder = (value) => /^\[.*\]/.test(value);

/**
 * Reports whether an element has entered the viewport. Fires once, then stops
 * observing. Falls back to "visible" where IntersectionObserver is missing.
 */
function useInView({ threshold = 0.15, rootMargin = "0px 0px -40px 0px" } = {}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || inView) return undefined;

    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [inView, threshold, rootMargin]);

  return [ref, inView];
}

/**
 * Builds closed, slightly irregular rings around a point, like the contour
 * lines on a topographic map. Pure function: same input, same drawing.
 */
function contourRings({ cx: x0, cy: y0, rings, start, step, seed }) {
  const POINTS = 96;
  return Array.from({ length: rings }, (_, k) => {
    const radius = start + k * step;
    const d = Array.from({ length: POINTS + 1 }, (__, i) => {
      const t = (i / POINTS) * Math.PI * 2;
      const wobble =
        1 +
        0.1 * Math.sin(3 * t + seed + k * 0.35) +
        0.06 * Math.sin(5 * t + seed * 2 - k * 0.5) +
        0.03 * Math.sin(8 * t + k);
      const x = x0 + Math.cos(t) * radius * wobble * 1.25;
      const y = y0 + Math.sin(t) * radius * wobble * 0.8;
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(" ");
    return `${d}Z`;
  });
}

/** Computed once at load; the drawing never changes. */
const CONTOURS = Object.freeze([
  ...contourRings({ cx: 260, cy: 240, rings: 12, start: 30, step: 26, seed: 0.4 }),
  ...contourRings({ cx: 1000, cy: 560, rings: 10, start: 26, step: 28, seed: 2.1 }),
]);

/* -------------------------------------------------------------------------- */
/* 3. Primitives                                                               */
/* -------------------------------------------------------------------------- */

/** Thin-line icon set (24px grid, 1.25 stroke). */
const ICON_PATHS = {
  heart: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />,
  flame: <path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-9Z" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  bag: (
    <>
      <path d="M5.5 8h13l-1 11.5h-11L5.5 8Z" />
      <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
    </>
  ),
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
};

function Icon({ name, size = 24 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {ICON_PATHS[name]}
    </svg>
  );
}

/**
 * Fades its content up when scrolled into view. The hidden state only exists
 * in CSS for users who have not asked for reduced motion.
 */
function Reveal({ as: Tag = "div", delay = 0, className, style, children, ...rest }) {
  const [ref, inView] = useInView();
  return (
    <Tag
      ref={ref}
      className={cx("reveal", inView && "is-visible", className)}
      style={{ "--reveal-delay": `${delay}ms`, ...style }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

function Section({ id, tone = "default", labelledBy, children }) {
  return (
    <section id={id} className="section" data-tone={tone} aria-labelledby={labelledBy}>
      <div className="container">{children}</div>
    </section>
  );
}

function SectionHeading({ id, eyebrow, children, align }) {
  return (
    <Reveal className={cx("stack stack--sm section-heading", align === "center" && "section-heading--center")}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 id={id}>{children}</h2>
    </Reveal>
  );
}

/** Photo with rounded corners. Width comes from the parent. */
function PhotoFrame({ src, alt, width, height, position = "center", eager = false, className }) {
  return (
    <div className={cx("photo", className)}>
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        style={{ objectPosition: position }}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        {...(eager ? { fetchPriority: "high" } : {})}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Sections                                                                 */
/* -------------------------------------------------------------------------- */

function Header() {
  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <a href="#top" className="brand">
          {SITE.name}
        </a>
        <nav className="nav" aria-label="Main">
          {SITE.nav.map(({ href, label }) => (
            <a key={href} href={href} className="nav__link">
              {label}
            </a>
          ))}
          <a href="#order" className="icon-link" aria-label="Go to order details">
            <Icon name="bag" size={22} />
          </a>
          <a href="#order" className="btn btn--solid btn--sm">
            Order now
          </a>
        </nav>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section id="top" className="hero" aria-labelledby="hero-title">
      <div className="container hero__inner">
        <div className="hero__copy">
          <p className="eyebrow eyebrow--inverse">
            {SITE.city} &middot; {SITE.greeting}
          </p>
          <h1 id="hero-title">Small-batch Zamboanga cooking, made to order.</h1>
          <p className="lead">
            Satti, curacha and knickerbocker, cooked in our own kitchen in {SITE.city}. Tell us what
            you want and when, and we cook it for you.
          </p>
          <div className="hero__actions">
            <a href="#order" className="btn btn--solid">
              Place an order
            </a>
            <a href="#signature" className="btn btn--outline">
              See the menu
            </a>
          </div>
        </div>

        <div className="hero-art">
          <PhotoFrame {...HERO_IMAGE} position="46% center" eager className="hero-art__frame" />
          <p className="hero-art__badge">
            <span aria-hidden="true" className="hero-art__dot" />
            Made to order
          </p>
        </div>
      </div>
    </section>
  );
}

function Values() {
  return (
    <section id="values" className="values" aria-label="What we stand for">
      <div className="container">
        <ul className="values__list" role="list">
          {VALUES.map((value, index) => (
            <Reveal as="li" key={value.id} delay={index * 100} className="value">
              <span className="value__icon">
                <Icon name={value.icon} size={26} />
              </span>
              <div>
                <h3>{value.title}</h3>
                <p>{value.text}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Flavors() {
  return (
    <Section id="flavors" labelledBy="flavors-title">
      <div className="stack stack--lg">
        <SectionHeading id="flavors-title" eyebrow="Flavors of Zamboanga" align="center">
          Three ways to taste the Latin City
        </SectionHeading>
        <ul className="photo-cards" role="list">
          {FLAVORS.map((flavor, index) => (
            <Reveal as="li" key={flavor.id} delay={index * 120}>
              <a href="#signature" className="photo-card">
                <PhotoFrame
                  src={flavor.src}
                  alt={flavor.alt}
                  width={flavor.width}
                  height={flavor.height}
                  position={flavor.position}
                />
                <div className="photo-card__text">
                  <h3>{flavor.title}</h3>
                  <p>{flavor.text}</p>
                  <span className="photo-card__more">
                    See dishes <Icon name="arrow" size={18} />
                  </span>
                </div>
              </a>
            </Reveal>
          ))}
        </ul>
      </div>
    </Section>
  );
}

const MenuCard = memo(function MenuCard({ item, index }) {
  const titleId = `menu-${item.id}`;
  const hasPhoto = Boolean(item.image);
  return (
    <Reveal
      as="li"
      delay={index * 100}
      className={cx("card", hasPhoto && "card--photo")}
      data-tone={item.tone}
    >
      <article aria-labelledby={titleId} className="card__article">
        {hasPhoto && (
          <PhotoFrame
            src={item.image}
            alt={item.alt}
            width={600}
            height={450}
            position={item.position}
            className="card__photo"
          />
        )}
        <div className="card__top">
          <h3 id={titleId}>{item.name}</h3>
        </div>
        <div className="card__body">
          <p>{item.description}</p>
          <span className="price">{item.price}</span>
        </div>
      </article>
    </Reveal>
  );
});

function Menu() {
  return (
    <Section id="signature" tone="tint" labelledBy="signature-title">
      <div className="stack stack--lg">
        <SectionHeading id="signature-title" eyebrow="Signature dishes">
          Cooked in small batches, served with care
        </SectionHeading>
        <ul className="cards" role="list">
          {MENU.map((item, index) => (
            <MenuCard key={item.id} item={item} index={index} />
          ))}
        </ul>
        <div className="menu-footer">
          <p className="note">Prices are in Philippine pesos. Ask us about party trays and bulk orders.</p>
          <a href="#order" className="btn btn--primary">
            Place an order
          </a>
        </div>
      </div>
    </Section>
  );
}

function HowItWorks() {
  return (
    <Section id="how-it-works" labelledBy="how-title">
      <div className="stack stack--lg">
        <SectionHeading id="how-title" eyebrow="How it works">
          Order in three steps
        </SectionHeading>
        <ol className="steps">
          {STEPS.map((step, index) => (
            <Reveal as="li" key={step.id} delay={index * 120}>
              <span className="steps__num" aria-hidden="true">
                {index + 1}
              </span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </Section>
  );
}

/** Decorative topographic backdrop for the story section. */
function ContourMap() {
  return (
    <svg
      className="contour-map"
      viewBox="0 0 1200 760"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {CONTOURS.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
}

function Story() {
  return (
    <section id="story" className="section story" data-tone="story" aria-labelledby="story-title">
      <ContourMap />
      <div className="container story__inner">
        <Reveal className="story__art">
          <PhotoFrame {...STORY_IMAGE} position="30% center" />
        </Reveal>
        <Reveal delay={120} className="stack stack--md story__copy">
          <p className="eyebrow eyebrow--inverse">Our story</p>
          <h2 id="story-title">Cooked by hand, in Zamboanga</h2>
          <p className="story__text">
            {SITE.name} is a craft kitchen that cooks the food of {SITE.city} the way it is meant to
            taste. We work in small batches so each order gets our full attention.
          </p>
          <p className="story__text">
            [Add your story here: who you are, how you started, and what makes your recipes yours.]
          </p>
          <p className="story__sign">[YOUR NAME], [YOUR ROLE]</p>
        </Reveal>
      </div>
    </section>
  );
}

/** Renders a contact value as a real link only once the placeholder is replaced. */
function ContactValue({ item }) {
  if (item.href && !isPlaceholder(item.value)) {
    const external = item.id === "facebook";
    return (
      <a
        href={item.href(item.value)}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {item.value}
      </a>
    );
  }
  return item.value;
}

function Order() {
  return (
    <Section id="order" tone="brand" labelledBy="order-title">
      <div className="split">
        <Reveal className="split__lead stack stack--md">
          <p className="eyebrow eyebrow--inverse">Order</p>
          <h2 id="order-title">Hungry? Message us today.</h2>
          <p className="lead lead--narrow">
            Send your order and your preferred pickup time. We reply to confirm.
          </p>
        </Reveal>
        <dl className="contact">
          {SITE.contact.map((item, index) => (
            <Reveal key={item.id} delay={index * 100} className="contact__row">
              <dt>{item.label}</dt>
              <dd>
                <ContactValue item={item} />
              </dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </Section>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <strong>{SITE.name}</strong>
        <span>
          {SITE.city}, {SITE.country}
        </span>
        <small>
          &copy; {CURRENT_YEAR} {SITE.name}
        </small>
      </div>
    </footer>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. App                                                                      */
/* -------------------------------------------------------------------------- */

export default function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Values />
        <Flavors />
        <Menu />
        <HowItWorks />
        <Story />
        <Order />
      </main>
      <Footer />
    </>
  );
}