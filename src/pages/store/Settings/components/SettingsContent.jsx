import React from "react";
import { useSelector } from "react-redux";
import StoreSettings from "./StoreSettings";
import NotificationSettings from "./NotificationSettings";
import SecuritySettings from "./SecuritySettings";
import PaymentSettings from "./PaymentSettings";
import { Save } from "lucide-react";
import { Button } from "../../../../components/ui/button";
import { toast } from "@/components/ui/use-toast";

const SettingsContent = ({
  storeSettings,
  notificationSettings,
  securitySettings,
  paymentSettings,
  onStoreSettingsChange,
  onNotificationSettingsChange,
  onSecuritySettingsChange,
  onPaymentSettingsChange,
}) => {
  const { userProfile } = useSelector((state) => state.user);
  const isStoreAdmin = userProfile?.role === "ROLE_STORE_ADMIN";

  const onSave = () => {
    if (!isStoreAdmin) {
      toast({
        title: "Read-only Access",
        description: "Only Store Admin can save store settings.",
        variant: "destructive",
      });
      return;
    }
    toast({
      title: "Settings Saved",
      description: "Notification, security, and payment preferences saved locally.",
    });
  };
  return (
    <div className="space-y-6">
      <StoreSettings
        settings={storeSettings}
        onChange={onStoreSettingsChange}
      />

      <NotificationSettings
        settings={notificationSettings}
        onChange={onNotificationSettingsChange}
      />

      <SecuritySettings
        settings={securitySettings}
        onChange={onSecuritySettingsChange}
      />

      <PaymentSettings
        settings={paymentSettings}
        onChange={onPaymentSettingsChange}
      />

      {isStoreAdmin && (
        <Button className="" variant={"outline"} onClick={onSave}>
          <Save className="mr-2 h-4 w-4" /> Save All Settings
        </Button>
      )}
    </div>
  );
};

export default SettingsContent;
