import { ArrowUp } from "lucide-react";
export function Footer() {
  return (
    <footer className="wrap">
      <span>© {new Date().getFullYear()} Xiang Liu</span>
      <a href="#about">
        Back to top <ArrowUp size={15} />
      </a>
    </footer>
  );
}
