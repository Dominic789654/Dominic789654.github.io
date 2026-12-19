import { OrganizationLogo, type Organization } from "./OrganizationLogo";
import React from "react";
type ExperienceItem = {
  id: number;
  organization: string;
  org: Organization;
  url?: string;
  description: string;
} & ({ period: string } | { degree: string });

export const Experience: React.FC = () => {
  const experiences: ExperienceItem[] = [
    {
      id: 6,
      org: "unipat",
      organization: "UniPat AI",
      url: "https://www.unipat.ai/",
      period: "2026–Present",
      description: "Research Intern. Co-first author of Science Prediction Universe (SPU).",
    },
    {
      id: 5,
      org: "mindlab",
      organization: "Mind Lab",
      url: "https://macaron.im/mindlab",
      period: "2026",
      description:
        "Research Intern (Remote). Post-trained GLM-5.1 and Qwen3.6 35B for tool use and code generation, improving agent capability on ViTaBench, PinchBench, Tau3Bench, SWE-Bench, and Terminal2Bench; strengthened model harness for long-horizon tool calling and code execution. Co-authored δ-mem, MinT, and the Macaron v1 technical report.",
    },
    {
      id: 1,
      org: "nyu",
      organization: "NYU Center for Data Science",
      url: "https://cds.nyu.edu/",
      period: "2025–2026",
      description: "Visiting Student, supervised by Prof. Eunsol Choi",
    },
    {
      id: 2,
      org: "guangzhou",
      organization: "HKUST(GZ)",
      url: "https://dsa.hkust-gz.edu.cn/",
      period: "2023–Present",
      description: "Ph.D. student, supervised by Prof. Xiaowen Chu and Prof. Xuming Hu",
    },
    {
      id: 3,
      org: "hkust",
      organization: "HKUST Statistics and Machine Learning Research Group",
      url: "https://hkust.edu.hk/",
      period: "2022–2023",
      description: "Research Intern, supervised by Prof. Tong Zhang",
    },
    {
      id: 4,
      org: "baidu",
      organization: "Baidu Research Cognitive Computing Lab",
      period: "2021–2022",
      description: "Research Intern, supervised by Mingming Sun",
    },
  ];

  const teachingExperiences: ExperienceItem[] = [
    {
      id: 1,
      org: "guangzhou",
      organization: "HKUST(GZ)",
      url: "https://dsa.hkust-gz.edu.cn/",
      period: "2024",
      description: "TA - AIAA 5088 Natural Language Processing and Its Applications",
    },
    {
      id: 2,
      org: "guangzhou",
      organization: "HKUST(GZ)",
      url: "https://dsa.hkust-gz.edu.cn/",
      period: "2024",
      description: "TA - RBCC Red Bird Challenge Camp",
    },
  ];

  const degrees: ExperienceItem[] = [
    { id: 7, org: "hku", organization: "The University of Hong Kong", url: "https://www.hku.hk/", degree: "MS", description: "Computer Science" },
    { id: 8, org: "gmu", organization: "George Mason University", url: "https://www.gmu.edu/", degree: "BS", description: "Computer Science" },
  ];

  const list = (items: ExperienceItem[]) => (
    <div className="rows org-list">
      {items.map((job) => (
        <article key={job.id}>
          <small>{"period" in job ? job.period : job.degree}</small>
          <OrganizationLogo org={job.org} />
          <div>
            <h3>{job.url ? <a href={job.url}>{job.organization}</a> : job.organization}</h3>
            <p>{job.description}</p>
          </div>
        </article>
      ))}
    </div>
  );
  return (
    <section id="experience">
      <h2>Experience</h2>
      {list(experiences)}
      <h2 className="teaching">Prior education</h2>
      {list(degrees)}
      <h2 className="teaching">Teaching</h2>
      {list(teachingExperiences)}
    </section>
  );
};
