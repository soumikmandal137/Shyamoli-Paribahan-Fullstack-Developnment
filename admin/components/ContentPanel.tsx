import type { ReactNode } from "react";

type ContentPanelProps = {
  children: ReactNode;
  className?: string;
};

export default function ContentPanel({ children, className = "" }: ContentPanelProps) {
  return <section className={className}>{children}</section>;
}
