import { useState } from 'react';
import { StorageBox, InventoryItem, RetrievalRequest } from '../lib/data';
import { Truck, CheckCircle, Navigation, Search, MapPin, PackageOpen, Box, Phone, LogOut, Loader2, List, Camera, ScanLine, X, Check, MessageSquare, Send, Bot } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface DriverDashboardProps {
  requests: RetrievalRequest[];
  boxes: StorageBox[];
  markDelivered: (requestId: string) => void;
  onLogout: () => void;
}

export function DriverDashboard({ requests, boxes, markDelivered, onLogout }: DriverDashboardProps) {
  const [activeTab, setActiveTab] = useState<'route' | 'history'>('route');
  const [selectedRequest, setSelectedRequest] = useState<string | null>(null);
  const [isScanningStatus, setIsScanningStatus] = useState(false);
  const [signature, setSignature] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([
    { sender: 'customer', text: 'Please leave it at the front door.', time: 'Just now' }
  ]);

  // Filter requests that are in-transit (assigned to driver)
  const activeDeliveries = requests.filter(r => r.status === 'in-transit');
  const completedDeliveries = requests.filter(r => r.status === 'ready');

  const handleCompleteDelivery = (reqId: string) => {
    setIsScanningStatus(true);
    setTimeout(() => {
      setSignature(true);
      setTimeout(() => {
        markDelivered(reqId);
        setIsScanningStatus(false);
        setSignature(false);
        setSelectedRequest(null);
      }, 1500);
    }, 2000); // Simulate processing time
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 font-sans">
      <header className="bg-white px-6 py-4 border-b border-gray-200 sticky top-0 z-10 flex justify-between items-center shadow-sm">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-gray-900">Driver Route</h1>
          <p className="text-xs text-gray-500 font-medium">Van ABC-123 • Shift 1</p>
        </div>
        <button onClick={onLogout} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-full transition-colors">
          <LogOut size={20} />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto p-4 pb-24">
        {activeTab === 'route' && (
          <div className="flex flex-col gap-4">
            <div className="rounded-2xl overflow-hidden shadow-sm border border-gray-200 relative h-56 shrink-0 bg-slate-100 group">
               <div className="absolute inset-0 bg-slate-200">
                 <iframe 
                   width="100%" 
                   height="100%" 
                   frameBorder="0" 
                   src="https://www.openstreetmap.org/export/embed.html?bbox=114.14,22.27,114.19,22.31&layer=mapnik" 
                   className="opacity-80 pointer-events-none"
                 ></iframe>
               </div>
               <div className="absolute inset-0 bg-blue-900/10"></div>
               <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                   <div className="relative">
                      <div className="absolute inset-0 bg-emerald-500 rounded-full animate-ping opacity-40"></div>
                      <div className="bg-white rounded-full p-3 shadow-xl relative z-10 border-2 border-emerald-500">
                         <Navigation className="text-emerald-600 fill-emerald-100" size={24} />
                      </div>
                   </div>
                   <div className="mt-2 bg-slate-900 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-lg uppercase tracking-wider">
                     Driver ID: 8A
                   </div>
               </div>
               <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur pl-2 pr-3 py-1.5 rounded-lg flex items-center gap-2 shadow-sm text-sm border border-gray-100">
                  <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></div>
                  <span className="font-bold text-slate-800 tracking-tight">HONG KONG (GPS ACTIVE)</span>
               </div>
            </div>

            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">Active Deliveries ({activeDeliveries.length})</h2>
            {activeDeliveries.length === 0 ? (
               <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-gray-300">
                  <div className="bg-emerald-50 text-emerald-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle size={32} />
                  </div>
                  <p className="text-gray-900 font-bold">All caught up!</p>
                  <p className="text-gray-500 text-sm">No active deliveries at the moment.</p>
               </div>
            ) : (
              <motion.div
                initial="hidden"
                animate="visible"
                variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.1 } } }}
                className="flex flex-col gap-4"
              >
                {activeDeliveries.map(req => {
                  const box = boxes.find(b => b.id === req.boxId);
                  return (
                    <motion.div 
                      key={req.id} 
                      variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                      className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden" 
                      onClick={() => setSelectedRequest(req.id)}
                    >
                      <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-slate-50">
                        <div className="flex items-center gap-2 text-slate-700">
                          <MapPin size={18} className="text-blue-600" />
                          <span className="font-bold text-sm">Hong Kong Market</span>
                        </div>
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">ETA: {req.speed === 'instant' ? '15m' : '45m'}</span>
                      </div>
                      <div className="p-4 flex flex-col gap-3">
                        <div className="flex items-start justify-between">
                           <div>
                              <p className="font-bold text-gray-900">{box?.name || 'Unknown Item'}</p>
                              <p className="text-sm text-gray-500">Req #{req.id.replace('req-', '')}</p>
                           </div>
                           <div className="bg-blue-50 text-blue-700 px-2 py-1 rounded text-xs font-bold uppercase">
                             {req.shipMode === 'item' ? 'Item Only' : 'Whole Box'}
                           </div>
                        </div>
                        <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-colors mt-2 flex items-center justify-center gap-2">
                          <Navigation size={18} /> Navigate
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            )}
          </div>
        )}

        {/* History Tab */}
        {activeTab === 'history' && (
           <div className="flex flex-col gap-4">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">Completed Today ({completedDeliveries.length})</h2>
              <motion.div
                initial="hidden"
                animate="visible"
                variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.1 } } }}
                className="flex flex-col gap-4"
              >
                {completedDeliveries.map(req => (
                  <motion.div 
                    key={req.id} 
                    variants={{ hidden: { opacity: 0, x: -20 }, visible: { opacity: 1, x: 0 } }}
                    className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center opacity-70"
                  >
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600">
                          <Check size={20} />
                        </div>
                        <div className="flex flex-col">
                          <span className="font-bold text-gray-900 text-sm">Req #{req.id.replace('req-', '')}</span>
                          <span className="text-xs text-gray-500">Completed at {new Date(req.timestamp).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}</span>
                        </div>
                      </div>
                  </motion.div>
                ))}
              </motion.div>
           </div>
        )}
      </div>

      <AnimatePresence>
         {selectedRequest && (
           <motion.div 
             initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
             className="fixed inset-0 z-40 bg-white flex flex-col"
           >
              <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-slate-900 text-white">
                 <span className="font-bold text-sm">Delivery Order #{selectedRequest.replace('req-', '')}</span>
                 <button onClick={() => !isScanningStatus && setSelectedRequest(null)} className="p-2 bg-slate-800 rounded-full hover:bg-slate-700">
                   <X size={16} />
                 </button>
              </div>

              <div className="flex-1 p-6 flex flex-col items-center justify-center bg-gray-50">
                 {!isScanningStatus && !signature ? (
                   <div className="flex flex-col items-center max-w-sm w-full gap-6">
                      <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center border-4 border-white shadow-lg relative">
                        <ScanLine size={40} className="text-blue-600" />
                        <div className="absolute top-0 right-0 w-6 h-6 bg-emerald-500 border-2 border-white rounded-full flex items-center justify-center">
                           <MapPin size={10} className="text-white" />
                        </div>
                      </div>
                      <div className="text-center">
                        <h2 className="text-xl font-bold text-gray-900 mb-2">Arrived at Destination</h2>
                        <p className="text-gray-500 text-sm mb-6">Scan the box QR code or barcode to confirm delivery to customer.</p>
                      </div>
                      
                      <div className="flex gap-4 w-full">
                         <button 
                           onClick={() => setIsChatOpen(true)}
                           className="flex-1 bg-white border-2 border-gray-200 text-gray-700 font-bold py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-gray-50 active:bg-gray-100 shadow-sm transition-colors"
                         >
                           <MessageSquare size={18} /> Message Customer
                         </button>
                         <button 
                           onClick={() => handleCompleteDelivery(selectedRequest)}
                           className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 shadow-md transition-colors"
                         >
                           <Camera size={18} /> Scan Code
                         </button>
                      </div>
                   </div>
                 ) : isScanningStatus && !signature ? (
                   <div className="flex flex-col items-center text-center animate-pulse gap-4">
                     <ScanLine size={48} className="text-blue-600" />
                     <div>
                       <h2 className="text-xl font-bold text-gray-900 mb-1">Scanning...</h2>
                       <p className="text-gray-500 text-sm">Align QR code within frame</p>
                     </div>
                   </div>
                 ) : (
                    <div className="flex flex-col items-center text-center gap-4">
                     <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center">
                        <Check size={40} className="text-emerald-600" />
                     </div>
                     <div>
                       <h2 className="text-xl font-bold text-gray-900 mb-1">Delivery Confirmed</h2>
                       <p className="text-gray-500 text-sm">Marking as complete in system.</p>
                     </div>
                   </div>
                 )}
              </div>
           </motion.div>
         )}
      </AnimatePresence>

      {/* CHAT DRAWER */}
      <AnimatePresence>
        {isChatOpen && (
          <motion.div
            initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
            className="fixed inset-0 z-50 bg-white flex flex-col"
          >
            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-slate-900 text-white">
               <div className="flex items-center gap-2">
                 <MessageSquare size={20} className="text-blue-400" />
                 <span className="font-bold text-sm">Customer Chat</span>
               </div>
               <button onClick={() => setIsChatOpen(false)} className="p-2 bg-slate-800 rounded-full hover:bg-slate-700">
                 <X size={16} />
               </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 bg-slate-50">
               {chatHistory.map((msg, i) => (
                 <div key={i} className={`flex flex-col max-w-[85%] ${msg.sender === 'me' ? 'self-end items-end' : 'self-start items-start'}`}>
                   <div className={`p-3 rounded-2xl ${msg.sender === 'me' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-gray-200 text-gray-800 rounded-bl-none'}`}>
                     <p className="text-sm font-medium">{msg.text}</p>
                   </div>
                   <span className="text-[10px] text-gray-400 mt-1">{msg.time}</span>
                 </div>
               ))}
            </div>

            <div className="bg-white border-t border-gray-100 p-4 pb-safe flex flex-col gap-3">
               {/* Quick Reply Suggestions */}
               <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 snap-x">
                 <button onClick={() => setChatMessage("I've arrived")} className="snap-start shrink-0 bg-blue-50 text-blue-700 border border-blue-200 px-4 py-2 rounded-full text-xs font-bold hover:bg-blue-100">
                   I've arrived
                 </button>
                 <button onClick={() => setChatMessage("Leave at door?")} className="snap-start shrink-0 bg-blue-50 text-blue-700 border border-blue-200 px-4 py-2 rounded-full text-xs font-bold hover:bg-blue-100">
                   Leave at door?
                 </button>
                 <button onClick={() => setChatMessage("Please come down")} className="snap-start shrink-0 bg-blue-50 text-blue-700 border border-blue-200 px-4 py-2 rounded-full text-xs font-bold hover:bg-blue-100">
                   Please come down
                 </button>
               </div>
               
               <form 
                 onSubmit={(e) => {
                   e.preventDefault();
                   if (!chatMessage.trim()) return;
                   setChatHistory(p => [...p, { sender: 'me', text: chatMessage, time: 'Just now' }]);
                   setChatMessage('');
                 }}
                 className="flex gap-2"
               >
                 <input 
                   type="text" 
                   value={chatMessage}
                   onChange={e => setChatMessage(e.target.value)}
                   placeholder="Type message..."
                   className="flex-1 bg-gray-100 border-none rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                 />
                 <button 
                   type="submit"
                   disabled={!chatMessage.trim()}
                   className="bg-blue-600 text-white p-3 rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                 >
                   <Send size={20} />
                 </button>
               </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Nav */}
      <nav className="bg-white border-t border-gray-200 grid grid-cols-2 fixed bottom-0 w-full max-w-md pb-safe">
        <button 
          onClick={() => setActiveTab('route')}
          className={`flex flex-col items-center justify-center gap-1 py-3 transition-colors ${activeTab === 'route' ? 'text-blue-600 bg-blue-50/50' : 'text-gray-500 hover:bg-gray-50'}`}
        >
          <Truck size={20} className={activeTab === 'route' ? 'fill-blue-100/50' : ''} />
          <span className="text-[10px] font-bold tracking-wide">ROUTE</span>
        </button>
        <button 
          onClick={() => setActiveTab('history')}
          className={`flex flex-col items-center justify-center gap-1 py-3 transition-colors ${activeTab === 'history' ? 'text-blue-600 bg-blue-50/50' : 'text-gray-500 hover:bg-gray-50'}`}
        >
          <List size={20} className={activeTab === 'history' ? 'fill-blue-100/50' : ''} />
          <span className="text-[10px] font-bold tracking-wide">HISTORY</span>
        </button>
      </nav>
    </div>
  );
}
