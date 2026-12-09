import type { ReactNode } from "react";

type CardProps = {
  children: ReactNode;
  className?: string;
};

export function Card({ children, className = "" }: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-[#e4dacc] bg-white p-5 shadow-[0_2px_10px_-3px_rgba(20,18,16,0.06)] ${className}`}
    >
      {children}
    </div>
  );
}
