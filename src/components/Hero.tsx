import FieldNote from './FieldNote';

const Hero = () => (
  <section className="hero site-container" aria-labelledby="intro-heading">
    <div className="hero-copy">
      <p className="section-kicker"><span className="small-cross" aria-hidden="true">+</span> Forward Deployed Engineer</p>
      <h1 id="intro-heading">Isaac Gamble<span className="name-period">.</span></h1>
      <p className="hero-intro">I’m a software engineer who works with customers to build and deploy AI applications.</p>
      <p className="hero-description">I run technical workshops, write Python and TypeScript, and work on the infrastructure those applications need.</p>
      <div className="hero-links">
        <a className="primary-link" href="mailto:gambleisaac@gmail.com">Let’s talk <span aria-hidden="true">↗</span></a>
        <a className="text-link" href="#approach">How I work <span aria-hidden="true">↓</span></a>
      </div>
    </div>
    <FieldNote />
  </section>
);

export default Hero;
