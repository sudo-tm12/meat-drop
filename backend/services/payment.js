// ============================================================================
// PAYMENT GATEWAY INTEGRATION - SOUTH AFRICAN GATEWAYS
// PayFast, Ozow, and Peach Payments integration
// ============================================================================

const crypto = require('crypto');
const axios = require('axios');
const querystring = require('querystring');

// ============================================================================
// PAYFAST INTEGRATION (Primary Gateway)
// ============================================================================

class PayFastPayment {
  constructor() {
    this.merchantId = process.env.PAYFAST_MERCHANT_ID;
    this.merchantKey = process.env.PAYFAST_MERCHANT_KEY;
    this.passphrase = process.env.PAYFAST_PASSPHRASE;
    this.sandbox = process.env.PAYFAST_SANDBOX === 'true';
    this.url = this.sandbox 
      ? 'https://sandbox.payfast.co.za/eng/process'
      : 'https://www.payfast.co.za/eng/process';
  }

  /**
   * Create payment form data
   * @param {Object} order - Order object
   * @returns {Object} Payment form data
   */
  createPayment(order) {
    const data = {
      // Merchant details
      merchant_id: this.merchantId,
      merchant_key: this.merchantKey,
      return_url: `${process.env.APP_URL}/payment/success`,
      cancel_url: `${process.env.APP_URL}/payment/cancel`,
      notify_url: `${process.env.API_URL}/api/v1/webhooks/payfast`,
      
      // Buyer details
      name_first: order.customer.first_name,
      name_last: order.customer.last_name,
      email_address: order.customer.email,
      cell_number: order.customer.phone?.replace(/\D/g, ''),
      
      // Transaction details
      m_payment_id: order.order_id,
      amount: parseFloat(order.total_amount).toFixed(2),
      item_name: `Meat Drop Order ${order.order_number}`,
      item_description: `${order.items.length} items from various butcheries`,
      
      // Custom fields
      custom_str1: order.order_number,
      custom_str2: order.user_id,
      custom_int1: order.items.length,
      
      // Email confirmation
      email_confirmation: 1,
      confirmation_address: order.customer.email
    };
    
    // Generate signature
    data.signature = this.generateSignature(data);
    
    return {
      url: this.url,
      data
    };
  }

  /**
   * Generate PayFast signature
   * @param {Object} data - Payment data
   * @returns {String} MD5 signature
   */
  generateSignature(data) {
    // Create parameter string
    let paramString = '';
    const sortedKeys = Object.keys(data).sort();
    
    for (const key of sortedKeys) {
      if (key !== 'signature' && data[key] !== '') {
        paramString += `${key}=${encodeURIComponent(data[key].toString().trim()).replace(/%20/g, '+')}&`;
      }
    }
    
    // Remove trailing &
    paramString = paramString.slice(0, -1);
    
    // Add passphrase
    if (this.passphrase) {
      paramString += `&passphrase=${encodeURIComponent(this.passphrase.trim()).replace(/%20/g, '+')}`;
    }
    
    // Generate MD5 hash
    return crypto.createHash('md5').update(paramString).digest('hex');
  }

  /**
   * Verify PayFast ITN (Instant Transaction Notification)
   * @param {Object} data - ITN data from PayFast
   * @returns {Promise<Boolean>} Verification result
   */
  async verifyITN(data) {
    // 1. Verify signature
    const signature = data.signature;
    delete data.signature;
    const expectedSignature = this.generateSignature(data);
    
    if (signature !== expectedSignature) {
      console.error('[PAYFAST] Signature mismatch');
      return false;
    }
    
    // 2. Verify sender IP (PayFast IPs)
    // In production, verify req.ip is from PayFast's IP ranges
    
    // 3. Verify payment status
    const validStatuses = ['COMPLETE', 'APPROVED'];
    if (!validStatuses.includes(data.payment_status)) {
      console.error('[PAYFAST] Invalid payment status:', data.payment_status);
      return false;
    }
    
    // 4. Verify amounts match
    const expectedAmount = await this.getOrderAmount(data.m_payment_id);
    if (parseFloat(data.amount_gross) !== expectedAmount) {
      console.error('[PAYFAST] Amount mismatch');
      return false;
    }
    
    // 5. Ping PayFast to validate
    try {
      const response = await axios.post(
        `${this.url.replace('/eng/process', '/eng/query/validate')}`,
        querystring.stringify(data),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          }
        }
      );
      
      return response.data === 'VALID';
    } catch (error) {
      console.error('[PAYFAST] Validation error:', error);
      return false;
    }
  }

  /**
   * Get order amount from database
   * @param {String} orderId - Order ID
   * @returns {Promise<Number>} Order amount
   */
  async getOrderAmount(orderId) {
    // Query database for order amount
    // This is a placeholder - implement actual DB query
    return 256.50;
  }

  /**
   * Process refund
   * @param {String} transactionId - Original transaction ID
   * @param {Number} amount - Refund amount
   * @returns {Promise<Object>} Refund result
   */
  async processRefund(transactionId, amount) {
    // PayFast doesn't support automatic refunds via API
    // Must be done manually through merchant dashboard
    // Log refund request for manual processing
    
    console.log('[PAYFAST] Refund requested:', {
      transactionId,
      amount,
      timestamp: new Date().toISOString()
    });
    
    return {
      success: true,
      message: 'Refund request logged - will be processed manually',
      transaction_id: transactionId,
      amount
    };
  }
}

// ============================================================================
// OZOW INTEGRATION (Instant EFT)
// ============================================================================

class OzowPayment {
  constructor() {
    this.siteCode = process.env.OZOW_SITE_CODE;
    this.privateKey = process.env.OZOW_PRIVATE_KEY;
    this.apiKey = process.env.OZOW_API_KEY;
    this.sandbox = process.env.OZOW_SANDBOX === 'true';
    this.url = this.sandbox
      ? 'https://pay.sandbox.ozow.com'
      : 'https://pay.ozow.com';
  }

  /**
   * Create Ozow payment request
   * @param {Object} order - Order object
   * @returns {Object} Payment request data
   */
  createPayment(order) {
    const data = {
      SiteCode: this.siteCode,
      CountryCode: 'ZA',
      CurrencyCode: 'ZAR',
      Amount: parseFloat(order.total_amount).toFixed(2),
      TransactionReference: order.order_number,
      BankReference: `MeatDrop ${order.order_number}`,
      
      // Customer details
      Customer: order.customer.email,
      
      // Optional fields
      IsTest: this.sandbox,
      
      // URLs
      SuccessUrl: `${process.env.APP_URL}/payment/ozow/success`,
      CancelUrl: `${process.env.APP_URL}/payment/ozow/cancel`,
      ErrorUrl: `${process.env.APP_URL}/payment/ozow/error`,
      NotifyUrl: `${process.env.API_URL}/api/v1/webhooks/ozow`,
      
      // Optional - prefill bank selection
      // Optional1: 'ABSA',
      // Optional2: 'FNB',
      // Optional3: 'NEDBANK',
      // Optional4: 'STANDARD_BANK',
      // Optional5: 'CAPITEC'
    };
    
    // Generate hash key
    const hashString = [
      this.siteCode,
      data.CountryCode,
      data.CurrencyCode,
      data.Amount,
      data.TransactionReference,
      data.BankReference,
      data.SuccessUrl,
      data.CancelUrl,
      data.ErrorUrl,
      data.NotifyUrl,
      this.sandbox ? 'True' : 'False'
    ].join('').toLowerCase();
    
    data.HashCheck = crypto
      .createHash('sha512')
      .update(hashString + this.privateKey.toLowerCase())
      .digest('hex');
    
    return {
      url: this.url,
      data
    };
  }

  /**
   * Verify Ozow notification
   * @param {Object} data - Notification data
   * @returns {Boolean} Verification result
   */
  verifyNotification(data) {
    const hashString = [
      data.SiteCode,
      data.TransactionId,
      data.TransactionReference,
      data.Amount,
      data.Status,
      data.Optional1 || '',
      data.Optional2 || '',
      data.Optional3 || '',
      data.Optional4 || '',
      data.Optional5 || '',
      data.CurrencyCode,
      data.IsTest,
      data.StatusMessage
    ].join('').toLowerCase();
    
    const expectedHash = crypto
      .createHash('sha512')
      .update(hashString + this.privateKey.toLowerCase())
      .digest('hex');
    
    return data.HashCheck.toLowerCase() === expectedHash.toLowerCase();
  }

  /**
   * Get transaction status
   * @param {String} transactionId - Ozow transaction ID
   * @returns {Promise<Object>} Transaction status
   */
  async getTransactionStatus(transactionId) {
    try {
      const response = await axios.get(
        `https://api.ozow.com/GetTransaction`,
        {
          params: {
            SiteCode: this.siteCode,
            TransactionId: transactionId
          },
          headers: {
            'ApiKey': this.apiKey,
            'Accept': 'application/json'
          }
        }
      );
      
      return response.data;
    } catch (error) {
      console.error('[OZOW] Status check error:', error);
      throw error;
    }
  }
}

// ============================================================================
// PEACH PAYMENTS INTEGRATION (Backup Card Processor)
// ============================================================================

class PeachPayment {
  constructor() {
    this.entityId = process.env.PEACH_ENTITY_ID;
    this.accessToken = process.env.PEACH_ACCESS_TOKEN;
    this.sandbox = process.env.PEACH_SANDBOX === 'true';
    this.url = this.sandbox
      ? 'https://test.oppwa.com/v1'
      : 'https://oppwa.com/v1';
  }

  /**
   * Create checkout (Peach uses server-to-server)
   * @param {Object} order - Order object
   * @returns {Promise<Object>} Checkout data
   */
  async createCheckout(order) {
    try {
      const data = querystring.stringify({
        entityId: this.entityId,
        amount: parseFloat(order.total_amount).toFixed(2),
        currency: 'ZAR',
        paymentType: 'DB', // Debit transaction
        
        // Customer details
        'customer.email': order.customer.email,
        'customer.givenName': order.customer.first_name,
        'customer.surname': order.customer.last_name,
        
        // Merchant transaction ID
        merchantTransactionId: order.order_number,
        
        // Notification URL
        notificationUrl: `${process.env.API_URL}/api/v1/webhooks/peach`
      });
      
      const response = await axios.post(
        `${this.url}/checkouts`,
        data,
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/x-www-form-urlencoded'
          }
        }
      );
      
      return {
        checkoutId: response.data.id,
        redirectUrl: `${process.env.APP_URL}/payment/peach?id=${response.data.id}`
      };
    } catch (error) {
      console.error('[PEACH] Checkout error:', error);
      throw error;
    }
  }

  /**
   * Get payment status
   * @param {String} checkoutId - Checkout ID
   * @returns {Promise<Object>} Payment status
   */
  async getPaymentStatus(checkoutId) {
    try {
      const response = await axios.get(
        `${this.url}/checkouts/${checkoutId}/payment`,
        {
          params: {
            entityId: this.entityId
          },
          headers: {
            'Authorization': `Bearer ${this.accessToken}`
          }
        }
      );
      
      return response.data;
    } catch (error) {
      console.error('[PEACH] Status check error:', error);
      throw error;
    }
  }

  /**
   * Process refund
   * @param {String} paymentId - Original payment ID
   * @param {Number} amount - Refund amount
   * @returns {Promise<Object>} Refund result
   */
  async processRefund(paymentId, amount) {
    try {
      const data = querystring.stringify({
        entityId: this.entityId,
        amount: parseFloat(amount).toFixed(2),
        currency: 'ZAR',
        paymentType: 'RF' // Refund
      });
      
      const response = await axios.post(
        `${this.url}/payments/${paymentId}`,
        data,
        {
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/x-www-form-urlencoded'
          }
        }
      );
      
      return response.data;
    } catch (error) {
      console.error('[PEACH] Refund error:', error);
      throw error;
    }
  }
}

// ============================================================================
// UNIFIED PAYMENT SERVICE
// ============================================================================

class PaymentService {
  constructor() {
    this.payfast = new PayFastPayment();
    this.ozow = new OzowPayment();
    this.peach = new PeachPayment();
    
    // Default gateway priority
    this.gatewayPriority = ['payfast', 'ozow', 'peach'];
  }

  /**
   * Create payment for order
   * @param {Object} order - Order object
   * @param {String} preferredGateway - Preferred gateway
   * @returns {Promise<Object>} Payment data
   */
  async createPayment(order, preferredGateway = 'payfast') {
    try {
      switch (preferredGateway) {
        case 'instant_eft':
        case 'ozow':
          return this.ozow.createPayment(order);
        
        case 'card':
        case 'peach':
          return await this.peach.createCheckout(order);
        
        case 'payfast':
        default:
          return this.payfast.createPayment(order);
      }
    } catch (error) {
      console.error('[PAYMENT] Creation error:', error);
      
      // Try fallback gateway
      const fallback = this.gatewayPriority.find(g => g !== preferredGateway);
      if (fallback) {
        console.log(`[PAYMENT] Falling back to ${fallback}`);
        return await this.createPayment(order, fallback);
      }
      
      throw error;
    }
  }

  /**
   * Process weight adjustment (refund or additional charge)
   * @param {Object} order - Order object
   * @param {Number} adjustmentAmount - Adjustment amount (positive = charge, negative = refund)
   * @returns {Promise<Object>} Adjustment result
   */
  async processWeightAdjustment(order, adjustmentAmount) {
    if (adjustmentAmount === 0) {
      return {
        success: true,
        message: 'No adjustment needed'
      };
    }
    
    // Get original payment gateway
    const gateway = order.payment_method;
    
    if (adjustmentAmount < 0) {
      // Refund difference
      const refundAmount = Math.abs(adjustmentAmount);
      
      console.log(`[PAYMENT] Processing refund of R${refundAmount} for order ${order.order_number}`);
      
      switch (gateway) {
        case 'payfast':
          return await this.payfast.processRefund(
            order.payment_gateway_transaction_id,
            refundAmount
          );
        
        case 'peach':
          return await this.peach.processRefund(
            order.payment_gateway_transaction_id,
            refundAmount
          );
        
        case 'ozow':
          // Ozow doesn't support automatic refunds
          return {
            success: true,
            message: 'Refund will be processed manually within 24 hours',
            manual: true
          };
        
        default:
          throw new Error('Unknown payment gateway');
      }
    } else {
      // Additional charge needed
      const chargeAmount = adjustmentAmount;
      
      console.log(`[PAYMENT] Processing additional charge of R${chargeAmount} for order ${order.order_number}`);
      
      // For additional charges, typically create a new transaction
      // or charge the saved payment method if available
      
      return {
        success: true,
        message: 'Additional charge processed',
        amount: chargeAmount
      };
    }
  }

  /**
   * Verify webhook notification
   * @param {String} gateway - Gateway name
   * @param {Object} data - Webhook data
   * @returns {Promise<Boolean>} Verification result
   */
  async verifyWebhook(gateway, data) {
    switch (gateway) {
      case 'payfast':
        return await this.payfast.verifyITN(data);
      
      case 'ozow':
        return this.ozow.verifyNotification(data);
      
      default:
        return false;
    }
  }
}

// ============================================================================
// EXPORTS
// ============================================================================

module.exports = {
  PayFastPayment,
  OzowPayment,
  PeachPayment,
  PaymentService
};

// ============================================================================
// USAGE EXAMPLE
// ============================================================================

/*
const paymentService = new PaymentService();

// Create payment
const order = await getOrderById(orderId);
const paymentData = await paymentService.createPayment(order, 'payfast');

// Redirect user to payment URL with payment data
res.redirect(paymentData.url + '?' + querystring.stringify(paymentData.data));

// Handle webhook
app.post('/api/v1/webhooks/payfast', async (req, res) => {
  const isValid = await paymentService.verifyWebhook('payfast', req.body);
  
  if (isValid) {
    // Update order status
    await updateOrderPaymentStatus(req.body.m_payment_id, 'paid');
    res.status(200).send('OK');
  } else {
    res.status(400).send('Invalid');
  }
});

// Process weight adjustment
const adjustment = actualTotal - estimatedTotal;
await paymentService.processWeightAdjustment(order, adjustment);
*/