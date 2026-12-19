import React from "react";
export const Awards: React.FC = () => {
  const awards = [
    {
      id: 9,
      title: "ICML 2026 Gold Reviewer",
      description: "Selected as gold reviewer",
    },
    {
      id: 1,
      title: "NeurIPS 2025 Travel Award",
      description: "2025",
    },
    {
      id: 2,
      title: "HKUST Overseas Research Award",
      description: "2025",
    },
    {
      id: 3,
      title: "HKUST(GZ) Info Hub & DSA Thrust Research Travel Grant",
      description: "2024, 2025, 2026",
    },
    {
      id: 4,
      title: "AAAI 2024 Oral Award",
      description: "Paper: ParZC: Parametric Zero-Cost Proxies for Efficient NAS",
    },
    {
      id: 5,
      title: "NeurIPS 2024 Top Reviewer",
      description: "Selected as top reviewer for both main and D&B tracks",
    },
    {
      id: 6,
      title: "OpenAI's Researcher Access Program ",
      description: "2024",
    },
    {
      id: 7,
      title: "Kaggle Silver Medal (Top 2%)",
      description: "Feedback Prize — Predicting Effective Arguments, Team Leader, 2022",
    },
    {
      id: 8,
      title: "Dean's List",
      description: "George Mason University, 2018–2020",
    },
  ];

  return (
    <section id="awards">
      <h2>Awards and honors</h2>
      <ul className="honors">
        {awards.map((item) => (
          <li key={item.id}>
            <strong>{item.title}</strong> · {item.description}
          </li>
        ))}
      </ul>
    </section>
  );
};
