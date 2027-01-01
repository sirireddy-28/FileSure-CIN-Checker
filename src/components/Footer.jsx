// Footer preserves the format-only disclaimer and clearly states this is an
// independent internship project, not an official FileSure or MCA service.
function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-left">
          <p className="footer-brand">FileSure CIN Checker</p>
          <p className="footer-disclaimer">
            <strong>Format &amp; structure validation only.</strong> Official
            Ministry of Corporate Affairs (MCA) company and LLP records are not
            queried or verified by this application.
          </p>
        </div>

        <p className="footer-project-note">
          Independent internship project — not an official FileSure or MCA
          service.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
