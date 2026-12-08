// Re-mounts on every navigation, so each page glides in.
export default function PortfolioTemplate({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
