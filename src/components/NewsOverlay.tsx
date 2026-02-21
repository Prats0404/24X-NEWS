import React from 'react';
import { NewsItem } from '../services/newsService';
import { motion, AnimatePresence } from 'motion/react';

interface NewsOverlayProps {
  currentNews: NewsItem | null;
}

export const NewsOverlay: React.FC<NewsOverlayProps> = ({ currentNews }) => {
  return (
    <div className="absolute inset-0 pointer-events-none p-8 flex flex-col justify-between">
      {/* Top Header */}
      <div className="flex justify-between items-start">
        <div className="bg-black/50 backdrop-blur-md p-4 rounded-lg border border-white/10 max-w-md">
          <div className="text-red-500 font-bold text-xs uppercase tracking-tighter mb-1 flex items-center gap-2">
            <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            Live Breaking News
          </div>
          <AnimatePresence mode="wait">
            {currentNews && (
              <motion.div
                key={currentNews.headline}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8, ease: "easeInOut" }}
              >
                <motion.h1 
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.6 }}
                  className="text-2xl font-bold text-white mb-2 leading-tight"
                >
                  {currentNews.headline}
                </motion.h1>
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5, duration: 0.6 }}
                  className="text-white/70 text-sm line-clamp-2"
                >
                  {currentNews.content}
                </motion.p>
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.4 }}
                  transition={{ delay: 0.7, duration: 0.6 }}
                  className="mt-2 text-[10px] text-white uppercase tracking-widest"
                >
                  Source: {currentNews.source}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Clock/Date */}
        <div className="text-right text-white/60 font-mono text-sm bg-black/30 backdrop-blur-sm px-3 py-1 rounded border border-white/5">
          {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          <br />
          <span className="text-[10px] uppercase opacity-50">Feb 20, 2026</span>
        </div>
      </div>

      {/* Bottom Right Logo */}
      <div className="absolute bottom-16 right-8 flex flex-col items-end">
        <div className="bg-white text-black px-4 py-2 font-black text-3xl italic tracking-tighter shadow-2xl skew-x-[-12deg] border-r-8 border-red-600">
          24X-NEWS
        </div>
        <div className="bg-black text-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.3em] mt-1 mr-2">
          Global Network
        </div>
      </div>
    </div>
  );
};
