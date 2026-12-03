/** Site-wide footer with services column and copyright bar. */
export function SiteFooter({ className = "" }: { className?: string }) {
  const year = new Date().getFullYear();

  return (
    <footer className={`site-footer-shell ${className}`.trim()} aria-label="Site footer">
      <div className="site-footer-main">
        <div className="site-footer-col">
          <h3 className="site-footer-heading">Services</h3>
          <ul className="site-footer-list">
            <li>Digital Solutions</li>
            <li>Enterprise Applications</li>
          </ul>
        </div>
      </div>
      <div className="site-footer-copy">
        <p className="site-footer-copyright">© {year} All rights reserved.</p>
      </div>
    </footer>
  );
}
