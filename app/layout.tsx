import "./globals.css";
export const metadata = {
  title: "햇살 빵집 | 디저트 실험실",
  description: "나만의 디저트를 만드는 작은 빵집",
};
export const viewport = { themeColor: "#fff3da" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
