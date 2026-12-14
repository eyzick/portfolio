import Header from './components/Header';
import Hero from './components/Hero';
import Skills from './components/Skills';
import Experience from './components/Experience';
import SideProjects from './components/SideProjects';
import Games from './components/Games';

function App() {
  return (
    <div id="top">
      <a className="skip-link" href="#main">Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Skills />
        <Experience />
        <SideProjects />
        <Games />
        <section id="contact" className="contact site-container" aria-labelledby="contact-heading">
          <p className="section-kicker">04 / Get in touch</p>
          <div className="contact-content">
            <div>
              <h2 id="contact-heading" className="section-heading">Say hello.</h2>
            </div>
            <a className="contact-email" href="mailto:gambleisaac@gmail.com">gambleisaac@gmail.com <span aria-hidden="true">↗</span></a>
          </div>
        </section>
      </main>
      <footer className="site-footer site-container">
        <p>© {new Date().getFullYear()} Isaac Gamble</p>
        <div>
          <a href="https://github.com/eyzick" target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">↗</span></a>
          <a href="https://www.linkedin.com/in/isaac-gamble-423730129/" target="_blank" rel="noopener noreferrer">LinkedIn <span aria-hidden="true">↗</span></a>
          <a href="#top" aria-label="Back to top">↑</a>
        </div>
      </footer>
    </div>
  );
}

export default App;
