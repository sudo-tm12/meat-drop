import React, { useState } from 'react';
import { Users, Store, ShoppingBag, DollarSign, TrendingUp, AlertCircle, CheckCircle, Clock, Package, BarChart3, Settings } from 'lucide-react';

// Sample data
const PLATFORM_STATS = {
  totalOrders: 1247,
  ordersToday: 38,
  totalRevenue: 487650,
  revenueToday: 12450,
  activeButcheries: 15,
  totalCustomers: 2834,
  avgOrderValue: 275.50,
  platformCommission: 73147.50
};

const RECENT_ORDERS = [
  { id: 'MD-001', customer: 'Thabo M.', butchery: "Bokkie's", amount: 245.50, status: 'delivered', time: '2 hours ago' },
  { id: 'MD-002', customer: 'Sarah P.', butchery: "Slaghuis Central", amount: 189.00, status: 'in_transit', time: '3 hours ago' },
  { id: 'MD-003', customer: 'Johan v.d. M.', butchery: "Bokkie's", amount: 456.75, status: 'processing', time: '4 hours ago' },
  { id: 'MD-004', customer: 'Lerato K.', butchery: "Urban Meats", amount: 312.20, status: 'delivered', time: '5 hours ago' }
];

const PENDING_BUTCHERIES = [
  { id: '1', name: 'Premium Cuts Co', location: 'Cape Town', submitted: '2 days ago', documents: 'complete' },
  { id: '2', name: 'Farm Fresh Meats', location: 'Pretoria', submitted: '1 day ago', documents: 'pending' }
];

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');

  const getStatusColor = (status) => {
    switch(status) {
      case 'delivered': return 'bg-green-100 text-green-800 border-green-300';
      case 'in_transit': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'processing': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      default: return 'bg-slate-100 text-slate-800 border-slate-300';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'delivered': return <CheckCircle className="w-4 h-4" />;
      case 'in_transit': return <Package className="w-4 h-4" />;
      case 'processing': return <Clock className="w-4 h-4" />;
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
              <h1 className="text-2xl font-bold text-slate-900">Platform Admin</h1>
              <p className="text-sm text-slate-600">Meat Drop Control Center</p>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-sm text-slate-600">Platform Health</div>
                <div className="flex items-center gap-2 text-green-600 font-semibold">
                  <div className="w-2 h-2 bg-green-600 rounded-full animate-pulse"></div>
                  All Systems Operational
                </div>
              </div>
              
              <button className="p-2 hover:bg-slate-100 rounded-lg transition">
                <Settings className="w-5 h-5 text-slate-600" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        
        {/* Stats Grid */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <div className="text-right">
                <div className="text-sm opacity-90">Today</div>
                <div className="text-2xl font-bold">+{PLATFORM_STATS.ordersToday}</div>
              </div>
            </div>
            <div className="text-3xl font-bold mb-1">{PLATFORM_STATS.totalOrders.toLocaleString()}</div>
            <div className="text-sm opacity-90">Total Orders</div>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <DollarSign className="w-6 h-6" />
              </div>
              <div className="text-right">
                <div className="text-sm opacity-90">Today</div>
                <div className="text-xl font-bold">R{(PLATFORM_STATS.revenueToday / 1000).toFixed(1)}k</div>
              </div>
            </div>
            <div className="text-3xl font-bold mb-1">R{(PLATFORM_STATS.totalRevenue / 1000).toFixed(0)}k</div>
            <div className="text-sm opacity-90">Total Revenue</div>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <Store className="w-6 h-6" />
              </div>
              <div className="text-right">
                <div className="text-sm opacity-90">Active</div>
                <div className="text-2xl font-bold">{PLATFORM_STATS.activeButcheries}</div>
              </div>
            </div>
            <div className="text-3xl font-bold mb-1">{PLATFORM_STATS.activeButcheries}</div>
            <div className="text-sm opacity-90">Partner Butcheries</div>
          </div>

          <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6" />
              </div>
              <div className="text-right">
                <div className="text-sm opacity-90">AOV</div>
                <div className="text-xl font-bold">R{PLATFORM_STATS.avgOrderValue.toFixed(0)}</div>
              </div>
            </div>
            <div className="text-3xl font-bold mb-1">{PLATFORM_STATS.totalCustomers.toLocaleString()}</div>
            <div className="text-sm opacity-90">Total Customers</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {['overview', 'orders', 'butcheries', 'customers', 'analytics'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 rounded-xl font-semibold whitespace-nowrap transition ${
                activeTab === tab
                  ? 'bg-red-600 text-white shadow-lg'
                  : 'bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Recent Orders */}
            {activeTab === 'overview' && (
              <>
                <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-200">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold text-slate-900">Recent Orders</h2>
                    <button className="text-red-600 font-semibold text-sm hover:underline">
                      View All
                    </button>
                  </div>
                  
                  <div className="space-y-3">
                    {RECENT_ORDERS.map(order => (
                      <div key={order.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200 hover:shadow-md transition">
                        <div className="flex items-center gap-4">
                          <div className={`px-3 py-1 rounded-full text-xs font-semibold border-2 flex items-center gap-1 ${getStatusColor(order.status)}`}>
                            {getStatusIcon(order.status)}
                            {order.status.replace('_', ' ')}
                          </div>
                          
                          <div>
                            <div className="font-bold text-slate-900">{order.id}</div>
                            <div className="text-sm text-slate-600">
                              {order.customer} • {order.butchery}
                            </div>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <div className="font-bold text-slate-900">R{order.amount.toFixed(2)}</div>
                          <div className="text-xs text-slate-600">{order.time}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Revenue Chart Placeholder */}
                <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-200">
                  <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <BarChart3 className="w-6 h-6 text-red-600" />
                    Revenue Trends
                  </h2>
                  <div className="h-64 bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl flex items-center justify-center border-2 border-dashed border-slate-300">
                    <div className="text-center">
                      <TrendingUp className="w-12 h-12 text-slate-400 mx-auto mb-2" />
                      <div className="text-slate-600 font-semibold">Chart Integration</div>
                      <div className="text-sm text-slate-500">Connect Recharts or Chart.js</div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Orders Tab */}
            {activeTab === 'orders' && (
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-200">
                <h2 className="text-xl font-bold text-slate-900 mb-4">Order Management</h2>
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="p-4 bg-yellow-50 rounded-xl border-2 border-yellow-200">
                      <div className="text-2xl font-bold text-yellow-900">12</div>
                      <div className="text-sm text-yellow-700">Pending</div>
                    </div>
                    <div className="p-4 bg-blue-50 rounded-xl border-2 border-blue-200">
                      <div className="text-2xl font-bold text-blue-900">24</div>
                      <div className="text-sm text-blue-700">In Transit</div>
                    </div>
                    <div className="p-4 bg-green-50 rounded-xl border-2 border-green-200">
                      <div className="text-2xl font-bold text-green-900">156</div>
                      <div className="text-sm text-green-700">Delivered Today</div>
                    </div>
                  </div>
                  
                  <div className="p-4 bg-slate-50 rounded-xl text-center">
                    <div className="text-slate-600">Advanced order filtering and management</div>
                  </div>
                </div>
              </div>
            )}

            {/* Butcheries Tab */}
            {activeTab === 'butcheries' && (
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-200">
                <h2 className="text-xl font-bold text-slate-900 mb-4">Partner Management</h2>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-green-50 rounded-xl border-2 border-green-200">
                      <div className="text-2xl font-bold text-green-900">{PLATFORM_STATS.activeButcheries}</div>
                      <div className="text-sm text-green-700">Active Partners</div>
                    </div>
                    <div className="p-4 bg-orange-50 rounded-xl border-2 border-orange-200">
                      <div className="text-2xl font-bold text-orange-900">{PENDING_BUTCHERIES.length}</div>
                      <div className="text-sm text-orange-700">Pending Approval</div>
                    </div>
                  </div>
                  
                  <div className="p-4 bg-slate-50 rounded-xl text-center">
                    <div className="text-slate-600">Onboarding workflow and partner analytics</div>
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            
            {/* Pending Approvals */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-200">
              <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-orange-600" />
                Pending Approvals
              </h3>
              
              <div className="space-y-3">
                {PENDING_BUTCHERIES.map(butchery => (
                  <div key={butchery.id} className="p-4 bg-orange-50 rounded-xl border border-orange-200">
                    <div className="font-semibold text-slate-900 mb-1">{butchery.name}</div>
                    <div className="text-sm text-slate-600 mb-2">{butchery.location}</div>
                    <div className="flex items-center gap-2 text-xs mb-3">
                      <span className={`px-2 py-1 rounded-full ${
                        butchery.documents === 'complete' 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {butchery.documents === 'complete' ? '✓ Docs Complete' : '⚠ Docs Pending'}
                      </span>
                      <span className="text-slate-500">{butchery.submitted}</span>
                    </div>
                    <div className="flex gap-2">
                      <button className="flex-1 py-2 bg-green-600 text-white rounded-lg text-sm font-semibold hover:bg-green-700 transition">
                        Approve
                      </button>
                      <button className="flex-1 py-2 bg-slate-200 text-slate-700 rounded-lg text-sm font-semibold hover:bg-slate-300 transition">
                        Review
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-200">
              <h3 className="font-bold text-slate-900 mb-4">Quick Actions</h3>
              
              <div className="space-y-2">
                <button className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition flex items-center justify-center gap-2">
                  <Users className="w-5 h-5" />
                  Add New Butchery
                </button>
                
                <button className="w-full py-3 bg-purple-600 text-white rounded-xl font-semibold hover:bg-purple-700 transition flex items-center justify-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Generate Report
                </button>
                
                <button className="w-full py-3 bg-slate-600 text-white rounded-xl font-semibold hover:bg-slate-700 transition flex items-center justify-center gap-2">
                  <Settings className="w-5 h-5" />
                  Platform Settings
                </button>
              </div>
            </div>

            {/* Platform Commission */}
            <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl shadow-lg p-6 text-white">
              <h3 className="font-bold mb-2 opacity-90">Platform Commission</h3>
              <div className="text-3xl font-bold mb-1">R{(PLATFORM_STATS.platformCommission / 1000).toFixed(1)}k</div>
              <div className="text-sm opacity-90">This Month</div>
              <div className="mt-4 pt-4 border-t border-white/20">
                <div className="text-sm opacity-90">Commission Rate</div>
                <div className="text-xl font-bold">15%</div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;