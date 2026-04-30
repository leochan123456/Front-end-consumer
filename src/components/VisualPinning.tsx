import { useState, useRef } from 'react';
import { VisualPin } from '../lib/data';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, X, Send } from 'lucide-react';

interface VisualPinningProps {
  imageUrl: string;
  onSavePin: (pin: Omit<VisualPin, 'id'>) => void;
  existingPins: VisualPin[];
}

export function VisualPinning({ imageUrl, onSavePin, existingPins }: VisualPinningProps) {
  const [tempPin, setTempPin] = useState<{x: number, y: number} | null>(null);
  const [isRecordingForPin, setIsRecordingForPin] = useState(false);
  const [manualPinText, setManualPinText] = useState('');
  const imageRef = useRef<HTMLImageElement>(null);

  const handleImageClick = (e: React.MouseEvent<HTMLImageElement>) => {
    if (tempPin || isRecordingForPin) return; // Don't allow multiple temp pins

    const rect = imageRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    setTempPin({ x, y });
    setIsRecordingForPin(true);
  };

  const handleSavePin = (text: string) => {
    if (tempPin && text.trim() !== '') {
      onSavePin({
        x: tempPin.x,
        y: tempPin.y,
        itemId: 'temp-item-id', // Would be replaced by actual item creation
        label: text.trim()
      });
    }
    setTempPin(null);
    setIsRecordingForPin(false);
    setManualPinText('');
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualPinText) {
      handleSavePin(manualPinText);
    }
  };

  const cancelPin = () => {
    setTempPin(null);
    setIsRecordingForPin(false);
    setManualPinText('');
  };

  return (
    <div className="relative w-full flex flex-col items-center gap-4">
      <div className="relative inline-block w-full max-w-md overflow-hidden rounded-xl border border-gray-200">
        <img 
          ref={imageRef}
          src={imageUrl} 
          alt="Box content" 
          className="w-full h-auto object-contain cursor-crosshair"
          onClick={handleImageClick}
        />
        
        {/* Render existing pins */}
        {existingPins.map(pin => (
          <div 
            key={pin.id}
            className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group cursor-pointer"
            style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
          >
            <MapPin size={24} className="text-blue-600 drop-shadow-md" fill="white" />
            <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute top-full mt-1 bg-gray-900 text-white text-xs px-2 py-1 rounded whitespace-nowrap z-10 pointer-events-none">
              {pin.label}
            </div>
          </div>
        ))}

        {/* Render temp pin */}
        {tempPin && (
          <motion.div 
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${tempPin.x}%`, top: `${tempPin.y}%` }}
          >
            <MapPin size={32} className="text-red-500 drop-shadow-lg" fill="white" />
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {isRecordingForPin && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="w-full max-w-md p-6 bg-white rounded-2xl shadow-xl border border-gray-100 flex flex-col items-center gap-4 relative"
          >
            <button onClick={cancelPin} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
              <X size={20} />
            </button>
            <h3 className="text-sm font-semibold text-gray-800 uppercase tracking-wider">Name this item</h3>
            
            <form onSubmit={handleManualSubmit} className="flex gap-2 w-full mt-2">
              <input 
                type="text" 
                placeholder="Type item name..." 
                value={manualPinText}
                onChange={(e) => setManualPinText(e.target.value)}
                className="flex-1 border border-gray-300 rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <button 
                type="submit"
                disabled={!manualPinText.trim()}
                className="bg-blue-600 text-white rounded-xl px-3 py-2 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                <Send size={16} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
      
      {!isRecordingForPin && existingPins.length === 0 && (
        <p className="text-sm text-gray-500 italic">Tap anywhere on the image to drop a visual pin.</p>
      )}
    </div>
  );
}
