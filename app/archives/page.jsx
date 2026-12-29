import Link from "next/link";
import PageHead from "@/components/PageHead";
import { getPosts } from "@/lib/posts";
import { activities } from "@/data/site";

export const metadata = { title: "ICHRD 활동" };

export default function Archives() {
  const posts = getPosts();
  return (
    <>
      <PageHead eyebrow="Activities" title="연구·교육·협력으로 창의적 교육 혁신과 인재육성을 선도합니다" />
      <section className="section">
        <div className="container cards3">
          {activities.map((a) => (
            <div key={a.title} className="card">
              <h3>{a.title} <small>{a.en}</small></h3>
              <ul>{a.items.map((it) => <li key={it}>{it}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>
      <section className="section">
        <div className="container">
          <p className="lead">포럼, 학술대회, 연구·협력 소식을 전합니다.</p>
        </div>
        <div className="container post-grid" style={{ marginTop: 32 }}>
          {posts.map((p) => (
            <Link key={p.slug} href={`/archives/${p.slug}/`} className="post-card">
              <div className="post-thumb">{p.thumb && <img src={p.thumb} alt="" loading="lazy" />}</div>
              <div className="post-meta">
                {p.category && <span className="tag">{p.category}</span>}
                <time>{p.date}</time>
              </div>
              <h3>{p.title}</h3>
              <p>{p.summary}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
