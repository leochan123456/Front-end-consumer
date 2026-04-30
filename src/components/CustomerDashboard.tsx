import { useState, useEffect } from 'react';
import { StorageBox, InventoryItem, VisualPin, RetrievalRequest, PREDEFINED_CATEGORIES } from '../lib/data';
import { Box, PackageOpen, AlertTriangle, Home, Settings, Search, Plus, Send, Camera, QrCode, User, LogOut, ChevronLeft, ScanLine, Check, X, Loader2, Truck, Zap, Clock, Map, History, MessageCircle, MapPin, CheckCircle, Navigation, CreditCard, Mic, Bot } from 'lucide-react';
import { VisualPinning } from './VisualPinning';
import { motion, AnimatePresence } from 'motion/react';

interface CustomerDashboardProps {
  boxes: StorageBox[];
  items: InventoryItem[];
  requests: RetrievalRequest[];
  addRetrievalRequest: (itemId: string, boxId: string, shipMode: 'box'|'item', speed: 'instant'|'standard') => void;
  addItem: (item: Omit<InventoryItem, 'id'>) => void;
  addPin: (pin: VisualPin) => void;
  addBox: (box: Omit<StorageBox, 'id' | 'status'>) => void;
  onLogout: () => void;
}

// Sub-component to manage persistent live tracking banner based on real request state
function LiveTrackingBanner({ req, onDismiss }: { req: RetrievalRequest, onDismiss: () => void }) {
  const [progress, setProgress] = useState(10);
  const [displayStatus, setDisplayStatus] = useState('Processing Request');
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isLocationShared, setIsLocationShared] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { id: '1', sender: 'driver', text: "Hi! I'm pulling into your complex now. Is there a specific gate code?", time: new Date(Date.now() - 60000).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) }
  ]);
  const [newMessage, setNewMessage] = useState('');

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;
    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      sender: 'me',
      text: newMessage.trim(),
      time: new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})
    }]);
    setNewMessage('');
    
    // Mock AI reply
    setTimeout(() => {
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        sender: 'driver',
        text: "Got it! Be right there.",
        time: new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})
      }]);
    }, 2500);
  };

  useEffect(() => {
    let interval: any;
    if (req.status === 'pending') {
      setDisplayStatus('Processing Request');
      interval = setInterval(() => {
        setProgress(p => {
          if (p < 30) return p + 2; 
          setDisplayStatus('Facility Locating Item');
          return 30;
        });
      }, 1000);
    } else if (req.status === 'in-transit') {
      setProgress(60);
      setDisplayStatus('Dispatched to Courier');
      
      interval = setInterval(() => {
        setProgress(p => {
          if (p < 95) return p + 5; 
          setDisplayStatus('Arriving Shortly...');
          return 95;
        });
      }, 1500);
    } else if (req.status === 'ready') {
      setProgress(100);
      setDisplayStatus('Delivered Successfully');
      setIsDetailsOpen(false); // Close details modal if open
    }
    return () => clearInterval(interval);
  }, [req.status]);

  const isDelivered = req.status === 'ready';

  return (
    <>
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className={`mb-4 rounded-2xl shadow-lg border overflow-hidden cursor-pointer transition-transform active:scale-[0.98] ${isDelivered ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-gray-100'}`}
        onClick={() => { if (!isDelivered) setIsDetailsOpen(true); }}
      >
        <div className={`px-4 py-3 text-white flex justify-between items-center ${isDelivered ? 'bg-emerald-600' : 'bg-blue-600'}`}>
          <div className="flex items-center gap-2">
            {isDelivered ? (
               <CheckCircle size={18} />
            ) : (
               <Truck size={18} className={req.status === 'in-transit' ? 'animate-bounce' : ''} />
            )}
            <span className="font-bold text-sm tracking-wide">
              {isDelivered ? 'Delivery Completed' : 'Live Shipment (Whole Box)'}
            </span>
          </div>
          {!isDelivered && (
             <span className="text-xs font-bold text-blue-200">
               ETA: {req.speed === 'instant' ? '15m' : '45m'}
             </span>
          )}
        </div>
        <div className="p-4 flex flex-col gap-3">
          <div className={`flex justify-between text-xs font-semibold ${isDelivered ? 'text-emerald-800' : 'text-gray-700'}`}>
            <span>{displayStatus}</span>
            {!isDelivered && <span className="text-blue-600">{progress}%</span>}
          </div>
          
          {!isDelivered ? (
            <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
              <div 
                className="bg-blue-500 h-1.5 rounded-full transition-all duration-1000 ease-out flex items-center justify-end" 
                style={{ width: `${progress}%` }}
              >
              </div>
            </div>
          ) : (
            <button 
              onClick={(e) => { e.stopPropagation(); onDismiss(); }}
              className="mt-2 w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl transition-colors shadow-sm"
            >
              Confirm Receipt
            </button>
          )}

          {/* Interactive tools when in-transit */}
          <AnimatePresence>
            {req.status === 'in-transit' && !isDelivered && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }} 
                animate={{ opacity: 1, height: 'auto' }} 
                className="flex gap-2 pt-2 border-t border-gray-100 mt-1"
              >
                <div 
                  className="flex-1 bg-gray-50 text-gray-700 text-xs font-bold py-2 rounded-lg border border-gray-200 flex items-center justify-center gap-1.5 transition-colors"
                >
                  <MapPin size={14} /> Open Live Map Detail
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Detailed Tracking Modal overlay */}
      <AnimatePresence>
         {isDetailsOpen && !isDelivered && (
           <motion.div 
             initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
             className="fixed inset-0 z-40 bg-gray-900 flex flex-col"
           >
             {/* Header */}
             <div className="p-4 flex justify-between items-center bg-gray-900 text-white z-50">
               <div className="flex flex-col">
                 <span className="font-bold">Live Tracking</span>
                 <span className="text-xs text-gray-400">Order #{req.id.replace('req-', '')}</span>
               </div>
               <button onClick={() => setIsDetailsOpen(false)} className="p-2 bg-white/10 rounded-full hover:bg-white/20 text-white">
                 <X size={20} />
               </button>
             </div>

             {/* Simulated Real-Time Map */}
             <div className="relative flex-1 bg-slate-800 overflow-hidden shadow-inner">
               <div className="absolute inset-0 opacity-80 bg-[url('https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&q=80&w=800')] bg-cover bg-center"></div>
               <div className="absolute inset-0 bg-blue-900/10 mix-blend-multiply"></div>
               
               {/* Map Route Graphics */}
               <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ filter: 'drop-shadow(0 0 4px rgba(59, 130, 246, 0.5))' }}>
                 <path d="M 50,300 C 150,250 100,100 200,80" fill="none" stroke="#2563eb" strokeWidth="8" strokeLinecap="round" strokeDasharray="1 16" className="animate-[dash_1s_linear_infinite]" />
               </svg>

               {/* Simulated Courier Pin */}
               <motion.div 
                 className="absolute z-10 top-1/3 left-1/2 -translateX-1/2"
                 animate={{
                   y: progress > 30 ? [0, -10, 0] : 0,
                   x: progress > 30 ? [0, 20, 40] : 0 
                 }}
                 transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
               >
                 <div className="relative">
                   <div className="absolute inset-0 bg-blue-500 rounded-full animate-ping opacity-50 scale-150"></div>
                   <div className="bg-white p-2 rounded-full shadow-lg border-2 border-blue-500 relative z-10 flex items-center justify-center">
                     <Navigation size={20} className="text-blue-600 fill-blue-600 rotate-45" />
                   </div>
                 </div>
               </motion.div>

               {/* Destination Pin */}
               <div className="absolute bottom-1/4 right-1/4">
                 <div className="bg-emerald-500 text-white p-2 rounded-full shadow-xl">
                   <Home size={16} />
                 </div>
               </div>
             </div>

             {/* Bottom Drawer info */}
             <div className="bg-white rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.1)] -mt-6 relative z-30 flex flex-col pt-2 pb-6 px-4">
                <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-4"></div>
                
                {/* Driver Info */}
                <div className="flex justify-between items-center bg-gray-50 p-4 rounded-2xl border border-gray-100">
                  <div className="flex items-center gap-3">
                    <img src="https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&q=80&w=150" alt="Driver" className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm" />
                    <div className="flex flex-col">
                      <span className="font-bold text-gray-900 text-sm">Michael R.</span>
                      <div className="flex items-center text-xs text-gray-500 gap-1.5 mt-0.5">
                        <span className="flex items-center text-amber-500">★ 4.9</span>
                        <span>• Toyota Prius (ABC-123)</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 mt-4">
                  <button 
                    onClick={() => setIsChatOpen(true)}
                    className="flex-1 bg-gray-900 hover:bg-black text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 shadow-sm transition-colors"
                  >
                    <MessageCircle size={18} /> Message Driver
                  </button>
                  <button 
                    onClick={() => setIsLocationShared(!isLocationShared)}
                    className={`flex-1 font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 border-[1.5px] transition-colors ${
                      isLocationShared ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <MapPin size={18} /> {isLocationShared ? 'Sharing GPS' : 'Share My GPS'}
                  </button>
                </div>
             </div>
           </motion.div>
         )}
      </AnimatePresence>

      {/* Driver Chat Modal Overlay */}
      <AnimatePresence>
         {isChatOpen && (
           <motion.div 
             initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
             className="fixed inset-0 z-50 bg-black/40 flex flex-col justify-end"
           >
             <motion.div 
               initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
               className="bg-white w-full max-w-md mx-auto rounded-t-3xl h-[60vh] flex flex-col shadow-2xl"
             >
                <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 rounded-t-3xl">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <User size={20} className="text-blue-600" />
                    </div>
                    <div className="flex flex-col">
                      <span className="font-bold text-sm text-gray-900">Courier: Michael R.</span>
                      <span className="text-xs text-blue-600 font-bold">{req.status === 'in-transit' ? 'Arriving in ~3 mins' : 'Heading to destination'}</span>
                    </div>
                  </div>
                  <button onClick={() => setIsChatOpen(false)} className="p-2 bg-white rounded-full shadow-sm hover:bg-gray-100">
                    <X size={16} />
                  </button>
                </div>
                <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-3 bg-gray-50/50">
                  <div className="text-center text-xs text-gray-400 font-semibold uppercase tracking-wider mb-2">Today</div>
                  {messages.map(msg => (
                    <div key={msg.id} className={`flex flex-col ${msg.sender === 'me' ? 'items-end' : 'items-start'}`}>
                      <div className={`p-3 rounded-2xl max-w-[80%] text-sm shadow-sm ${
                        msg.sender === 'me' ? 'bg-blue-600 text-white rounded-tr-sm' : 'bg-white border border-gray-100 text-gray-800 rounded-tl-sm'
                      }`}>
                        {msg.text}
                      </div>
                      <span className="text-[10px] text-gray-400 mt-1 px-1">{msg.time}</span>
                    </div>
                  ))}
                </div>
                <div className="p-4 border-t border-gray-100 flex gap-2 bg-white">
                  <input 
                    type="text" 
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder="Type a message..." 
                    className="flex-1 bg-gray-100 border-transparent rounded-full px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium" 
                  />
                  <button 
                    onClick={handleSendMessage}
                    className="bg-blue-600 hover:bg-blue-700 transition-colors text-white w-12 h-12 rounded-full flex items-center justify-center shadow-md shadow-blue-200"
                  >
                    <Send size={18} className="-ml-0.5" />
                  </button>
                </div>
             </motion.div>
           </motion.div>
         )}
      </AnimatePresence>
    </>
  );
}

export function CustomerDashboard({ boxes, items, requests, addRetrievalRequest, addItem, addPin, addBox, onLogout }: CustomerDashboardProps) {
  const [activeTab, setActiveTab] = useState<'home' | 'history' | 'profile'>('home');
  const [selectedBox, setSelectedBox] = useState<string | null>(null);
  
  // UC-008: Rapid Add (AI Photo Validation) Flow
  const [rapidAddStep, setRapidAddStep] = useState<'idle' | 'camera' | 'analyzing' | 'review'>('idle');
  const [manualItemText, setManualItemText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Other');
  const [selectedAddBoxId, setSelectedAddBoxId] = useState<string>('');
  const [isCreatingBoxInline, setIsCreatingBoxInline] = useState(false);
  const [inlineBoxName, setInlineBoxName] = useState('');
  
  // UC-007: Physical Box Activation & Labeling
  const [isScanningBox, setIsScanningBox] = useState(false);
  const [scanStep, setScanStep] = useState<'scanning-room' | 'room-mapped' | 'scanning-qr' | 'labeling'>('scanning-room');
  const [newBoxLabel, setNewBoxLabel] = useState('');

  // UC: Retrieval Selection & Tracking
  const [retrievalModal, setRetrievalModal] = useState<{itemId: string, boxId: string} | null>(null);
  const [retrievalMode, setRetrievalMode] = useState<'box'|'item'>('box');
  const [retrievalSpeed, setRetrievalSpeed] = useState<'instant'|'standard'>('standard');
  const [isPaymentGatewayOpen, setIsPaymentGatewayOpen] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  // 2D Storage View State
  const [isStorageViewOpen, setIsStorageViewOpen] = useState(false);
  const [dismissedRequests, setDismissedRequests] = useState<string[]>([]);
  // Active requests for the user (including 'ready' to act as finished deliveries untill dismissed)
  const activeRequests = requests.filter(r => r.customerId === 'user-1' && !dismissedRequests.includes(r.id));
  const historicalRequests = requests.filter(r => r.customerId === 'user-1' && dismissedRequests.includes(r.id));

  // Search functionality
  const [searchQuery, setSearchQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>(['Tax', 'Jacket', 'Drill']);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  // Toast state
  const [toastMessage, setToastMessage] = useState<{title: string, msg: string} | null>(null);

  const boxItems = selectedBox ? items.filter(i => i.boxId === selectedBox) : [];
  const searchResults = searchQuery.trim() 
    ? items.filter(i => i.name.toLowerCase().includes(searchQuery.toLowerCase()) || i.category.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      const q = searchQuery.trim();
      setRecentSearches(prev => [q, ...prev.filter(s => s.toLowerCase() !== q.toLowerCase())].slice(0, 5));
      setIsSearchFocused(false);
    }
  };

  const handleRecentSearchClick = (query: string) => {
    setSearchQuery(query);
    setIsSearchFocused(false);
  };

  const handleStartRapidAdd = () => {
    setRapidAddStep('camera');
    setSelectedAddBoxId(boxes[0]?.id || '');
    setManualItemText('');
    setInlineBoxName('');
  };

  const handleSnapPhoto = () => {
    setRapidAddStep('analyzing');
    // Simulated AI Image Recognition Delay
    setTimeout(() => {
      // Mock result of "AI Image Recognition" per UC-008
      setManualItemText('Power Drill'); 
      setRapidAddStep('review');
    }, 2000);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualItemText && (selectedAddBoxId || (isCreatingBoxInline && inlineBoxName))) {
      let finalBoxId = selectedAddBoxId;

      if (isCreatingBoxInline && inlineBoxName) {
        finalBoxId = `box-${Date.now()}`;
        addBox({
          name: inlineBoxName.trim(),
          location: 'Pending Facility Placement',
          id: finalBoxId // mock injecting to the backend
        } as unknown as any);
      }

      addItem({
        boxId: finalBoxId,
        name: manualItemText.trim(),
        category: selectedCategory,
        visualPins: []
      });
      setToastMessage({ title: 'Item Added', msg: `Successfully added ${manualItemText.trim()} to storage.` });
      setTimeout(() => setToastMessage(null), 3000);
      
      setRapidAddStep('idle');
      setManualItemText('');
      setSelectedAddBoxId('');
      setIsCreatingBoxInline(false);
      setInlineBoxName('');
      setSelectedCategory('Other');
    }
  };

  const handleMockScanRoom = () => {
    setScanStep('room-mapped');
    setTimeout(() => {
      setScanStep('scanning-qr');
    }, 1500);
  };

  const handleMockScanBox = () => {
    setScanStep('labeling');
  };

  const handleTriggerRetrieval = (itemId: string, boxId: string) => {
    setRetrievalModal({itemId, boxId});
    setRetrievalMode('box'); // Default for privacy
    setRetrievalSpeed('standard');
  };

  const submitRetrieval = () => {
    if (retrievalModal) {
      addRetrievalRequest(retrievalModal.itemId, retrievalModal.boxId, retrievalMode, retrievalSpeed);
      setRetrievalModal(null);
    }
  };

  const handleNewBoxSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newBoxLabel.trim()) {
      addBox({
        name: newBoxLabel.trim(),
        location: 'Pending Facility Placement'
      });
      setIsScanningBox(false);
      setScanStep('scanning-room');
      setNewBoxLabel('');
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 font-sans">
      {/* Header */}
      <header className="bg-white px-6 py-4 border-b border-gray-200 sticky top-0 z-10 flex flex-col gap-1">
        <h1 className="text-xl font-bold tracking-tight text-gray-900">
          {activeTab === 'profile' ? 'Account Settings' : activeTab === 'history' ? 'Shipment History' : selectedBox ? boxes.find(b => b.id === selectedBox)?.name : 'My VaultSpace'}
        </h1>
        {activeTab === 'home' && selectedBox && (
          <button 
            className="text-sm text-blue-600 font-medium mt-1 hover:underline flex items-center gap-1"
            onClick={() => { setSelectedBox(null); setRapidAddStep('idle'); }}
          >
            <ChevronLeft size={16} /> Back to dashboard
          </button>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-4 pb-24 relative">
        <AnimatePresence mode="sync">
          {/* LIVE TRACKING BANNERS (REAL-TIME LIST) */}
          {activeRequests.map(req => (
             <LiveTrackingBanner key={req.id} req={req} onDismiss={() => setDismissedRequests(p => [...p, req.id])} />
          ))}

          {/* HOME TAB - MAIN VIEW */}
          {activeTab === 'home' && !selectedBox && rapidAddStep === 'idle' && !isScanningBox && (
            <motion.div 
              key="main-dashboard"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col gap-6"
            >
              {/* Search Bar */}
              <div className="relative">
                <form onSubmit={handleSearchSubmit} className="relative z-20">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Search size={20} className="text-gray-400" />
                  </div>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => setIsSearchFocused(true)}
                    onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                    placeholder="Search your items..."
                    className="w-full bg-white border border-gray-200 rounded-2xl pl-12 pr-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm transition-shadow font-medium text-gray-900"
                  />
                  {searchQuery && (
                    <button 
                      type="button" 
                      onClick={() => setSearchQuery('')}
                      className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600"
                    >
                      <X size={18} />
                    </button>
                  )}
                </form>

                {/* Recent Searches Dropdown */}
                {isSearchFocused && !searchQuery.trim() && recentSearches.length > 0 && (
                  <div className="absolute top-full mt-2 w-full bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden z-30">
                    <div className="px-4 py-2 bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
                      <History size={14} /> Recent Searches
                    </div>
                    <ul className="divide-y divide-gray-50">
                      {recentSearches.map((search, idx) => (
                        <li key={idx}>
                          <button 
                            type="button"
                            onMouseDown={() => handleRecentSearchClick(search)}
                            className="w-full text-left px-4 py-3 hover:bg-gray-50 text-sm font-medium text-gray-700 font-mono"
                          >
                            {search}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {searchQuery.trim() ? (
                <div className="flex flex-col gap-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mt-2">Search Results</h3>
                  {searchResults.length === 0 ? (
                    <div className="bg-white rounded-2xl p-8 border border-dashed border-gray-300 text-center">
                      <p className="text-gray-500 text-sm">No items found matching "{searchQuery}"</p>
                    </div>
                  ) : (
                    searchResults.map(item => {
                      const box = boxes.find(b => b.id === item.boxId);
                      return (
                        <div key={item.id} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col gap-3">
                          <div className="flex items-center justify-between">
                            <div 
                              className="flex items-center gap-3 cursor-pointer group flex-1"
                              onClick={() => {
                                setSelectedBox(item.boxId);
                                setSearchQuery('');
                                setIsSearchFocused(false);
                              }}
                            >
                              <div className="h-10 w-10 bg-gray-50 rounded-lg flex items-center justify-center text-gray-400 shrink-0 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                                <PackageOpen size={20} />
                              </div>
                              <div>
                                <p className="font-medium text-gray-900 group-hover:text-blue-600 transition-colors">{item.name}</p>
                                <p className="text-xs text-gray-500">{item.category} • {box?.name || 'Unknown Box'}</p>
                              </div>
                            </div>
                            <button 
                              onClick={() => handleTriggerRetrieval(item.id, item.boxId)}
                              className="text-orange-600 bg-orange-50 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 hover:bg-orange-100 transition-colors"
                            >
                              <AlertTriangle size={14} />
                              RETRIEVE
                            </button>
                          </div>
                        </div>
                      )
                    })
                  )}
                </div>
              ) : (
                <>
                  {/* Quick Actions Grid */}
                  <div className="grid grid-cols-2 gap-3">
                    <button 
                      onClick={() => setIsScanningBox(true)}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl p-4 shadow-md shadow-indigo-200 flex flex-col items-center justify-center gap-2 aspect-square transition-transform active:scale-95"
                    >
                      <QrCode size={28} strokeWidth={1.5} />
                      <span className="font-semibold text-sm">Add New Box</span>
                      <span className="text-[10px] text-indigo-200 uppercase tracking-wider font-bold">Scan QR Link</span>
                    </button>
                    <button 
                      onClick={() => setIsStorageViewOpen(true)}
                      className="bg-slate-800 hover:bg-slate-900 text-white rounded-2xl p-4 shadow-md shadow-slate-200 flex flex-col items-center justify-center gap-2 aspect-square transition-transform active:scale-95 relative overflow-hidden"
                    >
                      <Map size={32} strokeWidth={1.5} className="text-blue-400" />
                      <span className="font-semibold text-sm">2D Storage View</span>
                      <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">View Layout</span>
                    </button>
                  </div>

                  <div className="flex flex-col gap-3">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mt-2">Active Storage Units</h3>
                    {boxes.length === 0 ? (
                      <div className="bg-white rounded-2xl p-8 border border-dashed border-gray-300 text-center flex flex-col items-center gap-2">
                        <Box className="text-gray-400" size={32} />
                        <p className="text-gray-500 text-sm">You haven't registered any boxes.</p>
                        <button onClick={() => setIsScanningBox(true)} className="text-blue-600 font-medium text-sm">Scan one now</button>
                      </div>
                    ) : (
                      boxes.map(box => (
                        <div 
                          key={box.id} 
                          onClick={() => setSelectedBox(box.id)}
                          className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 cursor-pointer hover:shadow-md transition-shadow flex items-center gap-4"
                        >
                          <div className="h-12 w-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center shrink-0">
                            <Box size={24} strokeWidth={1.5} />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-900">{box.name}</h3>
                            <p className="text-sm font-mono text-gray-500 mt-1">{items.filter(i => i.boxId === box.id).length} items</p>
                          </div>
                          <div className="text-xs font-semibold uppercase tracking-wider text-green-600 bg-green-50 px-2 py-1 rounded">
                            {box.status}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </>
              )}
            </motion.div>
          )}

          {/* BOX DETAILS VIEW */}
          {activeTab === 'home' && selectedBox && rapidAddStep === 'idle' && !isScanningBox && (
            <motion.div 
              key="box-details"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex flex-col gap-6"
            >
              <div className="flex flex-col gap-3">
                <div className="flex justify-between items-center mb-1">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500">Inventory Contents</h3>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => {
                        setSelectedAddBoxId(selectedBox);
                        setRapidAddStep('camera');
                      }}
                      className="bg-blue-50 text-blue-600 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 hover:bg-blue-100 transition-colors shadow-sm"
                    >
                      <Plus size={14} /> ADD ITEM
                    </button>
                    <button 
                      onClick={() => handleTriggerRetrieval(boxItems[0]?.id || '', selectedBox)}
                      className="bg-orange-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 hover:bg-orange-700 transition-colors shadow-sm"
                    >
                      <AlertTriangle size={14} /> RECALL BOX
                    </button>
                  </div>
                </div>
                {boxItems.map(item => (
                  <div key={item.id} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-gray-50 rounded-lg flex items-center justify-center text-gray-400">
                          <PackageOpen size={20} />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{item.name}</p>
                          <p className="text-xs text-gray-500">{item.category}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                
                {boxItems.length === 0 && (
                  <div className="text-center py-10 bg-white rounded-2xl border border-dashed border-gray-300">
                    <p className="text-gray-500 font-medium mb-4">Box is empty</p>
                    <button 
                      onClick={() => { 
                        setSelectedAddBoxId(selectedBox || boxes[0]?.id || '');
                        setSelectedBox(null); 
                        setRapidAddStep('camera'); 
                      }}
                      className="text-blue-600 bg-blue-50 px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
                    >
                      <Camera size={16} /> Rapid Add Items
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* 2D STORAGE VIEW MODAL */}
          {activeTab === 'home' && isStorageViewOpen && (
            <motion.div 
               key="2d-storage-view"
               initial={{ opacity: 0, scale: 0.95 }}
               animate={{ opacity: 1, scale: 1 }}
               exit={{ opacity: 0, scale: 0.95 }}
               className="absolute inset-0 z-30 bg-gray-50 flex flex-col"
            >
              <div className="p-4 flex justify-between items-center bg-white border-b border-gray-200">
                <div className="flex flex-col">
                  <span className="font-bold text-gray-900">2D Storage Map</span>
                  <span className="text-xs text-gray-500">Facility Zone C, Aisle 4</span>
                </div>
                <button onClick={() => setIsStorageViewOpen(false)} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200">
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 p-6 relative flex items-center justify-center bg-slate-900 overflow-hidden">
                {/* Blueprint Background Grid */}
                <div className="absolute inset-0" style={{ 
                  backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.1) 1px, transparent 1px)',
                  backgroundSize: '20px 20px'
                }}></div>
                
                {/* Visual Storage Unit Floorplan */}
                <div className="relative w-full max-w-[300px] aspect-square border-4 border-blue-400 bg-slate-800/80 rounded-sm shadow-2xl flex relative">
                  {/* Entrance Door Marking */}
                  <div className="absolute bottom-[-4px] left-1/2 -translate-x-1/2 w-16 h-2 bg-slate-900 border-x-4 border-blue-400"></div>
                  <div className="absolute bottom-[-20px] left-1/2 -translate-x-1/2 text-[10px] text-blue-300 font-bold uppercase tracking-widest">Entrance</div>

                  {/* Render boxes dynamically as squares in the grid. 
                      Since we don't have real coordinates, we mock their placement. */}
                  {boxes.map((box, idx) => {
                     // Mock coordinates based on index for the 2D map
                     const positions = [
                       { top: '10%', left: '10%' },
                       { top: '10%', right: '10%' },
                       { top: '40%', left: '10%' },
                       { top: '40%', right: '10%' },
                     ];
                     const pos = positions[idx % positions.length];
                     
                     return (
                       <div 
                         key={box.id} 
                         className="absolute w-16 h-16 bg-blue-500 rounded border border-blue-300 shadow-[0_0_15px_rgba(59,130,246,0.5)] flex flex-col items-center justify-center cursor-pointer hover:bg-blue-400 hover:scale-105 transition-all"
                         style={{ ...pos }}
                         onClick={() => {
                           setIsStorageViewOpen(false);
                           setSelectedBox(box.id);
                         }}
                       >
                         <Box size={24} className="text-white" />
                         <span className="text-[8px] text-blue-100 font-bold text-center mt-1 px-1 leading-tight line-clamp-2 w-full truncate">{box.name}</span>
                       </div>
                     )
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {/* UC-008: RAPID MULTI-ITEM BATCH RECORDING */}
          {activeTab === 'home' && rapidAddStep !== 'idle' && (
            <motion.div 
              key="rapid-add-workflow"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="absolute inset-0 z-20 bg-gray-900 flex flex-col"
            >
              <div className="p-4 flex justify-between items-center bg-black/50 text-white backdrop-blur">
                <span className="font-medium text-sm">Batch Rapid Add</span>
                <button onClick={() => setRapidAddStep('idle')} className="bg-white/20 p-2 rounded-full hover:bg-white/30">
                  <X size={20} />
                </button>
              </div>

              {rapidAddStep === 'camera' && (
                 <div className="flex-1 flex flex-col items-center justify-center relative px-6 group cursor-pointer" onClick={handleSnapPhoto}>
                  <div className="absolute inset-0 opacity-40 bg-[url('https://images.unsplash.com/photo-1572981779307-38b8cabb2407?auto=format&fit=crop&q=80&w=800')] bg-cover bg-center"></div>
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-transparent z-0"></div>
                  
                  <div className="w-64 h-64 border-[3px] border-white/50 rounded-[40px] relative z-20 flex items-center justify-center transition-all group-hover:scale-105 group-hover:border-white shadow-2xl">
                    <div className="absolute top-4 left-4 w-6 h-6 border-t-4 border-l-4 border-white/80 rounded-tl-xl"></div>
                    <div className="absolute top-4 right-4 w-6 h-6 border-t-4 border-r-4 border-white/80 rounded-tr-xl"></div>
                    <div className="absolute bottom-4 left-4 w-6 h-6 border-b-4 border-l-4 border-white/80 rounded-bl-xl"></div>
                    <div className="absolute bottom-4 right-4 w-6 h-6 border-b-4 border-r-4 border-white/80 rounded-br-xl"></div>
                  </div>
                  
                  <div className="mt-12 z-20 flex flex-col items-center gap-4">
                    <div className="h-16 w-16 bg-white rounded-full flex items-center justify-center p-1 cursor-pointer hover:scale-105 active:scale-95 transition-transform shadow-[0_0_30px_rgba(255,255,255,0.3)]">
                      <div className="w-full h-full rounded-full border-2 border-black flex items-center justify-center">
                         <span className="w-12 h-12 bg-black rounded-full block"></span>
                      </div>
                    </div>
                    <p className="text-white font-medium uppercase tracking-widest text-xs">Tap to Snap Photo</p>
                  </div>
                 </div>
              )}

              {rapidAddStep === 'analyzing' && (
                <div className="flex-1 flex flex-col items-center justify-center relative px-6">
                  <div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1572981779307-38b8cabb2407?auto=format&fit=crop&q=80&w=800')] bg-cover bg-center blur-sm"></div>
                  <Loader2 size={48} className="text-blue-400 animate-spin relative z-20 mb-6" />
                  <p className="text-lg font-bold text-white relative z-20">AI Processing</p>
                  <p className="text-sm text-blue-200 relative z-20 mt-2 font-mono">Extracting object signatures...</p>
                </div>
              )}

              {rapidAddStep === 'review' && (
                <div className="flex-1 bg-gray-50 flex flex-col overflow-y-auto">
                   <div className="p-6 pb-2">
                     <h3 className="text-lg font-bold text-gray-900">Confirm Details</h3>
                     <p className="text-sm text-gray-500">AI identified this item. Edit if needed.</p>
                   </div>
                   
                   <form onSubmit={handleReviewSubmit} className="p-6 flex flex-col gap-6 w-full">
                      {/* Select Box logic */}
                      <div className="flex flex-col gap-2">
                        <div className="flex justify-between items-center">
                          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Which Box?</label>
                          <button 
                            type="button"
                            onClick={() => setIsCreatingBoxInline(!isCreatingBoxInline)}
                            className="text-xs font-bold text-blue-600 hover:text-blue-800"
                          >
                            {isCreatingBoxInline ? 'Cancel New Box' : '+ Create New Box'}
                          </button>
                        </div>
                        
                        {isCreatingBoxInline ? (
                          <input 
                            autoFocus
                            type="text"
                            placeholder="New box name (e.g., Tools)"
                            value={inlineBoxName}
                            onChange={(e) => setInlineBoxName(e.target.value)}
                            className="w-full bg-white border-2 border-blue-200 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-600 font-medium text-gray-800"
                          />
                        ) : boxes.length === 0 ? (
                          <div className="text-sm text-red-500 bg-red-50 p-2 rounded">Register a box first.</div>
                        ) : (
                          <select 
                            value={selectedAddBoxId}
                            onChange={(e) => setSelectedAddBoxId(e.target.value)}
                            className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium shadow-sm transition-shadow hover:shadow text-gray-800"
                          >
                            {boxes.map(b => (
                              <option key={b.id} value={b.id}>{b.name}</option>
                            ))}
                          </select>
                        )}
                      </div>

                      <div className="flex flex-col gap-2">
                        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex justify-between">
                          <span>Item Description</span>
                          <span className="text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded text-[10px]">AI Auto-Filled</span>
                        </label>
                        <input 
                          type="text" 
                          value={manualItemText}
                          onChange={(e) => setManualItemText(e.target.value)}
                          className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white font-medium text-gray-900"
                        />
                      </div>

                      <div className="flex flex-col gap-2">
                        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex justify-between">
                          <span>Category</span>
                        </label>
                        <select 
                          value={selectedCategory}
                          onChange={(e) => setSelectedCategory(e.target.value)}
                          className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white font-medium text-gray-900 appearance-none"
                        >
                          {PREDEFINED_CATEGORIES.map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                          ))}
                        </select>
                      </div>

                      <button 
                        type="submit"
                        disabled={!manualItemText.trim() || (!isCreatingBoxInline && !selectedAddBoxId) || (isCreatingBoxInline && !inlineBoxName.trim())}
                        className="bg-blue-600 text-white rounded-xl w-full py-4 mt-2 font-bold text-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-blue-200 active:scale-[0.98]"
                      >
                        Save & Done
                      </button>
                   </form>
                </div>
              )}
            </motion.div>
          )}

          {/* UC-007: PHYSICAL BOX ACTIVATION & LABELING OVERLAY */}
          {activeTab === 'home' && isScanningBox && (
            <motion.div 
              key="scan-box-workflow"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="absolute inset-0 z-20 bg-gray-900 flex flex-col"
            >
              <div className="p-4 flex justify-between items-center bg-black/50 text-white backdrop-blur">
                <span className="font-medium text-sm">Physical Box Activation</span>
                <button onClick={() => setIsScanningBox(false)} className="bg-white/20 p-2 rounded-full hover:bg-white/30">
                  <X size={20} />
                </button>
              </div>

              {scanStep === 'scanning-room' && (
                <div className="flex-1 flex flex-col items-center justify-center relative px-6">
                  <div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1595152772835-219674b2a8a6?auto=format&fit=crop&q=80&w=800')] bg-cover bg-center"></div>
                  <div className="z-10 bg-black/60 backdrop-blur-sm top-0 bottom-0 left-0 right-0 absolute pointer-events-none"></div>

                  <div className="w-64 h-64 border-2 border-dashed border-teal-500 rounded-[2rem] relative z-20 flex items-center justify-center bg-teal-500/10 backdrop-blur cursor-pointer hover:bg-teal-500/20 transition-colors" onClick={handleMockScanRoom}>
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(20,184,166,0.2)_1px,transparent_1px),linear-gradient(90deg,rgba(20,184,166,0.2)_1px,transparent_1px)] bg-[size:20px_20px] rounded-[2rem] animate-[pan_10s_linear_infinite]"></div>
                    <Map size={48} className="text-teal-400" />
                    <div className="text-sm font-semibold tracking-wider text-teal-200 mt-20 uppercase absolute bottom-6 text-center w-full">
                      Scan Room Layout
                    </div>
                  </div>
                  <p className="mt-8 text-white/80 z-20 font-medium text-center">Capture a 2D physical map of this storage room before placing boxes.</p>
                </div>
              )}

              {scanStep === 'room-mapped' && (
                <div className="flex-1 flex flex-col items-center justify-center relative px-6">
                  <div className="absolute inset-0 opacity-20 bg-teal-900 pointer-events-none"></div>
                  <Loader2 size={48} className="text-teal-400 animate-spin relative z-20 mb-6" />
                  <p className="text-lg font-bold text-white relative z-20">Mapping Room 2D Data...</p>
                </div>
              )}

              {scanStep === 'scanning-qr' && (
                <div className="flex-1 flex flex-col items-center justify-center relative px-6">
                  <div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1587293852726-70cdb56c2866?auto=format&fit=crop&q=80&w=800')] bg-cover bg-center"></div>
                  <div className="z-10 bg-black/40 backdrop-blur top-0 bottom-0 left-0 right-0 absolute pointer-events-none"></div>

                  <div className="w-64 h-64 border-2 border-dashed border-indigo-500 rounded-3xl relative z-20 flex items-center justify-center bg-indigo-500/10 backdrop-blur-sm cursor-pointer hover:bg-indigo-500/20 transition-colors shadow-[0_0_50px_rgba(79,70,229,0.3)]" onClick={handleMockScanBox}>
                    <ScanLine size={48} className="text-indigo-400 animate-pulse" />
                    <div className="text-sm font-semibold tracking-wider text-indigo-200 mt-20 uppercase absolute bottom-6 text-center w-full">
                      Tap to Scan QR
                    </div>
                  </div>
                  <p className="mt-8 text-white/80 z-20 font-medium text-center">Room Mapped! <br/><br/> Now scan the facility QR Label to digitize the physical box into this environment.</p>
                </div>
              )}

              {scanStep === 'labeling' && (
                <div className="flex-1 bg-gray-50 flex flex-col p-6 items-center justify-center relative">
                   <div className="absolute inset-0 top-0 h-1/2 bg-indigo-600"></div>
                  <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 max-w-sm w-full flex flex-col gap-6 relative z-10">
                    <div className="h-16 w-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-2 relative">
                       <div className="absolute inset-0 bg-green-400 opacity-20 animate-ping rounded-full"></div>
                       <Check size={32} strokeWidth={3} />
                    </div>
                    <div className="text-center">
                      <h2 className="text-xl font-bold text-gray-900">QR Code Linked!</h2>
                      <p className="text-gray-500 text-sm mt-1">Assign a descriptive nickname to this container (e.g. "Winter Gear 2024").</p>
                    </div>

                    <form onSubmit={handleNewBoxSubmit} className="flex flex-col gap-4">
                      <input 
                        autoFocus
                        type="text" 
                        placeholder="e.g., Kitchen Appliances"
                        required
                        value={newBoxLabel}
                        onChange={(e) => setNewBoxLabel(e.target.value)}
                        className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-indigo-600 text-center font-medium text-lg leading-none transition-colors"
                      />
                      <button 
                        type="submit" 
                        className="bg-indigo-600 text-white font-bold rounded-xl py-3.5 mt-2 hover:bg-indigo-700 active:scale-[0.98] transition-transform shadow-lg shadow-indigo-200"
                      >
                        Activate Box
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* RETRIEVAL MODAL (SHIPPING) */}
          {retrievalModal && (
            <motion.div 
              key="retrieval-modal"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-30 bg-gray-900/40 backdrop-blur-sm p-4 flex items-center justify-center"
            >
              <motion.div 
                initial={{ scale: 0.95, y: 10 }}
                animate={{ scale: 1, y: 0 }}
                className="bg-white w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden flex flex-col"
              >
                <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                  <span className="font-bold text-gray-800">Shipment Options</span>
                  <button onClick={() => setRetrievalModal(null)} className="text-gray-400 hover:text-gray-600"><X size={20}/></button>
                </div>

                <div className="p-6 flex flex-col gap-6">
                  {/* Mode Selection -> Simplified to Whole Box Only for Privacy */}
                  <div className="flex flex-col gap-3">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Retrieval Mode</label>
                    <div className="flex gap-2">
                       <button 
                        disabled
                        className="flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border-2 border-blue-600 bg-blue-50 text-blue-700 font-bold opacity-100"
                       >
                         <Box size={18}/> Whole Box
                       </button>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">✓ Privacy Protected. Facility workers will not unseal your container. The entire box will be dispatched.</p>
                  </div>

                  {/* Speed Selection */}
                  <div className="flex flex-col gap-3">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Delivery Speed</label>
                    <div className="flex flex-col gap-2">
                       <button 
                        onClick={() => setRetrievalSpeed('standard')}
                        className={`w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all ${retrievalSpeed === 'standard' ? 'border-gray-400 bg-gray-100 text-gray-800' : 'border-gray-100 text-gray-500 hover:bg-gray-50'}`}
                       >
                         <div className="flex items-center gap-3">
                           <Clock size={20} className={retrievalSpeed === 'standard' ? 'text-gray-600' : 'text-gray-400'}/>
                           <div className="flex flex-col items-start">
                             <span className="font-bold text-sm">Standard 2-Hour</span>
                             <span className="text-xs opacity-70">Included in plan</span>
                           </div>
                         </div>
                       </button>

                       <button 
                        onClick={() => setRetrievalSpeed('instant')}
                        className={`w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all ${retrievalSpeed === 'instant' ? 'border-amber-500 bg-gradient-to-r from-amber-50 to-orange-50 text-amber-900 shadow-sm' : 'border-gray-100 text-gray-500 hover:bg-gray-50'}`}
                       >
                         <div className="flex items-center gap-3">
                           <Zap size={20} className={retrievalSpeed === 'instant' ? 'text-amber-500 fill-amber-500' : 'text-gray-400'}/>
                           <div className="flex flex-col items-start">
                             <span className="font-bold text-sm">Instant Priority Delivery</span>
                             <span className="text-xs opacity-70">+$15 Surcharge</span>
                           </div>
                         </div>
                       </button>
                    </div>
                  </div>

                  <button 
                    onClick={() => setIsPaymentGatewayOpen(true)}
                    className="w-full bg-black text-white font-bold py-4 rounded-xl hover:bg-gray-900 transition-colors shadow-lg active:scale-95 flex items-center justify-center gap-2"
                  >
                    Proceed to Payment <ChevronLeft size={16} className="rotate-180" />
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}

          {/* PAYMENT GATEWAY MODAL (SHIPPING) */}
          {retrievalModal && isPaymentGatewayOpen && (
            <motion.div 
              key="payment-modal"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-40 bg-gray-900/40 backdrop-blur-sm p-4 flex items-center justify-center"
            >
              <motion.div 
                initial={{ scale: 0.95, y: 10 }}
                animate={{ scale: 1, y: 0 }}
                className="bg-white w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden flex flex-col"
              >
                <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                   <button onClick={() => setIsPaymentGatewayOpen(false)} className="text-gray-500 hover:text-gray-700 font-bold text-xs flex items-center"><ChevronLeft size={16}/> Back</button>
                   <span className="font-bold text-gray-800">Checkout</span>
                   <div style={{width: 50}}></div>
                </div>

                <div className="p-6 flex flex-col gap-6">
                   <div className="text-center">
                     <div className="text-3xl font-extrabold text-gray-900">HK${retrievalSpeed === 'instant' ? '95.00' : '80.00'}</div>
                     <p className="text-sm text-gray-500">Valet Retrieval Fee</p>
                   </div>
                   
                   <div className="flex flex-col gap-3 bg-gray-50 p-4 rounded-xl border border-gray-100 text-sm">
                      <div className="flex justify-between">
                         <span className="text-gray-600">Base Retrieval</span>
                         <span className="font-medium">HK$80.00</span>
                      </div>
                      {retrievalSpeed === 'instant' && (
                        <div className="flex justify-between">
                          <span className="text-amber-600 flex items-center gap-1"><Zap size={14} className="fill-amber-600" /> Instant Surcharge</span>
                          <span className="font-medium text-amber-700">HK$15.00</span>
                        </div>
                      )}
                      <div className="border-t border-gray-200 mt-1 pt-2 flex justify-between font-bold text-gray-900">
                         <span>Total</span>
                         <span>HK${retrievalSpeed === 'instant' ? '95.00' : '80.00'}</span>
                      </div>
                   </div>

                   <button 
                    onClick={() => {
                      setIsProcessingPayment(true);
                      setTimeout(() => {
                        submitRetrieval();
                        setIsProcessingPayment(false);
                        setIsPaymentGatewayOpen(false);
                      }, 2000);
                    }}
                    className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl hover:bg-blue-700 transition-colors shadow-lg active:scale-95 flex items-center justify-center gap-2"
                   >
                    {isProcessingPayment ? <Loader2 className="animate-spin" size={20} /> : <><CreditCard size={20} /> Pay & Dispatch</>}
                   </button>
                </div>
              </motion.div>
            </motion.div>
          )}

          {/* PROFILE / SETTINGS TAB */}
          {activeTab === 'profile' && (
            <motion.div 
              key="profile"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col gap-6 h-full"
            >
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                <div className="h-16 w-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center shrink-0">
                  <User size={32} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Primary Tenant</h2>
                  <p className="text-sm text-gray-500">VaultSpace Free Tier</p>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden divide-y divide-gray-50">
                <div className="px-6 py-4 flex justify-between items-center hover:bg-gray-50 cursor-pointer">
                  <span className="font-medium text-gray-700">Billing Information</span>
                  <ChevronLeft className="rotate-180 text-gray-400" size={18} />
                </div>
                <div className="px-6 py-4 flex justify-between items-center hover:bg-gray-50 cursor-pointer">
                  <span className="font-medium text-gray-700">Notification Preferences</span>
                  <ChevronLeft className="rotate-180 text-gray-400" size={18} />
                </div>
                <div className="px-6 py-4 flex justify-between items-center hover:bg-gray-50 cursor-pointer">
                  <span className="font-medium text-gray-700">Privacy Policy</span>
                  <ChevronLeft className="rotate-180 text-gray-400" size={18} />
                </div>
              </div>

              {/* Danger Zone: Buried Logout */}
              <div className="mt-auto pb-8">
                <button 
                  onClick={onLogout}
                  className="w-full py-4 text-sm font-semibold text-red-500 hover:text-red-700 hover:bg-red-50 rounded-xl transition-colors border border-transparent hover:border-red-100 bg-white shadow-sm flex justify-center items-center gap-2"
                >
                  <LogOut size={16} /> Disconnect Account
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Nav */}
      <nav className="bg-white border-t border-gray-200 flex justify-around px-2 py-3 fixed bottom-0 w-full md:w-auto md:min-w-[400px] z-10">
        <button 
          onClick={() => { setActiveTab('home'); setRapidAddStep('idle'); setIsScanningBox(false); setSelectedBox(null); }}
          className={`flex flex-col items-center justify-center gap-1 flex-1 ${activeTab === 'home' && rapidAddStep === 'idle' && !isScanningBox ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
        >
          <Home size={22} className={activeTab === 'home' && rapidAddStep === 'idle' && !isScanningBox ? 'fill-blue-50/50' : ''} />
          <span className="text-[10px] font-semibold uppercase tracking-wide">Home</span>
        </button>
        <button 
          onClick={() => { setActiveTab('profile'); setRapidAddStep('idle'); setIsScanningBox(false); }}
          className={`flex flex-col items-center justify-center gap-1 flex-1 ${activeTab === 'profile' ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
        >
          <Settings size={22} className={activeTab === 'profile' ? 'fill-blue-50/50' : ''} />
          <span className="text-[10px] font-semibold uppercase tracking-wide">Settings</span>
        </button>
      </nav>
    </div>
  );
}
