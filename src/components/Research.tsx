export function Research() {
  return (
    <section id="research" className="areas">
      <h2>Research interests</h2>
      <p>My long-term goal is accelerating the arrival of AGI. Three questions guide my research.</p>
      <dl className="rows">
        <div>
          <dt>AI for Scientific Discovery</dt>
          <dd>Can agents predict and rank the results of experiments they haven’t seen?</dd>
        </div>
        <div>
          <dt>Efficient inference</dt>
          <dd>
            How can we compress long contexts and visual inputs while preserving the evidence needed for
            reasoning?
          </dd>
        </div>
        <div>
          <dt>Memory and reasoning</dt>
          <dd>
            What should an agent remember across interactions, and when should it spend more computation
            or call a tool?
          </dd>
        </div>
      </dl>
    </section>
  );
}
