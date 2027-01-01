import { useState } from "react";
import { Link } from "react-router-dom";
import { LOCAL_SEO_LINKS } from "../data/seoRoutes";
import {
  FaInstagram,
  FaLinkedin,
  FaLinkedinIn,
  FaWhatsapp,
  FaFacebookF,
  FaEnvelope,
  FaPaperPlane,
  FaMapMarkerAlt,
  FaPhone,
  FaHeart,
} from "react-icons/fa";
import { toast } from "react-toastify";
import appStoreIcon from "../assets/appstoreicon.svg";
import playStoreIcon from "../assets/playstoreicon.svg";
import AndesLogo from "./AndesLogo";
import { useHoliday } from "../context/HolidayContext";
import SnowCap from "./holiday/SnowCap";
import { trackEvent } from "../utils/analytics";

const MyFooter = () => {
  const [rezonnaOpen, setRezonnaOpen] = useState(false);
  const { isWinter, isNewYear, features, newYearFeatures } = useHoliday();
  const showFooterWinter = isWinter && features?.footerScene !== false;
  const showFooterNewYear = isNewYear && newYearFeatures?.footerScene !== false;
  const showFooterSeasonal = showFooterWinter || showFooterNewYear;
  const handleSubscribe = (e) => {
    e.preventDefault();
    trackEvent("Newsletter Subscribed", { section: "footer" });
    toast.success("Thanks for subscribing!");
    e.target.reset();
  };

  const currentYear = new Date().getFullYear();

  return (
    <footer
      data-amp-section="footer"
      className={`relative font-sans ${showFooterSeasonal ? "" : "bg-[#081A31] border-t border-white/10"}`}
    >
      <SnowCap variant="footer-drift" />
      <div className="bg-[#081A31] text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Column 1: Brand & Pune Contact */}
          <div className="lg:col-span-4 space-y-5">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <AndesLogo
                withWhiteBg
                interactive
                alt="Andes Laundry"
                className="h-9 w-9 rounded-xl p-1 shadow-sm"
              />
              <span className="font-display text-2xl font-extrabold text-white tracking-[-0.03em]">
                Andes
              </span>
            </Link>

            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              No laundry load with Andes on board. 24-hour doorstep laundry, steam press, dry cleaning, and shoe care across Kothrud, Karve Nagar, and Pune.
            </p>

            <ul className="space-y-2.5 text-sm text-slate-300">
              <li className="flex items-start gap-3">
                <FaMapMarkerAlt className="text-[#7CC4FF] mt-1 shrink-0" />
                <span>
                  <strong className="text-white font-semibold">Pune Dark Store:</strong>{" "}
                  7/1/A/28, Dnydeep Colony, Wanawari, Hingne Budrukh, Karvenagar, Pune, Maharashtra 411052
                </span>
              </li>
              <li className="flex items-start gap-3">
                <FaMapMarkerAlt className="text-slate-500 mt-1 shrink-0" />
                <span>
                  <strong className="text-slate-200 font-semibold">Registered Office:</strong>{" "}
                  Lodha Supremus, Tower II, <span className="whitespace-nowrap">B&#8209;603</span>, Wagle Industrial Estate, Thane West, Maharashtra 400604
                </span>
              </li>
              <li className="flex items-center gap-3">
                <FaPhone className="text-slate-500 shrink-0" />
                <a href="tel:+918626076578" className="hover:text-white transition-colors">
                  +91 86260 76578
                </a>
              </li>
              <li className="flex items-center gap-3">
                <FaEnvelope className="text-slate-500 shrink-0" />
                <a href="mailto:care@andes.co.in" className="hover:text-white transition-colors">
                  care@andes.co.in
                </a>
              </li>
            </ul>

            <div className="flex items-center gap-2.5 pt-1 flex-wrap">
              <a
                href="https://www.instagram.com/andes.now/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Andes on Instagram"
                className="w-9 h-9 rounded-full bg-white/[0.08] flex items-center justify-center text-slate-300 hover:bg-[#0A6FD8] hover:text-white transition-colors"
              >
                <FaInstagram size={14} />
              </a>
              <a
                href="https://www.linkedin.com/company/andesnow/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Andes on LinkedIn"
                className="w-9 h-9 rounded-full bg-white/[0.08] flex items-center justify-center text-slate-300 hover:bg-[#0A6FD8] hover:text-white transition-colors"
              >
                <FaLinkedin size={14} />
              </a>
              <a
                href="https://x.com/just_andes"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Andes on X"
                className="w-9 h-9 rounded-full bg-white/[0.08] flex items-center justify-center text-slate-300 hover:bg-[#0A6FD8] hover:text-white transition-colors"
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://www.facebook.com/people/Andes-Laundry/61589305306868/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Andes on Facebook"
                className="w-9 h-9 rounded-full bg-white/[0.08] flex items-center justify-center text-slate-300 hover:bg-[#0A6FD8] hover:text-white transition-colors"
              >
                <FaFacebookF size={13} />
              </a>
              <a
                href="https://wa.me/918626076578"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Message Andes on WhatsApp"
                className="w-9 h-9 rounded-full bg-white/[0.08] flex items-center justify-center text-slate-300 hover:bg-emerald-600 hover:text-white transition-colors"
              >
                <FaWhatsapp size={14} />
              </a>
            </div>
          </div>

          {/* Mobile 2-Col Side-by-Side Links Wrapper (preserves lg:col-span-2 on desktop) */}
          <div className="grid grid-cols-2 gap-6 sm:contents">
          {/* Column 2: Company */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-white font-bold text-sm mb-4">Company</h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About us
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-white transition-colors">
                  How it works
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-white transition-colors">
                  Services &amp; pricing
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Contact us
                </Link>
              </li>
              <li>
                <a
                  href="mailto:care@andes.co.in?subject=Careers%20at%20Andes"
                  className="inline-block py-1 hover:text-white transition-colors"
                >
                  Careers
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Support & Legal */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-white font-bold text-sm mb-4">Support</h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/andes-assured" className="hover:text-white transition-colors">
                  Andes Assured
                </Link>
              </li>
              <li>
                <Link to="/download" className="hover:text-white transition-colors">
                  Download app
                </Link>
              </li>
              <li>
                <Link to="/other" className="inline-flex items-center min-h-[28px] hover:text-white transition-colors">
                  Terms &amp; damage policy
                </Link>
              </li>
              <li>
                <Link to="/other#refunds" className="inline-flex items-center min-h-[28px] hover:text-white transition-colors">
                  Refund &amp; cancellation policy
                </Link>
              </li>
              <li>
                <Link to="/privacypolicy" className="inline-flex items-center min-h-[28px] hover:text-white transition-colors">
                  Privacy policy
                </Link>
              </li>
            </ul>
          </div>
          </div>

          {/* Column 4: Newsletter & Official App Store Badges */}
          <div className="lg:col-span-4 space-y-6">
            <div>
              <h3 className="font-display text-white font-bold text-sm mb-2">Stay updated</h3>
              <p className="text-sm text-slate-400 mb-3.5">
                Occasional Pune offers and seasonal care tips.
              </p>
              <form className="flex" onSubmit={handleSubscribe}>
                <label htmlFor="footer-newsletter-email" className="sr-only">Email address</label>
                <input
                  id="footer-newsletter-email"
                  type="email"
                  placeholder="Enter your email"
                  className="bg-white/[0.06] text-white px-4 py-2.5 rounded-l-xl w-full text-[16px] sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#0A6FD8] border border-white/10 placeholder:text-slate-400"
                  required
                />
                <button
                  type="submit"
                  aria-label="Subscribe"
                  className="bg-[#0859B0] text-white px-4 py-2.5 rounded-r-xl hover:bg-[#06478E] transition-colors shrink-0"
                >
                  <FaPaperPlane size={12} />
                </button>
              </form>
              <p className="text-[11px] text-slate-400 mt-2">
                Unsubscribe anytime. See our <Link to="/privacypolicy" className="underline hover:text-white">Privacy Policy</Link>.
              </p>
            </div>

            <div>
              <h3 className="font-display text-white font-bold text-sm mb-3">Get the Andes app</h3>
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href="https://apps.apple.com/in/app/andes/id6747010488"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-amp-event="App Download Clicked"
                  data-amp-tag="footer_app_store"
                  data-amp-value="ios"
                  className="inline-flex items-center gap-2.5 h-11 px-3.5 rounded-xl bg-black/80 hover:bg-black border border-white/15 text-white transition-all hover:-translate-y-0.5"
                >
                  <img src={appStoreIcon} alt="Apple App Store" className="w-6 h-6 rounded-md shrink-0" />
                  <span className="flex flex-col text-left leading-none">
                    <span className="text-[9px] text-slate-300 font-medium">Download on the</span>
                    <span className="text-[13px] font-bold tracking-tight mt-0.5">App Store</span>
                  </span>
                </a>
                <a
                  href="https://play.google.com/store/apps/details?id=com.andes.laundry"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-amp-event="App Download Clicked"
                  data-amp-tag="footer_play_store"
                  data-amp-value="android"
                  className="inline-flex items-center gap-2.5 h-11 px-3.5 rounded-xl bg-black/80 hover:bg-black border border-white/15 text-white transition-all hover:-translate-y-0.5"
                >
                  <img src={playStoreIcon} alt="Google Play Store" className="w-6 h-6 shrink-0" />
                  <span className="flex flex-col text-left leading-none">
                    <span className="text-[9px] text-slate-300 font-medium uppercase">Get it on</span>
                    <span className="text-[13px] font-bold tracking-tight mt-0.5">Google Play</span>
                  </span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Areas We Serve in Pune (Local SEO Interlinking) */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3">
            Areas We Serve in Pune (Kothrud, Karve Nagar &amp; 10 km Radius)
          </p>
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-300">
            {LOCAL_SEO_LINKS.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                data-amp-event="Navigation Clicked"
                data-amp-section="footer_local_seo"
                data-amp-tag={`footer_seo_${item.area.toLowerCase().replace(/\s+/g, '_')}`}
                className="hover:text-[#7CC4FF] transition-colors"
              >
                {item.shortLabel}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10 bg-[#051223]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col md:flex-row justify-between items-center gap-3 text-xs text-slate-400">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-2.5 gap-y-1.5">
            <span>© {currentYear} ANDES Services Private Limited. All rights reserved.</span>
            <span className="hidden sm:inline text-slate-600" aria-hidden="true">·</span>

            <div
              className="relative inline-flex items-center group"
              onMouseLeave={() => setRezonnaOpen(false)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setRezonnaOpen(false);
              }}
            >
              <button
                type="button"
                onClick={() => setRezonnaOpen((v) => !v)}
                aria-expanded={rezonnaOpen}
                className="inline-flex items-center text-xs text-slate-400 hover:text-slate-200 transition-colors cursor-pointer bg-transparent border-0 p-0 font-sans"
              >
                AI communications powered by
              </button>
              <a
                href="https://rezonna.com/?utm_source=andes&utm_medium=footer"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Rezonna (opens in a new tab)"
                className="inline-flex items-center ml-1.5 align-middle opacity-80 hover:opacity-100 transition-opacity"
              >
                <img
                  src="/media/rezonna-wordmark.png"
                  alt="Rezonna"
                  width={832}
                  height={161}
                  loading="lazy"
                  decoding="async"
                  className="h-[13px] w-auto block"
                  style={{ filter: "brightness(0) invert(0.92)" }}
                />
              </a>

              <div
                className={`absolute bottom-full left-1/2 -translate-x-1/2 md:left-0 md:translate-x-0 pb-2.5 z-40 transition-all duration-150 ${
                  rezonnaOpen
                    ? "opacity-100 visible translate-y-0 pointer-events-auto"
                    : "opacity-0 invisible translate-y-1 pointer-events-none group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:pointer-events-auto group-focus-within:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:pointer-events-auto"
                }`}
              >
                <div className="w-64 rounded-2xl bg-[#081A31] border border-white/15 shadow-2xl p-4 text-left">
                  <div className="flex items-center justify-between gap-2">
                    <img
                      src="/media/rezonna-wordmark.png"
                      alt="Rezonna"
                      width={832}
                      height={161}
                      loading="lazy"
                      decoding="async"
                      className="h-[13px] w-auto block"
                      style={{ filter: "brightness(0) invert(1)" }}
                    />
                    <a
                      href="https://rezonna.com/?utm_source=andes&utm_medium=footer"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-medium text-[#7CC4FF] hover:text-white transition-colors whitespace-nowrap"
                    >
                      rezonna.com ↗
                    </a>
                  </div>
                  <p className="text-[11.5px] text-slate-300 leading-relaxed mt-2">
                    Powers Shreya AI across voice and web chat for Andes.
                  </p>
                  <div className="border-t border-white/10 mt-3 pt-2.5 space-y-2">
                    <p className="text-[10px] uppercase tracking-[0.12em] font-semibold text-slate-400">
                      Co-founders
                    </p>
                    <a
                      href="https://www.linkedin.com/in/gshubham533"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group/person flex items-center justify-between gap-2 rounded-lg py-0.5 text-slate-200 hover:text-white transition-colors"
                    >
                      <span className="min-w-0">
                        <span className="block text-[12px] font-semibold leading-tight">
                          Shubham Gupta
                        </span>
                        <span className="block text-[10.5px] text-slate-400 leading-tight mt-0.5">
                          Co-founder &amp; CEO
                        </span>
                      </span>
                      <FaLinkedinIn
                        size={12}
                        className="shrink-0 text-slate-400 group-hover/person:text-[#7CC4FF] transition-colors"
                        aria-hidden="true"
                      />
                    </a>
                    <a
                      href="https://www.linkedin.com/in/shlok-sawant/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group/person flex items-center justify-between gap-2 rounded-lg py-0.5 text-slate-200 hover:text-white transition-colors"
                    >
                      <span className="min-w-0">
                        <span className="block text-[12px] font-semibold leading-tight">
                          Shlok Sawant
                        </span>
                        <span className="block text-[10.5px] text-slate-400 leading-tight mt-0.5">
                          Co-founder &amp; CTO
                        </span>
                      </span>
                      <FaLinkedinIn
                        size={12}
                        className="shrink-0 text-slate-400 group-hover/person:text-[#7CC4FF] transition-colors"
                        aria-hidden="true"
                      />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <p className="shrink-0">
            {showFooterNewYear
              ? "Happy New Year 2027 · "
              : showFooterWinter
              ? "Season's Greetings · "
              : ""}
            Made with{" "}
            <FaHeart className="inline text-rose-500 text-[10px] mx-0.5" /> in Pune, India
          </p>
        </div>
      </div>
      </div>
    </footer>
  );
};

export default MyFooter;
