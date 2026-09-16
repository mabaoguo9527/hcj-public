// 根页面：访问 / 时渲染
import Image from "next/image";
import Link from "next/link";

export default function Page() {
  //throw new Error("根页面炸了")
  return (
    <div className="flex flex-col items-center gap-4 p-8">
      <Image src="/next.svg" alt="Profile" width={100} height={100} />
      <p className="text-2xl font-bold text-sky-600">Tailwind 已生效</p>
      <p>
        <Link className="text-blue-500 underline hover:text-blue-700" href="/photo/1">
          看照片 1（软导航 → 弹窗）
        </Link>
      </p>
    </div>
  );
}
