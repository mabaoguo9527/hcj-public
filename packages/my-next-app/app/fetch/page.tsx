type Post = {
  id: number;
  title: string;
};

export default async function Page() {
  const data = await fetch("https://api.vercel.app/blog");
  const posts = (await data.json()) as Post[]; // ← 告诉 TS：这是一个 Post 数组
  return (
      <ul>
        {posts.map((post) => (
            <li key={post.id}>{post.title}</li>
        ))}
      </ul>
  );
}
