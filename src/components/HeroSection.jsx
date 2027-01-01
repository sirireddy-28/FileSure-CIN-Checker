// Immersive liquid-metal hero section with lightweight multi-stop SVG wave ribbons.
function HeroSection() {
  return (
    <section id="top" className="hero-section" aria-labelledby="hero-heading">
      {/* Flowing metallic silver wave artwork (pure SVG, zero heavy 3D libraries) */}
      <div className="hero-waves" aria-hidden="true">
        <svg
          className="wave-svg"
          viewBox="0 0 1440 640"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="metalRibbon1" x1="0%" y1="15%" x2="100%" y2="85%">
              <stop offset="0%" stopColor="#49666B" stopOpacity="0.12" />
              <stop offset="28%" stopColor="#94B0B7" stopOpacity="0.48" />
              <stop offset="52%" stopColor="#DCE9EC" stopOpacity="0.72" />
              <stop offset="76%" stopColor="#A5F3E7" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#172D32" stopOpacity="0.06" />
            </linearGradient>
            <linearGradient id="metalRibbon2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#DCE9EC" stopOpacity="0.42" />
              <stop offset="38%" stopColor="#94B0B7" stopOpacity="0.26" />
              <stop offset="70%" stopColor="#A5F3E7" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#172D32" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="rimHighlight" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#DCE9EC" stopOpacity="0" />
              <stop offset="35%" stopColor="#DCE9EC" stopOpacity="0.65" />
              <stop offset="62%" stopColor="#A5F3E7" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#94B0B7" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="mintAmbient" cx="50%" cy="48%" r="48%">
              <stop offset="0%" stopColor="#A5F3E7" stopOpacity="0.22" />
              <stop offset="55%" stopColor="#49666B" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#172D32" stopOpacity="0" />
            </radialGradient>
          </defs>

          <ellipse cx="720" cy="300" rx="540" ry="260" fill="url(#mintAmbient)" />

          {/* Lower flowing liquid-metal wave */}
          <path
            d="M-80 470 C180 300, 420 560, 740 370 C1020 200, 1210 380, 1520 190 L1520 430 C1230 570, 960 360, 690 500 C400 650, 160 440, -80 560 Z"
            fill="url(#metalRibbon1)"
            opacity="0.65"
          />
          {/* Glossy upper ribbon edge */}
          <path
            d="M-80 470 C180 300, 420 560, 740 370 C1020 200, 1210 380, 1520 190"
            stroke="url(#rimHighlight)"
            strokeWidth="2.2"
          />

          {/* Secondary intersecting metallic arc */}
          <path
            d="M-60 220 C240 420, 560 90, 900 280 C1150 420, 1320 260, 1500 340 L1500 410 C1300 340, 1130 500, 860 350 C540 170, 250 490, -60 290 Z"
            fill="url(#metalRibbon2)"
            opacity="0.7"
          />
          <path
            d="M-60 220 C240 420, 560 90, 900 280 C1150 420, 1320 260, 1500 340"
            stroke="url(#rimHighlight)"
            strokeWidth="1.4"
            opacity="0.8"
          />

          {/* Fine sculptural contour line */}
          <path
            d="M-40 530 C260 420, 480 610, 820 450 C1100 320, 1280 460, 1500 310"
            stroke="#94B0B7"
            strokeOpacity="0.28"
            strokeWidth="1"
          />
        </svg>
      </div>

      <div className="container hero-content">
        <div className="hero-grid">
          <div className="hero-copy">
            <div className="hero-eyebrow">
              <span className="eyebrow-dot" aria-hidden="true" />
              Independent internship project · Format validator
            </div>

            <h1 id="hero-heading" className="hero-title">
              CIN &amp; LLPIN
              <span>Checker</span>
            </h1>

            <p className="hero-subtitle">
              Decode Indian business identification numbers with clarity and
              confidence.
            </p>

            <div className="hero-actions">
              <a href="#checker" className="btn btn-mint hero-cta">
                Start Checking
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 5v14" />
                  <path d="m19 12-7 7-7-7" />
                </svg>
              </a>
              <a href="#about" className="btn btn-glass">
                Explore CIN structure
              </a>
            </div>

            <ul className="hero-highlights" aria-label="Key capabilities">
              <li className="highlight-chip">
                <span className="highlight-signal" aria-hidden="true" />
                Processed in your browser
              </li>
              <li className="highlight-chip">
                <span className="highlight-signal" aria-hidden="true" />
                CIN + LLPIN structure
              </li>
              <li className="highlight-chip">
                <span className="highlight-signal" aria-hidden="true" />
                Formula-safe CSV
              </li>
            </ul>
          </div>

          <div
            className="hero-specimen"
            role="img"
            aria-label="Example CIN segment preview: L, 17110, MH, 1973, PLC, 019786"
          >
            <div className="specimen-orbit specimen-orbit-one" aria-hidden="true" />
            <div className="specimen-orbit specimen-orbit-two" aria-hidden="true" />
            <div className="specimen-card">
              <div className="specimen-topline">
                <span className="specimen-indicator" />
                <span>IDENTIFIER ANATOMY</span>
                <span className="specimen-index">01 / 06</span>
              </div>
              <p className="specimen-label">Corporate identification number</p>
              <div className="specimen-code" aria-label="L 17110 MH 1973 PLC 019786">
                <span>L</span>
                <span>17110</span>
                <span>MH</span>
                <span>1973</span>
                <span>PLC</span>
                <span>019786</span>
              </div>
              <div className="specimen-divider" />
              <div className="specimen-detail">
                <div>
                  <span className="specimen-detail-label">01 · Listing status</span>
                  <strong>Listed company</strong>
                </div>
                <span className="specimen-detail-value">L</span>
              </div>
              <div className="specimen-footer">
                <span>21 characters</span>
                <span className="specimen-footer-dot" />
                <span>Format decoded locally</span>
              </div>
            </div>
            <p className="specimen-caption">
              Six segments. One clear picture.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
