
import React from 'react';
import { PlateType } from '../types';

interface PlateDisplayProps {
  value: string;
  type: PlateType;
  city?: string;
  state?: string;
}

const PlateDisplay: React.FC<PlateDisplayProps> = ({ value, type, city = "BRASIL", state = "BR" }) => {
  const isMercosul = type === PlateType.MERCOSUL;
  
  // Format the text for display
  const displayValue = isMercosul 
    ? value.toUpperCase().replace(/[^A-Z0-9]/g, '')
    : value.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^([A-Z]{3})/, '$1-');

  if (isMercosul) {
    return (
      <div className="relative w-64 h-32 bg-white border-4 border-gray-800 rounded-lg shadow-lg flex flex-col overflow-hidden select-none">
        {/* Mercosul Header */}
        <div className="bg-blue-700 h-8 flex items-center justify-between px-3 text-white">
          <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/0/05/Mercosur_logo.svg/1200px-Mercosur_logo.svg.png" alt="Mercosul" className="h-4 invert" />
          <span className="text-[10px] font-bold tracking-widest uppercase">BRASIL</span>
          <div className="flex items-center gap-1">
             <div className="w-4 h-3 bg-white flex flex-col">
                <div className="h-1/3 bg-green-600"></div>
                <div className="h-1/3 bg-yellow-400"></div>
                <div className="h-1/3 bg-blue-800"></div>
             </div>
          </div>
        </div>
        
        {/* Main Content */}
        <div className="flex-1 flex items-center justify-center relative">
          <span className="plate-font text-5xl font-bold tracking-tight text-black">
            {displayValue}
          </span>
          <div className="absolute bottom-1 right-1 flex flex-col items-center">
            <span className="text-[6px] font-bold text-gray-400 uppercase leading-none">BR</span>
          </div>
          {/* QR Code Placeholder */}
          <div className="absolute left-2 bottom-2 w-6 h-6 bg-gray-200 border border-gray-300 grid grid-cols-3 grid-rows-3 gap-0.5 p-0.5 opacity-50">
             <div className="bg-black"></div><div className="bg-gray-400"></div><div className="bg-black"></div>
             <div className="bg-gray-400"></div><div className="bg-black"></div><div className="bg-gray-400"></div>
             <div className="bg-black"></div><div className="bg-gray-400"></div><div className="bg-black"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-64 h-32 bg-gray-300 border-4 border-gray-400 rounded-lg shadow-lg flex flex-col overflow-hidden select-none">
      {/* Old Plate Header (Municipality) */}
      <div className="h-8 flex items-center justify-center border-b-2 border-gray-400">
        <span className="text-[10px] font-bold text-gray-700 uppercase tracking-wider">{state} - {city}</span>
      </div>
      
      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center">
        <span className="plate-font text-5xl font-bold tracking-tight text-gray-800">
          {displayValue}
        </span>
      </div>
      
      {/* Seal holes placeholder */}
      <div className="absolute left-2 top-10 w-2 h-2 rounded-full bg-gray-500 shadow-inner"></div>
      <div className="absolute right-2 top-10 w-2 h-2 rounded-full bg-gray-500 shadow-inner"></div>
    </div>
  );
};

export default PlateDisplay;
