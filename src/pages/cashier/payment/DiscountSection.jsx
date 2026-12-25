import React from 'react'
import { useDispatch } from 'react-redux';
import { useSelector } from 'react-redux';
import { selectDiscount, setDiscount } from '../../../Redux Toolkit/features/cart/cartSlice';
import { Tag } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Input } from "@/components/ui/input";

const DiscountSection = ({ discountInputRef }) => {

    const dispatch = useDispatch();
  const discount = useSelector(selectDiscount);
  const handleSetDiscount = (e) => {
    const raw = parseFloat(e.target.value);
    let val = Number.isFinite(raw) ? Math.max(0, raw) : 0;
    if (discount.type === "percentage") {
      val = Math.min(100, val);
    }
    dispatch(setDiscount({ ...discount, value: val }));
  };

  return (
     <div className="p-4 border-b">
        <h2 className="text-lg font-semibold mb-3 flex items-center">
          <Tag className="w-5 h-5 mr-2" />
          Discount
        </h2>
        <div className="space-y-3">
          <Input
            ref={discountInputRef}
            type="number"
            min="0"
            max={discount.type === "percentage" ? "100" : undefined}
            placeholder="Discount amount (F2)"
            value={discount.value || ""}
            onChange={handleSetDiscount}
          />
          <div className="flex space-x-2">
            <Button
              variant={discount.type === "percentage" ? "default" : "outline"}
              size="sm"
              className="flex-1"
              onClick={() =>
                dispatch(setDiscount({ ...discount, type: "percentage" }))
              }
            >
              %
            </Button>
            <Button
              variant={discount.type === "fixed" ? "default" : "outline"}
              size="sm"
              className="flex-1"
              onClick={() =>
                dispatch(setDiscount({ ...discount, type: "fixed" }))
              }
            >
              ₹
            </Button>
          </div>
        </div>
      </div>
  )
}

export default DiscountSection