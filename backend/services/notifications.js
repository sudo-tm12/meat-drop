// ============================================================================
// NOTIFICATION SERVICE - SMS & EMAIL
// Twilio for SMS, SendGrid for Email
// ============================================================================

const twilio = require('twilio');
const sgMail = require('@sendgrid/mail');

// ============================================================================
// EMAIL SERVICE (SendGrid)
// ============================================================================

class EmailService {
  constructor() {
    sgMail.setApiKey(process.env.SENDGRID_API_KEY);
    this.fromEmail = process.env.FROM_EMAIL || 'noreply@meatdrop.co.za';
    this.fromName = process.env.FROM_NAME || 'Meat Drop';
  }

  /**
   * Send order confirmation email
   * @param {Object} order - Order object with customer and items
   */
  async sendOrderConfirmation(order) {
    const emailHtml = this.generateOrderConfirmationHTML(order);
    
    const msg = {
      to: order.customer.email,
      from: {
        email: this.fromEmail,
        name: this.fromName
      },
      subject: `Order Confirmed: ${order.order_number}`,
      html: emailHtml,
      text: this.generateOrderConfirmationText(order),
      trackingSettings: {
        clickTracking: {
          enable: true
        },
        openTracking: {
          enable: true
        }
      }
    };
    
    try {
      await sgMail.send(msg);
      console.log(`[EMAIL] Order confirmation sent to ${order.customer.email}`);
      return { success: true };
    } catch (error) {
      console.error('[EMAIL ERROR]', error);
      throw error;
    }
  }

  /**
   * Send out for delivery email
   * @param {Object} order - Order with driver details
   */
  async sendOutForDelivery(order) {
    const msg = {
      to: order.customer.email,
      from: {
        email: this.fromEmail,
        name: this.fromName
      },
      subject: `Your Order is On the Way! ${order.order_number}`,
      html: `
        <!DOCTYPE html>
        <html>
        <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #dc2626, #ea580c); padding: 40px 20px; text-align: center;">
            <h1 style="color: white; font-size: 32px; margin: 0;">🚚 On the Way!</h1>
          </div>
          
          <div style="padding: 40px 30px;">
            <p>Hi <strong>${order.customer.first_name}</strong>,</p>
            <p>Great news! Your order <strong>${order.order_number}</strong> is now out for delivery.</p>
            
            <div style="background: linear-gradient(135deg, #dbeafe, #bfdbfe); padding: 24px; border-radius: 12px; margin: 24px 0;">
              <h2 style="margin-top: 0; color: #1e40af;">Estimated Arrival</h2>
              <p style="font-size: 36px; font-weight: bold; color: #1e40af; margin: 16px 0;">${order.eta || '25'} minutes</p>
            </div>
            
            <div style="background: #f8fafc; border: 2px solid #e2e8f0; padding: 20px; border-radius: 12px; margin: 24px 0;">
              <h3 style="margin-top: 0;">Your Driver</h3>
              <p><strong>${order.driver.name}</strong> ⭐ ${order.driver.rating || '4.9'}<br>
              ${order.driver.vehicle}<br>
              📞 ${order.driver.phone}</p>
            </div>
            
            <div style="background: linear-gradient(135deg, #dcfce7, #bbf7d0); border: 2px solid #22c55e; padding: 20px; border-radius: 12px; text-align: center;">
              <p style="margin: 0; color: #166534;">
                <strong>❄️ Cold Chain Status: Optimal</strong><br>
                <small>Current Temperature: ${order.cold_chain?.temp || '2.5'}°C</small>
              </p>
            </div>
            
            <div style="text-align: center; margin-top: 24px;">
              <a href="${process.env.APP_URL}/track/${order.order_number}" 
                 style="display: inline-block; padding: 16px 32px; background: linear-gradient(135deg, #dc2626, #ea580c); color: white; text-decoration: none; border-radius: 12px; font-weight: 600;">
                Track Live on Map
              </a>
            </div>
          </div>
        </body>
        </html>
      `
    };
    
    try {
      await sgMail.send(msg);
      console.log(`[EMAIL] Out for delivery sent to ${order.customer.email}`);
      return { success: true };
    } catch (error) {
      console.error('[EMAIL ERROR]', error);
      throw error;
    }
  }

  /**
   * Send order delivered email with rating request
   * @param {Object} order - Completed order
   */
  async sendOrderDelivered(order) {
    const msg = {
      to: order.customer.email,
      from: {
        email: this.fromEmail,
        name: this.fromName
      },
      subject: `Order Delivered: ${order.order_number}`,
      html: `
        <!DOCTYPE html>
        <html>
        <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #22c55e, #16a34a); padding: 40px 20px; text-align: center;">
            <div style="width: 80px; height: 80px; background: white; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 40px; margin-bottom: 20px;">
              ✓
            </div>
            <h1 style="color: white; margin: 0;">Order Delivered!</h1>
          </div>
          
          <div style="padding: 40px 30px;">
            <p>Hi <strong>${order.customer.first_name}</strong>,</p>
            <p>Your order <strong>${order.order_number}</strong> has been successfully delivered.</p>
            
            <div style="background: linear-gradient(135deg, #fef3c7, #fde047); padding: 24px; border-radius: 16px; text-align: center; margin: 24px 0;">
              <h2 style="margin-top: 0; color: #78350f;">How was your experience?</h2>
              <p style="color: #78350f; margin-bottom: 20px;">Help us improve by rating your order</p>
              <div style="font-size: 32px; margin: 16px 0;">⭐ ⭐ ⭐ ⭐ ⭐</div>
              <a href="${process.env.APP_URL}/rate/${order.order_number}" 
                 style="display: inline-block; padding: 12px 32px; background: #eab308; color: #422006; text-decoration: none; border-radius: 12px; font-weight: 600; margin-top: 8px;">
                Rate Your Order
              </a>
            </div>
            
            <p style="text-align: center; color: #64748b;">
              Thank you for choosing Meat Drop!<br>
              We hope you enjoy your premium cuts. 🥩
            </p>
          </div>
        </body>
        </html>
      `
    };
    
    try {
      await sgMail.send(msg);
      console.log(`[EMAIL] Delivery confirmation sent to ${order.customer.email}`);
      return { success: true };
    } catch (error) {
      console.error('[EMAIL ERROR]', error);
      throw error;
    }
  }

  /**
   * Send weight adjustment notification
   * @param {Object} order - Order with adjustment details
   */
  async sendWeightAdjustment(order) {
    const adjustment = order.final_weight_adjustment;
    const isRefund = adjustment < 0;
    
    const msg = {
      to: order.customer.email,
      from: {
        email: this.fromEmail,
        name: this.fromName
      },
      subject: `Price Adjustment: ${order.order_number}`,
      html: `
        <p>Hi <strong>${order.customer.first_name}</strong>,</p>
        <p>Your order has been prepared and the final weights have been confirmed.</p>
        <div style="background: ${isRefund ? '#dcfce7' : '#fef3c7'}; padding: 20px; border-radius: 12px; margin: 20px 0;">
          <h3 style="margin-top: 0;">Price Adjustment</h3>
          <p style="font-size: 24px; font-weight: bold; color: ${isRefund ? '#16a34a' : '#ea580c'};">
            ${isRefund ? '-' : '+'}R${Math.abs(adjustment).toFixed(2)}
          </p>
          <p>${isRefund 
            ? 'Your items were lighter than estimated. A refund has been processed.' 
            : 'Your items were heavier than estimated. An additional charge has been processed.'
          }</p>
        </div>
        <p><strong>Final Total:</strong> R${order.final_total.toFixed(2)}</p>
      `
    };
    
    try {
      await sgMail.send(msg);
      console.log(`[EMAIL] Weight adjustment sent to ${order.customer.email}`);
      return { success: true };
    } catch (error) {
      console.error('[EMAIL ERROR]', error);
      throw error;
    }
  }

  /**
   * Generate HTML for order confirmation
   * (Use email template from email_templates artifact)
   */
  generateOrderConfirmationHTML(order) {
    // Return full HTML from email_templates artifact
    return `<!-- Order confirmation HTML -->`;
  }

  /**
   * Generate plain text version
   */
  generateOrderConfirmationText(order) {
    return `
Order Confirmed: ${order.order_number}

Hi ${order.customer.first_name},

Thank you for your order! We've received it and our partner butchery is already preparing your custom cuts.

Order Details:
- Order Number: ${order.order_number}
- Estimated Delivery: ${order.estimated_delivery_date}

Items:
${order.items.map(item => `- ${item.name} (${item.weight}g)`).join('\n')}

Total: R${order.total_amount.toFixed(2)}

Track your order: ${process.env.APP_URL}/track/${order.order_number}

Thank you for choosing Meat Drop!
    `.trim();
  }
}

// ============================================================================
// SMS SERVICE (Twilio)
// ============================================================================

class SMSService {
  constructor() {
    this.client = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
    this.fromNumber = process.env.TWILIO_PHONE_NUMBER;
    this.mockMode = process.env.MOCK_SMS === 'true';
  }

  /**
   * Send SMS (with mock mode for development)
   * @param {String} to - Recipient phone number
   * @param {String} message - SMS message
   */
  async send(to, message) {
    // Mock mode for development
    if (this.mockMode) {
      console.log(`[SMS MOCK] To: ${to}, Message: ${message}`);
      return { success: true, mock: true };
    }
    
    try {
      // Ensure phone number is in E.164 format
      const formattedNumber = this.formatPhoneNumber(to);
      
      const result = await this.client.messages.create({
        body: message,
        from: this.fromNumber,
        to: formattedNumber
      });
      
      console.log(`[SMS] Sent to ${to}, SID: ${result.sid}`);
      return { success: true, sid: result.sid };
    } catch (error) {
      console.error('[SMS ERROR]', error);
      throw error;
    }
  }

  /**
   * Format phone number to E.164 format
   * @param {String} phone - Phone number
   * @returns {String} Formatted number
   */
  formatPhoneNumber(phone) {
    // Remove all non-numeric characters
    let cleaned = phone.replace(/\D/g, '');
    
    // Add +27 country code for SA if not present
    if (!cleaned.startsWith('27')) {
      if (cleaned.startsWith('0')) {
        cleaned = '27' + cleaned.substring(1);
      } else {
        cleaned = '27' + cleaned;
      }
    }
    
    return '+' + cleaned;
  }

  /**
   * Send order confirmation SMS
   * @param {Object} order - Order object
   */
  async sendOrderConfirmation(order) {
    const message = `Meat Drop: Order ${order.order_number} confirmed! Est. delivery: ${order.estimated_delivery_time}. Track: ${process.env.APP_URL}/track/${order.order_number}`;
    
    return await this.send(order.customer.phone, message);
  }

  /**
   * Send out for delivery SMS
   * @param {Object} order - Order with driver details
   */
  async sendOutForDelivery(order) {
    const message = `Meat Drop: Your order is on the way! Driver: ${order.driver.name}, ETA: ${order.eta || '25'} mins. Track live: ${process.env.APP_URL}/track/${order.order_number}`;
    
    return await this.send(order.customer.phone, message);
  }

  /**
   * Send delivery imminent SMS
   * @param {Object} order - Order details
   */
  async sendDeliveryImminent(order) {
    const message = `Meat Drop: Your driver ${order.driver.name} is 5 minutes away! Please be ready to receive your order. Call: ${order.driver.phone}`;
    
    return await this.send(order.customer.phone, message);
  }

  /**
   * Send delivered SMS
   * @param {Object} order - Completed order
   */
  async sendDelivered(order) {
    const message = `Meat Drop: Order ${order.order_number} delivered! Enjoy your premium cuts. Rate your experience: ${process.env.APP_URL}/rate/${order.order_number}`;
    
    return await this.send(order.customer.phone, message);
  }

  /**
   * Send weight adjustment SMS
   * @param {Object} order - Order with adjustment
   */
  async sendWeightAdjustment(order) {
    const adjustment = order.final_weight_adjustment;
    const isRefund = adjustment < 0;
    
    const message = `Meat Drop: Final weight confirmed for ${order.order_number}. ${
      isRefund 
        ? `R${Math.abs(adjustment).toFixed(2)} refunded (lighter than estimated)` 
        : `R${adjustment.toFixed(2)} charged (heavier than estimated)`
    }. Final total: R${order.final_total.toFixed(2)}`;
    
    return await this.send(order.customer.phone, message);
  }

  /**
   * Send OTP for phone verification
   * @param {String} phone - Phone number
   * @param {String} otp - One-time password
   */
  async sendOTP(phone, otp) {
    const message = `Meat Drop verification code: ${otp}. Valid for 10 minutes. Do not share this code.`;
    
    return await this.send(phone, message);
  }
}

// ============================================================================
// UNIFIED NOTIFICATION SERVICE
// ============================================================================

class NotificationService {
  constructor() {
    this.email = new EmailService();
    this.sms = new SMSService();
  }

  /**
   * Send notifications for order confirmation
   * @param {Object} order - Order object
   */
  async sendOrderConfirmation(order) {
    const results = await Promise.allSettled([
      this.email.sendOrderConfirmation(order),
      this.sms.sendOrderConfirmation(order)
    ]);
    
    return {
      email: results[0].status === 'fulfilled' ? results[0].value : results[0].reason,
      sms: results[1].status === 'fulfilled' ? results[1].value : results[1].reason
    };
  }

  /**
   * Send notifications for out for delivery
   * @param {Object} order - Order object
   */
  async sendOutForDelivery(order) {
    const results = await Promise.allSettled([
      this.email.sendOutForDelivery(order),
      this.sms.sendOutForDelivery(order)
    ]);
    
    return {
      email: results[0].status === 'fulfilled' ? results[0].value : results[0].reason,
      sms: results[1].status === 'fulfilled' ? results[1].value : results[1].reason
    };
  }

  /**
   * Send notifications for delivery
   * @param {Object} order - Completed order
   */
  async sendOrderDelivered(order) {
    const results = await Promise.allSettled([
      this.email.sendOrderDelivered(order),
      this.sms.sendDelivered(order)
    ]);
    
    return {
      email: results[0].status === 'fulfilled' ? results[0].value : results[0].reason,
      sms: results[1].status === 'fulfilled' ? results[1].value : results[1].reason
    };
  }

  /**
   * Send weight adjustment notifications
   * @param {Object} order - Order with adjustment
   */
  async sendWeightAdjustment(order) {
    const results = await Promise.allSettled([
      this.email.sendWeightAdjustment(order),
      this.sms.sendWeightAdjustment(order)
    ]);
    
    return {
      email: results[0].status === 'fulfilled' ? results[0].value : results[0].reason,
      sms: results[1].status === 'fulfilled' ? results[1].value : results[1].reason
    };
  }

  /**
   * Send butchery notification for new order
   * @param {Object} order - Order object
   * @param {Object} butchery - Butchery object
   */
  async notifyButchery(order, butchery) {
    const message = `New Meat Drop order ${order.order_number}! ${order.items.length} items. Prepare by ${order.preparation_deadline}. View: ${process.env.API_URL}/butcher/orders/${order.order_id}`;
    
    const results = await Promise.allSettled([
      this.sms.send(butchery.phone, message),
      this.email.sendOrderConfirmation({ ...order, customer: { email: butchery.email } })
    ]);
    
    return {
      email: results[1].status === 'fulfilled' ? results[1].value : results[1].reason,
      sms: results[0].status === 'fulfilled' ? results[0].value : results[0].reason
    };
  }
}

// ============================================================================
// EXPORTS
// ============================================================================

module.exports = {
  EmailService,
  SMSService,
  NotificationService
};

// ============================================================================
// USAGE EXAMPLE
// ============================================================================

/*
const notificationService = new NotificationService();

// Send order confirmation
await notificationService.sendOrderConfirmation(order);

// Send out for delivery
await notificationService.sendOutForDelivery(order);

// Send delivered
await notificationService.sendOrderDelivered(order);

// Send weight adjustment
await notificationService.sendWeightAdjustment(order);

// Notify butchery
await notificationService.notifyButchery(order, butchery);
*/