import React, { useEffect, useState } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatTHB } from '../data/seedData';
import { ProductImage } from './ProductImage';

export const ProductModal: React.FC = () => {
  const { selectedProduct, setSelectedProduct, addToCart, setCartOpen, proceedToCheckout } =
    useStore();
  const [size, setSize] = useState<number>(40);
  const [quantity, setQuantity] = useState<number>(1);

  useEffect(() => {
    if (selectedProduct) {
      setSize(selectedProduct.sizes[Math.min(2, selectedProduct.sizes.length - 1)] ?? 40);
      setQuantity(1);
    }
  }, [selectedProduct]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProduct(null);
    };
    if (selectedProduct) {
      window.addEventListener('keydown', onKeyDown);
      return () => window.removeEventListener('keydown', onKeyDown);
    }
  }, [selectedProduct, setSelectedProduct]);

  if (!selectedProduct) return null;

  const isOutOfStock = selectedProduct.stock <= 0;

  const handleAdd = () => {
    const ok = addToCart(selectedProduct.id, size, quantity);
    if (ok) {
      setSelectedProduct(null);
      setCartOpen(true);
    }
  };

  const handleBuyNow = () => {
    const ok = addToCart(selectedProduct.id, size, quantity);
    if (ok) {
      setSelectedProduct(null);
      proceedToCheckout();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={() => setSelectedProduct(null)}
    >
      <div
        className="animate-fade-up relative grid max-h-[90vh] w-full max-w-4xl grid-cols-1 overflow-y-auto bg-white shadow-2xl md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="pdp-title"
      >
        <button
          type="button"
          onClick={() => setSelectedProduct(null)}
          className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center bg-white/90 text-zinc-700 transition-colors hover:bg-zinc-900 hover:text-white cursor-pointer"
          aria-label="ปิดรายละเอียดสินค้า"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left: Product Image */}
        <div className="aspect-[4/3] w-full overflow-hidden bg-[#F4F4F5] md:aspect-auto md:min-h-[500px]">
          <ProductImage
            src={selectedProduct.image}
            alt={selectedProduct.name}
            objectPosition={selectedProduct.imagePosition}
            className="h-full w-full"
          />
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="flex flex-col justify-between p-6 md:p-9">
          <div>
            <div className="flex items-center gap-2 text-xs text-zinc-500">
              <span>{selectedProduct.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{selectedProduct.sku}</span>
              {selectedProduct.tag && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-zinc-900 font-medium">{selectedProduct.tag}</span>
                </>
              )}
            </div>

            <h2
              id="pdp-title"
              className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#09090B]"
            >
              {selectedProduct.name}
            </h2>
            <p className="mt-1 text-sm text-zinc-500">{selectedProduct.subtitle}</p>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="tabular-nums text-2xl font-semibold text-[#09090B]">
                {formatTHB(selectedProduct.price)}
              </span>
              {selectedProduct.compareAtPrice &&
                selectedProduct.compareAtPrice > selectedProduct.price && (
                  <span className="tabular-nums text-sm text-zinc-400 line-through">
                    {formatTHB(selectedProduct.compareAtPrice)}
                  </span>
                )}
            </div>

            <p className="mt-5 text-sm leading-relaxed text-zinc-600">
              {selectedProduct.description}
            </p>

            <div className="mt-5 border-t border-zinc-100 pt-4 text-xs text-zinc-500 space-y-1.5">
              <div className="flex justify-between">
                <span>สี</span>
                <span className="font-medium text-zinc-800">{selectedProduct.colorway}</span>
              </div>
              <div className="flex justify-between">
                <span>วัสดุ</span>
                <span className="font-medium text-zinc-800">{selectedProduct.material}</span>
              </div>
              <div className="flex justify-between">
                <span>สถานะสต็อก</span>
                <span
                  className={`tabular-nums font-medium ${
                    isOutOfStock
                      ? 'text-red-700'
                      : selectedProduct.stock <= 6
                        ? 'text-amber-700'
                        : 'text-emerald-700'
                  }`}
                >
                  {isOutOfStock
                    ? 'สินค้าหมด'
                    : `พร้อมส่ง ${selectedProduct.stock} คู่`}
                </span>
              </div>
            </div>

            {/* Size selector */}
            <div className="mt-6">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-zinc-900">เลือกไซส์ (EU)</span>
                <span className="text-zinc-500">เลือกอยู่: EU {size}</span>
              </div>
              <div className="mt-2.5 grid grid-cols-4 gap-2 sm:grid-cols-7 md:grid-cols-4">
                {selectedProduct.sizes.map((s) => {
                  const active = s === size;
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSize(s)}
                      className={`h-10 border text-xs font-medium tabular-nums cursor-pointer transition-colors ${
                        active
                          ? 'border-[#09090B] bg-[#09090B] text-white'
                          : 'border-zinc-200 bg-white text-zinc-800 hover:border-zinc-900'
                      }`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity stepper */}
            <div className="mt-5 flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-900">จำนวน</span>
              <div className="inline-flex items-center border border-zinc-200">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="inline-flex h-10 w-10 items-center justify-center text-zinc-600 hover:bg-zinc-50 cursor-pointer disabled:opacity-40"
                  disabled={quantity <= 1 || isOutOfStock}
                  aria-label="ลดจำนวน"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-10 text-center text-sm font-medium tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(selectedProduct.stock, q + 1))}
                  className="inline-flex h-10 w-10 items-center justify-center text-zinc-600 hover:bg-zinc-50 cursor-pointer disabled:opacity-40"
                  disabled={quantity >= selectedProduct.stock || isOutOfStock}
                  aria-label="เพิ่มจำนวน"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          <div className="mt-7 flex flex-col gap-2.5">
            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleAdd}
              className="h-11 w-full bg-[#09090B] text-sm font-medium text-white transition-colors hover:bg-zinc-800 cursor-pointer disabled:cursor-not-allowed disabled:bg-zinc-300"
            >
              {isOutOfStock ? 'สินค้าหมดชั่วคราว' : 'เพิ่มลงตะกร้าสินค้า'}
            </button>
            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleBuyNow}
              className="h-11 w-full border border-zinc-900 bg-white text-sm font-medium text-[#09090B] transition-colors hover:bg-zinc-50 cursor-pointer disabled:cursor-not-allowed disabled:border-zinc-200 disabled:text-zinc-400"
            >
              ซื้อทันที (ต้องสมัครสมาชิกก่อนชำระเงิน)
            </button>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-zinc-500">
              <Check className="h-3.5 w-3.5 text-zinc-700 shrink-0" />
              <span>ส่งฟรีเมื่อสั่งซื้อครบ ฿4,000 · เปลี่ยนไซส์ได้ภายใน 14 วัน</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
