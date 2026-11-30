import type { DetailedHTMLProps, HTMLAttributes } from "react";

type El<T = object> = DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & T;

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "sakuga-button": El<{ variant?: "secondary" }>;
      "sakuga-toast": El<{ duration?: number }>;
      "sakuga-tooltip": El<{ text: string; label?: string }>;
    }
  }
}
