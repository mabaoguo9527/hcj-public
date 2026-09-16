"use client";

export default function BlogError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div>
      <h2>出错了：{error.message}</h2>
      <button type="button" onClick={reset}>
        重试
      </button>
    </div>
  );
}
