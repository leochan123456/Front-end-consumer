/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { CustomerDashboard } from './components/CustomerDashboard';
import { StaffDashboard } from './components/StaffDashboard';
import { DriverDashboard } from './components/DriverDashboard';
import { mockBoxes, mockItems, mockRequests, Role, StorageBox, InventoryItem, VisualPin, RetrievalRequest } from './lib/data';
import { Box, ShieldCheck, HardHat, Truck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [role, setRole] = useState<string | null>(null);
  
  // High-level App State
  const [boxes, setBoxes] = useState<StorageBox[]>(mockBoxes);
  const [items, setItems] = useState<InventoryItem[]>(mockItems);
  const [requests, setRequests] = useState<RetrievalRequest[]>(mockRequests);

  const handleAddRetrievalRequest = (itemId: string, boxId: string, shipMode: 'box'|'item' = 'box', speed: 'instant'|'standard' = 'standard') => {
    const newReq: RetrievalRequest = {
      id: `req-${Date.now()}`,
      itemId,
      boxId,
      customerId: 'user-1',
      status: 'pending',
      timestamp: new Date().toISOString(),
      shipMode,
      speed
    };
    setRequests([newReq, ...requests]);
  };

  const handleAddItem = (item: InventoryItem | Omit<InventoryItem, 'id'>) => {
    const newItem: InventoryItem = {
      id: `item-${Date.now()}`,
      ...item,
    };
    setItems([...items, newItem]);
  };

  const handleAddBox = (box: StorageBox | Omit<StorageBox, 'id' | 'status'>) => {
    const newBox: StorageBox = {
      status: 'stored',
      id: `box-${Date.now()}`,
      ...box,
    };
    setBoxes([...boxes, newBox]);
  };

  const handleAddPin = (pin: VisualPin) => {
    // Dummy logic to append pin to the blue jacket (item-1) if that's what triggered it
    const updatedItems = items.map(i => {
      if (i.name.toLowerCase().includes('jacket')) {
        return {
          ...i,
          visualPins: [...(i.visualPins || []), pin]
        };
      }
      return i;
    });
    setItems(updatedItems);
  };

  const handleMarkRequestReady = (requestId: string) => {
    // Stage 1: Facility staff finds it, it goes into 'in-transit' meaning courier has it
    setRequests(requests.map(r => r.id === requestId ? { ...r, status: 'in-transit' } : r));
    
    // Simulate it automatically finishing standard delivery
    setTimeout(() => {
      setRequests(prev => prev.map(r => r.id === requestId ? { ...r, status: 'ready' } : r));
    }, 15000); // 15 seconds to simulate courier routing
  };

  // Login Screen
  if (!role) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-white p-6 font-sans">
        <motion.div 
          className="max-w-sm w-full space-y-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <div className="text-center">
            <h1 className="text-4xl font-extrabold tracking-tight mb-2">VaultSpace</h1>
            <p className="text-gray-400">ISOM 3010 Prototype Gateway</p>
          </div>
          
          <motion.div 
            className="flex flex-col gap-4 mt-8"
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: { staggerChildren: 0.1 }
              }
            }}
          >
            <motion.button 
              variants={{
                hidden: { opacity: 0, x: -20 },
                visible: { opacity: 1, x: 0 }
              }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setRole('customer')}
              className="bg-[#1a5cff] hover:bg-blue-600 text-white font-semibold py-4 px-6 rounded-xl transition-colors shadow-lg flex items-center justify-start gap-4"
            >
              <Box size={24} /> Log in as Customer
            </motion.button>
            <motion.button 
              variants={{
                hidden: { opacity: 0, x: -20 },
                visible: { opacity: 1, x: 0 }
              }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setRole('facility_manager')}
              className="bg-[#9900ff] hover:bg-purple-600 text-white font-semibold py-4 px-6 rounded-xl transition-colors shadow-lg flex items-center justify-start gap-4"
            >
              <ShieldCheck size={24} /> Log in as Facility Manager
            </motion.button>
            <motion.button 
              variants={{
                hidden: { opacity: 0, x: -20 },
                visible: { opacity: 1, x: 0 }
              }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setRole('staff')}
              className="bg-[#222831] hover:bg-gray-800 text-white font-semibold py-4 px-6 rounded-xl transition-colors shadow-lg border border-gray-700 flex items-center justify-start gap-4"
            >
              <HardHat size={24} /> Log in as Operations Worker
            </motion.button>
            <motion.button 
              variants={{
                hidden: { opacity: 0, x: -20 },
                visible: { opacity: 1, x: 0 }
              }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setRole('driver')}
              className="bg-[#009955] hover:bg-emerald-600 text-white font-semibold py-4 px-6 rounded-xl transition-colors shadow-lg border border-emerald-500/20 flex items-center justify-start gap-4"
            >
              <Truck size={24} /> Log in as Logistics Driver
            </motion.button>
          </motion.div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="w-full h-screen bg-gray-900 flex justify-center overflow-hidden">
      {/* Mobile Frame Simulator for Desktop previewing */}
      <div className="w-full h-full max-w-md bg-white relative flex flex-col mx-auto overflow-hidden shadow-2xl pb-16 md:pb-0">
        
        {role === 'customer' && (
          <CustomerDashboard 
            boxes={boxes} 
            items={items} 
            requests={requests}
            addRetrievalRequest={handleAddRetrievalRequest}
            addItem={handleAddItem}
            addPin={handleAddPin}
            addBox={handleAddBox}
            onLogout={() => setRole(null)}
          />
        )}
        
        {role === 'staff' && (
          <StaffDashboard 
            boxes={boxes} 
            items={items} 
            requests={requests} 
            markReady={handleMarkRequestReady}
            onLogout={() => setRole(null)}
          />
        )}

        {role === 'driver' && (
          <DriverDashboard 
            requests={requests} 
            boxes={boxes}
            markDelivered={(reqId) => setRequests(prev => prev.map(r => r.id === reqId ? { ...r, status: 'ready' } : r))}
            onLogout={() => setRole(null)}
          />
        )}

        {role === 'facility_manager' && (
          <div className="flex-1 flex flex-col items-center justify-center bg-gray-50 p-6 text-center h-full">
            <h2 className="text-xl font-bold text-gray-800 mb-2">Portal Relocated</h2>
            <p className="text-gray-500 mb-8 text-sm">
              This interface has been extracted to a separate PWA for the VaultSpace app split.
            </p>
            <button 
              onClick={() => setRole(null)}
              className="bg-gray-900 text-white px-6 py-3 rounded-xl font-medium shadow-md hover:bg-gray-800 transition-colors"
            >
              Return to Gateway
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
