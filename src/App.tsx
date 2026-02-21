import React, { useState, useEffect, useRef } from 'react';
import { ThreeScene } from './components/ThreeScene';
import { NewsTicker } from './components/NewsTicker';
import { NewsOverlay } from './components/NewsOverlay';
import { fetchTrendingNews, fetchStockUpdates, generateNewsSpeech, NewsItem, StockUpdate } from './services/newsService';
import { Volume2, VolumeX, RefreshCw, Play } from 'lucide-react';

export default function App() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [stocks, setStocks] = useState<StockUpdate[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [hasStarted, setHasStarted] = useState(false);
  const [nextAudioUrl, setNextAudioUrl] = useState<string | null>(null);
  const [isFetchingNext, setIsFetchingNext] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Initial data fetch
  useEffect(() => {
    const init = async () => {
      const [newsData, stockData] = await Promise.all([
        fetchTrendingNews(),
        fetchStockUpdates()
      ]);
      setNews(newsData);
      setStocks(stockData);
      setIsLoading(false);
    };
    init();

    // Refresh data every 5 minutes
    const interval = setInterval(init, 300000);
    return () => clearInterval(interval);
  }, []);

  // Pre-fetch next news audio
  useEffect(() => {
    if (!hasStarted || news.length === 0 || isFetchingNext) return;

    const prefetchNext = async () => {
      const nextIndex = (currentIndex + 1) % news.length;
      const nextNews = news[nextIndex];
      setIsFetchingNext(true);
      const url = await generateNewsSpeech(`${nextNews.headline}. ${nextNews.content}`);
      setNextAudioUrl(url);
      setIsFetchingNext(false);
    };

    prefetchNext();
  }, [currentIndex, news, hasStarted]);

  // News rotation and speech
  useEffect(() => {
    if (!hasStarted || news.length === 0 || isSpeaking) return;

    const playCurrentNews = async () => {
      const current = news[currentIndex];
      
      // Use pre-fetched URL if available, otherwise fetch now
      let speechUrl = nextAudioUrl;
      if (!speechUrl) {
        speechUrl = await generateNewsSpeech(`${current.headline}. ${current.content}`);
      }
      
      if (speechUrl && !isMuted) {
        if (audioRef.current) {
          audioRef.current.src = speechUrl;
          audioRef.current.play().catch(e => console.error("Playback failed", e));
          setIsSpeaking(true);
          setNextAudioUrl(null); // Clear it after use
        }
      } else {
        // If no speech or muted, just wait a bit and move on
        setTimeout(() => {
          handleNext();
        }, 8000);
      }
    };

    playCurrentNews();
  }, [currentIndex, news, hasStarted, isMuted]);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % news.length);
    setIsSpeaking(false);
  };

  const onAudioEnded = () => {
    setIsSpeaking(false);
    // Short delay before next news
    setTimeout(handleNext, 2000);
  };

  if (isLoading) {
    return (
      <div className="h-screen w-screen bg-slate-950 flex items-center justify-center flex-col gap-4">
        <RefreshCw className="text-red-500 animate-spin" size={48} />
        <div className="text-white font-mono text-sm tracking-widest uppercase animate-pulse">
          Connecting to Global News Feed...
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen bg-black overflow-hidden relative">
      <audio 
        ref={audioRef} 
        onEnded={onAudioEnded} 
        onPlay={() => setIsSpeaking(true)}
        onPause={() => setIsSpeaking(false)}
      />

      {/* 3D Anchor Scene */}
      <ThreeScene isSpeaking={isSpeaking} />

      {/* UI Overlay */}
      <NewsOverlay currentNews={news[currentIndex]} />

      {/* Stock Ticker */}
      <NewsTicker stocks={stocks} />

      {/* Controls */}
      <div className="absolute top-8 right-8 flex gap-2 pointer-events-auto z-50">
        <button 
          onClick={() => setIsMuted(!isMuted)}
          className="p-3 bg-black/40 hover:bg-black/60 backdrop-blur-md rounded-full text-white transition-all border border-white/10"
        >
          {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>
      </div>

      {/* Start Overlay */}
      {!hasStarted && (
        <div className="absolute inset-0 bg-black/80 backdrop-blur-xl z-[100] flex items-center justify-center flex-col p-8 text-center">
          <div className="bg-white text-black px-8 py-4 font-black text-6xl italic tracking-tighter shadow-2xl skew-x-[-12deg] border-r-[16px] border-red-600 mb-8">
            24X-NEWS
          </div>
          <p className="text-white/60 max-w-md mb-8 font-medium leading-relaxed">
            Welcome to the future of broadcasting. Experience 24/7 live news anchored by our interactive AI agent, powered by real-time social media trends.
          </p>
          <button 
            onClick={() => setHasStarted(true)}
            className="group relative px-12 py-4 bg-red-600 hover:bg-red-500 text-white font-bold uppercase tracking-[0.2em] transition-all overflow-hidden"
          >
            <span className="relative z-10 flex items-center gap-2">
              <Play size={20} fill="currentColor" />
              Go Live
            </span>
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
          </button>
          <div className="mt-12 flex gap-8 items-center opacity-40 grayscale">
            <div className="text-white font-bold text-xl">X</div>
            <div className="text-white font-bold text-xl italic underline">Instagram</div>
            <div className="text-white font-bold text-xl tracking-tighter">TRENDING</div>
          </div>
        </div>
      )}

      {/* Global Styles for Marquee */}
      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee 30s linear infinite;
        }
      `}</style>
    </div>
  );
}
