const Header = () => (
  <header className="site-header site-container">
    <a className="wordmark" href="#top" aria-label="Isaac Gamble, back to top">
      <img className="asterisk" src="/star.svg" width="28" height="28" alt="" />
      <span>isaac gamble<span className="wordmark-period">.</span></span>
    </a>
    <nav aria-label="Main navigation">
      <a href="#approach">Approach</a>
      <a href="#projects">Projects</a>
      <a className="header-contact" href="mailto:gambleisaac@gmail.com">Say hello <span aria-hidden="true">↗</span></a>
    </nav>
  </header>
);

export default Header;
