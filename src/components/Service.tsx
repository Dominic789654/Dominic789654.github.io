import React from "react";
export const Service: React.FC = () => {
  const services = [
    {
      id: 3,
      title: "Area Chair",
      items: "NAACL 2027 Area Chair (ARR Oct)",
    },
    {
      id: 1,
      title: "Conference Reviewer",
      items:
        "ICLR 2025-2026, ICML 2025-2026, ACL 2024-2026, NeurIPS 2024-2026, EMNLP 2023-2026, COLM 2026, AAAI 2026",
    },
    {
      id: 2,
      title: "Journal Reviewer",
      items: "TMLR, Neural Networks",
    },
  ];

  return (
    <section id="service">
      <h2>Academic service</h2>
      <dl className="rows">
        {services.map((item) => (
          <div key={item.id}>
            <dt>{item.title}</dt>
            <dd>{item.items}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
};
