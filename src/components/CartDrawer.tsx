import React, { useState } from 'react';
import { X, Trash2, Plus, Minus, CreditCard, ChevronRight, CheckCircle, Ticket, ShieldCheck, Sparkles } from 'lucide-react';
import { CartItem, Coupon, Order } from '../types';
import { INITIAL_COUPONS } from '../data';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (cartItemId: string, newQty: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onClearCart: () => void;
  onOrderCompleted: (order: Order) => void;
  userEmail: string;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onOrderCompleted,
  userEmail
}: CartDrawerProps) {
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'shipping' | 'payment' | 'success'>('cart');
  
  // Coupon state
  const [couponCode, setCouponCode] = useState('');
  const [activeCoupon, setActiveCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState('');

  // Shipping Form State
  const [customerName, setCustomerName] = useState('Valentino');
  const [shippingAddress, setShippingAddress] = useState('Calle Real 452, Col. Coleccionistas');
  const [city, setCity] = useState('Ciudad de México');
  const [postalCode, setPostalCode] = useState('06700');
  const [emailAddress, setEmailAddress] = useState(userEmail || 'valentino@akiiba.io');
  const [formError, setFormError] = useState('');

  // Payment State
  const [paymentMethod, setPaymentMethod] = useState('credit_card');
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 9812');
  const [cardExpiry, setCardExpiry] = useState('12/30');
  const [cardCvv, setCardCvv] = useState('•••');

  // Completed order reference
  const [lastCompletedOrder, setLastCompletedOrder] = useState<Order | null>(null);

  if (!isOpen) return null;

  // Pricing calculations
  const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  
  // Discount
  let discount = 0;
  if (activeCoupon) {
    if (activeCoupon.discountType === 'percentage') {
      discount = (subtotal * activeCoupon.value) / 100;
    } else {
      discount = activeCoupon.value;
    }
  }

  // Shipping (Free above $200 USD)
  const shipping = subtotal > 200 || subtotal === 0 ? 0 : 15.0;
  const total = subtotal - discount + shipping;

  const handleApplyCoupon = () => {
    setCouponError('');
    const found = INITIAL_COUPONS.find(c => c.code.toUpperCase() === couponCode.trim().toUpperCase());
    
    if (!found) {
      setCouponError('Cupón inválido o expirado.');
      return;
    }
    if (!found.isActive) {
      setCouponError('Este cupón ya no está activo.');
      return;
    }
    if (found.minSpend && subtotal < found.minSpend) {
      setCouponError(`Compra mínima de $${found.minSpend} USD requerida.`);
      return;
    }

    setActiveCoupon(found);
    setCouponCode('');
  };

  const handleRemoveCoupon = () => {
    setActiveCoupon(null);
  };

  const handleNextStep = () => {
    if (checkoutStep === 'cart') {
      if (cartItems.length === 0) return;
      setCheckoutStep('shipping');
    } else if (checkoutStep === 'shipping') {
      if (!customerName.trim() || !shippingAddress.trim() || !city.trim() || !postalCode.trim() || !emailAddress.trim()) {
        setFormError('Por favor completa todos los campos requeridos.');
        return;
      }
      setFormError('');
      setCheckoutStep('payment');
    }
  };

  const handlePlaceOrder = () => {
    // Generate simulated order
    const orderNum = `AKB-${Math.floor(100000 + Math.random() * 900000)}`;
    const newOrder: Order = {
      id: orderNum,
      email: emailAddress.trim(),
      customerName: customerName.trim(),
      shippingAddress: shippingAddress.trim(),
      city: city.trim(),
      postalCode: postalCode.trim(),
      paymentMethod: paymentMethod === 'credit_card' ? 'Tarjeta de Crédito (Visa/Mastercard)' : paymentMethod === 'paypal' ? 'PayPal Checkout' : 'Transferencia Bancaria Japonesa',
      items: cartItems.map(c => ({
        id: c.id,
        itemId: c.itemId,
        itemType: c.itemType,
        name: c.name,
        price: c.price,
        quantity: c.quantity,
        image: c.image
      })),
      subtotal,
      discount,
      shipping,
      total,
      couponCode: activeCoupon?.code,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    onOrderCompleted(newOrder);
    setLastCompletedOrder(newOrder);
    setCheckoutStep('success');
    onClearCart();
    setActiveCoupon(null);
  };

  const handleClose = () => {
    if (checkoutStep === 'success') {
      setCheckoutStep('cart');
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" id="cart-overlay-panel">
      {/* Dark backdrop */}
      <div onClick={handleClose} className="absolute inset-0 bg-black/75 backdrop-blur-sm transition-opacity" />

      {/* Slide frame (Width is responsive) */}
      <div className="absolute inset-y-0 right-0 max-w-lg w-full bg-[#0b0b0b] border-l border-gold-500/20 shadow-2xl flex flex-col justify-between z-10">
        
        {/* Header */}
        <div className="p-5 border-b border-white/5 flex items-center justify-between bg-[#0e0e0e]">
          <div className="flex items-center gap-2">
            <span className="font-serif font-black text-gold-400 text-lg">櫃</span>
            <h2 className="font-display font-bold text-sm uppercase tracking-widest text-white">
              {checkoutStep === 'cart' && 'Carrito de Colección'}
              {checkoutStep === 'shipping' && 'Detalles de Despacho'}
              {checkoutStep === 'payment' && 'Transacción Segura'}
              {checkoutStep === 'success' && '¡Adquisición Confirmada!'}
            </h2>
          </div>
          <button onClick={handleClose} className="text-gray-400 hover:text-white transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dynamic Body content based on step */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          
          {checkoutStep === 'cart' && (
            <>
              {cartItems.length === 0 ? (
                <div className="h-96 flex flex-col items-center justify-center text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center border border-white/10 text-gray-500">
                    <Trash2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-sm text-white uppercase">Tu vitrina está vacía</h3>
                    <p className="text-xs text-gray-500 max-w-xs mt-1">Explora nuestro catálogo exclusivo de estatuas de museo y manga de colección.</p>
                  </div>
                  <button 
                    onClick={handleClose}
                    className="px-6 py-2.5 bg-gold-500 hover:bg-gold-400 text-black font-display text-xs uppercase tracking-widest font-black rounded transition"
                  >
                    Ir al Catálogo
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {cartItems.map((item) => (
                    <div key={item.id} className="p-3 bg-white/[0.01] border border-white/5 rounded-xl flex gap-3 group hover:border-gold-500/20 transition-all">
                      <img src={item.image} alt={item.name} className="w-16 h-16 rounded object-cover border border-white/10" referrerPolicy="no-referrer" />
                      
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <h4 className="text-xs font-bold text-white truncate">{item.name}</h4>
                          <span className="text-[10px] text-gold-400 font-mono uppercase tracking-widest block">{item.extraDetails}</span>
                        </div>

                        {/* Quantity actions */}
                        <div className="flex items-center justify-between pt-1">
                          <div className="flex items-center gap-2.5 bg-black/40 border border-white/5 rounded-lg px-2 py-1">
                            <button 
                              onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                              className="text-gray-500 hover:text-white transition"
                              disabled={item.quantity <= 1}
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-xs font-mono text-white font-bold">{item.quantity}</span>
                            <button 
                              onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                              className="text-gray-500 hover:text-white transition"
                              disabled={item.quantity >= item.stockLimit}
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-mono font-bold text-white">${item.price * item.quantity}</span>
                            <button 
                              onClick={() => onRemoveItem(item.id)}
                              className="text-gray-500 hover:text-red-400 transition"
                              title="Eliminar artículo"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Coupon codes box */}
              {cartItems.length > 0 && (
                <div className="pt-4 border-t border-white/5 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-400 font-display font-medium flex items-center gap-1">
                      <Ticket className="w-3.5 h-3.5 text-gold-400" />
                      ¿Tienes un cupón de descuento?
                    </span>
                    {activeCoupon && (
                      <span className="text-[10px] text-green-400 font-mono uppercase font-bold bg-green-950/40 border border-green-500/20 px-2 py-0.5 rounded">
                        Cupón {activeCoupon.code} Activado
                      </span>
                    )}
                  </div>

                  {activeCoupon ? (
                    <div className="p-3 bg-green-950/20 border border-green-500/20 rounded-xl flex items-center justify-between">
                      <div className="text-xs">
                        <span className="text-white font-bold block">{activeCoupon.code}</span>
                        <span className="text-[10px] text-gray-400">
                          Descuento de {activeCoupon.discountType === 'percentage' ? `${activeCoupon.value}%` : `$${activeCoupon.value} USD`} aplicado.
                        </span>
                      </div>
                      <button onClick={handleRemoveCoupon} className="text-xs text-red-400 hover:underline">Quitar</button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Ej. OTAKU15, SHOGUN10..."
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        className="flex-1 bg-[#121212] border border-white/10 rounded-lg py-2 px-3 text-xs text-white uppercase placeholder-gray-600 focus:outline-none focus:border-gold-500"
                        id="coupon-code-input"
                      />
                      <button 
                        onClick={handleApplyCoupon}
                        className="px-4 py-2 bg-[#1b1b1b] hover:bg-gold-500 hover:text-black border border-white/10 text-gold-400 text-xs uppercase tracking-wider rounded transition font-display font-bold"
                        id="apply-coupon-btn"
                      >
                        Aplicar
                      </button>
                    </div>
                  )}
                  {couponError && <p className="text-[10px] text-red-500 font-mono">{couponError}</p>}
                </div>
              )}
            </>
          )}

          {checkoutStep === 'shipping' && (
            <div className="space-y-4">
              <h3 className="text-xs uppercase tracking-widest text-gray-400 font-bold font-display">Destino de la Colección</h3>
              {formError && <div className="p-3 bg-red-950/40 border border-red-500/20 text-red-400 text-xs rounded">{formError}</div>}
              
              <div className="space-y-3 font-sans">
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-500 uppercase font-mono block">Nombre Completo del Destinatario *</label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                    id="checkout-name"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-gray-500 uppercase font-mono block">Correo Electrónico *</label>
                  <input
                    type="email"
                    value={emailAddress}
                    onChange={(e) => setEmailAddress(e.target.value)}
                    className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                    id="checkout-email"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-gray-500 uppercase font-mono block">Dirección de Entrega (Blindada) *</label>
                  <input
                    type="text"
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                    placeholder="Calle, Número, Depto o Int"
                    id="checkout-address"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-500 uppercase font-mono block">Ciudad / Región *</label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                      id="checkout-city"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-500 uppercase font-mono block">Código Postal *</label>
                    <input
                      type="text"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      className="w-full bg-[#141414] border border-white/10 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-gold-500"
                      id="checkout-postal"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {checkoutStep === 'payment' && (
            <div className="space-y-4">
              <h3 className="text-xs uppercase tracking-widest text-gray-400 font-bold font-display">Pasarela de Pago Codificada</h3>
              
              <div className="flex flex-col gap-2.5">
                <button
                  onClick={() => setPaymentMethod('credit_card')}
                  className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all ${
                    paymentMethod === 'credit_card' 
                      ? 'bg-gold-500/10 border-gold-400/50 text-gold-400' 
                      : 'bg-white/[0.01] border-white/10 text-gray-400'
                  }`}
                >
                  <span className="text-xs font-display font-bold flex items-center gap-2">
                    <CreditCard className="w-4 h-4" /> Tarjeta de Crédito / Débito (Visa/MC)
                  </span>
                  <span className="w-3.5 h-3.5 rounded-full border border-gold-400 flex items-center justify-center p-0.5">
                    {paymentMethod === 'credit_card' && <span className="w-2 h-2 rounded-full bg-gold-400" />}
                  </span>
                </button>

                <button
                  onClick={() => setPaymentMethod('paypal')}
                  className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all ${
                    paymentMethod === 'paypal' 
                      ? 'bg-gold-500/10 border-gold-400/50 text-gold-400' 
                      : 'bg-white/[0.01] border-white/10 text-gray-400'
                  }`}
                >
                  <span className="text-xs font-display font-bold flex items-center gap-2">
                    ⚡ PayPal Express Checkout
                  </span>
                  <span className="w-3.5 h-3.5 rounded-full border border-gold-400 flex items-center justify-center p-0.5">
                    {paymentMethod === 'paypal' && <span className="w-2 h-2 rounded-full bg-gold-400" />}
                  </span>
                </button>

                <button
                  onClick={() => setPaymentMethod('bank_transfer')}
                  className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all ${
                    paymentMethod === 'bank_transfer' 
                      ? 'bg-gold-500/10 border-gold-400/50 text-gold-400' 
                      : 'bg-white/[0.01] border-white/10 text-gray-400'
                  }`}
                >
                  <span className="text-xs font-display font-bold flex items-center gap-2">
                    🏛️ Transferencia Bancaria Directa (Yenes / USD)
                  </span>
                  <span className="w-3.5 h-3.5 rounded-full border border-gold-400 flex items-center justify-center p-0.5">
                    {paymentMethod === 'bank_transfer' && <span className="w-2 h-2 rounded-full bg-gold-400" />}
                  </span>
                </button>
              </div>

              {paymentMethod === 'credit_card' && (
                <div className="p-4 bg-[#090909] border border-white/5 rounded-xl space-y-3 font-mono">
                  <div className="space-y-1">
                    <label className="text-[9px] text-gray-500 uppercase">Número de Tarjeta</label>
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full bg-[#121212] border border-white/10 rounded-lg p-2 text-xs text-white text-center"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[9px] text-gray-500 uppercase">Expira (MM/AA)</label>
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="w-full bg-[#121212] border border-white/10 rounded-lg p-2 text-xs text-white text-center"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] text-gray-500 uppercase">Código CVV</label>
                      <input
                        type="text"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        className="w-full bg-[#121212] border border-white/10 rounded-lg p-2 text-xs text-white text-center"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {checkoutStep === 'success' && lastCompletedOrder && (
            <div className="text-center py-6 space-y-5">
              <div className="w-16 h-16 rounded-full bg-gold-500/10 border border-gold-500/40 flex items-center justify-center text-gold-400 mx-auto">
                <CheckCircle className="w-8 h-8 text-gold-400" />
              </div>
              
              <div className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-white tracking-widest">¡PIEZA ADQUIRIDA CON ÉXITO!</h3>
                <p className="text-xs text-gray-400 max-w-sm mx-auto font-light leading-relaxed">
                  El pedido ha sido procesado por el conserje de exposición de AKIIBA. Se ha asignado un embalaje de seguridad multicapa con seguimiento satelital.
                </p>
              </div>

              {/* Order bill details */}
              <div className="p-4 bg-white/[0.01] border border-white/5 rounded-xl max-w-md mx-auto text-left space-y-2 font-mono text-[11px]">
                <div className="flex justify-between border-b border-white/5 pb-2">
                  <span className="text-gray-500">ID DE PEDIDO</span>
                  <span className="text-gold-400 font-bold">{lastCompletedOrder.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">CLIENTE</span>
                  <span className="text-white font-bold">{lastCompletedOrder.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">DESTINO</span>
                  <span className="text-white truncate max-w-[200px]">{lastCompletedOrder.shippingAddress}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">MÉTODO PAGO</span>
                  <span className="text-white truncate max-w-[150px]">{lastCompletedOrder.paymentMethod}</span>
                </div>
                <div className="flex justify-between border-t border-white/5 pt-2 text-xs">
                  <span className="text-gold-400 font-bold">TOTAL PAGADO</span>
                  <span className="text-white font-black">${lastCompletedOrder.total} USD</span>
                </div>
              </div>

              <div className="p-3.5 bg-gold-500/5 border border-gold-400/20 rounded-xl max-w-md mx-auto flex gap-2.5 text-left">
                <ShieldCheck className="w-5 h-5 text-gold-400 shrink-0" />
                <p className="text-[10px] text-gray-400 leading-normal">
                  Recibirás una notificación por correo ({lastCompletedOrder.email}) con el enlace de rastreo blindado de la transportadora especializada de arte en las próximas 12 horas.
                </p>
              </div>
            </div>
          )}

        </div>

        {/* Footer Summary & Main action button */}
        {checkoutStep !== 'success' && (
          <div className="p-5 border-t border-white/5 bg-[#080808] space-y-4">
            
            {/* Cost rows */}
            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between text-gray-500">
                <span>Subtotal</span>
                <span className="text-white">${subtotal} USD</span>
              </div>
              
              {discount > 0 && (
                <div className="flex justify-between text-green-400">
                  <span>Descuento Promoción</span>
                  <span>-${discount} USD</span>
                </div>
              )}

              <div className="flex justify-between text-gray-500">
                <span>Envío Blindado</span>
                <span className="text-white">
                  {shipping === 0 ? 'GRATIS (Conserje)' : `$${shipping} USD`}
                </span>
              </div>

              <div className="flex justify-between text-sm font-bold border-t border-white/5 pt-2">
                <span className="text-gold-400">Total de Adquisición</span>
                <span className="text-white font-black">${total} USD</span>
              </div>
            </div>

            {/* Dynamic Buttons depending on Step */}
            {cartItems.length > 0 && (
              <div className="flex gap-2">
                {checkoutStep !== 'cart' && (
                  <button
                    onClick={() => {
                      if (checkoutStep === 'payment') setCheckoutStep('shipping');
                      else if (checkoutStep === 'shipping') setCheckoutStep('cart');
                    }}
                    className="px-4 py-3 bg-[#111] hover:bg-white/5 border border-white/10 text-white text-xs font-display uppercase tracking-widest rounded transition"
                  >
                    Atrás
                  </button>
                )}

                {checkoutStep === 'cart' && (
                  <button
                    onClick={handleNextStep}
                    className="flex-1 flex items-center justify-center gap-1.5 py-3.5 bg-gradient-to-r from-gold-600 to-gold-400 text-black font-display text-xs uppercase tracking-widest font-black rounded shadow-[0_0_15px_rgba(197,141,43,0.2)]"
                    id="cart-go-to-shipping"
                  >
                    Proceder al Despacho <ChevronRight className="w-4 h-4" />
                  </button>
                )}

                {checkoutStep === 'shipping' && (
                  <button
                    onClick={handleNextStep}
                    className="flex-1 flex items-center justify-center gap-1.5 py-3.5 bg-gradient-to-r from-gold-600 to-gold-400 text-black font-display text-xs uppercase tracking-widest font-black rounded shadow-[0_0_15px_rgba(197,141,43,0.2)]"
                    id="shipping-go-to-payment"
                  >
                    Proceder al Pago <ChevronRight className="w-4 h-4" />
                  </button>
                )}

                {checkoutStep === 'payment' && (
                  <button
                    onClick={handlePlaceOrder}
                    className="flex-1 flex items-center justify-center gap-1.5 py-3.5 bg-gradient-to-r from-[#bd00ff] to-gold-500 text-white font-display text-xs uppercase tracking-widest font-black rounded shadow-[0_0_20px_rgba(189,0,255,0.3)] hover:scale-101 transition duration-300 cursor-pointer"
                    id="payment-place-order"
                  >
                    <Sparkles className="w-4 h-4 animate-spin text-gold-300" />
                    Autorizar Adquisición Segura
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {checkoutStep === 'success' && (
          <div className="p-5 border-t border-white/5 bg-[#080808]">
            <button
              onClick={handleClose}
              className="w-full py-3.5 bg-gradient-to-r from-gold-600 to-gold-400 text-black font-display text-xs uppercase tracking-widest font-black rounded text-center transition"
              id="success-close-btn"
            >
              Volver a la Galería
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
