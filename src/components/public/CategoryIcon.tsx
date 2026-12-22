import {
  Atom,
  BookOpen,
  Calculator,
  HeartHandshake,
  Landmark,
  Languages,
  Library,
  Monitor,
  Palette,
} from "lucide-react";
import { CategoryIconKey } from "@/lib/category-ui";

interface CategoryIconProps {
  iconKey: CategoryIconKey;
  className?: string;
}

export function CategoryIcon({ iconKey, className = "h-6 w-6" }: CategoryIconProps) {
  switch (iconKey) {
    case "book-open":
      return <BookOpen className={className} aria-hidden="true" />;
    case "atom":
      return <Atom className={className} aria-hidden="true" />;
    case "calculator":
      return <Calculator className={className} aria-hidden="true" />;
    case "languages":
      return <Languages className={className} aria-hidden="true" />;
    case "landmark":
      return <Landmark className={className} aria-hidden="true" />;
    case "monitor":
      return <Monitor className={className} aria-hidden="true" />;
    case "heart":
      return <HeartHandshake className={className} aria-hidden="true" />;
    case "palette":
      return <Palette className={className} aria-hidden="true" />;
    case "library":
    default:
      return <Library className={className} aria-hidden="true" />;
  }
}
