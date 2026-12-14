import { background } from '../data/portfolio';
import './Experience.css';

const Experience = () => (
  <section id="experience" className="site-container experience-section" aria-labelledby="experience-heading">
    <header className="experience-heading">
      <p className="section-kicker">02 / Background</p>
      <h2 id="experience-heading" className="section-heading">About me.</h2>
    </header>
    <div className="experience-copy">
      <p className="experience-summary">{background.summary}</p>
      <p className="experience-perspective">{background.perspective}</p>
    </div>
  </section>
);

export default Experience;
