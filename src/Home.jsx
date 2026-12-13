import { useEffect, useState } from "react";
import { api, sectionApi } from "./api";

const home1 = "C:/Users/PC/Videos/pro/img/home_1.jpg";
const home2 = "C:/Users/PC/Videos/pro/img/home_2.jpg";
const home3 = "C:/Users/PC/Videos/pro/img/home_3.jpg";
const home4 = "C:/Users/PC/Videos/pro/img/home_4.jpg";

const Text = ({ children }) => <div className="prose">{children}</div>;

export default function Home({ user }) {
  const [showContact, setShowContact] = useState(false);
  const [settings, setSettings] = useState({});
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [s, secs] = await Promise.all([
          api("/api/public/settings"),
          sectionApi.getPublished(),
        ]);
        setSettings(s);
        setSections(secs);
      } catch (e) {
        console.error("Failed to load homepage data:", e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const siteTitle = settings.site_title || "Krest Victory";
  const tagline = settings.tagline || "";

  const renderSection = (section) => {
    switch (section.type) {
      case "HERO_BANNER":
        return (
          <section className="kv-hero" key={section.id}>
            <div className="container py-5">
              <div className="text-center mb-4">
                <span className="badge bg-success">Masthead</span>
              </div>
              <h1 className="display-4 fw-bold">
                {section.content || tagline || "Your Trusted Trading Platform"}
              </h1>
              <p className="lead text-muted mt-3">
                Experience seamless currency trading with {siteTitle}. Trade with confidence, access competitive pricing, and benefit from secure, real-time transactions.
              </p>
              {section.bannerUrl && (
                <img
                  src={section.bannerUrl}
                  alt=""
                  className="mt-4 img-fluid rounded-3"
                  style={{ maxHeight: "400px", objectFit: "cover" }}
                />
              )}
            </div>
          </section>
        );
      case "COMPANY_INTRO":
      case "CONTACT_INFO":
        return (
          <div className="kv-about" key={section.id}>
            <div className="kv-container">
              <div className="kv-row">
                <div>
                  <h2 className="kv-section-title">{section.title}</h2>
                  <Text>{section.content}</Text>
                </div>
                {section.imageUrl && (
                  <img src={section.imageUrl} alt={section.title} className="img-fluid rounded-3" style={{ maxHeight: "400px", objectFit: "cover" }} />
                )}
              </div>
            </div>
          </div>
        );
      case "PACKAGES":
        return (
          <section className="kv-services" key={section.id}>
            <div className="kv-container">
              <div className="kv-section-head">
                <h2 className="kv-section-title">{section.title}</h2>
                <span className="kv-section-sub">{section.description}</span>
              </div>
              <div className="kv-services-grid">
                {section.items?.map((item, i) => (
                  <div className="kv-service-card" key={i}>
                    <div className="kv-service-icon">{item.icon || "📦"}</div>
                    <h4>{item.title}</h4>
                    {item.price && <div className="kv-card-sub">₹{item.price}</div>}
                    <p>{item.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );
      case "REFERRAL_INFO":
      case "LEVEL_INCOME":
      case "BONANZA_INFO":
      case "SUCCESS_STORIES":
        return (
          <div className="kv-stats" key={section.id}>
            <div className="kv-container">
              <div className="kv-section-head">
                <h2 className="kv-section-title">{section.title}</h2>
                <span className="kv-section-sub">{section.description}</span>
              </div>
              <div className="kv-stats-grid">
                <div className="kv-stat">
                  <div className="kv-stat-value">{section.content}</div>
                  <div className="kv-stat-label">{section.title}</div>
                </div>
              </div>
            </div>
          </div>
        );
      case "ANNOUNCEMENTS":
        return (
          <div className="kv-faq" key={section.id}>
            <div className="kv-container">
              <div className="kv-section-head">
                <h2 className="kv-section-title">{section.title}</h2>
                <span className="kv-section-sub">Latest Announcements</span>
              </div>
              <Text>{section.content}</Text>
            </div>
          </div>
        );
      case "FOOTER":
        return (
          <footer className="kv-footer mt-5" key={section.id}>
            <div className="kv-container">
              <p className="text-center mb-0">
                {section.content || settings.thank_you_text || "Thank you for being part of our community."}
              </p>
              <p className="text-center small text-muted">
                © {new Date().getFullYear()} {siteTitle}. All rights reserved.
              </p>
            </div>
          </footer>
        );
      default:
        return (
          <div className="kv-card" key={section.id}>
            <div className="kv-container">
              <h2 className="kv-section-title">{section.title}</h2>
              <Text>{section.content}</Text>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="kv-home">
      {/* ===== Header / Nav ===== */}
      <header className="kv-nav">
        <div className="container">
          <div className="kv-nav-inner d-flex justify-content-between align-items-center py-3">
            <div className="kv-brand d-flex align-items-center gap-2">
              <span className="kv-crest">KV</span>
              <span className="fw-bold fs-4 text-dark">{siteTitle}</span>
            </div>
            <nav className="kv-nav-links d-flex gap-3">
              <a
                href="#"
                className={`kv-nav-link text-decoration-none ${!showContact ? "fw-bold text-success" : "text-muted"}`}
                onClick={(e) => {
                  e.preventDefault();
                  setShowContact(false);
                }}
              >
                Home
              </a>
              <a
                href="#"
                className={`kv-nav-link text-decoration-none text-muted`}
                onClick={(e) => {
                  e.preventDefault();
                  setShowContact(false);
                }}
              >
                Services
              </a>
              <a
                href="#"
                className={`kv-nav-link text-decoration-none ${showContact ? "fw-bold text-success" : "text-muted"}`}
                onClick={(e) => {
                  e.preventDefault();
                  setShowContact(true);
                }}
              >
                Contact
              </a>
            </nav>
          </div>
        </div>
      </header>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-success" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : showContact ? (
        <>
          <section className="kv-contact-page">
            <div className="kv-container">
              <div className="kv-contact-header">
                <h1 className="kv-contact-title">Contact Us</h1>
                <div className="kv-contact-breadcrumb">
                  <a href="#" onClick={(e) => { e.preventDefault(); setShowContact(false); }}>Home</a> <span>/</span> <span>Contact Us</span>
                </div>
              </div>
              <div className="kv-contact-grid">
                <div className="kv-contact-info">
                  <div className="kv-info-block">
                    <strong>Our office:</strong>
                    <p className="kv-office-address">Krest Space</p>
                  </div>
                  <div className="kv-info-block">
                    <strong>Mail us:</strong>
                    <p className="kv-office-email">support@krestvictory.com</p>
                  </div>
                  <div className="kv-info-block">
                    <strong>Contact us:</strong>
                    <div className="kv-contact-phone">
                      <span className="kv-phone-icon">📞</span>
                      <span>+1 (555) 123-4567</span>
                    </div>
                  </div>
                  <div className="kv-info-block">
                    <strong>Follow us:</strong>
                    <div className="kv-social-icons">
                      <a href="#" className="kv-social-icon">📘</a>
                      <a href="#" className="kv-social-icon">📸</a>
                      <a href="#" className="kv-social-icon">🐦</a>
                    </div>
                  </div>
                </div>
                <div className="kv-contact-form">
                  <form onSubmit={(e) => e.preventDefault()}>
                    <div className="kv-form-row">
                      <input type="text" placeholder="Your Name" className="kv-form-input" />
                      <input type="email" placeholder="Your Email" className="kv-form-input" />
                    </div>
                    <input type="text" placeholder="Subject" className="kv-form-input kv-form-full" />
                    <textarea placeholder="Message" className="kv-form-textarea" rows="4"></textarea>
                    <button type="submit" className="kv-btn-send">📨 Send Message</button>
                  </form>
                </div>
              </div>
            </div>
          </section>
        </>
      ) : (
        <>
          {sections.map(renderSection)}

          {/* ===== Why Choose Us ===== */}
          <section className="kv-why">
            <div className="kv-container">
              <div className="kv-section-head">
                <h2 className="kv-section-title">Why Choose Us!</h2>
                <span className="kv-section-sub">The Best In Currency Exchange</span>
              </div>
              <div className="kv-why-grid">
                {[
                  {
                    title: "Easy To Start",
                    desc: "Get started in minutes with our simple registration process. No complex paperwork, just a few clicks and you're ready to exchange currencies instantly.",
                  },
                  {
                    title: "Safe & Secure",
                    desc: "Your funds are protected with bank-level encryption and multi-layer security protocols.",
                  },
                  {
                    title: "Competitive Rates",
                    desc: "Enjoy the best exchange rates in the market with transparent pricing.",
                  },
                  {
                    title: "Secure Wallet",
                    desc: "Store your currencies safely in our multi-wallet system.",
                  },
                  {
                    title: "Protected By Insurance",
                    desc: "All user funds are fully insured and protected.",
                  },
                  {
                    title: "24/7 Support",
                    desc: "Our dedicated customer support team is available around the clock.",
                  },
                ].map((f, i) => (
                  <div className="kv-why-card" key={i}>
                    <h4>{f.title}</h4>
                    <p>{f.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ===== Services ===== */}
          <section className="services-page">
            <div className="services-header">
              <div className="container">
                <nav className="services-breadcrumb mb-3">
                  <ol className="breadcrumb">
                    <li className="breadcrumb-item"><a href="#">Home</a></li>
                    <li className="breadcrumb-item active">Services</li>
                  </ol>
                </nav>
                <h1 className="services-title">Services</h1>
                <p className="services-subtitle">Buy, Sell And Exchange Currencies</p>
              </div>
            </div>
            <div className="container">
              <div className="row g-4">
                {[
                  {
                    title: "Multiple Wallets",
                    icon: "💼",
                    desc: "Store currencies in various wallets to suit your trading needs. Safety, and Spot wallets with ease and transfer funds between instantly.",
                  },
                  {
                    title: "Instant Transactions",
                    icon: "⚡",
                    desc: "Execute currency exchanges instantly with real-time rates. Fast processing ensures your transactions are completed within seconds, not hours.",
                  },
                  {
                    title: "Daily Payouts",
                    icon: "📅",
                    desc: "Earn daily returns on your investments. Our Main Wallet offers daily payouts with competitive rates, helping you grow your funds consistently.",
                  },
                  {
                    title: "Receive and Transfer",
                    icon: "🔄",
                    desc: "Seamlessly send and receive currency with other users in a secure and efficient manner.",
                  },
                  {
                    title: "Withdrawal Services",
                    icon: "💸",
                    desc: "Withdraw your funds quickly and securely. Submit withdrawal requests from your Spot Wallet and receive your funds through verified payment methods.",
                  },
                  {
                    title: "Affiliate System",
                    icon: "🤝",
                    desc: "Earn income through our affiliate program. Get rewarded for bringing new users to the platform with multi-level commission structure.",
                  },
                ].map((s, i) => (
                  <div key={i} className="col-md-4 col-lg-4">
                    <div className="service-card">
                      <div className="service-icon">{s.icon}</div>
                      <h3 className="service-title">{s.title}</h3>
                      <p className="service-desc">{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ===== FAQs ===== */}
          <section className="kv-faq">
            <div className="kv-container">
              <div className="kv-section-head">
                <h2 className="kv-section-title">FAQs</h2>
                <span className="kv-section-sub">Frequently Asked Questions</span>
              </div>
              <div className="kv-faq-grid">
                <div className="kv-faq-item">
                  <h4>How do I get started with Krest Victory?</h4>
                  <p>Getting started is easy..! Simply register for an account.</p>
                </div>
                <div className="kv-faq-item">
                  <h4>What are the different wallet types and how do they work?</h4>
                </div>
                <div className="kv-faq-item">
                  <h4>How are exchange rates determined?</h4>
                </div>
                <div className="kv-faq-item">
                  <h4>Is my money safe and secure?</h4>
                </div>
                <div className="kv-faq-item">
                  <h4>How do daily payouts work?</h4>
                </div>
                <div className="kv-faq-item">
                  <h4>How can I withdraw my funds?</h4>
                </div>
                <div className="kv-faq-item">
                  <h4>How does the affiliate system work?</h4>
                </div>
                <div className="kv-faq-item">
                  <h4>What is the minimum deposit amount?</h4>
                </div>
              </div>
            </div>
          </section>

          {/* Footer (always shown) */}
          <footer className="kv-footer">
            <div className="kv-container">
              <p className="text-center mb-0">
                © {new Date().getFullYear()} {siteTitle}. All rights reserved.
              </p>
            </div>
          </footer>
        </>
      )}
    </div>
  );
}
