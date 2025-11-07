import React, { useState } from 'react';
import { User, MapPin, ShoppingBag, Heart, Settings, Bell, CreditCard, LogOut, Edit2, Trash2, Plus, Star } from 'lucide-react';

// Sample data
const USER_DATA = {
  firstName: 'Thabo',
  lastName: 'Mokwena',
  email: 'thabo.mokwena@example.com',
  phone: '+27 82 123 4567',
  joinedDate: 'March 2024',
  totalOrders: 24,
  totalSpent: 6845.50
};

const ADDRESSES = [
  { id: '1', type: 'home', label: 'Home', address: '123 Main Street, Johannesburg, GP, 2001', isDefault: true },
  { id: '2', type: 'work', label: 'Work', address: '456 Business Ave, Sandton, GP, 2196', isDefault: false }
];

const ORDER_HISTORY = [
  { id: 'MD-001', date: '2024-10-15', items: 3, total: 245.50, status: 'delivered' },
  { id: 'MD-002', date: '2024-10-10', items: 2, total: 189.00, status: 'delivered' },
  { id: 'MD-003', date: '2024-10-05', items: 4, total: 456.75, status: 'delivered' }
];

const FAVORITES = [
  { id: '1', name: 'Premium Rump Steak', butchery: "Bokkie's", price: 185, image: '🥩' },
  { id: '2', name: 'Lamb Chops', butchery: "Bokkie's", price: 195, image: '🍖' }
];

const CustomerAccount = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [isEditing, setIsEditing] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-red-700 rounded-xl flex items-center justify-center">
                <span className="text-2xl">🥩</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Meat Drop</h1>
                <p className="text-sm text-slate-600">My Account</p>
              </div>
            </div>
            
            <button className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition font-semibold flex items-center gap-2">
              <LogOut className="w-5 h-5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-200 sticky top-8">
              
              {/* Profile Summary */}
              <div className="text-center mb-6 pb-6 border-b border-slate-200">
                <div className="w-20 h-20 bg-gradient-to-br from-red-500 to-orange-500 rounded-full flex items-center justify-center text-white text-3xl font-bold mx-auto mb-3">
                  {USER_DATA.firstName[0]}{USER_DATA.lastName[0]}
                </div>
                <h2 className="font-bold text-slate-900">{USER_DATA.firstName} {USER_DATA.lastName}</h2>
                <p className="text-sm text-slate-600">{USER_DATA.email}</p>
                <div className="mt-3 flex items-center justify-center gap-1 text-yellow-400">
                  <Star className="w-4 h-4 fill-yellow-400" />
                  <span className="text-slate-700 text-sm font-semibold">Gold Member</span>
                </div>
              </div>
              
              {/* Navigation */}
              <nav className="space-y-2">
                <button
                  onClick={() => setActiveTab('profile')}
                  className={`w-full text-left px-4 py-3 rounded-xl font-semibold transition flex items-center gap-3 ${
                    activeTab === 'profile'
                      ? 'bg-red-50 text-red-600'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <User className="w-5 h-5" />
                  Profile
                </button>
                
                <button
                  onClick={() => setActiveTab('orders')}
                  className={`w-full text-left px-4 py-3 rounded-xl font-semibold transition flex items-center gap-3 ${
                    activeTab === 'orders'
                      ? 'bg-red-50 text-red-600'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <ShoppingBag className="w-5 h-5" />
                  Orders
                </button>
                
                <button
                  onClick={() => setActiveTab('addresses')}
                  className={`w-full text-left px-4 py-3 rounded-xl font-semibold transition flex items-center gap-3 ${
                    activeTab === 'addresses'
                      ? 'bg-red-50 text-red-600'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <MapPin className="w-5 h-5" />
                  Addresses
                </button>
                
                <button
                  onClick={() => setActiveTab('favorites')}
                  className={`w-full text-left px-4 py-3 rounded-xl font-semibold transition flex items-center gap-3 ${
                    activeTab === 'favorites'
                      ? 'bg-red-50 text-red-600'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Heart className="w-5 h-5" />
                  Favorites
                </button>
                
                <button
                  onClick={() => setActiveTab('payment')}
                  className={`w-full text-left px-4 py-3 rounded-xl font-semibold transition flex items-center gap-3 ${
                    activeTab === 'payment'
                      ? 'bg-red-50 text-red-600'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <CreditCard className="w-5 h-5" />
                  Payment
                </button>
                
                <button
                  onClick={() => setActiveTab('settings')}
                  className={`w-full text-left px-4 py-3 rounded-xl font-semibold transition flex items-center gap-3 ${
                    activeTab === 'settings'
                      ? 'bg-red-50 text-red-600'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Settings className="w-5 h-5" />
                  Settings
                </button>
              </nav>
              
              {/* Stats */}
              <div className="mt-6 pt-6 border-t border-slate-200 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Total Orders</span>
                  <span className="font-bold text-slate-900">{USER_DATA.totalOrders}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Total Spent</span>
                  <span className="font-bold text-green-600">R{USER_DATA.totalSpent.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Member Since</span>
                  <span className="font-bold text-slate-900">{USER_DATA.joinedDate}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            
            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div className="bg-white rounded-2xl shadow-lg p-8 border border-slate-200">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-slate-900">Personal Information</h2>
                  <button
                    onClick={() => setIsEditing(!isEditing)}
                    className="px-4 py-2 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 transition flex items-center gap-2"
                  >
                    <Edit2 className="w-4 h-4" />
                    {isEditing ? 'Save Changes' : 'Edit Profile'}
                  </button>
                </div>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">First Name</label>
                    <input
                      type="text"
                      value={USER_DATA.firstName}
                      disabled={!isEditing}
                      className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-red-500 focus:outline-none disabled:bg-slate-50"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Last Name</label>
                    <input
                      type="text"
                      value={USER_DATA.lastName}
                      disabled={!isEditing}
                      className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-red-500 focus:outline-none disabled:bg-slate-50"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Email Address</label>
                    <input
                      type="email"
                      value={USER_DATA.email}
                      disabled={!isEditing}
                      className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-red-500 focus:outline-none disabled:bg-slate-50"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Phone Number</label>
                    <input
                      type="tel"
                      value={USER_DATA.phone}
                      disabled={!isEditing}
                      className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-red-500 focus:outline-none disabled:bg-slate-50"
                    />
                  </div>
                </div>
                
                {isEditing && (
                  <div className="mt-6 pt-6 border-t border-slate-200">
                    <h3 className="font-bold text-slate-900 mb-4">Change Password</h3>
                    <div className="space-y-4">
                      <input
                        type="password"
                        placeholder="Current Password"
                        className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-red-500 focus:outline-none"
                      />
                      <input
                        type="password"
                        placeholder="New Password"
                        className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-red-500 focus:outline-none"
                      />
                      <input
                        type="password"
                        placeholder="Confirm New Password"
                        className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-red-500 focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Orders Tab */}
            {activeTab === 'orders' && (
              <div className="bg-white rounded-2xl shadow-lg p-8 border border-slate-200">
                <h2 className="text-2xl font-bold text-slate-900 mb-6">Order History</h2>
                
                <div className="space-y-4">
                  {ORDER_HISTORY.map(order => (
                    <div key={order.id} className="p-6 bg-slate-50 rounded-xl border border-slate-200 hover:shadow-md transition">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-bold text-slate-900 text-lg mb-1">{order.id}</div>
                          <div className="text-sm text-slate-600">{order.date} • {order.items} items</div>
                        </div>
                        
                        <div className="text-right">
                          <div className="font-bold text-slate-900 text-xl mb-1">R{order.total.toFixed(2)}</div>
                          <div className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-semibold">
                            ✓ Delivered
                          </div>
                        </div>
                      </div>
                      
                      <div className="mt-4 flex gap-3">
                        <button className="flex-1 py-2 bg-white border-2 border-slate-300 text-slate-700 rounded-lg font-semibold hover:border-slate-400 transition">
                          View Details
                        </button>
                        <button className="flex-1 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition">
                          Reorder
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Addresses Tab */}
            {activeTab === 'addresses' && (
              <div className="bg-white rounded-2xl shadow-lg p-8 border border-slate-200">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-slate-900">Saved Addresses</h2>
                  <button className="px-4 py-2 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 transition flex items-center gap-2">
                    <Plus className="w-5 h-5" />
                    Add Address
                  </button>
                </div>
                
                <div className="space-y-4">
                  {ADDRESSES.map(address => (
                    <div key={address.id} className="p-6 bg-slate-50 rounded-xl border-2 border-slate-200 hover:shadow-md transition">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="font-bold text-slate-900">{address.label}</span>
                            {address.isDefault && (
                              <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full font-semibold">
                                Default
                              </span>
                            )}
                          </div>
                          <p className="text-slate-600">{address.address}</p>
                        </div>
                        
                        <div className="flex gap-2 ml-4">
                          <button className="p-2 hover:bg-white rounded-lg transition">
                            <Edit2 className="w-5 h-5 text-slate-600" />
                          </button>
                          <button className="p-2 hover:bg-white rounded-lg transition">
                            <Trash2 className="w-5 h-5 text-red-600" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Favorites Tab */}
            {activeTab === 'favorites' && (
              <div className="bg-white rounded-2xl shadow-lg p-8 border border-slate-200">
                <h2 className="text-2xl font-bold text-slate-900 mb-6">Favorite Products</h2>
                
                <div className="grid md:grid-cols-2 gap-6">
                  {FAVORITES.map(item => (
                    <div key={item.id} className="p-6 bg-slate-50 rounded-xl border border-slate-200 hover:shadow-md transition">
                      <div className="flex gap-4">
                        <div className="w-20 h-20 bg-gradient-to-br from-slate-100 to-slate-200 rounded-xl flex items-center justify-center text-4xl">
                          {item.image}
                        </div>
                        
                        <div className="flex-1">
                          <h3 className="font-bold text-slate-900 mb-1">{item.name}</h3>
                          <p className="text-sm text-slate-600 mb-2">From {item.butchery}</p>
                          <div className="font-bold text-red-600">R{item.price}/kg</div>
                        </div>
                      </div>
                      
                      <button className="w-full mt-4 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition">
                        Add to Cart
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Settings Tab */}
            {activeTab === 'settings' && (
              <div className="bg-white rounded-2xl shadow-lg p-8 border border-slate-200">
                <h2 className="text-2xl font-bold text-slate-900 mb-6">Account Settings</h2>
                
                <div className="space-y-6">
                  <div>
                    <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                      <Bell className="w-5 h-5 text-red-600" />
                      Notifications
                    </h3>
                    <div className="space-y-3">
                      <label className="flex items-center justify-between p-4 bg-slate-50 rounded-xl cursor-pointer">
                        <span className="text-slate-700">Order updates via email</span>
                        <input type="checkbox" defaultChecked className="w-5 h-5 text-red-600 rounded" />
                      </label>
                      <label className="flex items-center justify-between p-4 bg-slate-50 rounded-xl cursor-pointer">
                        <span className="text-slate-700">Order updates via SMS</span>
                        <input type="checkbox" defaultChecked className="w-5 h-5 text-red-600 rounded" />
                      </label>
                      <label className="flex items-center justify-between p-4 bg-slate-50 rounded-xl cursor-pointer">
                        <span className="text-slate-700">Promotional offers</span>
                        <input type="checkbox" className="w-5 h-5 text-red-600 rounded" />
                      </label>
                    </div>
                  </div>
                  
                  <div className="pt-6 border-t border-slate-200">
                    <h3 className="font-bold text-red-600 mb-4">Danger Zone</h3>
                    <button className="px-6 py-3 bg-red-50 text-red-600 border-2 border-red-200 rounded-xl font-semibold hover:bg-red-100 transition">
                      Delete Account
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerAccount;