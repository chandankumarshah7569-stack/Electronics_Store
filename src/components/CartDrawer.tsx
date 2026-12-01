import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Minus, Plus, Trash2, ShoppingBag, ArrowLeft, CheckCircle2 } from "lucide-react";
import { CartItem } from "../types/product";
import { formatINR } from "../utils/format";

interface CartDrawerProps {
  isOpen: boolean;
  initialStep?: "cart" | "checkout";
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onPlaceDemoOrder: (orderSummary: {
    name: string;
    phone: string;
    address: string;
    paymentMethod: string;
    total: number;
  }) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  initialStep = "cart",
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onPlaceDemoOrder,
}) => {
  const [step, setStep] = useState<"cart" | "checkout" | "done">(initialStep);
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash on Delivery");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setStep(initialStep);
      setFormError("");
    }
  }, [isOpen, initialStep]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  const subtotal = items.reduce((s, item) => s + item.unitPrice * item.quantity, 0);
  const originalTotal = items.reduce((s, item) => s + item.originalUnitPrice * item.quantity, 0);
  const savings = Math.max(0, originalTotal - subtotal);
  const deliveryFee = subtotal === 0 || subtotal >= 2000 ? 0 : 99;
  const total = subtotal + deliveryFee;

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      setFormError("Please fill in your name, phone number, and delivery address.");
      return;
    }
    setFormError("");
    onPlaceDemoOrder({
      name: customerName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      paymentMethod,
      total,
    });
    setStep("done");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping Cart">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 34 }}
            className="relative z-10 flex h-full w-full flex-col border-l border-zinc-800 bg-[#141416] shadow-2xl sm:max-w-md"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4">
              <div className="flex items-center gap-2">
                {step === "checkout" && (
                  <button
                    type="button"
                    onClick={() => setStep("cart")}
                    aria-label="Back to cart"
                    className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                )}
                <h2 className="text-base font-extrabold uppercase tracking-tight text-white">
                  {step === "cart" && "Your Bag"}
                  {step === "checkout" && "Demo Checkout"}
                  {step === "done" && "Demo Order Recorded"}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close cart"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-800 bg-[#0a0a0b] text-zinc-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {step === "cart" && (
              <>
                <div className="border-b border-zinc-800/80 bg-[#ff4d2e]/15 px-5 py-2.5 text-xs font-semibold text-[#ff6b52]">
                  {subtotal === 0
                    ? "Free delivery on orders over ₹2,000"
                    : subtotal >= 2000
                    ? "Unlocked: Free delivery on this order!"
                    : `Add ${formatINR(2000 - subtotal)} more for free delivery.`}
                </div>

                <div className="flex-1 space-y-3 overflow-y-auto p-5">
                  {items.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                      <ShoppingBag className="h-10 w-10 text-slate-600" />
                      <p className="mt-3 text-sm font-medium text-slate-300">Your cart is empty</p>
                      <p className="mt-1 text-xs text-slate-500">
                        Explore top electronics and add items to your cart.
                      </p>
                    </div>
                  ) : (
                    items.map((item) => (
                      <div
                        key={item.key}
                        className="flex gap-3 rounded-xl border border-slate-800 bg-[#080d19] p-3"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-18 w-18 shrink-0 rounded-lg bg-slate-900 object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate text-sm font-bold text-slate-100">{item.name}</h3>
                          <p className="text-xs text-slate-400">{item.variantSummary}</p>
                          <p className="mt-1 text-sm font-extrabold text-white">
                            {formatINR(item.unitPrice * item.quantity)}
                          </p>

                          <div className="mt-2.5 flex items-center justify-between">
                            <div className="flex items-center rounded-md border border-slate-800 bg-[#0d1526]">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, -1)}
                                disabled={item.quantity <= 1}
                                aria-label="Decrease quantity"
                                className="flex h-7 w-7 items-center justify-center text-slate-300 hover:text-white disabled:opacity-40"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-7 text-center text-xs font-bold text-white">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, 1)}
                                aria-label="Increase quantity"
                                className="flex h-7 w-7 items-center justify-center text-slate-300 hover:text-white"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.key)}
                              aria-label={`Remove ${item.name}`}
                              className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-rose-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {items.length > 0 && (
                  <div className="border-t border-slate-800 bg-[#080d19] p-5">
                    <div className="space-y-1.5 text-xs text-slate-400">
                      <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span className="font-semibold text-slate-200">{formatINR(subtotal)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Delivery</span>
                        <span className="font-semibold text-slate-200">
                          {deliveryFee === 0 ? "Free" : formatINR(deliveryFee)}
                        </span>
                      </div>
                      <div className="flex justify-between text-emerald-400">
                        <span>Total savings</span>
                        <span className="font-semibold">−{formatINR(savings)}</span>
                      </div>
                      <div className="flex justify-between border-t border-slate-800 pt-2 text-base font-extrabold text-white">
                        <span>Total</span>
                        <span>{formatINR(total)}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setStep("checkout")}
                      className="mt-4 h-11 w-full rounded-full bg-[#ff4d2e] text-sm font-bold text-white transition-colors hover:bg-[#ff6247]"
                    >
                      Proceed to Demo Checkout
                    </button>
                  </div>
                )}
              </>
            )}

            {step === "checkout" && (
              <form onSubmit={handleCheckoutSubmit} className="flex flex-1 flex-col overflow-y-auto p-5">
                <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                  Demo Notice: This storefront is not connected to a real payment gateway. Do not
                  enter real card or banking credentials.
                </div>

                <div className="mt-4 space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Aarav Sharma"
                      className="mt-1 h-10 w-full rounded-lg border border-slate-800 bg-[#080d19] px-3 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="mt-1 h-10 w-full rounded-lg border border-slate-800 bg-[#080d19] px-3 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300">
                      Delivery Address
                    </label>
                    <textarea
                      rows={3}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Flat / Street, City, PIN Code"
                      className="mt-1 w-full rounded-lg border border-slate-800 bg-[#080d19] p-3 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-slate-300">
                      Demo Payment Method
                    </span>
                    <div className="mt-2 grid grid-cols-1 gap-2">
                      {["Cash on Delivery", "UPI Demo", "Card Demo"].map((method) => (
                        <label
                          key={method}
                          className={`flex cursor-pointer items-center justify-between rounded-lg border px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                            paymentMethod === method
                              ? "border-cyan-400 bg-cyan-400/10 text-cyan-300"
                              : "border-slate-800 bg-[#080d19] text-slate-300"
                          }`}
                        >
                          <span>{method}</span>
                          <input
                            type="radio"
                            name="paymentMethod"
                            value={method}
                            checked={paymentMethod === method}
                            onChange={() => setPaymentMethod(method)}
                            className="accent-cyan-400"
                          />
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                {formError && <p className="mt-3 text-xs font-medium text-rose-400">{formError}</p>}

                <div className="mt-auto border-t border-slate-800 pt-4">
                  <div className="mb-3 flex justify-between text-sm font-bold text-white">
                    <span>Demo Order Total</span>
                    <span>{formatINR(total)}</span>
                  </div>
                  <button
                    type="submit"
                    className="h-11 w-full rounded-lg bg-cyan-400 text-sm font-bold text-slate-950 transition-colors hover:bg-cyan-300"
                  >
                    Submit Demo Order
                  </button>
                </div>
              </form>
            )}

            {step === "done" && (
              <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
                <CheckCircle2 className="h-12 w-12 text-cyan-400" />
                <h3 className="mt-4 text-lg font-extrabold text-white">
                  Demo Order Saved
                </h3>
                <p className="mt-2 max-w-xs text-xs leading-relaxed text-slate-400">
                  This is a frontend demonstration. No real payment was charged and no physical
                  order was placed.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-6 h-10 rounded-lg bg-cyan-400 px-6 text-sm font-bold text-slate-950 hover:bg-cyan-300"
                >
                  Continue Browsing
                </button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
