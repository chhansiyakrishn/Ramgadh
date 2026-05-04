import { motion } from 'motion/react';
import { Megaphone, ExternalLink, ShieldCheck } from 'lucide-react';

interface AdCardProps {
  ad: {
    imageUrl: string;
    link?: string;
    caption?: string;
  };
}

export default function AdCard({ ad }: AdCardProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="md:mx-0 mx-4"
    >
      <div className="acrylic overflow-hidden rounded-[2.5rem] win-shadow border border-white/5 group">
        <div className="p-6 flex items-center justify-between border-b border-white/[0.03]">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-emerald-500/10 rounded-xl">
               <Megaphone className="w-4 h-4 text-emerald-400" />
             </div>
             <div className="flex flex-col">
               <span className="text-xs font-black uppercase tracking-[0.2em] text-emerald-400">Sponsored Vision</span>
               <span className="text-xs text-slate-500 uppercase tracking-widest font-bold">Network Partner</span>
             </div>
          </div>
          <ShieldCheck className="w-4 h-4 text-slate-700" />
        </div>

        <div className="relative aspect-video overflow-hidden">
          <img 
            src={ad.imageUrl} 
            className="w-full h-full object-cover transition-transform duration-[2000ms] group-hover:scale-105" 
            alt="Sponsored"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60" />
          
          {ad.link && (
            <a 
              href={ad.link} 
              target="_blank" 
              rel="noopener noreferrer"
              className="absolute bottom-6 right-6 px-6 py-3 bg-white text-black rounded-full text-xs font-black uppercase tracking-widest win-shadow hover:scale-105 transition-all flex items-center gap-2"
            >
              Explore <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>

        {ad.caption && (
          <div className="p-8">
            <p className="text-slate-300 text-sm font-medium leading-relaxed italic">
              "{ad.caption}"
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
