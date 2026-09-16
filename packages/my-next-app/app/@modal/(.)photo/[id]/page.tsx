// 拦截路由：页面内点 <Link href="/photo/:id">（软导航）时，把目标路由"截"下来放进本槽，
// 以弹窗形式叠在当前页面上，URL 照常变成 /photo/:id
// (.) 表示拦截"同级"路由 —— @modal 和 photo 同在 app 根层级下
export default async function PhotoModal({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0, 0, 0, 0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          background: "white",
          padding: 48,
          border: "2px solid black",
          borderRadius: 8,
        }}
      >
        <h2>我是弹窗：照片 {id}</h2>
        <p>URL 已经变成 /photo/{id}，但页面没有跳走 —— 软导航被拦截了。</p>
      </div>
    </div>
  );
}
