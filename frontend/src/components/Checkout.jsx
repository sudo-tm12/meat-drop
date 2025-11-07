import React, { useState } from 'react';
import { CreditCard, MapPin, Clock, ShoppingBag, CheckCircle2, AlertCircle, ChevronRight, Snowflake } from 'lucide-react';

// Sample cart data
const CART_ITEMS = [
  {
    id: '1',
    productName: 'Premium Rump Steak',
    butcheryName: "Bokkie's Butchery",
    weight: 500,
    thickness: 25,
    packaging: 'vacuum_sealed',
    pricePerKg: 185,
    vacuumFee: 12,
    estimatedTotal: 104.50,
    image: '🥩'
  },
  {
    id: '2',
    productName: 'Lamb Chops',
    butcheryName: "Bokkie's Butchery",
    weight: 600,
    thickness: 20,
    packaging: 'standard',
    pricePerKg: 195,
    vacuumFee: 0,
    estimatedTotal: 117.00,
    image: '🍖'
  }
];

const DELIVERY_SLOTS = [
  { id: 'today-morning', label: 'Today, 10:00 - 12:00', available: false },
  { id: 'today-afternoon', label: 'Today, 14:00 - 16:00', available: true, recommended: true },
  { id: 'tomorrow-morning', label: 'Tomorrow, 10:00 - 12:00', available: true },
  { id: 'tomorrow-afternoon', label: 'Tomorrow, 14:00 - 16:00', available: true }
];

const CheckoutFlow = () => {
  const [step, setStep] = useState(1);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState('today-afternoon');
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [orderPlaced, setOrderPlaced] = useState(false);

  const subtotal = CART_ITEMS.reduce((sum, item) => sum + item.estimatedTotal, 0);
  const deliveryFee = 35;
  const total = subtotal + deliveryFee;

  const handlePlaceOrder = () => {
    setOrderPlaced(true);
  };

  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 flex items-center justify-center p-6">
        <div className="max-w-2xl w-full bg-white rounded-3xl shadow-2xl p-8 text-center">
          <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-12 h-12 text-green-600" />
          </div>
          
          <h1 className="text-4xl font-bold text-slate-900 mb-4">Order Confirmed!</h1>
          <p className="text-xl text-slate-600 mb-8">
            Your order <span className="font-bold text-slate-900">MD-20251017-00126</span> has been placed successfully.
          </p>
          
          <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl p-6 mb-8 text-left">
            <h3 className="font-bold text-slate-900 mb-4">What happens next?</h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-blue-600 font-bold text-sm">1</span>
                </div>
                <div>
                  <div className="font-semibold text-slate-900">Butchery Confirmation</div>
                  <div className="text-sm text-slate-600">We've notified Bokkie's Butchery of your order</div>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-purple-600 font-bold text-sm">2</span>
                </div>
                <div>
                  <div className="font-semibold text-slate-900">Custom Cutting</div>
                  <div className="text-sm text-slate-600">Your meat will be cut to your exact specifications</div>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-orange-600 font-bold text-sm">3</span>
                </div>
                <div>
                  <div className="font-semibold text-slate-900">Cold-Chain Delivery</div>
                  <div className="text-sm text-slate-600">Delivered fresh in insulated packaging today, 14:00 - 16:00</div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex gap-4">
            <button className="flex-1 py-4 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition shadow-lg">
              Track Order
            </button>
            <button className="flex-1 py-4 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition">
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Checkout</h1>
          <p className="text-slate-600">Complete your order in a few simple steps</p>
        </div>

        {/* Progress Steps */}
        <div className="max-w-2xl mx-auto mb-8">
          <div className="flex items-center justify-between">
            {[1, 2, 3].map((num) => (
              <React.Fragment key={num}>
                <div className="flex flex-col items-center">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold transition-all ${
                    step >= num 
                      ? 'bg-red-600 text-white shadow-lg scale-110' 
                      : 'bg-slate-200 text-slate-600'
                  }`}>
                    {step > num ? <CheckCircle2 className="w-6 h-6" /> : num}
                  </div>
                  <div className={`text-sm font-semibold mt-2 ${
                    step >= num ? 'text-slate-900' : 'text-slate-500'
                  }`}>
                    {num === 1 && 'Delivery'}
                    {num === 2 && 'Review'}
                    {num === 3 && 'Payment'}
                  </div>
                </div>
                {num < 3 && (
                  <div className={`flex-1 h-1 mx-4 rounded transition-all ${
                    step > num ? 'bg-red-600' : 'bg-slate-200'
                  }`}></div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Step 1: Delivery Details */}
            {step === 1 && (
              <>
                <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-200">
                  <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <MapPin className="w-6 h-6 text-red-600" />
                    Delivery Address
                  </h2>
                  
                  <div className="space-y-3">
                    <button
                      onClick={() => setSelectedAddress('home')}
                      className={`w-full p-4 rounded-xl border-2 transition-all text-left ${
                        selectedAddress === 'home'
                          ? 'border-red-600 bg-red-50 shadow-md'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-bold text-slate-900">Home</span>
                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-semibold">
                          Default
                        </span>
                      </div>
                      <div className="text-sm text-slate-600">
                        123 Main Street, Johannesburg, GP, 2001
                      </div>
                    </button>
                    
                    <button
                      onClick={() => setSelectedAddress('work')}
                      className={`w-full p-4 rounded-xl border-2 transition-all text-left ${
                        selectedAddress === 'work'
                          ? 'border-red-600 bg-red-50 shadow-md'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="font-bold text-slate-900 mb-2">Work</div>
                      <div className="text-sm text-slate-600">
                        456 Business Ave, Sandton, GP, 2196
                      </div>
                    </button>
                    
                    <button className="w-full p-4 border-2 border-dashed border-slate-300 rounded-xl text-red-600 font-semibold hover:border-red-600 hover:bg-red-50 transition">
                      + Add New Address
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-200">
                  <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <Clock className="w-6 h-6 text-red-600" />
                    Delivery Time
                  </h2>
                  
                  <div className="space-y-3">
                    {DELIVERY_SLOTS.map((slot) => (
                      <button
                        key={slot.id}
                        disabled={!slot.available}
                        onClick={() => setSelectedSlot(slot.id)}
                        className={`w-full p-4 rounded-xl border-2 transition-all text-left ${
                          !slot.available
                            ? 'border-slate-200 bg-slate-50 opacity-50 cursor-not-allowed'
                            : selectedSlot === slot.id
                              ? 'border-red-600 bg-red-50 shadow-md'
                              : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-900">{slot.label}</span>
                          {slot.recommended && (
                            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-semibold">
                              Recommended
                            </span>
                          )}
                          {!slot.available && (
                            <span className="text-xs text-slate-500">Fully Booked</span>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => setStep(2)}
                  disabled={!selectedAddress || !selectedSlot}
                  className="w-full py-4 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  Continue to Review
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            {/* Step 2: Review Order */}
            {step === 2 && (
              <>
                <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-200">
                  <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <ShoppingBag className="w-6 h-6 text-red-600" />
                    Review Your Order
                  </h2>
                  
                  <div className="space-y-4">
                    {CART_ITEMS.map((item) => (
                      <div key={item.id} className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                        <div className="flex gap-4">
                          <div className="w-20 h-20 bg-gradient-to-br from-slate-100 to-slate-200 rounded-xl flex items-center justify-center text-4xl">
                            {item.image}
                          </div>
                          
                          <div className="flex-1">
                            <h3 className="font-bold text-slate-900">{item.productName}</h3>
                            <div className="text-sm text-slate-600 mb-2">
                              From {item.butcheryName}
                            </div>
                            
                            <div className="flex flex-wrap gap-2 text-xs">
                              <span className="px-2 py-1 bg-white rounded-full border border-slate-200">
                                ⚖️ {item.weight}g
                              </span>
                              <span className="px-2 py-1 bg-white rounded-full border border-slate-200">
                                📏 {item.thickness}mm thick
                              </span>
                              <span className="px-2 py-1 bg-white rounded-full border border-slate-200">
                                {item.packaging === 'vacuum_sealed' ? '📦 Vacuum Sealed' : '📋 Standard'}
                              </span>
                            </div>
                          </div>
                          
                          <div className="text-right">
                            <div className="text-xl font-bold text-slate-900">
                              R{item.estimatedTotal.toFixed(2)}
                            </div>
                            <div className="text-xs text-slate-600">
                              R{item.pricePerKg}/kg
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {/* Important Note */}
                  <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div className="text-sm">
                      <div className="font-semibold text-amber-900 mb-1">Final Price Adjustment</div>
                      <div className="text-amber-800">
                        Your final price will be based on the actual weight after cutting. Any difference will be automatically refunded or charged.
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={() => setStep(1)}
                    className="flex-1 py-4 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition"
                  >
                    Back
                  </button>
                  <button
                    onClick={() => setStep(3)}
                    className="flex-1 py-4 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition shadow-lg flex items-center justify-center gap-2"
                  >
                    Continue to Payment
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </>
            )}

            {/* Step 3: Payment */}
            {step === 3 && (
              <>
                <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-200">
                  <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <CreditCard className="w-6 h-6 text-red-600" />
                    Payment Method
                  </h2>
                  
                  <div className="space-y-3">
                    <button
                      onClick={() => setPaymentMethod('card')}
                      className={`w-full p-4 rounded-xl border-2 transition-all text-left ${
                        paymentMethod === 'card'
                          ? 'border-red-600 bg-red-50 shadow-md'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                          <CreditCard className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                          <div className="font-bold text-slate-900">Credit/Debit Card</div>
                          <div className="text-sm text-slate-600">Visa, Mastercard accepted</div>
                        </div>
                      </div>
                    </button>
                    
                    <button
                      onClick={() => setPaymentMethod('instant_eft')}
                      className={`w-full p-4 rounded-xl border-2 transition-all text-left ${
                        paymentMethod === 'instant_eft'
                          ? 'border-red-600 bg-red-50 shadow-md'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                          <span className="text-2xl">🏦</span>
                        </div>
                        <div>
                          <div className="font-bold text-slate-900">Instant EFT (Ozow)</div>
                          <div className="text-sm text-slate-600">Direct bank payment</div>
                        </div>
                      </div>
                    </button>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={() => setStep(2)}
                    className="flex-1 py-4 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition"
                  >
                    Back
                  </button>
                  <button
                    onClick={handlePlaceOrder}
                    className="flex-1 py-4 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition shadow-lg flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-5 h-5" />
                    Place Order
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-200 sticky top-8">
              <h3 className="text-xl font-bold text-slate-900 mb-4">Order Summary</h3>
              
              <div className="space-y-3 mb-4">
                <div className="flex justify-between text-slate-700">
                  <span>Subtotal ({CART_ITEMS.length} items)</span>
                  <span className="font-semibold">R{subtotal.toFixed(2)}</span>
                </div>
                
                <div className="flex justify-between text-slate-700">
                  <span>Delivery Fee</span>
                  <span className="font-semibold">R{deliveryFee.toFixed(2)}</span>
                </div>
                
                <div className="border-t-2 border-slate-200 pt-3">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold text-slate-900">Total</span>
                    <span className="text-2xl font-bold text-red-600">R{total.toFixed(2)}</span>
                  </div>
                  <div className="text-xs text-slate-600 mt-1">
                    *Estimated - final amount based on actual weight
                  </div>
                </div>
              </div>
              
              {/* Trust Indicators */}
              <div className="space-y-3 pt-4 border-t border-slate-200">
                <div className="flex items-center gap-2 text-sm text-slate-700">
                  <Snowflake className="w-4 h-4 text-blue-600" />
                  <span>Cold-Chain Guaranteed</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                  <span>Secure Payment</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                  <span>100% Freshness Guarantee</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutFlow;