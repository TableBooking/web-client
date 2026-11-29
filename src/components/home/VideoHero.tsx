import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play } from 'lucide-react';
import './hero.css';

const VIDEO_URL = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260210_031346_d87182fb-b0af-4273-84d1-c6fd17d6bf0f.mp4';

export function VideoHero() {
  const video = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => {
      if (preference.matches) video.current?.pause();
      else void video.current?.play().catch(() => setIsPlaying(false));
    };
    syncMotion();
    preference.addEventListener('change', syncMotion);
    return () => preference.removeEventListener('change', syncMotion);
  }, []);

  return (
    <section id="home" aria-labelledby="hero-title" className="booking-hero relative isolate flex min-h-svh flex-col overflow-hidden" lang="en">
      <video ref={video} className="hero-video absolute inset-0 h-full w-full object-cover" src={VIDEO_URL} poster="/hero-poster.jpg" autoPlay loop muted playsInline preload="metadata" aria-hidden="true" onPlay={() => setIsPlaying(true)} onPause={() => setIsPlaying(false)} onError={() => { setVideoFailed(true); setIsPlaying(false); }} />
      <div className="hero-content relative z-10 mx-auto flex w-full max-w-[1200px] flex-1 flex-col items-center px-6 text-center">
        <h1 id="hero-title" className="hero-title mt-7 min-w-0 max-w-[1000px] text-5xl leading-[1.1] md:text-[76px] lg:text-[96px]" data-enter>
          Book a table<br />Enjoy the <em className="px-[0.08em] font-normal">moment</em>
        </h1>
        <p className="hero-description mt-6 max-w-[662px] text-lg font-normal leading-relaxed" data-enter>
          Choose your date, dining time, and party size. Send a reservation request and follow its status in your account.
        </p>
        <div className="hero-actions mt-9 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row" data-enter>
          <a href="#availability" className="hero-button hero-button-primary w-full rounded-[10px] px-6 py-3.5 text-base font-medium sm:w-auto">Check availability</a>
          <Link to="/bookings/new" className="hero-button hero-button-secondary w-full rounded-[10px] px-6 py-3.5 text-base font-medium sm:w-auto">Request a table</Link>
        </div>
      </div>
      {!videoFailed && <button type="button" lang="en" className="hero-playback hero-icon-button absolute bottom-6 right-6 z-10" aria-label={isPlaying ? "Pause background video" : "Play background video"} onClick={() => {
        if (isPlaying) video.current?.pause();
        else void video.current?.play().catch(() => setIsPlaying(false));
      }}>{isPlaying ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}</button>}
    </section>
  );
}
