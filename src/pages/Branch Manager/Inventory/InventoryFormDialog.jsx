import React, { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Check, Search, X } from "lucide-react";
import { useSelector } from "react-redux";

const InventoryFormDialog = ({
  open,
  onOpenChange,
  selectedProductId,
  setSelectedProductId,
  quantity,
  setQuantity,
  onSubmit,
  mode = "add",
}) => {
  const products = useSelector((state) => state.product.products) || [];
  const isEdit = mode === "edit";
  const [productQuery, setProductQuery] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const selectedProduct = products.find(
    (p) => String(p.id) === String(selectedProductId)
  );

  useEffect(() => {
    if (!open) {
      setProductQuery("");
      setDropdownOpen(false);
    }
  }, [open]);

  const filteredProducts = useMemo(() => {
    const q = productQuery.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) =>
      [p.name, p.sku, p.brand]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(q))
    );
  }, [products, productQuery]);

  const handleSelectProduct = (product) => {
    setSelectedProductId(product.id);
    setProductQuery(`${product.name} (${product.sku})`);
    setDropdownOpen(false);
  };

  const handleClearProduct = () => {
    setSelectedProductId("");
    setProductQuery("");
    setDropdownOpen(true);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit Inventory" : "Add Inventory"}
          </DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-start gap-4">
            <label htmlFor="product" className="text-right pt-2">
              Product
            </label>
            {isEdit ? (
              <Input
                id="product"
                value={selectedProduct?.name || ""}
                disabled
                className="col-span-3"
              />
            ) : (
              <div className="col-span-3 relative">
                <div className="relative">
                  <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <Input
                    id="product"
                    type="text"
                    value={productQuery}
                    onFocus={() => setDropdownOpen(true)}
                    onChange={(e) => {
                      setProductQuery(e.target.value);
                      if (selectedProductId) setSelectedProductId("");
                      setDropdownOpen(true);
                    }}
                    placeholder="Search by product name or SKU..."
                    className="pl-9 pr-8"
                    autoComplete="off"
                  />
                  {(productQuery || selectedProductId) && (
                    <button
                      type="button"
                      onClick={handleClearProduct}
                      aria-label="Clear selected product"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {dropdownOpen && (
                  <div className="mt-1.5 max-h-48 overflow-y-auto rounded-md border bg-popover text-popover-foreground shadow-md">
                    {filteredProducts.length > 0 ? (
                      filteredProducts.map((product) => {
                        const isSelected =
                          String(product.id) === String(selectedProductId);
                        return (
                          <button
                            key={product.id}
                            type="button"
                            onClick={() => handleSelectProduct(product)}
                            className={`w-full text-left px-3 py-2 text-sm flex items-center justify-between hover:bg-accent hover:text-accent-foreground transition-colors ${
                              isSelected ? "bg-accent/60 font-medium" : ""
                            }`}
                          >
                            <div className="min-w-0 pr-2">
                              <div className="truncate">{product.name}</div>
                              <div className="text-xs text-muted-foreground truncate">
                                SKU: {product.sku}
                                {product.category?.name
                                  ? ` · ${product.category.name}`
                                  : ""}
                              </div>
                            </div>
                            {isSelected && (
                              <Check className="h-4 w-4 text-primary flex-shrink-0" />
                            )}
                          </button>
                        );
                      })
                    ) : (
                      <div className="px-3 py-3 text-sm text-muted-foreground text-center">
                        No matching products found
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <label htmlFor="quantity" className="text-right">
              Quantity
            </label>
            <Input
              id="quantity"
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="col-span-3"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={onSubmit}
            disabled={!isEdit && (!selectedProductId || Number(quantity) < 1)}
          >
            {isEdit ? "Update Inventory" : "Add Inventory"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default InventoryFormDialog;
