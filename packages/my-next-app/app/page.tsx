// 根页面：访问 / 时渲染
import Image from "next/image";
import Link from "next/link";

export default function Page() {
  //throw new Error("根页面炸了")
  return (
    <div>
      <Image src="/next.svg" alt="Profile" width={100} height={100} />
      <p>
        <Link href="/photo/1">看照片 1（软导航 → 弹窗）</Link>
      </p>
    </div>
  );
}
