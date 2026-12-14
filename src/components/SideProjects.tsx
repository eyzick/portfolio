import './SideProjects.css';

const SideProjects = () => (
  <section id="projects" className="site-container side-projects" aria-labelledby="side-projects-heading">
    <header>
      <p className="section-kicker">03 / Outside of work</p>
      <h2 id="side-projects-heading" className="section-heading">Side projects.</h2>
    </header>
    <div className="side-projects-content">
      <article className="blendle-project" aria-labelledby="blendle-heading">
        <div className="blendle-swatches" aria-hidden="true">
          <span className="blendle-swatch blendle-swatch-peach" />
          <span className="blendle-swatch blendle-swatch-blue" />
        </div>
        <div>
          <h3 id="blendle-heading">Blendle</h3>
          <p>A daily color puzzle. Blend two colors to match the target.</p>
          <a className="text-link" href="https://www.blendle.fun" target="_blank" rel="noopener noreferrer">
            Play today’s puzzle <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </article>
      <a className="side-projects-more" href="https://github.com/eyzick" target="_blank" rel="noopener noreferrer">
        More on GitHub <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
      </a>
    </div>
  </section>
);

export default SideProjects;
