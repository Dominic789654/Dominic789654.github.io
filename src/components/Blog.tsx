interface PostLink {
  label: string;
  href: string;
  external?: boolean;
  lang?: string;
}

interface BlogPost {
  id: string;
  date: string;
  title: string;
  dek: string;
  links: PostLink[];
}

const posts: BlogPost[] = [
  {
    id: "cross-harness-memory",
    date: "Nov 2026",
    title: "Switching Models Shouldn't Mean Reintroducing Myself",
    dek: "How can personal context travel between models, tools, and devices?",
    links: [
      {
        label: "English",
        href: "blog/cross-harness-memory.en.html",
        lang: "en",
      },
      {
        label: "中文",
        href: "blog/cross-harness-memory.zh.html",
        lang: "zh-Hans",
      },
    ],
  },
  {
    id: "diffadapt-decisions",
    date: "Nov 2026",
    title: "The Free Lunch in Decision APIs: One Prefill, Two Uses",
    dek: "If chat already pays for prefill, can a decision come almost for free? A proposal for sharing computation inside the serving engine.",
    links: [
      {
        label: "English",
        href: "blog/serving-diffadapt-via-decision-apis.html",
        lang: "en",
      },
      {
        label: "中文",
        href: "blog/serving-diffadapt-via-decision-apis.zh.html",
        lang: "zh-Hans",
      },
    ],
  },
  {
    id: "energy-to-token",
    date: "May 2026",
    title: "Position: LLM Inference Should Be Evaluated as Energy-to-Token Production",
    dek: "How much useful output can each unit of energy buy?",
    links: [
      {
        label: "Project page",
        href: "https://dominic789654.github.io/energy-to-token/",
        external: true,
      },
    ],
  },
];

export function Blog() {
  return (
    <section id="blog">
      <h2>Blog</h2>
      <div className="writing">
        {posts.map((post) => (
          <article key={post.id}>
            <small>{post.date}</small>
            <h3>
              <a href={post.links[0].href}>{post.title}</a>
            </h3>
            <p>{post.dek}</p>
            <div className="resources">
              {post.links.map((link) => (
                <a key={link.href} lang={link.lang} href={link.href}>
                  {link.label} ↗
                </a>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
