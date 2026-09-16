export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <section style={{ border: "2px solid teal", padding: 16 }}>
      <nav>我是 /blog/layout.tsx 专属导航</nav>
      {children}
    </section>
  );
}
