import {
  AlertCircle,
  ChevronLeft,
  FileVideo,
  FolderUp,
  Github,
  Globe,
  Link as LinkIcon,
  Loader2,
  Monitor,
  MonitorPlay,
  PanelLeft,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  Terminal,
  Trash2,
  Users,
  Volume2,
  VolumeX,
  X
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import qqImg from './assets/qr-qq.png';

// ==========================================
// part 0: 工具函数 & 常量
// ==========================================

const STORAGE_KEY_HISTORY = 'chaos_video_history';

// 检测是否在Electron环境
const isElectron = () => {
  if (window && window.electronAPI && window.electronAPI.isElectron) {
    return window.electronAPI.isElectron();
  }
  return !!(window && navigator.userAgent.includes('Electron'));
};

// 检测是否为移动端设备
const isMobileDevice = () => {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
};

// 通用的视频数据序列化函数
const serializeVideos = (videos) => {
  // 本地视频不保存到历史记录
  return videos
    .filter(v => v.type === 'online')
    .map(v => ({
      id: v.id,
      name: v.name,
      type: v.type,
      url: v.url
    }));
};

// 保存播放历史
const saveHistory = (history) => {
  try {
    const serialized = serializeVideos(history);
    localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(serialized));
  } catch (error) {
    console.warn('❌ 保存播放历史失败:', error);
  }
};

// 获取保存的播放历史
const getSavedHistory = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY_HISTORY);
    if (!data) return [];
    return JSON.parse(data);
  } catch (error) {
    console.warn('❌ 获取播放历史失败:', error);
    return [];
  }
};

const deserializeVideos = async (videoList) => {
  const inElectron = isElectron();
  const restoredVideos = [];

  for (const videoData of videoList) {
    // 本地视频不再恢复到播放历史
    if (videoData.type === 'local') {
      continue;
    }
    // 只恢复在线视频
    if (videoData.type === 'online') {
      restoredVideos.push(videoData);
    }
  }
  return restoredVideos;
};

// ==========================================
// part 1: 落地页 (Landing Page)
// ==========================================

const MOCK_DANCING_GIRLS = [
  "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1504609773096-104ff2c73ba4?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1508700929628-666bc8bd84ea?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1535525153412-5a42439a210d?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1516475429286-465d815a0df7?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1518834107812-67b0b7c58434?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1524594152303-9fd13543fe6e?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1547153760-18fc86324498?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1504609813442-a8924e83f76e?q=80&w=800&auto=format&fit=crop",
];

const LandingPage = ({ onEnterWeb }) => {
  const [lang, setLang] = useState('zh');

  const t = {
    zh: {
      slogan: "Chaos 给你N倍快乐",
      subSlogan: "想看几个就看几个，想有多少就有多少",
      webBtn: "Web 网页",
      winBtn: "Windows",
      community: "兴趣组",
      scanQr: "扫码加入微信群",
      footer: "© 2026 ChaosPlayer. Open Source Project."
    },
    en: {
      slogan: "Chaos brings you N times the fun",
      subSlogan: "Watch as many as you want, as many as you want.",
      webBtn: "Web App",
      winBtn: "Windows",
      community: "Community",
      scanQr: "Scan QR to Join WeChat",
      footer: "© 2026 ChaosPlayer. Open Source Project."
    }
  }[lang];

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-violet-500/30 overflow-x-hidden relative">
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-violet-600/20 blur-[120px] rounded-full pointer-events-none opacity-50"></div>
      
      <nav className="relative z-50 flex items-center justify-end px-6 md:px-12 h-20 border-b border-white/5 bg-black/20 backdrop-blur-md">
        <div className="flex items-center gap-6">
           <a href="https://github.com/coo-2022/Chaos" target="_blank" rel="noopener noreferrer" className="text-zinc-400 hover:text-white transition-colors">
              <Github size={20} />
           </a>
           
          <div className="relative group cursor-pointer flex items-center gap-1.5 text-zinc-400 hover:text-white transition-colors">
            <Users size={20} />

            {/* 下拉浮层容器 - 增加了宽度 (w-80) 以容纳两个二维码 */}
            <div className="absolute top-full right-0 mt-4 opacity-0 translate-y-2 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 group-hover:pointer-events-auto transition-all duration-300 z-50">
              
              <div className="p-4 bg-white rounded-xl shadow-2xl flex flex-row items-center gap-6 min-w-max">
                
                {/* QQ二维码部分 */}
                <div className="flex flex-col items-center gap-2">
                  <div className="w-32 h-32 bg-zinc-900 rounded-lg flex items-center justify-center relative overflow-hidden border border-zinc-100">
                    <img 
                      src={qqImg}
                      alt="QQ QR" 
                      className="w-full h-full p-1" 
                    />
                  </div>
                  <span className="text-[10px] text-zinc-600 font-bold px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full">扫码加入QQ群</span>
                </div>

              </div>

              {/* 装饰小三角 - 调整了位置以对齐图标 */}
              <div className="absolute top-0 right-2 -mt-2 w-4 h-4 bg-white rotate-45"></div>
            </div>
          </div>

           <button 
             onClick={() => setLang(l => l === 'zh' ? 'en' : 'zh')}
             className="flex items-center gap-1.5 text-zinc-400 hover:text-white transition-colors"
           >
              <Globe size={20} />
              <span className="text-sm font-medium uppercase">{lang}</span>
           </button>
        </div>
      </nav>

      <main className="relative z-10 container mx-auto px-4 pt-16 md:pt-24 pb-20 flex flex-col items-center">
        <div className="text-center max-w-4xl mx-auto mb-16 animate-in fade-in slide-in-from-bottom-8 duration-700">
           <h1 className="text-6xl md:text-8xl font-black mb-6 text-transparent bg-clip-text bg-gradient-to-r from-white via-violet-200 to-zinc-400 drop-shadow-2xl tracking-tight">
             {t.slogan}
           </h1>
           <p className="text-xl md:text-2xl text-zinc-400 font-medium tracking-wide mb-10">
             {t.subSlogan}
           </p>

           <div className="flex flex-wrap justify-center gap-4">
              {/* Web Button (Dark Style) */}
              <button 
                onClick={onEnterWeb}
                className="px-8 py-4 bg-zinc-900/80 hover:bg-zinc-800 border border-white/10 rounded-full font-bold text-lg text-zinc-300 hover:text-white transition-all flex items-center gap-3"
              >
                <Globe size={24} className="text-violet-500" />
                <span>{t.webBtn}</span>
              </button>

              {/* Windows Button (Dark Style) */}
              <a
                href="https://github.com/coo-2022/Chaos/releases/download/v1.0.1/Chaos.1.0.1.exe"
                className="px-8 py-4 bg-zinc-900/80 hover:bg-zinc-800 border border-white/10 rounded-full font-bold text-lg text-zinc-300 hover:text-white transition-all flex items-center gap-3 cursor-pointer"
              >
                <Monitor size={24} />
                <span>{t.winBtn}</span>
              </a>

              {/* Linux Button (Disabled) */}
              <button className="px-8 py-4 bg-zinc-900/30 border border-white/5 rounded-full font-bold text-lg text-zinc-600 cursor-not-allowed flex items-center gap-3" title="Coming Soon">
                    <Terminal size={24} />
                <span>Linux</span>
                 </button>

              {/* MacOS Button (Disabled) */}
              <button className="px-8 py-4 bg-zinc-900/30 border border-white/5 rounded-full font-bold text-lg text-zinc-600 cursor-not-allowed flex items-center gap-3" title="Coming Soon">
                <Monitor size={24} />
                <span>MacOS</span>
                 </button>
           </div>
        </div>

        <div className="relative w-full max-w-5xl mx-auto perspective-[2000px] group">
           <div className="absolute -inset-1 bg-gradient-to-br from-violet-500/30 via-transparent to-indigo-500/30 rounded-2xl blur-xl opacity-50 group-hover:opacity-100 transition-opacity duration-1000"></div>
           
           <div className="relative bg-zinc-950/80 border border-white/10 p-2 md:p-4 rounded-2xl shadow-2xl backdrop-blur-sm grid grid-cols-3 gap-2 md:gap-4 transform rotate-x-12 group-hover:rotate-x-0 transition-transform duration-700 ease-out origin-center">
              {MOCK_DANCING_GIRLS.map((src, i) => (
                 <div key={i} className="relative aspect-video rounded-lg overflow-hidden bg-zinc-900 border border-white/5 group/item">
                    <img src={src} alt="Demo" className="w-full h-full object-cover opacity-60 group-hover/item:opacity-100 group-hover/item:scale-110 transition-all duration-500" />
                    
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/item:opacity-100 transition-opacity duration-300">
                       <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center">
                          <Play size={20} className="text-white fill-white" />
                       </div>
                    </div>
                    <div className="absolute bottom-2 left-2 right-2 h-1 bg-white/20 rounded-full overflow-hidden">
                       <div className="h-full bg-violet-500 w-2/3"></div>
                    </div>
                 </div>
              ))}
              
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                 <h2 className="text-5xl md:text-7xl font-black text-white/5 uppercase tracking-tighter scale-150">Chaos</h2>
              </div>
           </div>
        </div>
      </main>

      <footer className="relative z-10 py-8 text-center text-zinc-600 text-sm border-t border-white/5 mt-12 bg-black">
         <p>{t.footer}</p>
      </footer>
    </div>
  );
};

// ==========================================
// part 2: 播放器逻辑 (原 App 组件逻辑)
// ==========================================

const VideoCard = ({ video, onRemove, onError, registerRef, isSelected, onSelect, globalControl }) => {
  const [localPlaying, setLocalPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isStreaming, setIsStreaming] = useState(false);
  const [localMuted, setLocalMuted] = useState(false);
  const [localVolume, setLocalVolume] = useState(1);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const hasLoaded = useRef(false);

  const videoRef = useRef(null);
  const iframeRef = useRef(null);

  useEffect(() => {
    if (globalControl && globalControl.timestamp > 0) {
      setLocalVolume(globalControl.volume);
      setLocalMuted(globalControl.muted);
    }
  }, [globalControl]);

  useEffect(() => {
    if (video.type !== 'bilibili' && video.type !== 'youtube' && registerRef) {
      registerRef(video.id, videoRef.current);
    }
  }, [video.id, video.type, registerRef]);

  useEffect(() => {
    hasLoaded.current = false;
    setLoading(true);
    setIsStreaming(false);
  }, [video.id]);

  useEffect(() => {
    if (videoRef.current && video.type !== 'bilibili' && video.type !== 'youtube') {
      videoRef.current.volume = localVolume;
      videoRef.current.muted = localMuted;
    }
  }, [localVolume, localMuted, video.type]);

  const formatTime = (time) => {
    if (isNaN(time)) return "00:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const togglePlay = (e) => {
    if (e) e.stopPropagation();
    if (onSelect) onSelect();
    
    if (videoRef.current) {
      if (localPlaying) {
        videoRef.current.pause();
        setLocalPlaying(false);
      } else {
        videoRef.current.play();
        setLocalPlaying(true);
      }
    }
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    setLocalVolume(newVolume);
    if (videoRef.current) {
      videoRef.current.volume = newVolume;
      if (newVolume === 0) setLocalMuted(true);
      else if (localMuted) setLocalMuted(false);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const el = videoRef.current;
      setCurrentTime(el.currentTime);
      if (el.buffered.length > 0 && el.duration > 0) {
        for (let i = 0; i < el.buffered.length; i++) {
          if (el.buffered.start(i) <= el.currentTime && el.buffered.end(i) >= el.currentTime) {
             const end = el.buffered.end(i);
             setBuffered((end / el.duration) * 100);
             break;
          }
        }
      }
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
      setLoading(false);
      hasLoaded.current = true;
    }
  };

  const handlePlaying = () => setLocalPlaying(true);
  const handlePause = () => setLocalPlaying(false);

  const handleSeek = (e) => {
    e.stopPropagation();
    e.preventDefault();
    const newTime = Number(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const playPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div
      className={`relative rounded-xl overflow-hidden group transition-all duration-500 bg-zinc-900 w-full h-full border border-white/5 shadow-xl ${isSelected ? 'ring-1 ring-violet-500/50' : ''}`}
      onClick={onSelect}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      <div className="relative bg-black flex items-center justify-center overflow-hidden w-full h-full">

        {loading && !hasLoaded.current && video.type !== 'bilibili' && video.type !== 'youtube' && (
           <div className="absolute inset-0 flex items-center justify-center z-10 bg-black/50 backdrop-blur-md">
             <div className="flex flex-col items-center gap-3">
               <Loader2 className="animate-spin text-violet-500" size={32} />
               <span className="text-xs text-zinc-400 font-medium tracking-wider">
                 {isStreaming ? 'BUFFERING' : 'LOADING'}
               </span>
             </div>
           </div>
        )}

        {video.type === 'bilibili' || video.type === 'youtube' ? (
          <iframe
            ref={iframeRef}
            src={video.url}
            className="w-full h-full"
            scrolling="no"
            border="0"
            frameBorder="no"
            allowFullScreen={true}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          />
        ) : (
          <video
            ref={videoRef}
            src={video.url}
            className="w-full h-full object-contain cursor-pointer"
            loop
            playsInline
            muted={localMuted}
            onPlay={handlePlaying}
            onPause={handlePause}
            onTimeUpdate={handleTimeUpdate}
            onProgress={handleTimeUpdate}
            onLoadedMetadata={handleLoadedMetadata}
            onError={(e) => { setLoading(false); onError(video.id, e); }}
            onClick={togglePlay}
          />
        )}

        <button
          onClick={(e) => onRemove(e, video.id)}
          className="absolute top-3 right-3 z-50 p-2 bg-black/40 hover:bg-red-500/80 backdrop-blur-md rounded-full text-white/70 hover:text-white transition-all opacity-100 md:opacity-0 md:group-hover:opacity-100 scale-100 md:scale-90 md:hover:scale-100"
          title="关闭视频"
        >
          <X size={14} strokeWidth={2.5} />
        </button>

        <div className={`absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/80 to-transparent z-10 transition-all duration-300 ${isHovering ? 'translate-y-0 opacity-100' : '-translate-y-4 opacity-0'}`}>
           <h3 className="text-white font-semibold drop-shadow-md text-sm truncate pr-8">{video.name}</h3>
           <span className="text-[10px] text-white/60 font-mono mt-0.5 block">{formatTime(duration)}</span>
        </div>

        {!localPlaying && !loading && video.type !== 'bilibili' && video.type !== 'youtube' && (
          <div className="absolute inset-0 flex items-center justify-center z-10 bg-black/10 backdrop-blur-[1px] pointer-events-none">
             <div className="w-16 h-16 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center shadow-lg ring-1 ring-white/20">
                <Play size={32} className="text-white ml-1" fill="currentColor" />
             </div>
          </div>
        )}

        {video.type !== 'bilibili' && video.type !== 'youtube' && (
        <div 
          onClick={togglePlay}
          className={`absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent flex flex-col justify-end px-4 pb-4 pt-20 transition-all duration-300 z-30 ${isHovering ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        >
          <div className="flex items-center justify-between relative z-30 mb-2">
             <div className="flex items-center gap-3">
                <button onClick={togglePlay} className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-md transition-all active:scale-95">
                   {localPlaying ? <Pause size={16} fill="currentColor"/> : <Play size={16} fill="currentColor"/>}
                </button>
                
                <div 
                   className="relative flex items-center"
                   onMouseEnter={() => setShowVolumeSlider(true)}
                   onMouseLeave={() => setShowVolumeSlider(false)}
                >
                  <div className={`absolute bottom-full left-1/2 -translate-x-1/2 pb-2 transition-all duration-200 origin-bottom ${showVolumeSlider ? 'opacity-100 scale-100' : 'opacity-0 scale-90 pointer-events-none'}`}>
                     <div 
                        className="bg-zinc-900/90 backdrop-blur-md p-3 rounded-2xl border border-white/10 shadow-xl"
                        onClick={(e) => e.stopPropagation()} 
                     >
                        <div className="relative w-8 h-24 flex justify-center">
                           <input
                             type="range"
                             min="0"
                             max="1"
                             step="0.01"
                             value={localMuted ? 0 : localVolume}
                             onChange={handleVolumeChange}
                             className="absolute w-24 h-8 -rotate-90 top-8 -left-8 opacity-0 cursor-pointer z-20"
                           />
                           <div className="w-1.5 h-full bg-white/20 rounded-full overflow-hidden relative">
                              <div 
                                className="absolute bottom-0 w-full bg-violet-500 rounded-full transition-all duration-75"
                                style={{ height: `${(localMuted ? 0 : localVolume) * 100}%` }}
                              />
                           </div>
                        </div>
                     </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setLocalMuted(!localMuted);
                    }}
                    className={`p-2 rounded-full hover:bg-white/10 text-white transition-all ${localMuted ? 'text-white/50' : 'text-white'}`}
                  >
                    {localMuted || localVolume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
                  </button>
                </div>
             </div>
             
             <span className="text-[10px] font-mono text-white/70 bg-black/30 px-2 py-1 rounded-md backdrop-blur-sm">
                {formatTime(currentTime)} / {formatTime(duration)}
             </span>
          </div>

          <div className="relative h-1 w-full group/bar cursor-pointer py-2" onClick={(e) => e.stopPropagation()}>
              <div className="absolute top-1/2 -translate-y-1/2 left-0 right-0 h-1 bg-white/20 rounded-full overflow-hidden">
                 <div className="absolute top-0 left-0 h-full bg-white/30 transition-all duration-300" style={{ width: `${buffered}%` }}></div>
                 <div className="absolute top-0 left-0 h-full bg-violet-500 shadow-[0_0_10px_rgba(139,92,246,0.5)]" style={{ width: `${playPercent}%` }}></div>
              </div>
              <div 
                 className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-lg opacity-0 group-hover/bar:opacity-100 transition-opacity pointer-events-none"
                 style={{ left: `${playPercent}%`, transform: 'translate(-50%, -50%)' }}
              />
              <input
                type="range"
                min="0"
                max={duration || 100}
                step="0.1"
                value={currentTime}
                onChange={handleSeek}
                onInput={handleSeek}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />
          </div>
        </div>
        )}
      </div>
    </div>
  );
};

// 播放器组件 (原 App)
const Player = () => {
  const [videos, setVideos] = useState([]); 
  const [library, setLibrary] = useState([]); 
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [globalVolume, setGlobalVolume] = useState(1); 
  const [lastGlobalAction, setLastGlobalAction] = useState(0); 
  const [showGlobalVolumeSlider, setShowGlobalVolumeSlider] = useState(false);

  const [gridCols, setGridCols] = useState('auto');
  const [errors, setErrors] = useState({});
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkInput, setLinkInput] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedSlot, setSelectedSlot] = useState(null);

  const videoRefs = useRef({});
  const fileInputRef = useRef(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const restoreHistory = async () => {
      const savedHistory = getSavedHistory();
      if (savedHistory.length === 0) return;
      const restoredVideos = await deserializeVideos(savedHistory);
      if (restoredVideos.length > 0) setLibrary(restoredVideos);
    };
    restoreHistory();
  }, []);

  useEffect(() => {
    if (library.length > 0) saveHistory(library);
  }, [library]);

  const registerVideoRef = useCallback((id, ref) => {
    if (ref) videoRefs.current[id] = ref;
  }, []);

  const clearHistory = () => {
    try {
      localStorage.removeItem(STORAGE_KEY_HISTORY);
      setLibrary([]);
    } catch (error) {
      console.warn('❌ 清除播放历史失败:', error);
    }
  };

  const processFiles = (files) => {
    const inElectron = isElectron();

    setLibrary(prev => {
      const newVideos = [];

      files.forEach(file => {
        let filePath, fileName, fileUrl;

        if (inElectron && typeof file === 'string') {
          filePath = file;
          fileName = file.split(/[/\\]/).pop();
          fileUrl = `file://${file.replace(/\\/g, '/')}`;

          // 检查是否已存在（包括 prev 和 newVideos）
          if (prev.some(v => v.type === 'local' && v.url === fileUrl) ||
              newVideos.some(v => v.url === fileUrl)) {
            return; // 跳过已存在的文件
          }
        } else {
          fileName = file.name;
          filePath = (inElectron && file.path) ? file.path : null;

          // 检查是否已存在（包括 prev 和 newVideos）
          if (prev.some(v => v.type === 'local' && v.name === fileName && v.originalFile?.size === file.size) ||
              newVideos.some(v => v.name === fileName && v.originalFile?.size === file.size)) {
            return; // 跳过已存在的文件
          }

          fileUrl = URL.createObjectURL(file);
        }

        const newVideo = {
          id: Math.random().toString(36).substr(2, 9),
          url: fileUrl,
          name: fileName,
          type: 'local',
          originalFile: typeof file !== 'string' ? file : undefined
        };
        newVideos.push(newVideo);
      });

      // 添加新的视频到播放区域
      if (newVideos.length > 0) {
        setVideos(videos => [...videos, ...newVideos.map(v => ({ ...v, id: Math.random().toString(36).substr(2, 9) }))]);
      }

      return [...prev, ...newVideos];
    });
  };

  const handleElectronFileSelect = async () => {
    try {
      if (!window.electronAPI?.openFileSelectDialog) return;
      const filePaths = await window.electronAPI.openFileSelectDialog();
      if (filePaths && filePaths.length > 0) processFiles(filePaths);
    } catch (error) {
      alert('打开文件失败: ' + error.message);
    }
  };

  const handleWebFileSelect = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) processFiles(files);
    if (e.target) e.target.value = '';
  };

  const addVideoToGrid = (libraryVideo) => {
    setVideos(prev => [...prev, { ...libraryVideo, id: Math.random().toString(36).substr(2, 9) }]);
    if (window.innerWidth < 768) {
        setSidebarOpen(false);
    }
  };

  const handleAddLink = async () => {
    if (!linkInput.trim()) return;
    const bvidMatch = linkInput.match(/(?:BV|bvid)([a-zA-Z0-9]+)/);
    const isYoutube = /(?:youtube\.com|youtu\.be)/i.test(linkInput);
    const newId = Math.random().toString(36).substr(2, 9);

    if (bvidMatch) {
       const newVideo = {
           id: newId,
           url: `https://player.bilibili.com/player.html?bvid=${bvidMatch[1]}&high_quality=1&danmaku=0&autoplay=0`,
           name: `Bilibili ${bvidMatch[1]}`,
           type: 'bilibili',
           originalUrl: linkInput
       };
       setLibrary(prev => [...prev, newVideo]);
       setVideos(prev => [...prev, { ...newVideo }]);
    } else if (isYoutube) {
       const idMatch = linkInput.match(/(?:v=|\/)([0-9A-Za-z_-]{11})/);
       if (!idMatch) return alert('无法识别视频 ID！');
       const newVideo = {
           id: newId,
           url: `https://www.youtube.com/embed/${idMatch[1]}?autoplay=0&loop=1&controls=1&modestbranding=1&rel=0`,
           name: `YouTube ${idMatch[1]}`,
           type: 'youtube',
           originalUrl: linkInput
       };
       setLibrary(prev => [...prev, newVideo]);
       setVideos(prev => [...prev, { ...newVideo }]);
    } else {
       return alert('无法识别该链接');
    }
    setLinkInput('');
    setShowLinkModal(false);
    if (window.innerWidth < 768) {
        setSidebarOpen(false);
    }
  };

  const onDragOver = (e) => e.preventDefault();
  const onDrop = (e) => {
    e.preventDefault();
    if (isElectron() && e.dataTransfer.files?.length > 0) {
      const files = Array.from(e.dataTransfer.files);
      const filePaths = files.map(f => f.path || f).filter(f => typeof f === 'string');
      if (filePaths.length > 0) {
        processFiles(filePaths);
        return;
      }
    }
    if (e.dataTransfer.files?.length > 0) processFiles(Array.from(e.dataTransfer.files));
  };

  const removeVideo = (e, id) => {
    e.stopPropagation();
    const video = videos.find(v => v.id === id);
    if (video) {
      if (video.type === 'local') URL.revokeObjectURL(video.url);
      delete videoRefs.current[id];
      setErrors(prev => { const n = {...prev}; delete n[id]; return n; });
      setVideos(prev => prev.filter(v => v.id !== id));
    }
  };

  const clearAll = () => {
    videos.forEach(v => {
      if (v.type === 'local') URL.revokeObjectURL(v.url);
      delete videoRefs.current[v.id];
    });
    setVideos([]);
    setErrors({});
  };

  const togglePlayAll = () => {
    const newState = !isPlaying;
    setIsPlaying(newState);
    Object.values(videoRefs.current).forEach(ref => {
      if (ref) newState ? ref.play() : ref.pause();
    });
  };

  const handleGlobalVolumeChange = (e) => {
    const vol = parseFloat(e.target.value);
    setGlobalVolume(vol);
    if (vol > 0 && isMuted) setIsMuted(false);
    if (vol === 0) setIsMuted(true);
    setLastGlobalAction(Date.now()); 
  };

  const toggleGlobalMute = () => {
    const newStatus = !isMuted;
    setIsMuted(newStatus);
    if (!newStatus && globalVolume === 0) setGlobalVolume(1);
    setLastGlobalAction(Date.now()); 
  };

  const handleVideoError = (id, e) => {
    const error = e.target.error;
    let errorMsg = "视频加载失败";
    
    // 打印详细日志到控制台
    console.group(`Video Error [${id}]`);
    console.error("Error Code:", error?.code); 
    console.error("Error Message:", error?.message);
    console.error("Source URL:", e.target.src);
    console.groupEnd();

    if (error) {
      switch (error.code) {
        case 1: errorMsg = "播放被中止"; break;
        case 2: errorMsg = "网络连接错误 (请检查文件路径)"; break;
        case 3: errorMsg = "解码失败 (可能是 H.265 编码，Electron 不支持)"; break;
        case 4: errorMsg = "格式不支持 或 路径无法访问"; break;
      }
    }
    setErrors(prev => ({ ...prev, [id]: errorMsg }));
  };

  const getGridClass = () => {
    if (gridCols === 'auto') {
      const count = videos.length;
      let mobileClass = 'grid-cols-1 grid-rows-1';
      let desktopClass = 'md:grid-cols-1 md:grid-rows-1';

      // 移动端布局（屏幕较小，使用保守布局）
      if (count > 1 && count <= 2) mobileClass = 'grid-cols-1 grid-rows-2';
      else if (count > 2 && count <= 4) mobileClass = 'grid-cols-2 grid-rows-2';
      else if (count > 4 && count <= 6) mobileClass = 'grid-cols-2 grid-rows-3';
      else if (count > 6 && count <= 9) mobileClass = 'grid-cols-3 grid-rows-3';
      else if (count > 9) mobileClass = 'grid-cols-3 grid-rows-4';

      // 桌面端布局（屏幕较大，可以使用更多列）
      if (count > 1 && count <= 2) desktopClass = 'md:grid-cols-2 md:grid-rows-1';
      else if (count > 2 && count <= 4) desktopClass = 'md:grid-cols-2 md:grid-rows-2';
      else if (count > 4 && count <= 6) desktopClass = 'md:grid-cols-3 md:grid-rows-2';
      else if (count > 6 && count <= 9) desktopClass = 'md:grid-cols-3 md:grid-rows-3';
      else if (count > 9 && count <= 12) desktopClass = 'md:grid-cols-4 md:grid-rows-3';
      else if (count > 12) desktopClass = 'md:grid-cols-4 md:grid-rows-4';

      return `${mobileClass} ${desktopClass}`;
    }
    switch (gridCols) {
      case 1: return 'grid-cols-1 grid-rows-1';
      case 2: return 'grid-cols-1 md:grid-cols-2 grid-rows-1';
      case 3: return 'grid-cols-1 md:grid-cols-3 md:grid-rows-3';
      case 4: return 'grid-cols-1 md:grid-cols-2 md:grid-rows-2';
      default: return 'grid-cols-1 md:grid-cols-2 md:grid-rows-2';
    }
  };

  return (
    <div className="flex h-screen bg-black text-gray-200 font-sans overflow-hidden select-none" onDragOver={onDragOver} onDrop={onDrop}>
      <div className="fixed inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_50%,_rgba(76,29,149,0.05),_rgba(0,0,0,0))]"></div>

      <input type="file" ref={fileInputRef} onChange={handleWebFileSelect} accept="video/*" className="hidden" multiple />

      <aside
        className={`${
          sidebarOpen
            ? 'translate-x-0 w-full md:w-80 opacity-100'
            : '-translate-x-full w-full md:w-0 opacity-0 md:opacity-100'
        } fixed inset-0 z-50 md:relative md:translate-x-0 md:inset-auto bg-zinc-950/95 md:bg-zinc-950/80 backdrop-blur-xl border-r border-white/5 flex flex-col transition-all duration-300 ease-[cubic-bezier(0.25,0.8,0.25,1)] overflow-hidden h-full`}
      >
        {/* Part 1: Header - 固定高度 */}
        <div className="p-6 border-b border-white/5 flex items-center justify-between shrink-0 bg-gradient-to-r from-violet-900/10 to-transparent">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
              <FileVideo size={18} className="text-white" />
            </div>
            <span className="text-white font-bold text-xl tracking-tight">
              Chaos<span className="text-violet-500">Player</span>
            </span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="p-1.5 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
        </div>

        {/* Part 2: Actions Area - 固定高度，包含导入和链接输入 */}
        <div className="p-4 space-y-4 shrink-0 border-b border-white/5 md:border-none">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-violet-500 transition-colors" size={16} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search library..."
              className="w-full bg-zinc-900/50 border border-white/5 rounded-xl py-2.5 pl-10 pr-4 text-sm text-zinc-200 focus:outline-none focus:bg-zinc-900 focus:ring-1 focus:ring-violet-500/50 transition-all placeholder:text-zinc-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => (isElectron() ? handleElectronFileSelect() : fileInputRef.current?.click())}
              className="flex items-center justify-center gap-2 py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white transition-all border border-white/5 hover:border-white/10 text-xs font-semibold group"
            >
              <FolderUp size={16} className="group-hover:text-violet-400 transition-colors" />
              本地导入
            </button>
            <button
              onClick={() => setShowLinkModal(!showLinkModal)}
              className={`flex items-center justify-center gap-2 py-3 rounded-xl transition-all border text-xs font-semibold ${
                showLinkModal
                  ? 'bg-violet-600/20 border-violet-500/50 text-violet-300'
                  : 'bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white border-white/5 hover:border-white/10'
              }`}
            >
              <LinkIcon size={16} />
              网络链接
            </button>
          </div>

          {showLinkModal && (
            <div className="bg-zinc-900/90 p-3 rounded-xl border border-violet-500/30 animate-in fade-in slide-in-from-top-2 shadow-2xl">
              <input
                type="text"
                value={linkInput}
                onChange={(e) => setLinkInput(e.target.value)}
                placeholder="粘贴 Bilibili / YouTube 链接..."
                className="w-full bg-black/50 border border-white/10 rounded-lg p-2.5 text-xs text-white focus:border-violet-500 focus:outline-none mb-3 font-mono"
                onKeyDown={(e) => e.key === 'Enter' && handleAddLink()}
              />
              <button
                onClick={handleAddLink}
                className="w-full py-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-lg text-xs font-bold transition-all shadow-lg shadow-violet-900/20"
              >
                添加并播放
              </button>
            </div>
          )}
        </div>

        {/* Part 3: Library List - 弹性高度，占据剩余空间并支持滚动 */}
        <div className="flex-1 overflow-y-auto px-4 py-2 space-y-2 scrollbar-thin scrollbar-thumb-zinc-800 scrollbar-track-transparent">
          {library.length === 0 ? (
            <div className="h-40 flex flex-col items-center justify-center text-zinc-600 space-y-3">
              <div className="w-12 h-12 rounded-full bg-zinc-900 flex items-center justify-center">
                <MonitorPlay size={20} className="opacity-20" />
              </div>
              <span className="text-xs">暂无历史记录</span>
            </div>
          ) : (
            library
              .filter((v) => !searchQuery || v.name.toLowerCase().includes(searchQuery.toLowerCase()))
              .map((video) => (
                <div
                  key={video.id}
                  onClick={() => addVideoToGrid(video)}
                  className="group flex gap-3 p-2 rounded-xl hover:bg-zinc-800/50 cursor-pointer transition-all border border-transparent hover:border-white/5"
                >
                  <div className="w-20 h-14 rounded-lg bg-zinc-900 shadow-inner shrink-0 flex items-center justify-center relative overflow-hidden group-hover:ring-1 ring-violet-500/30 transition-all">
                    <div className="absolute inset-0 bg-gradient-to-br from-violet-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <Play size={14} className="text-violet-400 opacity-0 group-hover:opacity-100 transition-all scale-75 group-hover:scale-100" fill="currentColor" />
                    <span className="absolute bottom-1 right-1 text-[9px] font-bold text-zinc-500 uppercase">
                      {video.type === 'local' ? 'FILE' : 'WEB'}
                    </span>
                  </div>
                  <div className="flex flex-col justify-center min-w-0 flex-1">
                    <h4 className="text-sm font-medium text-zinc-300 truncate group-hover:text-white transition-colors">{video.name}</h4>
                    <div className="flex items-center justify-between mt-1.5">
                      <span className="text-[10px] text-zinc-500">{video.type === 'local' ? '本地视频' : '在线流媒体'}</span>
                      <Plus size={14} className="text-violet-500 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all duration-300" />
                    </div>
                  </div>
                </div>
              ))
          )}
        </div>

        {/* Part 4: Bottom Action - 贴到底部的固定区域 */}
        <div className="p-4 border-t border-white/5 shrink-0 bg-zinc-950/50">
          <button
            onClick={clearHistory}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-dashed border-white/10 text-zinc-500 hover:text-red-400 hover:bg-red-500/5 hover:border-red-500/20 transition-all text-xs font-semibold group"
          >
            <RotateCcw size={14} className="group-hover:rotate-[-45deg] transition-transform duration-300" />
            <span>清除历史播放记录</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 bg-[#050505] relative z-10 h-full">
        
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-violet-500/20 to-transparent"></div>

        {!sidebarOpen && (
           <button
             onClick={() => setSidebarOpen(true)}
             className="absolute top-4 left-4 md:top-6 md:left-6 z-50 p-2.5 rounded-xl bg-zinc-900/80 hover:bg-zinc-800 backdrop-blur-md text-zinc-400 hover:text-white border border-white/5 shadow-xl transition-all hover:scale-105 active:scale-95 group animate-in fade-in zoom-in duration-200"
             title="展开侧边栏"
           >
             <PanelLeft size={20} className="group-hover:text-violet-400 transition-colors" />
           </button>
        )}

        <main className="flex-1 px-2 py-2 md:px-6 md:py-6 overflow-y-auto overflow-x-hidden flex items-center justify-center relative">
          <div className={`grid gap-4 md:gap-6 w-full h-full transition-all duration-500 ease-in-out ${getGridClass()}`}>
            {videos.length === 0 ? (
              <div 
                 className="col-span-full h-full flex flex-col items-center justify-center cursor-pointer group px-4 text-center"
                 onClick={() => isElectron() ? handleElectronFileSelect() : fileInputRef.current?.click()}
                 onDragOver={onDragOver} onDrop={onDrop}
              >
                <div className="relative mb-6 md:mb-8 transform group-hover:scale-105 transition-transform duration-500">
                    <h1 className="text-5xl md:text-9xl font-black text-transparent bg-clip-text bg-gradient-to-br from-violet-400 via-fuchsia-500 to-orange-500 select-none drop-shadow-2xl"
                        style={{ filter: 'drop-shadow(0 0 40px rgba(139, 92, 246, 0.3))' }}
                    >
                        Chaos 带给你N倍快乐
                    </h1>
                    <div className="absolute -inset-10 bg-violet-500/10 blur-[100px] rounded-full opacity-50 pointer-events-none"></div>
                </div>
                
                <p className="text-zinc-500 font-medium text-sm md:text-lg tracking-wide group-hover:text-zinc-300 transition-colors">
                  点击屏幕添加视频 <span className="hidden md:inline">或拖拽文件到此处</span>
                </p>
                
                <div className="flex gap-2 mt-6">
                    {[1,2,3].map(i => (
                        <div key={i} className="w-1.5 h-1.5 rounded-full bg-zinc-800 group-hover:bg-violet-500/50 transition-colors delay-75"></div>
                    ))}
                </div>
              </div>
            ) : (
              videos.map((video, idx) => (
                <div key={video.id} className="relative w-full h-full min-h-[200px] md:min-h-0 animate-in fade-in zoom-in duration-300">
                   {errors[video.id] && (
                      <div className="absolute inset-0 z-40 bg-black/90 backdrop-blur-sm text-red-400 flex flex-col items-center justify-center p-4 text-center rounded-xl border border-red-500/20">
                         <AlertCircle size={32} className="mb-3 opacity-80"/>
                         <p className="text-sm font-medium">{errors[video.id]}</p>
                      </div>
                   )}
                   <VideoCard
                      video={video}
                      onRemove={removeVideo}
                      onError={handleVideoError}
                      registerRef={registerVideoRef}
                      isSelected={selectedSlot === idx}
                      onSelect={() => setSelectedSlot(idx)}
                      globalControl={{
                        volume: globalVolume,
                        muted: isMuted,
                        timestamp: lastGlobalAction
                      }}
                   />
                </div>
              ))
            )}
          </div>
        </main>

        <footer className="h-20 md:h-24 bg-zinc-950/90 md:bg-zinc-950/80 backdrop-blur-xl border-t border-white/5 flex items-center px-4 md:px-8 shrink-0 justify-between relative z-30 shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
          
          <div className="hidden md:flex items-center gap-6 w-1/3">
             <div className="flex flex-col gap-1">
               <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold">{videos.length} 视频源就绪</span>
             </div>

             <div className="h-8 w-[1px] bg-white/5 mx-2"></div>
          </div>

          <div className="flex items-center justify-center gap-6 md:gap-8 w-full md:w-1/3">
              <button onClick={clearAll} className="p-2 hover:bg-red-500/10 rounded-lg text-zinc-500 hover:text-red-400 transition-colors" title="清空全部">
                  <Trash2 size={20}/>
              </button>
             <button
               onClick={togglePlayAll}
               className={`w-12 h-12 md:w-14 md:h-14 flex items-center justify-center rounded-2xl transition-all hover:scale-105 active:scale-95 shadow-lg ${
                   isPlaying 
                   ? 'bg-zinc-800 text-violet-400 shadow-violet-500/10' 
                   : 'bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-violet-600/30'
               }`}
             >
               {isPlaying ? <Pause size={24} md:size={28} fill="currentColor" /> : <Play size={24} md:size={28} fill="currentColor" className="ml-1" />}
             </button>

             <div 
               className="relative flex items-center"
               onMouseEnter={() => setShowGlobalVolumeSlider(true)}
               onMouseLeave={() => setShowGlobalVolumeSlider(false)}
             >
                <div className={`absolute bottom-full left-1/2 -translate-x-1/2 pb-4 transition-all duration-200 origin-bottom ${showGlobalVolumeSlider ? 'opacity-100 scale-100' : 'opacity-0 scale-90 pointer-events-none'}`}>
                   <div className="bg-zinc-950/95 backdrop-blur-xl p-3 rounded-2xl border border-white/10 shadow-2xl">
                      <div className="relative w-8 h-32 flex justify-center">
                         <input
                           type="range"
                           min="0"
                           max="1"
                           step="0.01"
                           value={isMuted ? 0 : globalVolume}
                           onChange={handleGlobalVolumeChange}
                           className="absolute w-32 h-8 -rotate-90 top-12 -left-12 opacity-0 cursor-pointer z-20"
                         />
                         <div className="w-1.5 h-full bg-white/20 rounded-full overflow-hidden relative">
                            <div 
                              className="absolute bottom-0 w-full bg-violet-500 rounded-full transition-all duration-75 shadow-[0_0_10px_rgba(139,92,246,0.5)]"
                              style={{ height: `${(isMuted ? 0 : globalVolume) * 100}%` }}
                            />
                         </div>
                      </div>
                   </div>
                </div>

                <button 
                  onClick={toggleGlobalMute} 
                  className="text-zinc-500 hover:text-violet-400 transition-colors hover:scale-110 active:scale-95 relative"
                >
                  {isMuted || globalVolume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
                </button>
             </div>
          </div>

          <div className="hidden md:flex items-center justify-end gap-4 w-1/3">
             <div className="flex bg-zinc-900/80 p-1.5 rounded-xl border border-white/5 shadow-inner">
                {['auto', 1, 4, 9].map(m => (
                  <button
                    key={m}
                    onClick={() => setGridCols(m)}
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                      gridCols === m
                        ? 'bg-zinc-800 text-violet-400 shadow-sm ring-1 ring-white/5'
                        : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50'
                    }`}
                  >
                    {m === 'auto' ? '自动' : m === 1 ? '1x' : m === 4 ? '4x' : '9x'}
                  </button>
                ))}
             </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

// ==========================================
// part 3: 顶层容器 (路由切换)
// ==========================================

export default function Root() {
  const [currentPage, setCurrentPage] = useState(() => {
    // 移动端和Electron环境默认跳过落地页，直接进入播放器
    if (isElectron() || isMobileDevice()) {
      return 'player';
    }
    return 'landing';
  });

  if (currentPage === 'player') {
    return <Player />;
  }

  return <LandingPage onEnterWeb={() => setCurrentPage('player')} />;
}