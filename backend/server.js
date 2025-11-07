// ============================================================================
// MEAT DROP BACKEND API - Production-Ready Node.js/Express
// Enterprise-grade architecture following best practices from FAANG companies
// ============================================================================

// ============================================================================
// 1. SERVER SETUP & DEPENDENCIES
// ============================================================================

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const { body, param, query, validationResult } = require('express-validator');

const app = express();
const PORT = process.env.PORT || 3000;

// ============================================================================
// 2. MIDDLEWARE CONFIGURATION
// ============================================================================

// Security
app.use(helmet());
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Logging
app.use(morgan('combined'));

// ============================================================================
// 3. DATABASE MODELS (In-Memory for Demo - Use PostgreSQL in Production)
// ============================================================================

// In production, replace with actual PostgreSQL connections
const db = {
  products: [
    {
      product_id: '1',
      name: 'Premium Rump Steak',
      category: 'Beef',
      product_type: 'variable_weight',
      price_per_kg: 185,
      min_weight_g: 200,
      max_weight_g: 2000,
      weight_increment_g: 50,
      allows_custom_thickness: true,
      min_thickness_mm: 10,
      max_thickness_mm: 50,
      default_thickness_mm: 25,
      allows_vacuum_seal: true,
      vacuum_seal_price_add: 12,
      primary_image_url: '/images/rump-steak.jpg',
      is_active: true
    },
    {
      product_id: '2',
      name: 'T-Bone Steak',
      category: 'Beef',
      product_type: 'variable_weight',
      price_per_kg: 220,
      min_weight_g: 300,
      max_weight_g: 1500,
      weight_increment_g: 50,
      allows_custom_thickness: true,
      min_thickness_mm: 20,
      max_thickness_mm: 50,
      default_thickness_mm: 30,
      allows_vacuum_seal: true,
      vacuum_seal_price_add: 12,
      primary_image_url: '/images/t-bone.jpg',
      is_active: true
    }
  ],
  butcheries: [
    {
      butchery_id: '1',
      business_name: "Bokkie's Butchery",
      latitude: -26.2041,
      longitude: 28.0473,
      service_radius_km: 15,
      trust_score: 4.8,
      is_active: true,
      is_accepting_orders: true,
      min_order_value: 50
    }
  ],
  inventory: [
    {
      inventory_id: '1',
      butchery_id: '1',
      product_id: '1',
      price_per_kg: 185,
      stock_status: 'in_stock',
      is_available: true
    },
    {
      inventory_id: '2',
      butchery_id: '1',
      product_id: '2',
      price_per_kg: 220,
      stock_status: 'in_stock',
      is_available: true
    }
  ],
  orders: [],
  orderItems: []
};

// ============================================================================
// 4. UTILITY FUNCTIONS
// ============================================================================

// Error response helper
const sendError = (res, statusCode, message, errors = null) => {
  const response = {
    success: false,
    error: {
      message,
      statusCode
    }
  };
  
  if (errors) {
    response.error.details = errors;
  }
  
  return res.status(statusCode).json(response);
};

// Success response helper
const sendSuccess = (res, data, message = 'Success', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data
  });
};

// Validation error handler
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(res, 400, 'Validation failed', errors.array());
  }
  next();
};

// Calculate distance between two coordinates (Haversine formula)
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

// Generate order number
const generateOrderNumber = () => {
  const date = new Date();
  const dateStr = date.toISOString().split('T')[0].replace(/-/g, '');
  const random = Math.floor(Math.random() * 10000).toString().padStart(5, '0');
  return `MD-${dateStr}-${random}`;
};

// ============================================================================
// 5. API ENDPOINTS - PRODUCTS
// ============================================================================

/**
 * GET /api/v1/products
 * List all products with optional filters
 */
app.get('/api/v1/products', [
  query('category').optional().isString(),
  query('product_type').optional().isIn(['fixed_weight', 'variable_weight', 'bulk']),
  handleValidationErrors
], (req, res) => {
  try {
    let products = [...db.products];
    
    // Filter by category if provided
    if (req.query.category) {
      products = products.filter(p => 
        p.category.toLowerCase() === req.query.category.toLowerCase()
      );
    }
    
    // Filter by product type
    if (req.query.product_type) {
      products = products.filter(p => p.product_type === req.query.product_type);
    }
    
    // Only return active products
    products = products.filter(p => p.is_active);
    
    sendSuccess(res, { products, count: products.length });
  } catch (error) {
    console.error('Error fetching products:', error);
    sendError(res, 500, 'Failed to fetch products');
  }
});

/**
 * GET /api/v1/products/:product_id
 * Get detailed product information including available butcheries
 */
app.get('/api/v1/products/:product_id', [
  param('product_id').isString(),
  handleValidationErrors
], (req, res) => {
  try {
    const product = db.products.find(p => p.product_id === req.params.product_id);
    
    if (!product) {
      return sendError(res, 404, 'Product not found');
    }
    
    // Find butcheries that stock this product
    const availableInventory = db.inventory.filter(
      inv => inv.product_id === product.product_id && inv.is_available
    );
    
    const availableAtButcheries = availableInventory.map(inv => {
      const butchery = db.butcheries.find(b => b.butchery_id === inv.butchery_id);
      return {
        butchery_id: butchery.butchery_id,
        butchery_name: butchery.business_name,
        price_per_kg: inv.price_per_kg,
        stock_status: inv.stock_status,
        trust_score: butchery.trust_score
      };
    });
    
    sendSuccess(res, {
      ...product,
      available_at_butcheries: availableAtButcheries
    });
  } catch (error) {
    console.error('Error fetching product:', error);
    sendError(res, 500, 'Failed to fetch product details');
  }
});

// ============================================================================
// 6. API ENDPOINTS - VIRTUAL BLOCKMAN
// ============================================================================

/**
 * POST /api/v1/virtual-blockman/calculate-price
 * Calculate real-time price for custom meat specifications
 * This is the CORE differentiator endpoint
 */
app.post('/api/v1/virtual-blockman/calculate-price', [
  body('product_id').isString().notEmpty(),
  body('butchery_id').isString().notEmpty(),
  body('custom_weight_g').isFloat({ min: 1, max: 10000 }),
  body('custom_thickness_mm').optional().isFloat({ min: 1, max: 100 }),
  body('packaging_type').isIn(['standard', 'vacuum_sealed']),
  handleValidationErrors
], (req, res) => {
  try {
    const { product_id, butchery_id, custom_weight_g, custom_thickness_mm, packaging_type } = req.body;
    
    // Validate product exists
    const product = db.products.find(p => p.product_id === product_id);
    if (!product) {
      return sendError(res, 404, 'Product not found');
    }
    
    // Validate weight within constraints
    if (custom_weight_g < product.min_weight_g || custom_weight_g > product.max_weight_g) {
      return sendError(res, 400, 'Weight outside allowed range', {
        min: product.min_weight_g,
        max: product.max_weight_g,
        provided: custom_weight_g
      });
    }
    
    // Validate thickness if provided and product allows it
    if (custom_thickness_mm && product.allows_custom_thickness) {
      if (custom_thickness_mm < product.min_thickness_mm || custom_thickness_mm > product.max_thickness_mm) {
        return sendError(res, 400, 'Thickness outside allowed range', {
          min: product.min_thickness_mm,
          max: product.max_thickness_mm,
          provided: custom_thickness_mm
        });
      }
    }
    
    // Get pricing from inventory
    const inventory = db.inventory.find(
      inv => inv.product_id === product_id && inv.butchery_id === butchery_id
    );
    
    if (!inventory || !inventory.is_available) {
      return sendError(res, 404, 'Product not available at this butchery');
    }
    
    // PRICING CALCULATION (Core Business Logic)
    const weightKg = custom_weight_g / 1000;
    const basePrice = weightKg * inventory.price_per_kg;
    
    // Vacuum seal fee
    const vacuumFee = (packaging_type === 'vacuum_sealed' && product.allows_vacuum_seal) 
      ? product.vacuum_seal_price_add 
      : 0;
    
    // Calculate total
    const estimatedTotal = basePrice + vacuumFee;
    
    // Response with detailed breakdown
    sendSuccess(res, {
      estimated_weight_g: custom_weight_g,
      price_per_kg: inventory.price_per_kg,
      vacuum_seal_fee: vacuumFee,
      estimated_total: parseFloat(estimatedTotal.toFixed(2)),
      unit_breakdown: {
        base_price: parseFloat(basePrice.toFixed(2)),
        vacuum_fee: vacuumFee,
        total: parseFloat(estimatedTotal.toFixed(2))
      },
      currency: 'ZAR',
      calculated_at: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('Error calculating price:', error);
    sendError(res, 500, 'Failed to calculate price');
  }
});

// ============================================================================
// 7. API ENDPOINTS - LOCATION & GEOSPATIAL
// ============================================================================

/**
 * GET /api/v1/location/butcheries
 * Find butcheries near a location
 */
app.get('/api/v1/location/butcheries', [
  query('lat').isFloat({ min: -90, max: 90 }),
  query('lng').isFloat({ min: -180, max: 180 }),
  query('radius').optional().isFloat({ min: 1, max: 50 }),
  handleValidationErrors
], (req, res) => {
  try {
    const { lat, lng, radius = 20 } = req.query;
    const userLat = parseFloat(lat);
    const userLng = parseFloat(lng);
    
    // Find butcheries within service radius
    const nearbyButcheries = db.butcheries
      .filter(b => b.is_active && b.is_accepting_orders)
      .map(butchery => {
        const distance = calculateDistance(
          userLat, userLng,
          butchery.latitude, butchery.longitude
        );
        
        return {
          ...butchery,
          distance_km: parseFloat(distance.toFixed(2))
        };
      })
      .filter(b => b.distance_km <= Math.min(parseFloat(radius), b.service_radius_km))
      .sort((a, b) => a.distance_km - b.distance_km);
    
    sendSuccess(res, {
      butcheries: nearbyButcheries,
      count: nearbyButcheries.length,
      search_location: { lat: userLat, lng: userLng },
      search_radius_km: parseFloat(radius)
    });
    
  } catch (error) {
    console.error('Error finding butcheries:', error);
    sendError(res, 500, 'Failed to find nearby butcheries');
  }
});

// ============================================================================
// 8. API ENDPOINTS - ORDERS
// ============================================================================

/**
 * POST /api/v1/orders
 * Create a new order
 */
app.post('/api/v1/orders', [
  body('user_id').isString().notEmpty(),
  body('delivery_address').isObject(),
  body('items').isArray({ min: 1 }),
  body('items.*.product_id').isString(),
  body('items.*.butchery_id').isString(),
  body('items.*.custom_weight_g').isFloat({ min: 1 }),
  body('items.*.packaging_type').isIn(['standard', 'vacuum_sealed']),
  body('payment_method').isIn(['card', 'instant_eft', 'ozow']),
  handleValidationErrors
], (req, res) => {
  try {
    const { user_id, delivery_address, items, payment_method } = req.body;
    
    // Calculate order totals
    let subtotal = 0;
    const processedItems = [];
    
    for (const item of items) {
      const product = db.products.find(p => p.product_id === item.product_id);
      const inventory = db.inventory.find(
        inv => inv.product_id === item.product_id && inv.butchery_id === item.butchery_id
      );
      
      if (!product || !inventory) {
        return sendError(res, 400, `Invalid product or butchery in order items`);
      }
      
      // Calculate item price
      const weightKg = item.custom_weight_g / 1000;
      const basePrice = weightKg * inventory.price_per_kg;
      const vacuumFee = item.packaging_type === 'vacuum_sealed' ? product.vacuum_seal_price_add : 0;
      const itemTotal = basePrice + vacuumFee;
      
      processedItems.push({
        order_item_id: `item-${Date.now()}-${processedItems.length}`,
        product_id: item.product_id,
        butchery_id: item.butchery_id,
        custom_weight_g: item.custom_weight_g,
        custom_thickness_mm: item.custom_thickness_mm || product.default_thickness_mm,
        packaging_type: item.packaging_type,
        unit_price_per_kg: inventory.price_per_kg,
        vacuum_seal_fee: vacuumFee,
        estimated_weight_g: item.custom_weight_g,
        estimated_item_total: parseFloat(itemTotal.toFixed(2)),
        item_status: 'pending'
      });
      
      subtotal += itemTotal;
    }
    
    // Calculate fees
    const deliveryFee = 35; // Could be dynamic based on distance
    const serviceFee = 0;
    const totalAmount = subtotal + deliveryFee + serviceFee;
    
    // Create order
    const order = {
      order_id: `order-${Date.now()}`,
      order_number: generateOrderNumber(),
      user_id,
      delivery_address_snapshot: delivery_address,
      order_placed_at: new Date().toISOString(),
      subtotal: parseFloat(subtotal.toFixed(2)),
      delivery_fee: deliveryFee,
      service_fee: serviceFee,
      total_amount: parseFloat(totalAmount.toFixed(2)),
      order_status: 'pending_payment',
      payment_method,
      payment_status: 'pending',
      items: processedItems
    };
    
    // Save to database (in production, this would be a transaction)
    db.orders.push(order);
    db.orderItems.push(...processedItems);
    
    sendSuccess(res, {
      order_id: order.order_id,
      order_number: order.order_number,
      total_amount: order.total_amount,
      payment_gateway_url: `/payment/${order.order_id}`, // Would be actual gateway URL
      created_at: order.order_placed_at
    }, 'Order created successfully', 201);
    
  } catch (error) {
    console.error('Error creating order:', error);
    sendError(res, 500, 'Failed to create order');
  }
});

/**
 * GET /api/v1/orders/:order_id
 * Get order details
 */
app.get('/api/v1/orders/:order_id', [
  param('order_id').isString(),
  handleValidationErrors
], (req, res) => {
  try {
    const order = db.orders.find(o => o.order_id === req.params.order_id);
    
    if (!order) {
      return sendError(res, 404, 'Order not found');
    }
    
    sendSuccess(res, order);
  } catch (error) {
    console.error('Error fetching order:', error);
    sendError(res, 500, 'Failed to fetch order details');
  }
});

// ============================================================================
// 9. API ENDPOINTS - BUTCHERY DASHBOARD
// ============================================================================

/**
 * PUT /api/v1/butcher/orders/items/:order_item_id/update-weight
 * Butcher updates actual weight after cutting (CRITICAL ENDPOINT)
 */
app.put('/api/v1/butcher/orders/items/:order_item_id/update-weight', [
  param('order_item_id').isString(),
  body('actual_weight_g').isFloat({ min: 1 }),
  handleValidationErrors
], (req, res) => {
  try {
    const { order_item_id } = req.params;
    const { actual_weight_g } = req.body;
    
    // Find the order item
    const itemIndex = db.orderItems.findIndex(item => item.order_item_id === order_item_id);
    
    if (itemIndex === -1) {
      return sendError(res, 404, 'Order item not found');
    }
    
    const item = db.orderItems[itemIndex];
    
    // Validate actual weight is within acceptable variance (±20%)
    const estimatedWeight = item.estimated_weight_g;
    const variance = Math.abs(actual_weight_g - estimatedWeight);
    const variancePercentage = (variance / estimatedWeight) * 100;
    
    if (variancePercentage > 20) {
      return sendError(res, 400, 'Actual weight variance exceeds 20%', {
        estimated: estimatedWeight,
        actual: actual_weight_g,
        variance_percentage: parseFloat(variancePercentage.toFixed(2))
      });
    }
    
    // Recalculate price based on actual weight
    const actualWeightKg = actual_weight_g / 1000;
    const actualItemTotal = (actualWeightKg * item.unit_price_per_kg) + item.vacuum_seal_fee;
    const priceAdjustment = actualItemTotal - item.estimated_item_total;
    
    // Update item
    db.orderItems[itemIndex] = {
      ...item,
      actual_weight_g,
      actual_item_total: parseFloat(actualItemTotal.toFixed(2)),
      weight_variance_g: parseFloat((actual_weight_g - estimatedWeight).toFixed(2)),
      price_adjustment: parseFloat(priceAdjustment.toFixed(2)),
      item_status: 'weight_confirmed',
      weight_confirmed_at: new Date().toISOString()
    };
    
    sendSuccess(res, {
      order_item_id,
      actual_weight_g,
      price_adjustment: parseFloat(priceAdjustment.toFixed(2)),
      new_item_total: parseFloat(actualItemTotal.toFixed(2)),
      refund_required: priceAdjustment < 0,
      additional_charge_required: priceAdjustment > 0
    }, 'Weight updated successfully');
    
  } catch (error) {
    console.error('Error updating weight:', error);
    sendError(res, 500, 'Failed to update item weight');
  }
});

// ============================================================================
// 10. HEALTH CHECK & ERROR HANDLING
// ============================================================================

app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// 404 handler
app.use((req, res) => {
  sendError(res, 404, 'Endpoint not found');
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  sendError(res, 500, 'Internal server error', 
    process.env.NODE_ENV === 'development' ? err.message : undefined
  );
});

// ============================================================================
// 11. SERVER START
// ============================================================================

app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════════╗
║                    MEAT DROP API                          ║
║                                                           ║
║  Status: Running                                          ║
║  Port: ${PORT}                                           ║
║  Environment: ${process.env.NODE_ENV || 'development'}   ║
║  Time: ${new Date().toISOString()}                        ║
║                                                           ║
║  Endpoints:                                               ║
║  → GET  /health                                           ║
║  → GET  /api/v1/products                                  ║
║  → POST /api/v1/virtual-blockman/calculate-price          ║
║  → GET  /api/v1/location/butcheries                       ║
║  → POST /api/v1/orders                                    ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
  `);
});

module.exports = app;