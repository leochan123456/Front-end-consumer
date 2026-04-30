import { useState } from 'react';
import { StorageBox, InventoryItem, RetrievalRequest } from '../lib/data';
import { MapPin, Box, ArrowRightCircle, CheckCircle, ScanLine, Camera, AlertTriangle, Check, ArrowRight, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface StaffDashboardProps {
  boxes: StorageBox[];
  items: InventoryItem[];
  requests: RetrievalRequest[];
  markReady: (requestId: string) => void;
  onLogout: () => void;
}

type StaffTab = 'inbound' | 'outbound';
type TaskState = 'idle' | 'routing' | 'scanning' | 'scan_success' | 'handoff' | 'damage_report';

export function StaffDashboard({ boxes, items, requests, markReady, onLogout }: StaffDashboardProps) {

  const [activeTab, setActiveTab] = useState<StaffTab>('outbound');
  const [taskState, setTaskState] = useState<TaskState>('idle');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [selectedLoadingBay, setSelectedLoadingBay] = useState('Bay 1');
  const [sliderPosition, setSliderPosition] = useState(0);

  // Mock data for Inbound tasks (putaway)
  const [inboundTasks, setInboundTasks] = useState([
    { id: 'inb-1', boxId: 'VS-BOX-2094', weight: '12 kg', priority: 'high', location: 'ZONE B - AISLE 3 - SHELF 4' },
    { id: 'inb-2', boxId: 'VS-BOX-8831', weight: '8 kg', priority: 'normal', location: 'ZONE A - AISLE 1 - SHELF 2' }
  ]);

  const pendingOutbound = requests.filter(r => r.status === 'pending');

  const handleStartTask = (taskId: string) => {
    setSelectedTaskId(taskId);
    setTaskState('routing');
  };

  const currentOutboundTask = pendingOutbound.find(r => r.id === selectedTaskId);
  const currentInboundTask = inboundTasks.find(t => t.id === selectedTaskId);

  // Helper to resolve the location
  const getTaskLocation = () => {
    if (activeTab === 'outbound' && currentOutboundTask) {
      const box = boxes.find(b => b.id === currentOutboundTask.boxId);
      return box?.location || 'ZONE C - AISLE 4 - SHELF 2'; // Fallback mockup
    }
    if (activeTab === 'inbound' && currentInboundTask) {
      return currentInboundTask.location;
    }
    return '';
  };

  const getTaskBoxInfo = () => {
    if (activeTab === 'outbound' && currentOutboundTask) {
      const box = boxes.find(b => b.id === currentOutboundTask.boxId);
      return box?.id || currentOutboundTask.boxId;
    }
    if (activeTab === 'inbound' && currentInboundTask) {
      return currentInboundTask.boxId;
    }
    return '';
  };

  const handleSimulateScan = () => {
    setTaskState('scanning');
    setTimeout(() => {
      // Simulate 100% success for sunny-day demo
      setTaskState('scan_success');
      setTimeout(() => setTaskState('handoff'), 1500);
    }, 1200);
  };

  const handleReportDamage = () => {
    setTaskState('damage_report');
    setTimeout(() => {
      alert("Damage report submitted. Facility manager and customer have been alerted.");
      setTaskState('idle');
      setSelectedTaskId(null);
    }, 2000);
  };

  const completeTask = () => {
    if (activeTab === 'outbound' && selectedTaskId) {
      markReady(selectedTaskId);
    } else if (activeTab === 'inbound' && selectedTaskId) {
      setInboundTasks(prev => prev.filter(t => t.id !== selectedTaskId));
    }
    setTaskState('idle');
    setSelectedTaskId(null);
    setSliderPosition(0);
  };

  return (
    <div className="flex flex-col h-full bg-[#111111] text-white font-mono selection:bg-blue-500/30 overflow-hidden">
      {/* High-Contrast Technical Header */}
      <header className="border-b border-[#333333] p-4 bg-black flex justify-between items-center z-10 shadow-md">
        <div>
          <h1 className="text-xl font-bold tracking-tighter text-white">WAREHOUSE OPs</h1>
          <div className="flex items-center gap-2 mt-1">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            <span className="text-xs text-green-400 tracking-widest font-semibold">SYSTEM NOMINAL</span>
          </div>
        </div>
        <button onClick={onLogout} className="text-xs text-gray-500 uppercase hover:text-red-400 border border-gray-800 px-3 py-2 rounded transition-colors">
          Log Out
        </button>
      </header>

      {taskState === 'idle' ? (
        <div className="flex flex-col h-full overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-[#333]">
            <button 
              onClick={() => setActiveTab('inbound')}
              className={`flex-1 py-4 text-sm font-bold uppercase tracking-wider transition-colors ${activeTab === 'inbound' ? 'bg-[#222] text-blue-400 border-b-2 border-blue-400' : 'bg-black text-gray-500 hover:bg-[#1A1A1A]'}`}
            >
              Inbound (Putaway)
            </button>
            <button 
              onClick={() => setActiveTab('outbound')}
              className={`flex-1 py-4 text-sm font-bold uppercase tracking-wider transition-colors ${activeTab === 'outbound' ? 'bg-[#222] text-orange-400 border-b-2 border-orange-400' : 'bg-black text-gray-500 hover:bg-[#1A1A1A]'}`}
            >
              Outbound (Picking)
            </button>
          </div>

          {/* Task Queue */}
          <main className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 pb-20">
            {activeTab === 'inbound' && (
              <>
                <div className="flex justify-between items-center mb-2">
                  <h2 className="text-xs text-gray-500 uppercase tracking-[0.2em] ml-2">Receiving Dock</h2>
                  <span className="bg-blue-900/40 text-blue-400 text-xs px-2 py-1 rounded font-bold">{inboundTasks.length} Tasks</span>
                </div>
                {inboundTasks.length === 0 ? (
                  <div className="p-8 text-center text-gray-600 border-2 border-dashed border-[#333] rounded-xl bg-black/50">
                    NO INBOUND BOXES
                  </div>
                ) : (
                  <motion.div 
                    initial="hidden" 
                    animate="visible" 
                    variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.1 } } }}
                    className="flex flex-col gap-4"
                  >
                    {inboundTasks.map(task => (
                      <motion.div 
                        key={task.id} 
                        variants={{ hidden: { opacity: 0, scale: 0.95 }, visible: { opacity: 1, scale: 1 } }}
                        className="bg-[#1C1C1C] border border-[#333] rounded-xl overflow-hidden hover:border-blue-500/50 transition-colors shadow-lg"
                      >
                        <div className="bg-[#252525] px-4 py-3 border-b flex justify-between items-center border-[#333]">
                          <span className="font-bold text-gray-300 text-lg">{task.boxId}</span>
                          <span className="text-blue-400 font-bold bg-blue-900/30 px-3 py-1 rounded-sm text-xs">PUTAWAY</span>
                        </div>
                        <div className="p-4 flex flex-col gap-4">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-400">Weight: <span className="text-white font-bold">{task.weight}</span></span>
                            <span className={`font-bold ${task.priority === 'high' ? 'text-red-400' : 'text-gray-400'}`}>SLA: 15 mins</span>
                          </div>
                          <button 
                            onClick={() => handleStartTask(task.id)}
                            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-4 rounded-lg transition-colors flex justify-center items-center gap-2 text-lg uppercase tracking-wider"
                          >
                            Start Task
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </>
            )}

            {activeTab === 'outbound' && (
              <>
                <div className="flex justify-between items-center mb-2">
                  <h2 className="text-xs text-gray-500 uppercase tracking-[0.2em] ml-2">Active Retrievals</h2>
                  <span className="bg-orange-900/40 text-orange-400 text-xs px-2 py-1 rounded font-bold">{pendingOutbound.length} Tasks</span>
                </div>
                {pendingOutbound.length === 0 ? (
                  <div className="p-8 text-center text-gray-600 border-2 border-dashed border-[#333] rounded-xl bg-black/50">
                    NO PENDING REQUESTS
                  </div>
                ) : (
                  <motion.div 
                    initial="hidden" 
                    animate="visible" 
                    variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.1 } } }}
                    className="flex flex-col gap-4"
                  >
                    {pendingOutbound.map(req => {
                      const box = boxes.find(b => b.id === req.boxId);
                      return (
                        <motion.div 
                          key={req.id} 
                          variants={{ hidden: { opacity: 0, scale: 0.95 }, visible: { opacity: 1, scale: 1 } }}
                          className="bg-[#1C1C1C] border border-[#333] rounded-xl overflow-hidden hover:border-orange-500/50 transition-colors shadow-lg"
                        >
                          <div className="bg-[#252525] px-4 py-3 border-b border-[#333] flex justify-between items-center text-xs">
                            <span className="text-gray-400 font-bold text-sm">REQ: {req.id.slice(-6)}</span>
                            <div className="flex gap-2">
                              {req.speed === 'instant' ? (
                                <span className="text-orange-500 font-bold bg-orange-900/30 px-2 py-1 rounded animate-pulse">INSTANT (SLA: 5m)</span>
                              ) : (
                                <span className="text-gray-400 font-bold bg-[#333] px-2 py-1 rounded">2-HOUR (SLA: 45m)</span>
                              )}
                            </div>
                          </div>
                          <div className="p-4 flex flex-col gap-4">
                            <div className="flex items-start justify-between">
                              <div>
                                <p className="text-xl font-bold text-white mb-1 leading-tight">{box?.name || req.boxId}</p>
                                {req.shipMode === 'item' && <p className="text-sm text-yellow-400 font-bold uppercase mt-1">⚠️ Extract Single Item Only</p>}
                              </div>
                              <div className="h-12 w-12 border-2 border-[#444] rounded bg-black flex justify-center items-center shrink-0">
                                <Box size={24} className="text-gray-400" />
                              </div>
                            </div>
                            <button 
                              onClick={() => handleStartTask(req.id)}
                              className="w-full bg-orange-600 hover:bg-orange-500 text-white font-black py-4 rounded-lg transition-colors flex justify-center items-center gap-2 text-lg uppercase tracking-wider"
                            >
                              Start Task
                            </button>
                          </div>
                        </motion.div>
                      )
                    })}
                  </motion.div>
                )}
              </>
            )}
          </main>
        </div>
      ) : (
        /* ACTIVE TASK WORKFLOW (Routing & Scanning) */
        <AnimatePresence mode="wait">
          <motion.div 
            key="routing-view"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="flex-1 flex flex-col bg-black relative"
          >
            {/* Header for Task Mode */}
            <div className="p-4 bg-[#111] flex justify-between items-center border-b border-[#333]">
              <button 
                onClick={() => setTaskState('idle')}
                className="text-gray-400 hover:text-white p-2"
              >
                <X size={24} />
              </button>
              <div className="text-center flex-1">
                <span className="font-bold text-lg">{activeTab === 'inbound' ? 'PUTAWAY' : 'PICKING'}</span>
                <span className="block text-xs text-gray-500 uppercase">{getTaskBoxInfo()}</span>
              </div>
              <button 
                onClick={() => setTaskState('damage_report')}
                className="text-red-500 hover:text-red-400 p-2 flex flex-col items-center"
              >
                <AlertTriangle size={20} />
                <span className="text-[8px] font-bold mt-1">FLAG</span>
              </button>
            </div>

            {taskState === 'damage_report' ? (
              <div className="flex-1 flex flex-col items-center justify-center p-6 gap-6 relative">
                 <div className="w-24 h-24 bg-red-900/30 rounded-full flex items-center justify-center border-4 border-red-500/50">
                    <AlertTriangle size={40} className="text-red-500" />
                 </div>
                 <div className="text-center">
                    <h2 className="text-2xl font-bold text-white mb-2">Report Exception</h2>
                    <p className="text-gray-400 text-sm mb-6">Take a photo of the damage/issue. The system will alert the manager immediately.</p>
                 </div>
                 <div className="flex flex-col gap-4 w-full max-w-sm">
                    <button 
                      onClick={handleReportDamage}
                      className="bg-red-600 text-white font-bold py-5 rounded-xl text-lg hover:bg-red-500 flex items-center justify-center gap-2 w-full"
                    >
                      <Camera size={24} /> SNAP PHOTO
                    </button>
                    <button 
                      onClick={() => setTaskState('routing')}
                      className="border-2 border-[#444] text-gray-300 font-bold py-4 rounded-xl hover:bg-[#222] transition-colors"
                    >
                      Cancel
                    </button>
                 </div>
              </div>
            ) : taskState === 'handoff' ? (
              <div className="flex-1 flex flex-col items-center justify-center p-6 gap-6 bg-[#0a0a0a]">
                <div className="text-center">
                  <h2 className="text-3xl font-bold text-white mb-2">Handoff</h2>
                  <p className="text-gray-400 text-sm">Assign to a loading bay for driver dispatch.</p>
                </div>
                
                <div className="w-full max-w-sm flex flex-col gap-4">
                  <label className="text-xs uppercase text-gray-500 font-bold ml-1">Select Loading Bay</label>
                  <select 
                    value={selectedLoadingBay}
                    onChange={(e) => setSelectedLoadingBay(e.target.value)}
                    className="w-full bg-[#1A1A1A] border-2 border-[#333] text-white text-xl p-4 rounded-xl focus:outline-none focus:border-blue-500 appearance-none"
                  >
                    <option>Bay 1</option>
                    <option>Bay 2</option>
                    <option>Bay 3</option>
                    <option>Bay 4</option>
                  </select>

                  {/* Swipe to Confirm Slider Mock */}
                  <div className="mt-8 bg-[#1A1A1A] border border-[#333] h-16 rounded-full relative overflow-hidden flex items-center shrink-0">
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-gray-500 font-bold tracking-widest text-sm z-0">
                      SWIPE TO CONFIRM <ArrowRight size={16} className="ml-2 animate-bounce-x" />
                    </div>
                    {/* A highly simplified draggable button representation for the slider */}
                    <input 
                      type="range" 
                      min="0" max="100" 
                      value={sliderPosition}
                      onChange={(e) => {
                        setSliderPosition(Number(e.target.value));
                        if (Number(e.target.value) > 95) {
                           completeTask();
                        }
                      }}
                      className="w-full h-full opacity-0 cursor-pointer absolute z-20"
                    />
                    <div 
                      className="h-14 w-14 bg-blue-600 rounded-full flex items-center justify-center absolute left-1 z-10 transition-transform shadow-lg shadow-blue-500/20"
                      style={{ transform: `translateX(${sliderPosition}%)`, left: sliderPosition > 0 ? `calc(${sliderPosition}% - ${sliderPosition * 0.5}px)` : '4px' }}
                    >
                       <ArrowRight size={24} className="text-white" />
                    </div>
                    <div 
                      className="absolute left-0 top-0 bottom-0 bg-blue-600/20 z-0 transition-all pointer-events-none"
                      style={{ width: `${sliderPosition}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ) : (
              /* Routing / Scanner View */
              <div className="flex-1 flex flex-col pt-4">
                {/* Spatial minimap top half */}
                <div className="flex flex-col items-center pt-8 pb-12 flex-1 gap-4">
                  <div className="text-green-500 font-bold uppercase tracking-widest text-xs flex items-center gap-2 mb-2 bg-green-900/20 px-3 py-1 rounded-full border border-green-500/30">
                     <MapPin size={14} /> Navigate To Target
                  </div>
                  
                  {/* Giant text routing */}
                  <div className="text-center px-4 w-full max-w-sm">
                     <div className="bg-[#1A1A1A] border border-[#333] rounded-2xl p-6 shadow-2xl flex flex-col gap-4">
                        <div className="text-3xl font-black text-white px-4 py-2 bg-[#222] rounded-lg border-l-4 border-blue-500">
                          {getTaskLocation().split(' - ')[0]}
                        </div>
                        <div className="flex flex-col gap-2 relative">
                           <div className="absolute left-6 top-4 bottom-4 w-1 bg-[#333]"></div>
                           <div className="text-2xl font-bold text-gray-300 ml-12 py-2 flex items-center">
                              <span className="w-3 h-3 rounded-full bg-orange-500 absolute left-[1.1rem]"></span>
                              {getTaskLocation().split(' - ')[1]}
                           </div>
                           <div className="text-3xl font-black text-green-400 ml-12 py-2 flex items-center">
                              <span className="w-4 h-4 rounded-full bg-green-500 absolute left-[1rem] shadow-[0_0_10px_#22c55e]"></span>
                              {getTaskLocation().split(' - ')[2]}
                           </div>
                        </div>
                     </div>
                  </div>
                </div>

                {/* Massive Scanner Bottom half */}
                <div className={`p-6 pb-20 rounded-t-3xl border-t ${taskState === 'scan_success' ? 'bg-green-900/30 border-green-500' : 'bg-[#151515] border-[#333]'}`}>
                  {taskState === 'scanning' ? (
                     <div className="flex flex-col items-center justify-center py-10 gap-6">
                        <div className="w-32 h-32 border-4 border-blue-500 border-dashed rounded-3xl animate-[spin_4s_linear_infinite] flex items-center justify-center relative">
                           <div className="absolute inset-0 flex items-center justify-center animate-pulse">
                              <ScanLine size={48} className="text-white" />
                           </div>
                        </div>
                        <span className="font-bold text-blue-400 tracking-widest text-lg uppercase animate-pulse">Scanning Barcode...</span>
                     </div>
                  ) : taskState === 'scan_success' ? (
                     <div className="flex flex-col items-center justify-center py-12 gap-4">
                       <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(34,197,94,0.5)]">
                         <Check size={48} className="text-white" />
                       </div>
                       <span className="font-black text-green-400 tracking-widest text-2xl uppercase mt-4">MATCH FOUND</span>
                     </div>
                  ) : (
                    <button 
                      onClick={handleSimulateScan}
                      className="w-full bg-[#222] border-2 border-[#4A4A4A] hover:bg-[#333] hover:border-blue-500 text-white py-10 rounded-2xl flex flex-col items-center justify-center gap-4 transition-all shadow-[inset_0_4px_20px_rgba(0,0,0,0.5)] active:scale-[0.98]"
                    >
                      <ScanLine size={48} className="text-gray-400" />
                      <span className="text-2xl font-black tracking-widest text-gray-300">TAP TO SCAN QR</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}

