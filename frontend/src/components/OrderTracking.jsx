import React, { useState, useEffect } from 'react';
import { MapPin, Package, Truck, CheckCircle, Clock, Phone, MessageCircle, Thermometer, AlertCircle } from 'lucide-react';

// Sample order data
const ORDER_DATA = {
  orderNumber: 'MD-20251017-00126',
  status: 'in_transit',
  placedAt: '2024-10-17T10:30:00',
  estimatedDelivery: '2024-10-17T15:00:00',
  customer: {
    name: 'Thabo Mokwena',
    phone: '+27 82 123 4567',
    address: '123 Main Street, Johannesburg, GP, 2001'
  },
  items: [
    { name: 'Premium Rump Steak', weight: 520, estimatedWeight: 500, price: 96.20 },
    { name: 'Lamb Chops', weight: 585, estimatedWeight: 600, price: 114.08 }
  ],
  butchery: {
    name: "Bokkie's Butchery",
    phone: '+27 11 234 5678',
    distance: 2.3
  },
  driver: {
    name: 'David Nkosi',
    phone: '+27 83 987 6543',
    vehicle: 'Toyota Hilux - CA 123-456'
  },
  coldChain: {
    lastTemp: 2.5,
    status: 'optimal',
    lastCheck: '5 mins ago'
  },
  timeline: [
    { status: 'placed', title: 'Order Placed', time: '10:30 AM', completed: true },
    { status: 'confirmed', title: 'Confirmed by Butchery', time: '10:35 AM', completed: true },
    { status: 'preparing', title: 'Custom Cuts Prepared', time: '11:15 AM', completed: true },
    { status: 'packed', title: 'Packed with Ice Packs', time: '11:45 AM', completed: true },
    { status: 'picked_up', title: 'Picked up by Driver', time: '12:30 PM', completed: true },
    { status: 'in_transit', title: 'Out for Delivery', time: '12:35 PM', completed: true, current: true },
    { status: 'delivered', title: 'Delivered', time: 'Est. 3:00 PM', completed: false }
  ]
};

const OrderTracking = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [eta, setEta] = useState(25); // minutes

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
      setEta(prev => Math.max(0, prev - 1));
    }, 60000); // Update every minute

    return () => clearInterval(timer);
  }, []);

  const getStatusColor = (status) => {
    if (status === 'optimal') return 'text-green-600';
    if (status === 'warning') return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6 border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-sm text-slate-600 mb-1">Order Number</div>
              <div className="text-2xl font-bold text-slate-900">{ORDER_DATA.orderNumber}</div>
            </div>
            
            <div className="text-right">
              <div className="px-4 py-2 bg-blue-100 text-blue-800 rounded-full font-semibold flex items-center gap-2">
                <Truck className="w-5 h-5" />
                Out for Delivery
              </div>
            </div>
          </div>
          
          <div className="grid md:grid-cols-2 gap-4 pt-4 border-t border-slate-200">
            <div>
              <div className="text-sm text-slate-600 mb-1">Delivering to</div>
              <div className="font-semibold text-slate-900">{ORDER_DATA.customer.name}</div>
              <div className="text-sm text-slate-600">{ORDER_DATA.customer.address}</div>
            </div>
            <div className="text-right">
              <div className="text-sm text-slate-600 mb-1">Estimated Delivery</div>
              <div className="text-3xl font-bold text-red-600">{eta} mins</div>
              <div className="text-sm text-slate-600">Around 3:00 PM</div>
            </div>
          </div>
        </div>

        {/* Live Map Placeholder */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-6 border border-slate-200">
          <div className="h-64 bg-gradient-to-br from-blue-100 to-blue-200 relative flex items-center justify-center">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAwIDEwIEwgNDAgMTAgTSAxMCAwIEwgMTAgNDAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjIpIiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-50"></div>
            
            <div className="relative text-center z-10">
              <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center mx-auto mb-3 animate-pulse shadow-lg">
                <Truck className="w-8 h-8 text-white" />
              </div>
              <div className="bg-white/90 backdrop-blur-sm px-6 py-3 rounded-xl shadow-lg">
                <div className="font-bold text-slate-900 mb-1">Driver is on the way</div>
                <div className="text-sm text-slate-600">2.1 km away from you</div>
              </div>
            </div>
            
            {/* Home Pin */}
            <div className="absolute top-4 right-4 bg-green-600 rounded-full p-3 shadow-lg">
              <MapPin className="w-6 h-6 text-white" />
            </div>
          </div>
          
          <div className="p-4 bg-slate-50 border-t border-slate-200">
            <div className="text-sm text-slate-600 text-center">
              🗺️ Live map integration with Google Maps API
            </div>
          </div>
        </div>

        {/* Driver Info */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6 border border-slate-200">
          <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Truck className="w-5 h-5 text-red-600" />
            Your Driver
          </h3>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-orange-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                DN
              </div>
              
              <div>
                <div className="font-bold text-slate-900">{ORDER_DATA.driver.name}</div>
                <div className="text-sm text-slate-600">{ORDER_DATA.driver.vehicle}</div>
                <div className="flex items-center gap-1 mt-1">
                  <div className="flex text-yellow-400">
                    {'★★★★★'}
                  </div>
                  <span className="text-sm text-slate-600 ml-1">4.9 (234 trips)</span>
                </div>
              </div>
            </div>
            
            <div className="flex gap-2">
              <button className="p-3 bg-green-100 hover:bg-green-200 rounded-xl transition">
                <Phone className="w-5 h-5 text-green-600" />
              </button>
              <button className="p-3 bg-blue-100 hover:bg-blue-200 rounded-xl transition">
                <MessageCircle className="w-5 h-5 text-blue-600" />
              </button>
            </div>
          </div>
        </div>

        {/* Cold Chain Status */}
        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl shadow-xl p-6 mb-6 border-2 border-blue-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <Thermometer className={`w-5 h-5 ${getStatusColor(ORDER_DATA.coldChain.status)}`} />
              Cold Chain Status
            </h3>
            <div className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-semibold">
              ✓ Optimal
            </div>
          </div>
          
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white rounded-xl p-4 border border-blue-200">
              <div className="text-sm text-slate-600 mb-1">Current Temp</div>
              <div className="text-2xl font-bold text-green-600">{ORDER_DATA.coldChain.lastTemp}°C</div>
            </div>
            
            <div className="bg-white rounded-xl p-4 border border-blue-200">
              <div className="text-sm text-slate-600 mb-1">Ice Packs</div>
              <div className="text-2xl font-bold text-blue-600">2x</div>
            </div>
            
            <div className="bg-white rounded-xl p-4 border border-blue-200">
              <div className="text-sm text-slate-600 mb-1">Last Check</div>
              <div className="text-sm font-bold text-slate-900">{ORDER_DATA.coldChain.lastCheck}</div>
            </div>
          </div>
          
          <div className="mt-4 flex items-start gap-2 text-sm text-slate-700 bg-white/50 rounded-lg p-3">
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
            <span>Your order is kept at optimal temperature in insulated packaging with monitoring throughout delivery.</span>
          </div>
        </div>

        {/* Order Timeline */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6 border border-slate-200">
          <h3 className="font-bold text-slate-900 mb-6">Order Progress</h3>
          
          <div className="space-y-4">
            {ORDER_DATA.timeline.map((step, index) => (
              <div key={step.status} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    step.completed 
                      ? 'bg-green-100 border-2 border-green-500' 
                      : 'bg-slate-100 border-2 border-slate-300'
                  }`}>
                    {step.completed ? (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : (
                      <Clock className="w-5 h-5 text-slate-400" />
                    )}
                  </div>
                  {index < ORDER_DATA.timeline.length - 1 && (
                    <div className={`w-0.5 h-12 ${
                      step.completed ? 'bg-green-500' : 'bg-slate-300'
                    }`}></div>
                  )}
                </div>
                
                <div className={`flex-1 pb-6 ${step.current ? 'bg-blue-50 -ml-4 pl-4 -mr-6 pr-6 py-2 rounded-lg' : ''}`}>
                  <div className={`font-semibold ${
                    step.completed ? 'text-slate-900' : 'text-slate-500'
                  }`}>
                    {step.title}
                    {step.current && (
                      <span className="ml-2 px-2 py-1 bg-blue-600 text-white text-xs rounded-full">
                        Current
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-slate-600">{step.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Order Items */}
        <div className="bg-white rounded-2xl shadow-xl p-6 border border-slate-200">
          <h3 className="font-bold text-slate-900 mb-4">Order Items</h3>
          
          <div className="space-y-4">
            {ORDER_DATA.items.map((item, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                  <div className="font-semibold text-slate-900">{item.name}</div>
                  <div className="text-sm text-slate-600 mt-1">
                    Actual: {item.weight}g • Estimated: {item.estimatedWeight}g
                  </div>
                  {item.weight !== item.estimatedWeight && (
                    <div className="text-xs text-blue-600 font-semibold mt-1">
                      {item.weight > item.estimatedWeight ? '+' : ''}{item.weight - item.estimatedWeight}g variance
                    </div>
                  )}
                </div>
                <div className="text-right">
                  <div className="font-bold text-slate-900">R{item.price.toFixed(2)}</div>
                  <div className="text-xs text-slate-600">Final price</div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-4 pt-4 border-t-2 border-slate-200">
            <div className="flex justify-between items-center">
              <span className="font-bold text-slate-900">Final Total</span>
              <span className="text-2xl font-bold text-red-600">
                R{ORDER_DATA.items.reduce((sum, item) => sum + item.price, 0).toFixed(2)}
              </span>
            </div>
            <div className="text-xs text-slate-600 mt-1 text-right">
              Price adjusted based on actual weight
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 grid grid-cols-2 gap-4">
          <button className="py-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition">
            Contact Support
          </button>
          <button className="py-4 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold transition flex items-center justify-center gap-2">
            <Phone className="w-5 h-5" />
            Call Driver
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderTracking;