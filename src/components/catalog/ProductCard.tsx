import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useBasketStore } from '@/store/basket';
import { useUiStore } from '@/store/ui';
import type { Product } from '@/types/product';
import { formatCurrency } from '@/utils/format';
import { baseNameOf, prettyThaiText } from '@/utils/text';

interface ProductCardProps {
  /** สินค้าตระกูลเดียวกัน (ต่างขนาด/รุ่น) — ตัวแรกคือค่าเริ่มต้น */
  variants: Product[];
}

/**
 * รายการสินค้าแบบ "ข้อความเรียงกัน" — 1 สินค้า = 1 บรรทัด
 * (ไม่มีรูป ไม่มีการ์ด) สินค้าตระกูลเดียวกันยังรวมเป็นบรรทัดเดียวและเลือกขนาดได้
 */
export function ProductCard({ variants }: ProductCardProps) {
  const addItem = useBasketStore((state) => state.addItem);
  const showToast = useUiStore((state) => state.showToast);
  const [selectedId, setSelectedId] = useState(variants[0]?.id ?? '');
  const [qty, setQty] = useState(1);

  const product = variants.find((v) => v.id === selectedId) ?? variants[0];
  if (!product) return null;

  const hasChoices = variants.length > 1;
  const onRequest = product.price <= 0;
  const baseName = baseNameOf(product.name, product.size);
  const quantity = Number.isFinite(qty) && qty > 0 ? Math.floor(qty) : 1;

  const optionLabel = (v: Product) => {
    const bits = [v.size, v.model, v.brand].map((x) => prettyThaiText(x)).filter(Boolean);
    if (bits.length) return bits.join(' · ');
    const tail = prettyThaiText(v.name)
      .replace(baseName, '')
      .replace(/^[\s/]+/u, '')
      .trim();
    return tail || prettyThaiText(v.name);
  };

  const handleAdd = () => {
    addItem(product, quantity);
    showToast('เพิ่ม "' + prettyThaiText(product.name) + '" จำนวน ' + quantity + ' ' + product.unit + ' ลงตะกร้าแล้ว');
    setQty(1);
  };

  const metaBits = [product.size, product.model, product.brand]
    .map((x) => prettyThaiText(x))
    .filter(Boolean);

  return (
    <article className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:gap-3">
      <span className="w-12 shrink-0 text-xs tabular-nums text-slate-400">
        {String(product.seq).padStart(3, '0')}
      </span>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold leading-relaxed break-words text-slate-900 dark:text-slate-100">
          {baseName}
        </p>
        {!hasChoices && metaBits.length > 0 && (
          <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {metaBits.join(' · ')}
          </p>
        )}
        {product.note && (
          <p className="mt-0.5 text-xs italic text-accent-hover">{prettyThaiText(product.note)}</p>
        )}
      </div>

      {hasChoices && (
        <label className="shrink-0 sm:w-64">
          <span className="sr-only">เลือกขนาด / รุ่น</span>
          <select
            value={selectedId}
            onChange={(event) => setSelectedId(event.target.value)}
            className="w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 focus:border-royal focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
          >
            {variants.map((v) => (
              <option key={v.id} value={v.id}>
                {optionLabel(v)}
                {v.price > 0 ? ` — ฿${formatCurrency(v.price)}` : ' — สอบถาม'}
              </option>
            ))}
          </select>
        </label>
      )}

      <div className="flex shrink-0 items-center gap-3 tabular-nums">
        <span className="w-14 text-right text-xs text-slate-400">{prettyThaiText(product.unit)}</span>
        <span className="w-24 text-right text-sm font-bold text-royal dark:text-blue-300">
          {onRequest ? 'สอบถาม' : `฿${formatCurrency(product.price)}`}
        </span>

        <label className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
          <span className="sr-only">จำนวน</span>
          <input
            type="number"
            min={1}
            step={1}
            value={qty}
            onChange={(event) => setQty(Number(event.target.value))}
            onFocus={(event) => event.currentTarget.select()}
            aria-label={'จำนวน ' + prettyThaiText(product.name)}
            className="w-16 rounded-md border border-slate-300 bg-white px-2 py-1 text-right text-sm text-slate-900 focus:border-royal focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
          />
        </label>

        <Button
          type="button"
          size="sm"
          variant={onRequest ? 'outline' : 'default'}
          onClick={handleAdd}
          className="gap-1"
        >
          <Plus className="h-4 w-4" />
          เพิ่ม
        </Button>
      </div>
    </article>
  );
}
