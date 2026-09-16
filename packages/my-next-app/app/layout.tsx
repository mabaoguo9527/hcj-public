import "./globals.css";

// export default function RootLayout({ children }: LayoutProps<"/">) {
//   return (
//     <html lang="en">
//       <body>
//         <h1>这是app/layout.tsx</h1>
//         {children}
//       </body>
//     </html>
//   );
// }
export default function RootLayout({ children, chart, stats, modal }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <main style={{ display: "flex", gap: 16 }}>
          <div style={{ flex: 1 }}>{children}</div>
          <aside>{chart}</aside>
          <aside>{stats}</aside>
        </main>
        {modal}
      </body>
    </html>
  );
}
