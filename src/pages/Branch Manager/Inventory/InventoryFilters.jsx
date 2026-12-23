import React, { useMemo } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Filter } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const InventoryFilters = ({
  searchTerm,
  onSearch,
  category,
  onCategoryChange,
  products,
  inventoryRows,
  filteredRows,
}) => {
  const totalQuantity = useMemo(
    () => inventoryRows.reduce((sum, row) => sum + (Number(row.quantity) || 0), 0),
    [inventoryRows]
  );

  const filteredQuantity = useMemo(
    () =>
      (filteredRows || inventoryRows).reduce(
        (sum, row) => sum + (Number(row.quantity) || 0),
        0
      ),
    [filteredRows, inventoryRows]
  );

  const categoryTotals = useMemo(() => {
    const map = new Map();
    inventoryRows.forEach((row) => {
      const cat = row.category || "Uncategorized";
      const prev = map.get(cat) || { name: cat, quantity: 0, count: 0 };
      prev.quantity += Number(row.quantity) || 0;
      prev.count += 1;
      map.set(cat, prev);
    });
    return Array.from(map.values()).sort((a, b) => b.quantity - a.quantity);
  }, [inventoryRows]);

  const categoryOptions = useMemo(() => {
    const fromProducts = (products || [])
      .map((p) => (typeof p.category === "object" ? p.category?.name : p.category))
      .filter(Boolean);
    const fromRows = categoryTotals.map((c) => c.name);
    return [...new Set([...fromProducts, ...fromRows])];
  }, [products, categoryTotals]);

  const isFiltered = category !== "all" || Boolean(searchTerm.trim());

  return (
    <Card>
      <CardContent className="p-6 space-y-4">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 items-center">
          <div className="relative">
            <Input
              type="search"
              placeholder="Search by name or SKU..."
              value={searchTerm}
              onChange={onSearch}
            />
          </div>
          <div className="relative">
            <Select value={category} onValueChange={onCategoryChange}>
              <SelectTrigger
                startIcon={<Filter className="h-4 w-4 text-gray-500" />}
                className="w-full"
              >
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categoryOptions.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 border p-3 rounded-md bg-muted/30">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-muted-foreground">
                Total Quantity:
              </span>
              <span className="text-xl font-bold text-green-600">
                {totalQuantity}
              </span>
            </div>
            {isFiltered && (
              <div className="flex items-center gap-2 border-l pl-4">
                <span className="text-sm font-medium text-muted-foreground">
                  {category !== "all" ? `${category}:` : "Matching:"}
                </span>
                <span className="text-xl font-bold text-primary">
                  {filteredQuantity}
                </span>
              </div>
            )}
          </div>
        </div>

        {categoryTotals.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mr-1">
              By Category:
            </span>
            <button
              type="button"
              onClick={() => onCategoryChange("all")}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                category === "all"
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-muted/50 text-foreground border-border hover:bg-muted"
              }`}
            >
              All ({totalQuantity})
            </button>
            {categoryTotals.map((item) => {
              const active = category === item.name;
              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() =>
                    onCategoryChange(active ? "all" : item.name)
                  }
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                    active
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background text-foreground border-border hover:bg-muted"
                  }`}
                >
                  {item.name}:{" "}
                  <span className="font-bold">{item.quantity}</span>
                  <span className="opacity-70 ml-1">
                    ({item.count} {item.count === 1 ? "item" : "items"})
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default InventoryFilters;
