import React, { useState, useEffect, useMemo } from 'react';
import { Scale, Package, Snowflake, ShoppingCart, CheckCircle2, AlertCircle, Ruler } from 'lucide-react';

// Simulated product data
const PRODUCT = {
  id: 'rump-steak-001',
  name: 'Premium Rump Steak',
  description: 'Grass-fed, aged 21 days',
  pricePerKg: 185,
  minWeightG: 200,
  maxWeightG: 2000,
  weightIncrementG: 50,
  minThicknessMm: 10,
  maxThicknessMm: 50,
  defaultThicknessMm: 25,
  vacuumSealPrice: 12,
  butchery: {
    name: "Bokkie's Butchery",
    rating: 4.8,
    distance: 2.3
  }
};

const VirtualBlockman = () => {
  const [weight, setWeight] = useState(500);
  const [thickness, setThickness] = useState(25);
  const [isVacuumSealed, setIsVacuumSealed] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  // Calculate price with smooth debouncing
  const priceCalculation = useMemo(() => {
    const basePrice = (weight / 1000) * PRODUCT.pricePerKg;
    const vacuumFee = isVacuumSealed ? PRODUCT.vacuumSealPrice : 0;
    const total = basePrice + vacuumFee;
    
    return {
      basePrice: basePrice.toFixed(2),
      vacuumFee: vacuumFee.toFixed(2),
      total: total.toFixed(2)
    };
  }, [weight, isVacuumSealed]);

  // Simulate API call with realistic delay
  useEffect(() => {
    setIsCalculating(true);
    const timer = setTimeout(() => setIsCalculating(false), 100);
    return () => clearTimeout(timer);
  }, [weight, thickness, isVacuumSealed]);

  const handleAddToCart = () => {
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 2000);
  };

  // Visual height calculation for steak diagram
  const steakHeight = useMemo(() => {
    const minHeight = 80;
    const maxHeight = 200;
    const range = PRODUCT.maxThicknessMm - PRODUCT.minThicknessMm;
    const position = (thickness - PRODUCT.minThicknessMm) / range;
    return minHeight + (position * (maxHeight - minHeight));
  }, [thickness]);

  const thicknessRecommendation = useMemo(() => {
    if (thickness >= 25 && thickness <= 30) return { text: 'Perfect for Braai', color: 'text-green-600' };
    if (thickness >= 15 && thickness <= 20) return { text: 'Ideal for Pan-Fry', color: 'text-blue-600' };
    if (thickness < 15) return { text: 'Quick Cook', color: 'text-orange-600' };
    return { text: 'Thick Cut', color: 'text-purple-600' };
  }, [thickness]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50 p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200">
          <div className="bg-gradient-to-r from-red-600 to-red-700 p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold mb-1">Virtual Blockman</h1>
                <p className="text-red-100 text-sm">{PRODUCT.name}</p>
              </div>
              <div className="text-right">
                <div className="text-sm opacity-90">From</div>
                <div className="text-lg font-bold">{PRODUCT.butchery.name}</div>
                <div className="flex items-center gap-1 justify-end mt-1">
                  <span className="text-yellow-300">★</span>
                  <span className="text-sm">{PRODUCT.butchery.rating}</span>
                  <span className="text-sm opacity-75">• {PRODUCT.butchery.distance}km</span>
                </div>
              </div>
            </div>
          </div>

          {/* Visual Diagram */}
          <div className="bg-gradient-to-b from-slate-900 to-slate-800 p-8 relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAwIDEwIEwgNDAgMTAgTSAxMCAwIEwgMTAgNDAgTSAwIDIwIEwgNDAgMjAgTSAyMCAwIEwgMjAgNDAgTSAwIDMwIEwgNDAgMzAgTSAzMCAwIEwgMzAgNDAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjAzKSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-50"></div>
            
            <div className="relative flex items-center justify-center min-h-[280px]">
              <div className="text-center">
                {/* Animated Steak Visual */}
                <div 
                  className="mx-auto bg-gradient-to-br from-red-500 via-red-600 to-red-700 rounded-lg shadow-2xl transition-all duration-500 ease-out relative border-4 border-red-400"
                  style={{ 
                    width: '200px', 
                    height: `${steakHeight}px`,
                    transform: `scale(${1 + (thickness - PRODUCT.minThicknessMm) / 200})`
                  }}
                >
                  {/* Marbling effect */}
                  <div className="absolute inset-0 opacity-20">
                    <div className="absolute top-4 left-8 w-8 h-6 bg-white rounded-full blur-sm"></div>
                    <div className="absolute top-12 right-12 w-6 h-8 bg-white rounded-full blur-sm"></div>
                    <div className="absolute bottom-8 left-12 w-10 h-5 bg-white rounded-full blur-sm"></div>
                  </div>
                  
                  {/* Shine effect */}
                  <div className="absolute inset-0 bg-gradient-to-br from-white via-transparent to-transparent opacity-20"></div>
                </div>
                
                {/* Thickness indicator */}
                <div className="mt-4 flex items-center justify-center gap-2">
                  <div className="h-12 w-0.5 bg-white/30"></div>
                  <span className="text-white font-mono text-lg">
                    {thickness}mm thick
                  </span>
                  <div className="h-12 w-0.5 bg-white/30"></div>
                </div>
                
                {/* Recommendation badge */}
                <div className="mt-3">
                  <span className={`inline-block px-4 py-1.5 rounded-full text-sm font-semibold bg-white/10 backdrop-blur-sm border border-white/20 ${thicknessRecommendation.color.replace('text-', 'text-')}`}
                    style={{ color: 'white' }}>
                    {thicknessRecommendation.text}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="p-6 space-y-6">
            
            {/* Weight Control */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="flex items-center gap-2 text-slate-700 font-semibold">
                  <Scale className="w-5 h-5 text-red-600" />
                  Weight
                </label>
                <span className="text-2xl font-bold text-red-600 font-mono">
                  {weight}g
                </span>
              </div>
              
              <input
                type="range"
                min={PRODUCT.minWeightG}
                max={PRODUCT.maxWeightG}
                step={PRODUCT.weightIncrementG}
                value={weight}
                onChange={(e) => setWeight(Number(e.target.value))}
                className="w-full h-3 bg-slate-200 rounded-full appearance-none cursor-pointer slider-thumb"
                style={{
                  background: `linear-gradient(to right, #dc2626 0%, #dc2626 ${((weight - PRODUCT.minWeightG) / (PRODUCT.maxWeightG - PRODUCT.minWeightG)) * 100}%, #e2e8f0 ${((weight - PRODUCT.minWeightG) / (PRODUCT.maxWeightG - PRODUCT.minWeightG)) * 100}%, #e2e8f0 100%)`
                }}
              />
              
              <div className="flex justify-between text-xs text-slate-500 mt-1">
                <span>{PRODUCT.minWeightG}g</span>
                <span>{PRODUCT.maxWeightG}g</span>
              </div>
            </div>

            {/* Thickness Control */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="flex items-center gap-2 text-slate-700 font-semibold">
                  <Ruler className="w-5 h-5 text-red-600" />
                  Thickness
                </label>
                <span className="text-2xl font-bold text-red-600 font-mono">
                  {thickness}mm
                </span>
              </div>
              
              <input
                type="range"
                min={PRODUCT.minThicknessMm}
                max={PRODUCT.maxThicknessMm}
                step={5}
                value={thickness}
                onChange={(e) => setThickness(Number(e.target.value))}
                className="w-full h-3 bg-slate-200 rounded-full appearance-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right, #dc2626 0%, #dc2626 ${((thickness - PRODUCT.minThicknessMm) / (PRODUCT.maxThicknessMm - PRODUCT.minThicknessMm)) * 100}%, #e2e8f0 ${((thickness - PRODUCT.minThicknessMm) / (PRODUCT.maxThicknessMm - PRODUCT.minThicknessMm)) * 100}%, #e2e8f0 100%)`
                }}
              />
              
              <div className="flex justify-between text-xs text-slate-500 mt-1">
                <span>{PRODUCT.minThicknessMm}mm</span>
                <span>Recommended: 25-30mm</span>
                <span>{PRODUCT.maxThicknessMm}mm</span>
              </div>
            </div>

            {/* Packaging Options */}
            <div>
              <label className="flex items-center gap-2 text-slate-700 font-semibold mb-3">
                <Package className="w-5 h-5 text-red-600" />
                Packaging
              </label>
              
              <div className="space-y-2">
                <button
                  onClick={() => setIsVacuumSealed(false)}
                  className={`w-full p-4 rounded-xl border-2 transition-all text-left ${
                    !isVacuumSealed 
                      ? 'border-red-600 bg-red-50 shadow-md' 
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-slate-900">Standard Tray</div>
                      <div className="text-sm text-slate-600">Traditional packaging</div>
                    </div>
                    <div className="text-lg font-bold text-green-600">Free</div>
                  </div>
                </button>
                
                <button
                  onClick={() => setIsVacuumSealed(true)}
                  className={`w-full p-4 rounded-xl border-2 transition-all text-left ${
                    isVacuumSealed 
                      ? 'border-red-600 bg-red-50 shadow-md' 
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-slate-900">Vacuum Sealed</div>
                      <div className="text-sm text-slate-600">Extends freshness 5-7 days</div>
                    </div>
                    <div className="text-lg font-bold text-slate-900">+R{PRODUCT.vacuumSealPrice}</div>
                  </div>
                </button>
              </div>
            </div>

            {/* Price Preview */}
            <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl p-5 border-2 border-slate-200">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-lg">💰</span>
                </div>
                <h3 className="font-bold text-slate-900">Price Preview</h3>
                {isCalculating && (
                  <div className="ml-auto">
                    <div className="w-5 h-5 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                )}
              </div>
              
              <div className="space-y-2 font-mono">
                <div className="flex justify-between text-slate-700">
                  <span>{weight}g × R{PRODUCT.pricePerKg}/kg</span>
                  <span className="font-semibold">R{priceCalculation.basePrice}</span>
                </div>
                
                {isVacuumSealed && (
                  <div className="flex justify-between text-slate-700">
                    <span>Vacuum Seal Fee</span>
                    <span className="font-semibold">R{priceCalculation.vacuumFee}</span>
                  </div>
                )}
                
                <div className="border-t-2 border-slate-300 pt-2 mt-2">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold text-slate-900">Estimated Total</span>
                    <span className="text-3xl font-bold text-red-600">R{priceCalculation.total}</span>
                  </div>
                </div>
              </div>
              
              <div className="mt-3 flex items-start gap-2 text-xs text-slate-600 bg-amber-50 border border-amber-200 rounded-lg p-2">
                <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <span>Final price based on actual weight after cutting</span>
              </div>
            </div>

            {/* Trust Badge */}
            <div className="flex items-center justify-center gap-2 py-3 px-4 bg-blue-50 border border-blue-200 rounded-xl">
              <Snowflake className="w-5 h-5 text-blue-600" />
              <span className="text-sm font-semibold text-blue-900">Cold-Chain Secured</span>
            </div>

            {/* Add to Cart Button */}
            <button
              onClick={handleAddToCart}
              disabled={showSuccess}
              className={`w-full py-4 rounded-xl font-bold text-lg transition-all shadow-lg ${
                showSuccess
                  ? 'bg-green-600 text-white'
                  : 'bg-red-600 text-white hover:bg-red-700 active:scale-98'
              }`}
            >
              {showSuccess ? (
                <span className="flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-6 h-6" />
                  Added to Cart!
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <ShoppingCart className="w-6 h-6" />
                  Add to Cart - R{priceCalculation.total}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      <style jsx>{`
        input[type="range"]::-webkit-slider-thumb {
          appearance: none;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: #dc2626;
          cursor: pointer;
          box-shadow: 0 2px 8px rgba(220, 38, 38, 0.4);
          border: 3px solid white;
          transition: transform 0.2s;
        }
        
        input[type="range"]::-webkit-slider-thumb:hover {
          transform: scale(1.2);
        }
        
        input[type="range"]::-webkit-slider-thumb:active {
          transform: scale(1.1);
          box-shadow: 0 0 0 8px rgba(220, 38, 38, 0.1);
        }
        
        input[type="range"]::-moz-range-thumb {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: #dc2626;
          cursor: pointer;
          box-shadow: 0 2px 8px rgba(220, 38, 38, 0.4);
          border: 3px solid white;
          transition: transform 0.2s;
        }
        
        input[type="range"]::-moz-range-thumb:hover {
          transform: scale(1.2);
        }
        
        .active\\:scale-98:active {
          transform: scale(0.98);
        }
      `}</style>
    </div>
  );
};

export default VirtualBlockman;