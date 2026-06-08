import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useCart } from "../contexts/CartContext";
import { useWishlist } from "../contexts/WishlistContext";

export default function ProductCard({ product, index = 0 }) {
  const { addToCart } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      style={{ background: "#fff" }}
    >
      {/* ── Image ── */}
      <div style={{ position: "relative", overflow: "hidden", aspectRatio: "1 / 1" }}>
        <motion.img
          src={product.images?.[0] || product.img || product.image}
          alt={product.name}
          whileHover={{ scale: 1.06 }}
          transition={{ duration: 0.45 }}
          style={{
            width: "100%", height: "100%",
            objectFit: "cover", display: "block",
          }}
          onError={e => {
            e.target.src = "https://images.unsplash.com/photo-1490750967868-88df5691cc4a?w=800&q=80";
          }}
        />

        {/* Wishlist heart */}
        <motion.button
          whileTap={{ scale: 1.35 }}
          onClick={e => { e.preventDefault(); e.stopPropagation(); toggleWishlist(product._id || product.id); }}
          style={{
            position: "absolute", top: "10px", right: "10px",
            width: "34px", height: "34px",
            background: "rgba(255,255,255,0.93)",
            border: "none", borderRadius: "50%",
            display: "flex", alignItems: "center",
            justifyContent: "center", cursor: "pointer",
            boxShadow: "0 1px 6px rgba(58,42,42,0.12)",
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24"
            fill={isWishlisted(product._id || product.id) ? "#c9758a" : "none"}
            stroke={isWishlisted(product._id || product.id) ? "#c9758a" : "#3a2a2a"}
            strokeWidth="1.5"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
        </motion.button>

        {/* Out of stock overlay */}
        {product.inStock === false && (
          <div style={{
            position: "absolute", inset: 0,
            background: "rgba(253,250,248,0.75)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <span style={{
              fontSize: "0.65rem", letterSpacing: "3px",
              textTransform: "uppercase", color: "#9a7a7a",
              fontFamily: "'Manrope', sans-serif",
            }}>Out of Stock</span>
          </div>
        )}
      </div>

      {/* ── Info ── */}
      <div style={{ padding: "12px 2px 16px" }}>
        <Link to={`/product/${product._id || product.id}`} style={{ textDecoration: "none" }}>
          <div style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: "0.88rem", color: "#3a2a2a",
            textTransform: "uppercase", letterSpacing: "1px",
            marginBottom: "3px", lineHeight: 1.3,
          }}>{product.name}</div>
        </Link>

        <div style={{
          fontSize: "0.68rem", color: "#9a7a7a",
          letterSpacing: "1.5px", textTransform: "uppercase",
          fontWeight: 300, marginBottom: "7px",
        }}>{product.subtitle || product.category?.name || product.category || ""}</div>

        <div style={{
          fontSize: "0.88rem", color: "#3a2a2a",
          marginBottom: "11px", fontFamily: "'Manrope', sans-serif",
        }}>
          {product.priceFrom && (
            <span style={{ fontSize: "0.7rem", marginRight: "3px" }}>from</span>
          )}
          {typeof product.price === "number"
            ? `₹${product.price.toLocaleString()}`
            : product.price}
        </div>

        {/* Buttons */}
        <div style={{ display: "flex", gap: "8px" }}>
          <Link
            to={`/product/${product._id || product.id}`}
            style={{
              flex: 1, textAlign: "center", textDecoration: "none",
              padding: "8px 6px",
              border: "1px solid #3a2a2a",
              background: "transparent", color: "#3a2a2a",
              fontSize: "0.63rem", letterSpacing: "1.5px",
              textTransform: "uppercase",
              fontFamily: "'Manrope', sans-serif",
              display: "block",
              transition: "background 0.2s, color 0.2s",
            }}
            onMouseEnter={e => { e.currentTarget.style.background="#3a2a2a"; e.currentTarget.style.color="#fff"; }}
            onMouseLeave={e => { e.currentTarget.style.background="transparent"; e.currentTarget.style.color="#3a2a2a"; }}
          >Details</Link>

          <button
            disabled={product.inStock === false}
            onClick={() => addToCart(product, 1)}
            style={{
              flex: 1, padding: "8px 6px",
              border: "1px solid #3a2a2a",
              background: "#3a2a2a", color: "#fff",
              fontSize: "0.63rem", letterSpacing: "1.5px",
              textTransform: "uppercase",
              cursor: product.inStock === false ? "not-allowed" : "pointer",
              fontFamily: "'Manrope', sans-serif",
              opacity: product.inStock === false ? 0.5 : 1,
              transition: "background 0.2s",
            }}
            onMouseEnter={e => { if(product.inStock !== false) e.currentTarget.style.background="#5a3a3a"; }}
            onMouseLeave={e => { e.currentTarget.style.background="#3a2a2a"; }}
          >+ Cart</button>
        </div>
      </div>
    </motion.div>
  );
}
