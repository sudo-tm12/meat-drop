import React, { useState } from 'react';
import { Package, Clock, DollarSign, TrendingUp, AlertCircle, CheckCircle, Scale, Thermometer } from 'lucide-react';

// Sample orders data
const ORDERS = [
  {
    id: 'MD-20251017-00123',
    customer: 'Thabo M.',
    items: [
      { name: 'Rump Steak', estimatedWeight: 500, actualWeight: null, thickness: 25, packaging: 'standard' }
    ],
    orderTime: '09:45',
    status: 'pending',
    estimatedTotal: 92.50
  },
  {
    id: 'MD-20251017-00124',
    customer: 'Sarah P.',
    items: [
      { name: 'T-Bone Steak', estimatedWeight: 800, actualWeight: 820, thickness: 30, packaging: 'vacuum_sealed' },
      { name: 'Lamb Chops', estimatedWeight: 600, actualWeight: 585, thickness: 20, packaging: 'standard' }
    ],
    orderTime: '10:15',
    status: 'weight_confirmed',
    estimatedTotal: 293.00,
    actualTotal: 295.50
  },
  {
    id: 'MD-20251017-00125',
    customer: 'Johan v.d. M.',
    items: [
      { name: 'Boerewors', estimatedWeight: 1000, actualWeight: 1010, thickness: null, packaging: 'standard' }
    ],
    orderTime: '11:30',
    status: 'ready',
    estimatedTotal: 110.00,
    actualTotal: 111.10
  }
];

const STATS = {
  todayOrders: 12,
  pendingPreparation: 5,
  todayRevenue: 3450.00,
  avgRating: 4.8
};

const ButcheryDashboard = () => {
  const [orders, setOrders] = useState(ORDERS);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [coldRoomTemp, setColdRoomTemp] = useState(2.5);
  const [activeTab, setActiveTab] = useState('orders');

  const handleUpdateWeight = (orderId, itemIndex, actualWeight) => {
    setOrders(orders.map(order => {
      if (order.id === orderId) {
        const updatedItems = [...order.items];
        updatedItems[itemIndex] = {
          ...updatedItems[itemIndex],
          actualWeight: parseFloat(actualWeight)
        };
        
        // Calculate actual total
        let actualTotal = 0;
        updatedItems.forEach(item => {
          if (item.actualWeight) {
            const basePrice = (item.actualWeight / 1000) * 185; // Example price per kg
            actualTotal += basePrice;
          }
        });
        
        return {
          ...order,
          items: updatedItems,
          status: updatedItems.every(i => i.actualWeight) ? 'weight_confirmed' : order.status,
          actualTotal: actualTotal > 0 ? actualTotal : order.actualTotal
        };
      }
      return order;
    }));
  };

  const handleMarkReady = (orderId) => {
    setOrders(orders.map(order => 
      order.id === orderId ? { ...order, status: 'ready' } : order
    ));
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'weight_confirmed': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'ready': return 'bg-green-100 text-green-800 border-green-300';
      default: return 'bg-slate-100 text-slate-800 border-slate-300';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'weight_confirmed': return <CheckCircle className="w-4 h-4" />;
      case 'ready': return <Package className="w-4 h-4" />;
      default: return <AlertCircle className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Bokkie's Butchery</h1>
              <p className="text-sm text-slate-600">Partner Dashboard</p>
            </div>
            
            {/* Cold Room Monitor */}
            <div className="flex items-center gap-4">
              <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
                coldRoomTemp <= 4 ? 'bg-green-50 border-2 border-green-200' : 'bg-red-50 border-2 border-red-200'
              }`}>
                <Thermometer className={`w-5 h-5 ${coldRoomTemp <= 4 ? 'text-green-600' : 'text-red-600'}`} />
                <div>
                  <div className="text-xs font-semibold text-slate-600">Cold Room</div>
                  <div className={`text-lg font-bold ${coldRoomTemp <= 4 ? 'text-green-600' : 'text-red-600'}`}>
                    {coldRoomTemp}°C
                  </div>
                </div>
              </div>
              
              <button className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg font-semibold transition">
                Settings
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats Grid */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <Package className="w-6 h-6 text-blue-600" />
              </div>
              <span className="text-sm font-semibold text-blue-600">Today</span>
            </div>
            <div className="text-3xl font-bold text-slate-900 mb-1">{STATS.todayOrders}</div>
            <div className="text-sm text-slate-600">Total Orders</div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
              <span className="text-sm font-semibold text-yellow-600">Urgent</span>
            </div>
            <div className="text-3xl font-bold text-slate-900 mb-1">{STATS.pendingPreparation}</div>
            <div className="text-sm text-slate-600">Pending Preparation</div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-green-600" />
              </div>
              <span className="text-sm font-semibold text-green-600">Revenue</span>
            </div>
            <div className="text-3xl font-bold text-slate-900 mb-1">R{STATS.todayRevenue.toFixed(2)}</div>
            <div className="text-sm text-slate-600">Today's Earnings</div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
              <span className="text-sm font-semibold text-purple-600">Rating</span>
            </div>
            <div className="text-3xl font-bold text-slate-900 mb-1">{STATS.avgRating} ⭐</div>
            <div className="text-sm text-slate-600">Customer Rating</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-6 py-3 rounded-xl font-semibold transition ${
              activeTab === 'orders'
                ? 'bg-red-600 text-white shadow-lg'
                : 'bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            Active Orders
          </button>
          <button
            onClick={() => setActiveTab('inventory')}
            className={`px-6 py-3 rounded-xl font-semibold transition ${
              activeTab === 'inventory'
                ? 'bg-red-600 text-white shadow-lg'
                : 'bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            Inventory
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`px-6 py-3 rounded-xl font-semibold transition ${
              activeTab === 'reports'
                ? 'bg-red-600 text-white shadow-lg'
                : 'bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            Reports
          </button>
        </div>

        {/* Orders List */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {orders.map(order => (
              <div
                key={order.id}
                className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden hover:shadow-xl transition"
              >
                {/* Order Header */}
                <div className="bg-gradient-to-r from-slate-50 to-slate-100 p-6 border-b border-slate-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold text-slate-900">{order.id}</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold border-2 flex items-center gap-1 ${getStatusColor(order.status)}`}>
                          {getStatusIcon(order.status)}
                          {order.status.replace('_', ' ').toUpperCase()}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-slate-600">
                        <span>Customer: <span className="font-semibold">{order.customer}</span></span>
                        <span>•</span>
                        <span>Ordered: {order.orderTime}</span>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="text-sm text-slate-600 mb-1">Estimated</div>
                      <div className="text-2xl font-bold text-slate-900">R{order.estimatedTotal.toFixed(2)}</div>
                      {order.actualTotal && order.actualTotal !== order.estimatedTotal && (
                        <div className="text-sm font-semibold text-blue-600 mt-1">
                          Actual: R{order.actualTotal.toFixed(2)}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Order Items */}
                <div className="p-6">
                  <div className="space-y-4">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="bg-slate-50 rounded-xl p-4 border-2 border-slate-200">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h4 className="font-bold text-slate-900 mb-1">{item.name}</h4>
                            <div className="flex flex-wrap gap-3 text-sm text-slate-600">
                              {item.thickness && (
                                <span className="flex items-center gap-1">
                                  <Scale className="w-4 h-4" />
                                  {item.thickness}mm thick
                                </span>
                              )}
                              <span className="px-2 py-0.5 bg-white rounded-full text-xs font-semibold">
                                {item.packaging === 'vacuum_sealed' ? '📦 Vacuum Sealed' : '📋 Standard Tray'}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Weight Input */}
                        <div className="bg-white rounded-lg p-4 border-2 border-slate-300">
                          <div className="grid md:grid-cols-2 gap-4">
                            <div>
                              <label className="text-xs font-semibold text-slate-600 mb-1 block">
                                ESTIMATED WEIGHT
                              </label>
                              <div className="text-2xl font-bold text-slate-900">
                                {item.estimatedWeight}g
                              </div>
                            </div>
                            
                            <div>
                              <label className="text-xs font-semibold text-slate-600 mb-1 block">
                                ACTUAL WEIGHT (After Cutting)
                              </label>
                              {item.actualWeight ? (
                                <div className="flex items-center gap-2">
                                  <div className="text-2xl font-bold text-green-600">
                                    {item.actualWeight}g
                                  </div>
                                  <CheckCircle className="w-5 h-5 text-green-600" />
                                </div>
                              ) : (
                                <div className="flex gap-2">
                                  <input
                                    type="number"
                                    placeholder="Enter weight"
                                    className="flex-1 px-4 py-2 border-2 border-slate-300 rounded-lg focus:border-red-500 focus:outline-none font-semibold"
                                    onChange={(e) => {
                                      if (e.target.value) {
                                        handleUpdateWeight(order.id, idx, e.target.value);
                                      }
                                    }}
                                  />
                                  <span className="flex items-center text-slate-600 font-semibold">g</span>
                                </div>
                              )}
                            </div>
                          </div>
                          
                          {/* Variance Warning */}
                          {item.actualWeight && Math.abs(item.actualWeight - item.estimatedWeight) > 0 && (
                            <div className={`mt-3 p-3 rounded-lg flex items-start gap-2 ${
                              Math.abs(item.actualWeight - item.estimatedWeight) / item.estimatedWeight * 100 > 10
                                ? 'bg-amber-50 border border-amber-200'
                                : 'bg-green-50 border border-green-200'
                            }`}>
                              <AlertCircle className={`w-5 h-5 flex-shrink-0 ${
                                Math.abs(item.actualWeight - item.estimatedWeight) / item.estimatedWeight * 100 > 10
                                  ? 'text-amber-600'
                                  : 'text-green-600'
                              }`} />
                              <div className="text-sm">
                                <div className="font-semibold">
                                  {item.actualWeight > item.estimatedWeight ? 'Heavier than estimated' : 'Lighter than estimated'}
                                </div>
                                <div className="text-slate-600">
                                  Variance: {Math.abs(item.actualWeight - item.estimatedWeight)}g 
                                  ({(Math.abs(item.actualWeight - item.estimatedWeight) / item.estimatedWeight * 100).toFixed(1)}%)
                                  {item.actualWeight > item.estimatedWeight 
                                    ? ' - Customer will be charged difference'
                                    : ' - Customer will be refunded difference'
                                  }
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 mt-6">
                    {order.status === 'pending' && order.items.every(i => i.actualWeight) && (
                      <button
                        onClick={() => handleMarkReady(order.id)}
                        className="flex-1 py-3 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition shadow-lg"
                      >
                        Mark as Ready for Pickup
                      </button>
                    )}
                    
                    {order.status === 'ready' && (
                      <div className="flex-1 py-3 bg-green-100 text-green-800 rounded-xl font-bold text-center border-2 border-green-200">
                        ✓ Ready for Driver Pickup
                      </div>
                    )}
                    
                    {order.status === 'weight_confirmed' && (
                      <button
                        onClick={() => handleMarkReady(order.id)}
                        className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition shadow-lg"
                      >
                        Confirm & Mark Ready
                      </button>
                    )}
                    
                    <button className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold transition">
                      Contact Customer
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Inventory Tab */}
        {activeTab === 'inventory' && (
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-200">
            <h3 className="text-xl font-bold text-slate-900 mb-4">Inventory Management</h3>
            <p className="text-slate-600">Update your product availability and pricing here.</p>
            {/* Inventory management UI would go here */}
          </div>
        )}

        {/* Reports Tab */}
        {activeTab === 'reports' && (
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-200">
            <h3 className="text-xl font-bold text-slate-900 mb-4">Sales Reports</h3>
            <p className="text-slate-600">View your sales analytics and performance metrics.</p>
            {/* Reports UI would go here */}
          </div>
        )}
      </div>
    </div>
  );
};

export default ButcheryDashboard;