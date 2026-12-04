import { useEffect, useMemo, useState } from "react";
import CyberNav from "../../components/CyberNav";
import BlogCard from "../../components/BlogCard";
import { fetchBlogs } from "../../services/bdaccData";

export default function BlogsPage() {
  const [posts, setPosts] = useState([]);
  const [activeTag, setActiveTag] = useState("All");
  const [selectedPost, setSelectedPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchBlogs()
      .then((res) => {
        if (active) setPosts(res.blogs);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const tags = useMemo(() => {
    const unique = Array.from(new Set(posts.map((p) => p.tag)));
    return ["All", ...unique];
  }, [posts]);

  const filteredPosts = useMemo(() => {
    if (activeTag === "All") return posts;
    return posts.filter((p) => p.tag === activeTag);
  }, [posts, activeTag]);

  return (
    <main className="relative min-h-screen px-6 pt-28 pb-20 text-white">
      <CyberNav />

      <div className="relative z-10 max-w-7xl mx-auto">
        <div className="text-center">
          <p className="text-xs font-mono tracking-[0.4em] text-slate-400">
            // ENGINEERING & ANALYTICS NOTES
          </p>
          <h1 className="mt-3 text-4xl md:text-5xl font-bold text-[#6fffe9]">
            Blogs
          </h1>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {tags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setActiveTag(tag)}
                className={`px-4 py-2 rounded-full border text-xs font-mono tracking-wider transition-all duration-200 ${
                  activeTag === tag
                    ? "border-[#1de9b6] bg-[#1de9b6] text-black"
                    : "border-[#1de9b6]/30 text-[#6fffe9] hover:border-[#1de9b6] hover:bg-[#062022]"
                }`}
              >
                {tag}
              </button>
            ))}
          </div>

          <h2 className="mt-12 text-2xl md:text-3xl font-semibold text-[#6fffe9]">
            Latest Articles
          </h2>
        </div>

        {loading ? (
          <div className="py-16 text-center text-slate-400 font-mono text-sm">
            Loading articles...
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredPosts.map((post) => (
              <div key={post.id} onClick={() => setSelectedPost(post)}>
                <BlogCard
                  title={post.title}
                  date={`${post.date} • ${post.tag}`}
                  excerpt={post.excerpt}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedPost && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <div className="relative bg-[#0b1b34] max-w-2xl w-full rounded-2xl border border-[#1de9b6] p-8 shadow-[0_0_40px_#1de9b660]">
            <button
              type="button"
              onClick={() => setSelectedPost(null)}
              className="absolute top-4 right-4 text-slate-300 hover:text-[#1de9b6]"
              aria-label="Close article"
            >
              ✕
            </button>
            <span className="text-xs font-mono tracking-widest text-[#1de9b6] uppercase">
              {selectedPost.tag} • {selectedPost.date}
            </span>
            <h3 className="mt-2 text-2xl font-bold text-white">
              {selectedPost.title}
            </h3>
            {selectedPost.authorName && (
              <p className="mt-1 text-xs font-mono text-slate-400">
                By {selectedPost.authorName}
              </p>
            )}
            <p className="mt-5 text-slate-300 leading-relaxed text-sm md:text-base">
              {selectedPost.content}
            </p>
          </div>
        </div>
      )}
    </main>
  );
}
