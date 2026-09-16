"use client";

import { useState } from "react";

export default function Template({ children }: { children: React.ReactNode }) {
  const [count, setCount] = useState(0);
  return (
    <div style={{ border: "1px dashed orange", padding: 8 }}>
      <button type="button" onClick={() => setCount(count + 1)}>
        模板计数：{count}
      </button>
      {children}
    </div>
  );
}
