// 真实路由 /photo/[id]：直接输入 URL / 刷新 / 分享链接时渲染的完整详情页
export default async function PhotoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div>
      <h1>照片 {id} 的完整详情页</h1>
      <p>你现在是"硬导航"到这里（直接输入 URL 或刷新），所以看到的是真实页面，不是弹窗。</p>
    </div>
  );
}
