import React from "react";
import { knowContext } from "./publicationData";

interface NewsItem {
  id: number;
  date: string;
  content: React.ReactNode;
}

export const News: React.FC = () => {
  const FRONT_COUNT = 5;
  const [showEarlier, setShowEarlier] = React.useState(false);
  const newsItems: NewsItem[] = [
    {
      id: -14,
      date: "Dec 2026",
      content: (
        <>
          <a href={`#paper-${knowContext.id}`}>{knowContext.shortName}</a> was accepted at{" "}
          <strong>{knowContext.venue}</strong>. We study how adding context to new facts during training
          helps language models use them in unfamiliar tasks.{" "}
          <a href={knowContext.links.paper} target="_blank" rel="noopener noreferrer">
            OpenReview
          </a>
        </>
      ),
    },
    {
      id: -13,
      date: "Nov 2026",
      content: (
        <>
          Science Prediction Universe (SPU) is now on arXiv: a UniPat AI benchmark that asks agents to
          predict real wet-lab outcomes, with 100 public tasks and 16 private tasks from unpublished
          experiments.{" "}
          <a href="https://arxiv.org/abs/2611.15049" target="_blank" rel="noopener noreferrer">
            Paper
          </a>
          {" · "}
          <a href="https://spu.unipat.ai" target="_blank" rel="noopener noreferrer">
            Project page
          </a>
          {" · "}
          <a
            href="https://huggingface.co/datasets/UnipatAI/SPU"
            target="_blank"
            rel="noopener noreferrer"
          >
            Dataset
          </a>
        </>
      ),
    },
    {
      id: -12,
      date: "Oct 2026",
      content: (
        <>
          Opened a <a href="#blog">Blog</a>, starting with a research note on the free lunch in Decision
          APIs ({""}
          <a href="blog/serving-diffadapt-via-decision-apis.html">English</a>
          {" · "}
          <a href="blog/serving-diffadapt-via-decision-apis.zh.html" lang="zh-Hans">
            中文
          </a>
          ).
        </>
      ),
    },
    {
      id: -8,
      date: "2026",
      content: (
        <>
          δ-mem was accepted to NeurIPS 2026. Read the{` `}
          <a href="https://arxiv.org/abs/2605.12357" target="_blank" rel="noopener noreferrer">
            paper
          </a>
          .
        </>
      ),
    },
    {
      id: -6,
      date: "Oct 2026",
      content: (
        <>
          <a
            href="https://aclanthology.org/2026.emnlp-main.462/"
            target="_blank"
            rel="noopener noreferrer"
          >
            NestedKV
          </a>
          {` and `}
          <a
            href="https://aclanthology.org/2026.emnlp-main.771/"
            target="_blank"
            rel="noopener noreferrer"
          >
            CondenseVLM
          </a>
          {` were accepted to EMNLP 2026 (main conference, poster).`}
        </>
      ),
    },
    {
      id: -4,
      date: "Oct 2026",
      content: (
        <>
          EVOQUANT was accepted to FinNLP 2026 (EMNLP workshop, poster). Read the{` `}
          <a href="https://aclanthology.org/2026.finnlp-1.60/" target="_blank" rel="noopener noreferrer">
            paper
          </a>
          .
        </>
      ),
    },
    {
      id: -9,
      date: "Oct 2026",
      content: "NAACL 2027 Area Chair (ARR Oct).",
    },
    {
      id: -10,
      date: "Aug 2026",
      content: (
        <>
          The full Macaron-V1 technical report is now on{` `}
          <a href="https://arxiv.org/abs/2608.09819" target="_blank" rel="noopener noreferrer">
            arXiv
          </a>
          , following the June Preview.
        </>
      ),
    },
    {
      id: -2,
      date: "Jul 2026",
      content:
        "I joined UniPat AI as a Research Intern after completing my internship at Mind Lab (Macaron AI).",
    },
    {
      id: -11,
      date: "Jul 2026",
      content: (
        <>
          Probing the Plasticity and Correlation of LLM Value Systems appeared in{` `}
          <a
            href="https://aclanthology.org/2026.findings-acl.1715/"
            target="_blank"
            rel="noopener noreferrer"
          >
            ACL 2026 Findings
          </a>
          ; CAFES appeared at the{` `}
          <a
            href="https://aclanthology.org/2026.alvr-main.10/"
            target="_blank"
            rel="noopener noreferrer"
          >
            ALVR 2026 workshop
          </a>
          .
        </>
      ),
    },
    {
      id: -7,
      date: "2026",
      content: (
        <>
          The LLM Agent Memory survey was accepted to AACL-IJCNLP 2026. Read the{` `}
          <a
            href="https://www.preprints.org/manuscript/202603.0359/v2"
            target="_blank"
            rel="noopener noreferrer"
          >
            preprint
          </a>
          .
        </>
      ),
    },
    {
      id: -1,
      date: "Jun 2026",
      content: (
        <>
          Macaron v1 (Preview) is out from Macaron AI&apos;s Mind Lab! Read the{` `}
          <a
            href="https://macaron.im/mindlab/research/macaron-v1-preview"
            target="_blank"
            rel="noopener noreferrer"
          >
            technical report
          </a>
          {` `}
          🥐
        </>
      ),
    },
    {
      id: 0,
      date: "May 2026",
      content: (
        <>
          New position paper on arXiv: Energy-to-Token — rethinking how we evaluate LLM inference. Visit
          the{` `}
          <a
            href="https://dominic789654.github.io/energy-to-token/"
            target="_blank"
            rel="noopener noreferrer"
          >
            project page
          </a>
          {` `}⚡
        </>
      ),
    },
    {
      id: 1,
      date: "May 2026",
      content:
        "Two papers accepted by ICML 2026: Semantic Integrity Matters and MDN! See you in Seoul! 🎉",
    },
    {
      id: 2,
      date: "Jan 2026",
      content:
        "Two papers accepted by ICLR 2026: DiffAdapt and Reasoning Language Model Inference Serving Unveiled! 🎉",
    },
    {
      id: 3,
      date: "Sep 2025",
      content: "ChunkKV was accepted by NeurIPS 2025.",
    },
    {
      id: 4,
      date: "Aug 2025",
      content: "Perovskite-LLM was accepted by EMNLP 2025 Findings.",
    },
  ];

  return (
    <section id="news">
      <div className="heading">
        <h2>News</h2>
        <button
          aria-expanded={showEarlier}
          aria-controls="news-feed"
          onClick={() => setShowEarlier(!showEarlier)}
        >
          {showEarlier ? "Show less ↑" : "All news ↓"}
        </button>
      </div>
      <ul id="news-feed" className="rows">
        {(showEarlier ? newsItems : newsItems.slice(0, FRONT_COUNT)).map((item) => (
          <li key={item.id}>
            <small>{item.date}</small>
            <div>{item.content}</div>
          </li>
        ))}
      </ul>
    </section>
  );
};
