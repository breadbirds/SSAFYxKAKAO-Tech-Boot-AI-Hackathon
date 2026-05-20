export function NoticeBadge({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`font-semibold text-[#E8608A] bg-[#FFA0C3]/20 rounded-full ${className ?? ""}`}>
      {children}
    </span>
  );
}
