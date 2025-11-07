-- ============================================================================
-- MEAT DROP DATABASE SCHEMA
-- Premium Butchery Marketplace - South Africa
-- ============================================================================

-- ============================================================================
-- 1. USERS & AUTHENTICATION
-- ============================================================================

-- Users table (Customers and Butchers)
CREATE TABLE IF NOT EXISTS users (
    user_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    phone_number VARCHAR(20),
    user_type VARCHAR(20) CHECK (user_type IN ('customer', 'butcher', 'admin')) DEFAULT 'customer',
    is_active BOOLEAN DEFAULT true,
    email_verified BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Delivery addresses for customers
CREATE TABLE IF NOT EXISTS delivery_addresses (
    address_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(user_id) ON DELETE CASCADE,
    address_label VARCHAR(50),
    street_address TEXT NOT NULL,
    suburb VARCHAR(100),
    city VARCHAR(100) NOT NULL,
    province VARCHAR(50) NOT NULL,
    postal_code VARCHAR(10) NOT NULL,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    is_default BOOLEAN DEFAULT false,
    delivery_instructions TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- 2. BUTCHERIES
-- ============================================================================

CREATE TABLE IF NOT EXISTS butcheries (
    butchery_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_user_id UUID REFERENCES users(user_id),
    business_name VARCHAR(200) NOT NULL,
    business_registration VARCHAR(100),
    street_address TEXT NOT NULL,
    suburb VARCHAR(100),
    city VARCHAR(100) NOT NULL,
    province VARCHAR(50) NOT NULL,
    postal_code VARCHAR(10) NOT NULL,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    email VARCHAR(100),
    service_radius_km DECIMAL(5, 2) DEFAULT 15.00,
    min_order_value DECIMAL(10, 2) DEFAULT 50.00,
    trust_score DECIMAL(3, 2) DEFAULT 5.00 CHECK (trust_score BETWEEN 0 AND 5),
    total_reviews INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    is_accepting_orders BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- 3. PRODUCTS
-- ============================================================================

CREATE TABLE IF NOT EXISTS products (
    product_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(200) NOT NULL,
    description TEXT,
    category VARCHAR(50) NOT NULL,
    product_type VARCHAR(20) CHECK (product_type IN ('fixed_weight', 'variable_weight', 'bulk')) DEFAULT 'variable_weight',
    price_per_kg DECIMAL(10, 2),
    min_weight_g INTEGER,
    max_weight_g INTEGER,
    weight_increment_g INTEGER DEFAULT 50,
    allows_custom_thickness BOOLEAN DEFAULT false,
    min_thickness_mm INTEGER,
    max_thickness_mm INTEGER,
    default_thickness_mm INTEGER,
    allows_vacuum_seal BOOLEAN DEFAULT true,
    vacuum_seal_price_add DECIMAL(10, 2) DEFAULT 12.00,
    primary_image_url TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- 4. INVENTORY
-- ============================================================================

CREATE TABLE IF NOT EXISTS inventory (
    inventory_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    butchery_id UUID REFERENCES butcheries(butchery_id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(product_id) ON DELETE CASCADE,
    price_per_kg DECIMAL(10, 2) NOT NULL,
    stock_status VARCHAR(20) CHECK (stock_status IN ('in_stock', 'low_stock', 'out_of_stock')) DEFAULT 'in_stock',
    is_available BOOLEAN DEFAULT true,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(butchery_id, product_id)
);

-- ============================================================================
-- 5. ORDERS
-- ============================================================================

CREATE TABLE IF NOT EXISTS orders (
    order_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number VARCHAR(50) UNIQUE NOT NULL,
    user_id UUID REFERENCES users(user_id),
    delivery_address_snapshot JSONB NOT NULL,
    order_placed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    subtotal DECIMAL(10, 2) NOT NULL,
    delivery_fee DECIMAL(10, 2) DEFAULT 0,
    service_fee DECIMAL(10, 2) DEFAULT 0,
    total_amount DECIMAL(10, 2) NOT NULL,
    order_status VARCHAR(30) CHECK (order_status IN ('pending_payment', 'paid', 'confirmed', 'preparing', 'ready_for_pickup', 'out_for_delivery', 'delivered', 'cancelled')) DEFAULT 'pending_payment',
    payment_method VARCHAR(20) CHECK (payment_method IN ('card', 'instant_eft', 'ozow')),
    payment_status VARCHAR(20) CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')) DEFAULT 'pending',
    payment_reference VARCHAR(100),
    delivered_at TIMESTAMP,
    cancelled_at TIMESTAMP,
    cancellation_reason TEXT
);

CREATE TABLE IF NOT EXISTS order_items (
    order_item_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES orders(order_id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(product_id),
    butchery_id UUID REFERENCES butcheries(butchery_id),
    custom_weight_g INTEGER NOT NULL,
    custom_thickness_mm INTEGER,
    packaging_type VARCHAR(20) CHECK (packaging_type IN ('standard', 'vacuum_sealed')) DEFAULT 'standard',
    unit_price_per_kg DECIMAL(10, 2) NOT NULL,
    vacuum_seal_fee DECIMAL(10, 2) DEFAULT 0,
    estimated_weight_g INTEGER NOT NULL,
    estimated_item_total DECIMAL(10, 2) NOT NULL,
    actual_weight_g INTEGER,
    actual_item_total DECIMAL(10, 2),
    weight_variance_g INTEGER,
    price_adjustment DECIMAL(10, 2),
    item_status VARCHAR(30) CHECK (item_status IN ('pending', 'confirmed', 'cutting', 'weight_confirmed', 'packaged', 'delivered')) DEFAULT 'pending',
    weight_confirmed_at TIMESTAMP,
    notes TEXT
);

-- ============================================================================
-- 6. REVIEWS
-- ============================================================================

CREATE TABLE IF NOT EXISTS reviews (
    review_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES orders(order_id),
    user_id UUID REFERENCES users(user_id),
    butchery_id UUID REFERENCES butcheries(butchery_id),
    rating INTEGER CHECK (rating BETWEEN 1 AND 5) NOT NULL,
    review_text TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- 7. INDEXES FOR PERFORMANCE
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_user_type ON users(user_type);
CREATE INDEX IF NOT EXISTS idx_delivery_addresses_user_id ON delivery_addresses(user_id);
CREATE INDEX IF NOT EXISTS idx_butcheries_location ON butcheries(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_butcheries_is_active ON butcheries(is_active, is_accepting_orders);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_is_active ON products(is_active);
CREATE INDEX IF NOT EXISTS idx_inventory_butchery ON inventory(butchery_id);
CREATE INDEX IF NOT EXISTS idx_inventory_product ON inventory(product_id);
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_order_number ON orders(order_number);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_reviews_butchery ON reviews(butchery_id);

-- ============================================================================
-- 8. TRIGGERS
-- ============================================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_butcheries_updated_at BEFORE UPDATE ON butcheries
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_inventory_updated_at BEFORE UPDATE ON inventory
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- 9. SAMPLE DATA FOR TESTING
-- ============================================================================

-- Insert sample products
INSERT INTO products (product_id, name, category, product_type, price_per_kg, min_weight_g, max_weight_g, weight_increment_g, allows_custom_thickness, min_thickness_mm, max_thickness_mm, default_thickness_mm, allows_vacuum_seal, vacuum_seal_price_add, is_active) VALUES
('11111111-1111-1111-1111-111111111111', 'Premium Rump Steak', 'Beef', 'variable_weight', 185.00, 200, 2000, 50, true, 10, 50, 25, true, 12.00, true),
('22222222-2222-2222-2222-222222222222', 'T-Bone Steak', 'Beef', 'variable_weight', 220.00, 300, 1500, 50, true, 20, 50, 30, true, 12.00, true),
('33333333-3333-3333-3333-333333333333', 'Lamb Chops', 'Lamb', 'variable_weight', 195.00, 200, 1000, 50, true, 15, 40, 25, true, 12.00, true),
('44444444-4444-4444-4444-444444444444', 'Chicken Breast', 'Chicken', 'variable_weight', 85.00, 200, 2000, 50, false, null, null, null, true, 12.00, true),
('55555555-5555-5555-5555-555555555555', 'Pork Ribs', 'Pork', 'variable_weight', 120.00, 500, 3000, 100, false, null, null, null, true, 12.00, true)
ON CONFLICT (product_id) DO NOTHING;

-- Insert sample butchery
INSERT INTO butcheries (butchery_id, business_name, street_address, city, province, postal_code, latitude, longitude, phone_number, service_radius_km, trust_score, is_active, is_accepting_orders, min_order_value) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Bokkie''s Butchery', '123 Main Road', 'Johannesburg', 'Gauteng', '2001', -26.2041, 28.0473, '+27 11 123 4567', 15.00, 4.8, true, true, 50.00)
ON CONFLICT (butchery_id) DO NOTHING;

-- Insert sample inventory
INSERT INTO inventory (butchery_id, product_id, price_per_kg, stock_status, is_available) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 185.00, 'in_stock', true),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '22222222-2222-2222-2222-222222222222', 220.00, 'in_stock', true),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '33333333-3333-3333-3333-333333333333', 195.00, 'in_stock', true),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '44444444-4444-4444-4444-444444444444', 85.00, 'in_stock', true),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '55555555-5555-5555-5555-555555555555', 120.00, 'in_stock', true)
ON CONFLICT (butchery_id, product_id) DO NOTHING;
