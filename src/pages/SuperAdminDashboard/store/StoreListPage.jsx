import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import StoreTable from "./StoreTable";
import StoreDetailDrawer from "./StoreDetailDrawer";
import { useToast } from "@/components/ui/use-toast";
import {
  moderateStore,
  updateStore,
  getAllStores,
} from "@/Redux Toolkit/features/store/storeThunks";

export default function StoreListPage() {
  const dispatch = useDispatch();
  const [selectedStore, setSelectedStore] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editForm, setEditForm] = useState({
    id: null,
    brand: "",
    storeType: "",
    description: "",
    taxRate: 18,
    currency: "INR",
    phone: "",
    email: "",
    address: "",
  });
  const { toast } = useToast();

  const handleViewDetails = (store) => {
    setSelectedStore(store);
    setDrawerOpen(true);
  };

  const handleBlockStore = async (storeId) => {
    try {
      const updated = await dispatch(moderateStore({ storeId, status: "BLOCKED" })).unwrap();
      if (selectedStore?.id === storeId) setSelectedStore(updated);
      dispatch(getAllStores());
      toast({
        title: "Store Blocked",
        description: "The store has been successfully blocked.",
      });
    } catch (e) {
      toast({
        title: "Error",
        description: e || "Failed to block store.",
        variant: "destructive",
      });
    }
  };

  const handleActivateStore = async (storeId) => {
    try {
      const updated = await dispatch(moderateStore({ storeId, status: "ACTIVE" })).unwrap();
      if (selectedStore?.id === storeId) setSelectedStore(updated);
      dispatch(getAllStores());
      toast({
        title: "Store Activated",
        description: "The store has been successfully activated.",
      });
    } catch (e) {
      toast({
        title: "Error",
        description: e || "Failed to activate store.",
        variant: "destructive",
      });
    }
  };

  const handleEditStore = (store) => {
    setEditForm({
      id: store.id,
      brand: store.brand || "",
      storeType: store.storeType || "",
      description: store.description || "",
      taxRate: store.taxRate ?? 18,
      currency: store.currency || "INR",
      phone: store.contact?.phone || "",
      email: store.contact?.email || "",
      address: store.contact?.address || "",
    });
    setEditDialogOpen(true);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editForm.id || !editForm.brand.trim()) return;
    setSavingEdit(true);
    try {
      const updated = await dispatch(
        updateStore({
          id: editForm.id,
          storeData: {
            brand: editForm.brand.trim(),
            storeType: editForm.storeType.trim() || null,
            description: editForm.description.trim() || null,
            taxRate: Number(editForm.taxRate) >= 0 ? Number(editForm.taxRate) : 18,
            currency: editForm.currency.trim() || "INR",
            contact: {
              phone: editForm.phone.trim(),
              email: editForm.email.trim(),
              address: editForm.address.trim(),
            },
          },
        })
      ).unwrap();
      if (selectedStore?.id === updated.id) {
        setSelectedStore(updated);
      }
      dispatch(getAllStores());
      setEditDialogOpen(false);
      toast({
        title: "Store Updated",
        description: `${updated.brand} updated successfully.`,
      });
    } catch (err) {
      toast({
        title: "Update Failed",
        description: err || "Failed to update store.",
        variant: "destructive",
      });
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Stores</h2>
          <p className="text-muted-foreground">
            Manage all registered stores and their status
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Stores</CardTitle>
        </CardHeader>
        <CardContent>
          <StoreTable
            onViewDetails={handleViewDetails}
            onBlockStore={handleBlockStore}
            onActivateStore={handleActivateStore}
          />
        </CardContent>
      </Card>

      <StoreDetailDrawer
        store={selectedStore}
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        onBlockStore={handleBlockStore}
        onActivateStore={handleActivateStore}
        onEditStore={handleEditStore}
      />

      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Store</DialogTitle>
            <DialogDescription>
              Update store details and tax configuration.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium">Store Brand</label>
                <Input
                  value={editForm.brand}
                  onChange={(e) => setEditForm({ ...editForm, brand: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium">Store Type</label>
                <Input
                  value={editForm.storeType}
                  onChange={(e) => setEditForm({ ...editForm, storeType: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium">Tax Rate (%)</label>
                <Input
                  type="number"
                  min="0"
                  step="0.1"
                  value={editForm.taxRate}
                  onChange={(e) => setEditForm({ ...editForm, taxRate: e.target.value })}
                />
              </div>
              <div>
                <label className="text-sm font-medium">Currency</label>
                <Input
                  value={editForm.currency}
                  onChange={(e) => setEditForm({ ...editForm, currency: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium">Phone</label>
                <Input
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                />
              </div>
              <div>
                <label className="text-sm font-medium">Email</label>
                <Input
                  type="email"
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Address</label>
              <Input
                value={editForm.address}
                onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Description</label>
              <Textarea
                rows={2}
                value={editForm.description}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={savingEdit}>
                {savingEdit ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
