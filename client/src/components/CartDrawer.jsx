import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { useCart } from "../contexts/CartContext";

export default function CartDrawer() {
  const { items, isOpen, setIsOpen, removeFromCart, updateQty, total, count } = useCart();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            style={{
              position: "fixed", inset: 0,
              background: "rgba(58,42,42,0.45)",
              zIndex: 300,
            }}
          />

          {/* Drawer */}
          <motion.aside
            key="drawer"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.32 }}
            style={{
              position: "fixed", top: 0, right: 0, bottom: 0,
              width: "min(420px, 100vw)",
              background: "#fdfaf8",
              zIndex: 301,
              display: "flex", flexDirection: "column",
              boxShadow: "-4px 0 28px rgba(58,42,42,0.14)",
            }}
          >
            {/* Header */}
            <div style={{
              padding: "22px 28px",
              borderBottom: "1px solid #ede0d8",
              display: "flex", alignItems: "center",
              justifyContent: "space-between",
            }}>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "1rem", letterSpacing: "2px", textTransform: "uppercase" }}>
                Your Cart {count > 0 && <span style={{ fontSize: "0.75rem", color: "#9a7a7a" }}>({count})</span>}
              </div>
              <button onClick={() => setIsOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", padding: "4px" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3a2a2a" strokeWidth="1.5">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            {/* Items */}
            <div style={{ flex: 1, overflowY: "auto", padding: "20px 28px" }}>
              {items.length === 0 ? (
                <div style={{ textAlign: "center", marginTop: "72px" }}>
                  <div style={{ fontSize: "3rem", marginBottom: "16px" }}>🌸</div>
                  <p style={{
                    fontSize: "0.72rem", letterSpacing: "2.5px",
                    textTransform: "uppercase", color: "#9a7a7a",
                    fontFamily: "'Manrope', sans-serif",
                  }}>Your cart is empty</p>
                  <button
                    onClick={() => setIsOpen(false)}
                    style={{
                      marginTop: "24px", padding: "10px 24px",
                      border: "1px solid #3a2a2a", background: "transparent",
                      color: "#3a2a2a", fontSize: "0.68rem",
                      letterSpacing: "2px", textTransform: "uppercase",
                      fontFamily: "'Manrope', sans-serif", cursor: "pointer",
                    }}
                  >Browse Flowers</button>
                </div>
              ) : (
                items.map(item => (
                  <div key={item._id} style={{
                    display: "flex", gap: "14px",
                    marginBottom: "20px", paddingBottom: "20px",
                    borderBottom: "1px solid #ede0d8",
                  }}>
                    {/* Image */}
                    <img
                      src={item.images?.[0] || item.img || item.image}
                      alt={item.name}
                      style={{ width: "76px", height: "76px", objectFit: "cover", flexShrink: 0 }}
                    />

                    {/* Details */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{
                        fontFamily: "'Playfair Display', serif",
                        fontSize: "0.85rem", marginBottom: "3px",
                        textTransform: "uppercase", letterSpacing: "0.5px",
                        whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                      }}>{item.name}</div>
                      <div style={{ fontSize: "0.75rem", color: "#9a7a7a", marginBottom: "10px" }}>
                        ₹{item.price.toLocaleString()}
                      </div>

                      {/* Qty controls */}
                      <div style={{ display: "flex", alignItems: "center" }}>
                        <button
                          onClick={() => updateQty(item._id, item.qty - 1)}
                          style={{
                            width: "28px", height: "28px",
                            border: "1px solid #d4a0a8", background: "#fff",
                            cursor: "pointer", fontSize: "14px", lineHeight: 1,
                          }}
                        >−</button>
                        <span style={{
                          width: "36px", height: "28px",
                          borderTop: "1px solid #d4a0a8",
                          borderBottom: "1px solid #d4a0a8",
                          display: "flex", alignItems: "center",
                          justifyContent: "center",
                          fontSize: "0.82rem",
                          fontFamily: "'Manrope', sans-serif",
                        }}>{item.qty}</span>
                        <button
                          onClick={() => updateQty(item._id, item.qty + 1)}
                          style={{
                            width: "28px", height: "28px",
                            border: "1px solid #d4a0a8", background: "#fff",
                            cursor: "pointer", fontSize: "14px", lineHeight: 1,
                          }}
                        >+</button>
                        <span style={{
                          marginLeft: "12px", fontSize: "0.8rem",
                          color: "#3a2a2a", fontWeight: 500,
                        }}>
                          ₹{(item.price * item.qty).toLocaleString()}
                        </span>
                      </div>
                    </div>

                    {/* Remove */}
                    <button
                      onClick={() => removeFromCart(item._id)}
                      style={{
                        background: "none", border: "none",
                        cursor: "pointer", color: "#c8a8a0",
                        alignSelf: "flex-start", padding: "4px",
                        flexShrink: 0,
                      }}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <line x1="18" y1="6" x2="6" y2="18"/>
                        <line x1="6" y1="6" x2="18" y2="18"/>
                      </svg>
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Footer total + checkout */}
            {items.length > 0 && (
              <div style={{
                padding: "20px 28px",
                borderTop: "1px solid #ede0d8",
                background: "#fff",
              }}>
                {/* Subtotal row */}
                <div style={{
                  display: "flex", justifyContent: "space-between",
                  alignItems: "center", marginBottom: "6px",
                  fontSize: "0.75rem", color: "#9a7a7a",
                  fontFamily: "'Manrope', sans-serif",
                  letterSpacing: "1px", textTransform: "uppercase",
                }}>
                  <span>Subtotal</span>
                  <span>₹{total.toLocaleString()}</span>
                </div>
                <div style={{
                  display: "flex", justifyContent: "space-between",
                  alignItems: "center", marginBottom: "18px",
                  fontSize: "0.75rem", color: "#9a7a7a",
                  fontFamily: "'Manrope', sans-serif",
                  letterSpacing: "1px", textTransform: "uppercase",
                }}>
                  <span>Delivery</span>
                  <span style={{ color: "#6a9a6a" }}>
                    {total >= 999 ? "FREE" : "₹99"}
                  </span>
                </div>
                <div style={{
                  display: "flex", justifyContent: "space-between",
                  alignItems: "center", marginBottom: "18px",
                  paddingTop: "12px", borderTop: "1px solid #ede0d8",
                }}>
                  <span style={{
                    fontFamily: "'Playfair Display', serif",
                    fontSize: "1rem", letterSpacing: "1px",
                  }}>Total</span>
                  <span style={{
                    fontFamily: "'Playfair Display', serif",
                    fontSize: "1.1rem", fontWeight: 700,
                  }}>
                    ₹{(total >= 999 ? total : total + 99).toLocaleString()}
                  </span>
                </div>

                {total < 999 && (
                  <div style={{
                    background: "#fce8e0", padding: "10px 14px",
                    marginBottom: "14px", fontSize: "0.7rem",
                    letterSpacing: "1px", color: "#8a5a5a",
                    fontFamily: "'Manrope', sans-serif",
                    textAlign: "center",
                  }}>
                    Add ₹{(999 - total).toLocaleString()} more for free delivery
                  </div>
                )}

                <Link
                  to="/checkout"
                  onClick={() => setIsOpen(false)}
                  style={{
                    display: "block", textAlign: "center",
                    textDecoration: "none",
                    padding: "13px", marginBottom: "10px",
                    background: "#3a2a2a", color: "#fff",
                    fontSize: "0.68rem", letterSpacing: "2.5px",
                    textTransform: "uppercase",
                    fontFamily: "'Manrope', sans-serif",
                    transition: "background 0.2s",
                  }}
                  onMouseEnter={e => e.currentTarget.style.background="#5a3a3a"}
                  onMouseLeave={e => e.currentTarget.style.background="#3a2a2a"}
                >Place Order</Link>

                <button
                  onClick={() => setIsOpen(false)}
                  style={{
                    display: "block", width: "100%",
                    padding: "12px", background: "transparent",
                    border: "1px solid #3a2a2a", color: "#3a2a2a",
                    fontSize: "0.68rem", letterSpacing: "2px",
                    textTransform: "uppercase", cursor: "pointer",
                    fontFamily: "'Manrope', sans-serif",
                  }}
                >Continue Shopping</button>

                <p style={{
                  textAlign: "center", marginTop: "12px",
                  fontSize: "0.62rem", letterSpacing: "1.5px",
                  textTransform: "uppercase", color: "#c8a8a0",
                  fontFamily: "'Manrope', sans-serif",
                }}>🔒 100% Secure Checkout</p>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
