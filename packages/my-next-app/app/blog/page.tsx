export default async function BlogPage() {
  await new Promise((r) => setTimeout(r, 2000));
  //throw new Error("爆炸啦");
  return <h1>博客首页</h1>;
}
