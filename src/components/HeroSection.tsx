import { PageHero } from "@/components/kit";
import fallbackImage from "@/assets/bg-cta-collabora.png";

interface HeroSectionProps {
  title: string;
  subtitle: string;
  ctaPrimary?: { text: string; link: string };
  ctaSecondary?: { text: string; link: string };
  backgroundImage?: string;
  backgroundPosition?: string;
  /** Kept for existing callers; the kit hero draws its own overlay and height. */
  overlayClassName?: string;
  minHeight?: string;
}

/** Hero of the pages not yet composed block by block: the same immersive first screen as the page kit. */
const HeroSection = ({ title, subtitle, ctaPrimary, ctaSecondary, backgroundImage = fallbackImage, backgroundPosition = "center" }: HeroSectionProps) => (
  <PageHero
    title={title} subtitle={subtitle || undefined} image={backgroundImage} imagePosition={backgroundPosition}
    primary={ctaPrimary} secondary={ctaSecondary}
    titleSize={title.length <= 16 ? "long" : "sentence"}
  />
);

export default HeroSection;
