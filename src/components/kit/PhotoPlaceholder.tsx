import { ImageOff } from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";
import { kitCopy } from "./kitCopy";

/** Neutral slot for a photograph the owner still has to provide: never a stand-in picture. */
const PhotoPlaceholder = ({ subject, className = "" }: { subject: string; className?: string }) => {
  const { language } = useTranslation();
  const k = kitCopy(language);
  return (
    <div role="img" aria-label={`${k.photo}: ${subject}`} className={`flex flex-col items-center justify-center gap-3 border border-dashed border-foreground/30 bg-kalea-tan/15 p-6 text-center text-foreground/60 ${className}`}>
      <ImageOff size={22} aria-hidden />
      <p className="text-[11px] font-medium uppercase tracking-[0.24em]">{k.photo}</p>
      <p className="max-w-[16rem] text-sm font-light">{subject}</p>
    </div>
  );
};

export default PhotoPlaceholder;
