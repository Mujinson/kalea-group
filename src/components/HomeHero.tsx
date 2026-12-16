import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/i18n/useTranslation";
import heroImage from "@/assets/hero-home-new.jpg";
import heroFilm from "@/assets/kalea-home-film.mp4.asset.json";
import heroPoster from "@/assets/kalea-home-poster.webp.asset.json";
import cardIndoor from "@/assets/card-indoor-new.jpg";
import cardOutdoor from "@/assets/card-outdoor.jpg";

const HomeHero = () => {
  const { t, language } = useTranslation();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const labels = {
    it: { unmute: "Attiva audio", mute: "Disattiva audio", play: "Riproduci video", pause: "Pausa video" },
    en: { unmute: "Enable sound", mute: "Mute sound", play: "Play video", pause: "Pause video" },
    de: { unmute: "Ton einschalten", mute: "Ton ausschalten", play: "Video abspielen", pause: "Video pausieren" },
    fr: { unmute: "Activer le son", mute: "Couper le son", play: "Lire la vidéo", pause: "Mettre en pause" },
  }[language];

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    void video.play().catch(() => setPlaying(false));
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) video.pause();
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  const toggleSound = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
    if (!video.muted) {
      document.querySelectorAll("audio").forEach(audio => audio.pause());
      void video.play().catch(() => setPlaying(false));
    }
  };

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) void video.play().catch(() => setPlaying(false));
    else video.pause();
  };

  return (
    <section aria-label="Kalēa® — Surface Systems®" className="grid h-[100svh] w-full overflow-hidden bg-foreground">
      <h1 className="sr-only">Kalēa® — Surface Systems® | Fornitura e posa pavimenti a Desenzano del Garda, Lago di Garda e Brescia</h1>
      {failed ? (
        <img src={heroImage} alt="Kalēa® — Surface Systems®" className="col-start-1 row-start-1 h-full min-h-0 w-full min-w-0 object-cover" />
      ) : (
        <video
          ref={videoRef}
          src={heroFilm.url}
          poster={heroPoster.url}
          autoPlay
          muted={muted}
          loop
          playsInline
          preload="auto"
          aria-label="Film Kalēa® — Surface Systems®"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onVolumeChange={event => setMuted(event.currentTarget.muted)}
          onError={() => setFailed(true)}
          className="col-start-1 row-start-1 h-full min-h-0 w-full min-w-0 object-cover"
        />
      )}
      <div className="relative col-start-1 row-start-1 flex flex-wrap items-end justify-center gap-4 self-end px-4 pb-8 pt-4 sm:justify-between sm:pb-24 md:px-10">
        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild variant="secondary" className="rounded-lg">
            <Link to={`/${language}/diventa-partner`}>{t('hero.home.ctaInfo')}</Link>
          </Button>
          <Button asChild variant="outline" className="rounded-lg border-kalea-cream/40 bg-black/40 text-kalea-cream backdrop-blur-sm hover:bg-black/60 hover:text-kalea-cream">
            <Link to={`/${language}#kalea-surface-systems`}>{t('hero.home.ctaProducts')} <ArrowRight /></Link>
          </Button>
        </div>
        {!failed && <div className="flex items-center gap-2 rounded-lg bg-black/50 p-1 text-kalea-cream backdrop-blur-sm">
          <Button variant="ghost" size="icon" onClick={togglePlayback} aria-label={playing ? labels.pause : labels.play} title={playing ? labels.pause : labels.play} className="rounded-lg hover:bg-kalea-cream/10 hover:text-kalea-cream">
            {playing ? <Pause /> : <Play />}
          </Button>
          <Button variant="ghost" onClick={toggleSound} aria-pressed={!muted} className="rounded-lg px-3 hover:bg-kalea-cream/10 hover:text-kalea-cream">
            {muted ? <VolumeX /> : <Volume2 />} {muted ? labels.unmute : labels.mute}
          </Button>
        </div>}
      </div>
    </section>
  );
};

export const HomeDescription = () => {
  const { t, language } = useTranslation();
  return (
    <section id="kalea-surface-systems" className="bg-[#F7F1E7] min-h-screen flex items-center justify-center scroll-mt-20">
      <div className="w-full max-w-7xl mx-auto px-4 md:px-8 lg:px-12 text-center">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-[#4A2A13] text-2xl sm:text-3xl md:text-4xl font-light tracking-[0.12em] mb-4"
        >
          {t('homeHero.title')}
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.8, delay: 0.15, ease: "easeOut" }}
          className="text-[#4A2A13]/80 text-base sm:text-lg md:text-xl leading-relaxed font-light tracking-wide mb-10"
        >
          {t('homeHero.subtitle')}
        </motion.p>

        {/* Indoor / Outdoor Cards */}
        <div className="grid grid-cols-2 gap-4 md:gap-6 mb-10 w-full max-w-2xl mx-auto">
          {[
            { title: t('homeHero.indoorTitle'), desc: t('homeHero.indoorDesc'), link: `/${language}/parquet`, image: cardIndoor },
            { title: t('homeHero.outdoorTitle'), desc: t('homeHero.outdoorDesc'), link: `/${language}/externo`, image: cardOutdoor },
          ].map((card, i) => (
            <Link key={card.title} to={card.link} className="block">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.2 + i * 0.15 }}
                whileHover={{ y: -6, boxShadow: "0 16px 48px rgba(0,0,0,0.2)" }}
                className="relative group overflow-hidden rounded-2xl min-h-[220px] sm:min-h-[250px] md:min-h-[280px] cursor-pointer"
              >
                <img src={card.image} alt={card.title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />
                <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.65) 100%)" }} />
                <div className="absolute inset-0 z-10 flex flex-col justify-between text-left p-4 md:p-6">
                  <div>
                    <h3 className="text-base md:text-lg lg:text-xl font-heading font-semibold text-white mb-1.5 tracking-wide" style={{ textShadow: "0 1px 4px rgba(0,0,0,0.6)" }}>{card.title}</h3>
                    <p className="text-[11px] md:text-sm text-white/90 leading-relaxed line-clamp-3 font-medium" style={{ textShadow: "0 1px 4px rgba(0,0,0,0.85)" }}>{card.desc}</p>
                  </div>
                  <span className="inline-flex items-center gap-2 text-[10px] md:text-xs font-medium text-white" style={{ textShadow: "0 1px 3px rgba(0,0,0,0.55)" }}>
                    {t('homeHero.discover')} <ArrowRight size={12} className="transition-transform duration-500 ease-out group-hover:translate-x-1" />
                  </span>
                </div>
              </motion.div>
            </Link>
          ))}
        </div>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
          className="text-[#4A2A13] text-base sm:text-lg md:text-xl leading-relaxed font-light tracking-wide"
        >
          {t('homeHero.bottomText1')}
        </motion.p>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.8, delay: 0.45, ease: "easeOut" }}
          className="mt-6 text-[#4A2A13]/75 text-sm sm:text-base md:text-lg leading-relaxed font-light tracking-wide"
        >
          {t('homeHero.bottomText2')}
        </motion.p>
      </div>
    </section>
  );
};

export default HomeHero;
