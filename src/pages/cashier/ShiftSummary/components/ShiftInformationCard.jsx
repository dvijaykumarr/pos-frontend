import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { formatDateTime } from '../../../../utils/formateDate';

const formatDuration = (start, end) => {
  if (!start) return 'N/A';
  const startMs = new Date(start).getTime();
  const endMs = end ? new Date(end).getTime() : Date.now();
  if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs < startMs) return 'N/A';
  const totalMinutes = Math.floor((endMs - startMs) / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}h ${minutes}m`;
};

const ShiftInformationCard = ({ shiftData }) => {
  

  return (
    <Card>
      <CardContent className="p-6">
        <h2 className="text-xl font-semibold mb-4">Shift Information</h2>
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Cashier:</span>
            <span className="font-medium">{shiftData.cashier?.fullName || "Cashier"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Shift Start:</span>
            <span>{formatDateTime(shiftData.shiftStart)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Shift End:</span>
            <span>{shiftData.shiftEnd ? formatDateTime(shiftData.shiftEnd) : "Ongoing"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Duration:</span>
            <span>{formatDuration(shiftData.shiftStart, shiftData.shiftEnd)}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ShiftInformationCard; 