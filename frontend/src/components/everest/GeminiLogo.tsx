import geminiLogo from "@/assets/gemini-logo.png";
import { cn } from "@/lib/utils";

export function GeminiLogo({ className }: { className?: string }) {
  return (
    <img
      src={geminiLogo}
      alt="Gemini"
      width={40}
      height={40}
      decoding="async"
      className={cn("h-full w-full object-contain", className)}
    />
  );
}
