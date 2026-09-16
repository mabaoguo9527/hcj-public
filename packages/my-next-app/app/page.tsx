// 根页面：访问 / 时渲染
import Image from "next/image";

export default function Page() {
  //throw new Error("根页面炸了")
  return <Image src="/next.svg" alt="Profile" width={100} height={100} />;
}
