export function NoticeBadge({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`font-semibold text-[#FFA0C3] bg-[#FFA0C3]/15 rounded-full ${className ?? ""}`}>
      {children}
    </span>
  );
}
