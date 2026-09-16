// @modal 槽的兜底：没有弹窗需要展示时不渲染任何东西
// （没有它，访问 /、/blog 等路由会因为 @modal 槽匹配不到内容而 404）
export default function Default() {
  return null;
}
