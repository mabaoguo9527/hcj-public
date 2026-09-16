"use client";

export default function GlobalError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en">
      <body>
        <h2>应用崩溃了：{error.message}</h2>
        <button type="button" onClick={reset}>
          重试
        </button>
      </body>
    </html>
  );
}
