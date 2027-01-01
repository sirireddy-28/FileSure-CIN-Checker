// Floating frosted-glass navigation bar with smooth section scrolling.
function Header() {
  return (
    <header className="site-header">
      <div className="nav-shell">
        <a href="#top" className="brand" aria-label="FileSure CIN Checker home">
          <div className="brand-mark" aria-hidden="true">
            FS
          </div>
          <div className="brand-text">
            <span className="brand-name">FileSure</span>
            <span className="brand-product">CIN Checker</span>
          </div>
        </a>

        <nav className="nav-links" aria-label="Primary navigation">
          <a href="#checker" className="nav-link">
            Checker
          </a>
          <a href="#how-it-works" className="nav-link">
            How It Works
          </a>
          <a href="#about" className="nav-link">
            About CIN &amp; LLPIN
          </a>
        </nav>
      </div>
    </header>
  );
}

export default Header;
