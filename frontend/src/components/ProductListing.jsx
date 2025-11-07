import React, { useState, useMemo } from 'react';
import { Search, MapPin, Star, Filter, ChevronDown, ShoppingCart } from 'lucide-react';

// Sample data - in production, fetch from API
const PRODUCTS = [
  {
    id: '1',
    name: 'Premium Rump Steak',
    category: 'Beef',
    description: 'Grass-fed, aged 21 days',
    pricePerKg: 185,
    image: '🥩',
    rating: 4.8,
    reviews: 234,
    butcheries: [
      { name: "Bokkie's Butchery", distance: 2.3, price: 185, rating: 4.8 },
      { name: "Slaghuis Central", distance: 4.1, price: 179, rating: 4.7 }
    ]
  },
  {
    id: '2',
    name: 'T-Bone Steak',
    category: 'Beef',
    description: 'Premium cut with bone',
    pricePerKg: 220,
    image: '🥩',
    rating: 4.9,
    reviews: 189,
    butcheries: [
      { name: "Bokkie's Butchery", distance: 2.3, price: 220, rating: 4.8 }
    ]
  },
  {
    id: '3',
    name: 'Lamb Chops',
    category: 'Lamb',
    description: 'Tender, locally sourced',
    pricePerKg: 195,
    image: '🍖',
    rating: 4.7,
    reviews: 156,
    butcheries: [
      { name: "Bokkie's Butchery", distance: 2.3, price: 195, rating: 4.8 },
      { name: "Slaghuis Central", distance: 4.1, price: 189, rating: 4.7 }
    ]
  },
  {
    id: '4',
    name: 'Pork Ribs',
    category: 'Pork',
    description: 'Perfect for braai',
    pricePerKg: 125,
    image: '🍖',
    rating: 4.6,
    reviews: 203,
    butcheries: [
      { name: "Slaghuis Central", distance: 4.1, price: 125, rating: 4.7 }
    ]
  },
  {
    id: '5',
    name: 'Chicken Breasts',
    category: 'Chicken',
    description: 'Free-range, hormone-free',
    pricePerKg: 95,
    image: '🍗',
    rating: 4.8,
    reviews: 312,
    butcheries: [
      { name: "Bokkie's Butchery", distance: 2.3, price: 95, rating: 4.8 }
    ]
  },
  {
    id: '6',
    name: 'Boerewors',
    category: 'Specialty',
    description: 'Traditional SA recipe',
    pricePerKg: 110,
    image: '🌭',
    rating: 5.0,
    reviews: 445,
    butcheries: [
      { name: "Bokkie's Butchery", distance: 2.3, price: 110, rating: 4.8 },
      { name: "Slaghuis Central", distance: 4.1, price: 105, rating: 4.7 }
    ]
  }
];

const CATEGORIES = ['All', 'Beef', 'Lamb', 'Pork', 'Chicken', 'Specialty'];

const ProductListing = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('popular');
  const [location, setLocation] = useState('Johannesburg, GP');
  const [cartCount, setCartCount] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  const filteredProducts = useMemo(() => {
    let filtered = [...PRODUCTS];

    // Filter by search
    if (searchQuery) {
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by category
    if (selectedCategory !== 'All') {
      filtered = filtered.filter(p => p.category === selectedCategory);
    }

    // Sort
    if (sortBy === 'price-low') {
      filtered.sort((a, b) => a.pricePerKg - b.pricePerKg);
    } else if (sortBy === 'price-high') {
      filtered.sort((a, b) => b.pricePerKg - a.pricePerKg);
    } else if (sortBy === 'rating') {
      filtered.sort((a, b) => b.rating - a.rating);
    }

    return filtered;
  }, [searchQuery, selectedCategory, sortBy]);

  const handleAddToCart = (product) => {
    setCartCount(prev => prev + 1);
    // In production, this would open the Virtual Blockman modal
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-red-700 rounded-xl flex items-center justify-center">
                <span className="text-2xl">🥩</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Meat Drop</h1>
                <div className="flex items-center gap-1 text-sm text-slate-600">
                  <MapPin className="w-3 h-3" />
                  <span>{location}</span>
                </div>
              </div>
            </div>

            <button className="relative p-3 hover:bg-slate-100 rounded-full transition">
              <ShoppingCart className="w-6 h-6 text-slate-700" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-600 text-white text-xs rounded-full flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Search & Filters Bar */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search for meat, cuts, or butcheries..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border-2 border-slate-200 rounded-xl focus:border-red-500 focus:outline-none transition"
              />
            </div>

            {/* Sort */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="appearance-none px-6 py-3 pr-10 border-2 border-slate-200 rounded-xl focus:border-red-500 focus:outline-none bg-white cursor-pointer font-semibold"
              >
                <option value="popular">Most Popular</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600 pointer-events-none" />
            </div>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="px-6 py-3 bg-slate-100 hover:bg-slate-200 rounded-xl font-semibold flex items-center gap-2 transition"
            >
              <Filter className="w-5 h-5" />
              Filters
            </button>
          </div>

          {/* Category Pills */}
          <div className="flex gap-2 mt-4 overflow-x-auto pb-2 scrollbar-hide">
            {CATEGORIES.map(category => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-5 py-2 rounded-full font-semibold whitespace-nowrap transition ${
                  selectedCategory === category
                    ? 'bg-red-600 text-white shadow-lg'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-900">
            {filteredProducts.length} Products Available
          </h2>
          <p className="text-slate-600">Premium quality meat from local butcheries</p>
        </div>

        {/* Product Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map(product => (
            <div
              key={product.id}
              className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 border border-slate-200"
            >
              {/* Product Image */}
              <div className="bg-gradient-to-br from-slate-100 to-slate-200 h-48 flex items-center justify-center relative">
                <span className="text-8xl">{product.image}</span>
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full flex items-center gap-1">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span className="font-bold text-sm">{product.rating}</span>
                  <span className="text-xs text-slate-600">({product.reviews})</span>
                </div>
              </div>

              {/* Product Info */}
              <div className="p-6">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-1">
                      {product.name}
                    </h3>
                    <p className="text-sm text-slate-600">{product.description}</p>
                  </div>
                </div>

                {/* Price */}
                <div className="mt-4 mb-4">
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-red-600">
                      R{product.pricePerKg}
                    </span>
                    <span className="text-slate-600">/kg</span>
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    Starting from • Varies by butchery
                  </div>
                </div>

                {/* Available Butcheries */}
                <div className="mb-4 p-3 bg-slate-50 rounded-lg">
                  <div className="text-xs font-semibold text-slate-700 mb-2">
                    Available from {product.butcheries.length} butcher{product.butcheries.length > 1 ? 'ies' : 'y'}:
                  </div>
                  {product.butcheries.slice(0, 2).map((butchery, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs text-slate-600 mb-1">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        <span>{butchery.name}</span>
                      </div>
                      <span className="font-semibold">{butchery.distance}km</span>
                    </div>
                  ))}
                </div>

                {/* Action Button */}
                <button
                  onClick={() => handleAddToCart(product)}
                  className="w-full py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-all active:scale-95 shadow-lg hover:shadow-xl"
                >
                  Customize & Order
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredProducts.length === 0 && (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-2xl font-bold text-slate-900 mb-2">No products found</h3>
            <p className="text-slate-600 mb-6">
              Try adjusting your search or filters
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
              className="px-6 py-3 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 transition"
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>

      {/* Trust Banner */}
      <div className="bg-slate-900 text-white py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-6 text-center">
            <div>
              <div className="text-3xl font-bold text-red-400 mb-2">❄️</div>
              <div className="font-semibold mb-1">Cold-Chain Guaranteed</div>
              <div className="text-sm text-slate-400">Fresh from butchery to door</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-red-400 mb-2">⚖️</div>
              <div className="font-semibold mb-1">Fair Weight Pricing</div>
              <div className="text-sm text-slate-400">Pay for actual weight</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-red-400 mb-2">⭐</div>
              <div className="font-semibold mb-1">Verified Butcheries</div>
              <div className="text-sm text-slate-400">Quality guaranteed</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-red-400 mb-2">🚚</div>
              <div className="font-semibold mb-1">Same-Day Delivery</div>
              <div className="text-sm text-slate-400">Order before 2pm</div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
};

export default ProductListing;