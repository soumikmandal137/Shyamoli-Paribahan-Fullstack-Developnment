import type { ReactNode } from "react";

type PageChildrenProps = {
  children: ReactNode;
};

export default function PageChildren({ children }: PageChildrenProps) {
  return <div className="contents">{children}</div>;
}
