import React from 'react';
import {
  Clock,
  CheckCircle2,
  Flame,
  PackageCheck,
  ShoppingBag,
  Truck,
  CheckCheck,
  XCircle,
} from 'lucide-react';

interface StatusBadgeProps {
  status: number | 'cancelled';
  size?: 'sm' | 'md' | 'lg';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-xs font-semibold px-2.5 py-1 gap-1.5',
    lg: 'text-sm font-semibold px-3.5 py-1.5 gap-2',
  }[size];

  switch (status) {
    case 0:
      return (
        <span className={`inline-flex items-center rounded-full bg-amber-50 text-amber-800 border border-amber-200 ${sizeClasses}`}>
          <Clock className="w-3.5 h-3.5 text-amber-600" />
          Order Placed
        </span>
      );
    case 1:
      return (
        <span className={`inline-flex items-center rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 ${sizeClasses}`}>
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          Order Confirmed
        </span>
      );
    case 2:
      return (
        <span className={`inline-flex items-center rounded-full bg-purple-50 text-purple-800 border border-purple-200 ${sizeClasses}`}>
          <Flame className="w-3.5 h-3.5 text-purple-600" />
          Kitchen Preparing
        </span>
      );
    case 3:
      return (
        <span className={`inline-flex items-center rounded-full bg-blue-50 text-blue-800 border border-blue-200 ${sizeClasses}`}>
          <PackageCheck className="w-3.5 h-3.5 text-blue-600" />
          Ready for Pickup
        </span>
      );
    case 4:
      return (
        <span className={`inline-flex items-center rounded-full bg-cyan-50 text-cyan-800 border border-cyan-200 ${sizeClasses}`}>
          <ShoppingBag className="w-3.5 h-3.5 text-cyan-600" />
          Picked Up
        </span>
      );
    case 5:
      return (
        <span className={`inline-flex items-center rounded-full bg-orange-50 text-orange-800 border border-orange-200 ${sizeClasses}`}>
          <Truck className="w-3.5 h-3.5 text-orange-600" />
          Out for Delivery
        </span>
      );
    case 6:
      return (
        <span className={`inline-flex items-center rounded-full bg-green-50 text-green-800 border border-green-200 ${sizeClasses}`}>
          <CheckCheck className="w-3.5 h-3.5 text-green-600" />
          Delivered
        </span>
      );
    case 'cancelled':
      return (
        <span className={`inline-flex items-center rounded-full bg-red-50 text-red-800 border border-red-200 ${sizeClasses}`}>
          <XCircle className="w-3.5 h-3.5 text-red-600" />
          Cancelled
        </span>
      );
    default:
      return (
        <span className={`inline-flex items-center rounded-full bg-gray-50 text-gray-700 border border-gray-200 ${sizeClasses}`}>
          Status #{status}
        </span>
      );
  }
};
