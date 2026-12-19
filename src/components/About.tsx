import { Signature } from "../lab/Signature";
import { BarChart3, Github, GraduationCap, Mail, Twitter } from "lucide-react";
import { Foil } from "../lab/Effects";
import { OrganizationLogo } from "./OrganizationLogo";
import { ScholarMetrics } from "./ScholarMetrics";
import { SCHOLAR_ID } from "../contexts/citationUtils";

const contacts = [
  [Mail, "Email", "mailto:xliu886@connect.hkust-gz.edu.cn"],
  [GraduationCap, "Google Scholar", `https://scholar.google.com/citations?user=${SCHOLAR_ID}`],
  [Github, "GitHub", "https://github.com/Dominic789654"],
  [Twitter, "X / Twitter", "https://twitter.com/Dominicliu12"],
  [BarChart3, "Citation history", "https://dominic789654.github.io/scholar_tracker/"],
] as const;

export function About({ interactive }: { interactive: boolean }) {
  return (
    <section className="intro" id="about" aria-labelledby="name">
      <Foil compact />
      <h1 id="name">
        <Signature enabled={interactive} /> <span lang="zh">刘翔</span>
      </h1>
      <div className="social">
        {contacts.map(([Icon, label, href]) => (
          <a
            key={label}
            href={href}
            target={href.startsWith("http") ? "_blank" : undefined}
            rel="noopener noreferrer"
            title={label}
            aria-label={label}
          >
            <Icon strokeWidth={2} size={20} />
          </a>
        ))}
      </div>
      <div className="affiliations">
        <a href="https://www.unipat.ai/">
          <OrganizationLogo org="unipat" />
          <span>
            UniPat AI<small>Research Intern</small>
          </span>
        </a>
        <a href="https://dsa.hkust-gz.edu.cn/">
          <OrganizationLogo org="guangzhou" />
          <span>
            HKUST(GZ)<small>PhD Student · DSA</small>
          </span>
        </a>
      </div>
      <div className={interactive ? "bio annotated" : "bio"}>
        <p>
          I’m a Research Intern at{" "}
          <a href="https://www.unipat.ai/" className="scribble circle">
            UniPat AI
          </a>{" "}
          and a PhD student in Data Science and Analytics at{" "}
          <a href="https://dsa.hkust-gz.edu.cn/">HKUST(GZ)</a>, advised by{" "}
          <a href="https://sites.google.com/view/chuxiaowen">Xiaowen Chu</a> and{" "}
          <a href="https://xuminghu.github.io/">Xuming Hu</a>.
        </p>
        <p>
          I work on <strong className="scribble highlight">AI for Scientific Discovery</strong>. I’m a
          co-first author of <a href="#spu">Science Prediction Universe (SPU)</a>, a benchmark that asks
          AI agents to predict experimental outcomes <span className="scribble underline">before</span>{" "}
          seeing the measurements.
        </p>
        <p>
          I also study how models use memory and computation. My work includes{" "}
          <a href="https://arxiv.org/abs/2502.00299">ChunkKV</a> for long contexts,{" "}
          <a href="https://arxiv.org/abs/2510.19669">DiffAdapt</a> for adaptive reasoning, and{" "}
          <a href="https://arxiv.org/abs/2605.12357">δ-mem</a> for online memory.
        </p>
        <p>
          I previously worked with <a href="https://eunsol.github.io/">Eunsol Choi</a> at the{" "}
          <a href="https://cds.nyu.edu/">NYU Center for Data Science</a> and with{" "}
          <a href="https://tongzhang-ml.org/">Tong Zhang</a> at HKUST.
        </p>
        <div className="metrics">
          <ScholarMetrics />
          <span>he/him</span>
        </div>
      </div>
    </section>
  );
}
