const strengths = [
  {
    number: '01',
    title: 'Working with customers',
    description: 'I run workshops, gather requirements, and work out how an application will fit into a customer’s existing systems.',
    tools: 'Technical discovery · Workshops · Integration architecture',
  },
  {
    number: '02',
    title: 'Writing the software',
    description: 'I build APIs, data pipelines, and retrieval systems, and connect models to the data they need.',
    tools: 'Python · TypeScript · APIs · Retrieval',
  },
  {
    number: '03',
    title: 'Getting it running',
    description: 'I deploy applications with Kubernetes and Terraform, and use evaluations and benchmarks to check how they perform.',
    tools: 'Kubernetes · Terraform · LLM evaluation',
  },
];

const Skills = () => (
  <section id="approach" className="approach site-container" aria-labelledby="approach-heading">
    <div className="section-intro">
      <p className="section-kicker">01 / How I work</p>
      <h2 id="approach-heading" className="section-heading">What I do.</h2>
      <p className="section-aside">I work directly with customers and their technical teams.</p>
    </div>
    <div className="strengths">
      {strengths.map((strength) => (
        <article className="strength" key={strength.number}>
          <span className="strength-number" aria-hidden="true">{strength.number}</span>
          <div>
            <h3>{strength.title}</h3>
            <p>{strength.description}</p>
            <p className="strength-tools">{strength.tools}</p>
          </div>
        </article>
      ))}
    </div>
  </section>
);

export default Skills;
