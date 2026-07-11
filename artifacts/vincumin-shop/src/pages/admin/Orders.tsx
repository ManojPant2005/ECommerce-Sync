import { useState } from "react";
import { useListOrders, useUpdateOrderStatus, getListOrdersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { formatPrice } from "@/lib/utils";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";

export function AdminOrders() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  
  const { data, isLoading } = useListOrders(
    { status: statusFilter === "all" ? undefined : statusFilter, limit: 50 }
  );

  const updateStatusMutation = useUpdateOrderStatus({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListOrdersQueryKey() });
        toast({ title: "Order status updated" });
      }
    }
  });

  const handleStatusChange = (orderId: number, newStatus: string) => {
    updateStatusMutation.mutate({ 
      id: orderId, 
      data: { orderStatus: newStatus } 
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Pending Review": return "bg-yellow-500/10 text-yellow-600 border-transparent hover:bg-yellow-500/20";
      case "Processing": return "bg-blue-500/10 text-blue-600 border-transparent hover:bg-blue-500/20";
      case "Shipped": 
      case "Out for Delivery": return "bg-primary/10 text-primary border-transparent hover:bg-primary/20";
      case "Delivered": return "bg-green-500/10 text-green-600 border-transparent hover:bg-green-500/20";
      case "Cancelled": return "bg-destructive/10 text-destructive border-transparent hover:bg-destructive/20";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Orders</h1>
        
        <div className="flex items-center gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px] bg-card">
              <SelectValue placeholder="Filter by Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Orders</SelectItem>
              <SelectItem value="Pending Review">Pending</SelectItem>
              <SelectItem value="Processing">Processing</SelectItem>
              <SelectItem value="Shipped">Shipped</SelectItem>
              <SelectItem value="Delivered">Delivered</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="bg-card rounded-md border shadow-sm">
        {isLoading ? (
          <div className="p-8 space-y-4">
            {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-12 w-full" />)}
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order #</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.orders?.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-mono">{order.orderNumber}</TableCell>
                  <TableCell>{new Date(order.orderDate).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{order.deliveryName}</div>
                      <div className="text-xs text-muted-foreground">{order.user?.email || order.deliveryEmail}</div>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">{formatPrice(order.totalAmount)}</TableCell>
                  <TableCell>
                    <Select 
                      defaultValue={order.orderStatus} 
                      onValueChange={(val) => handleStatusChange(order.id, val)}
                    >
                      <SelectTrigger className={`w-[140px] h-8 text-xs ${getStatusColor(order.orderStatus)}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Pending Review">Pending Review</SelectItem>
                        <SelectItem value="Processing">Processing</SelectItem>
                        <SelectItem value="Shipped">Shipped</SelectItem>
                        <SelectItem value="Out for Delivery">Out for Delivery</SelectItem>
                        <SelectItem value="Delivered">Delivered</SelectItem>
                        <SelectItem value="Cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="text-right">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>Order Details: {order.orderNumber}</DialogTitle>
                        </DialogHeader>
                        <div className="grid grid-cols-2 gap-8 py-4">
                          <div>
                            <h4 className="font-semibold mb-2">Shipping Information</h4>
                            <div className="text-sm space-y-1">
                              <p>{order.deliveryName}</p>
                              <p>{order.deliveryAddress}</p>
                              <p>{order.deliveryCity}, {order.deliveryState} {order.deliveryPincode}</p>
                              <p className="mt-2 text-muted-foreground">{order.deliveryEmail}</p>
                              <p className="text-muted-foreground">{order.deliveryPhone}</p>
                            </div>
                          </div>
                          <div>
                            <h4 className="font-semibold mb-2">Payment</h4>
                            <div className="text-sm space-y-1">
                              <p>Method: {order.paymentMethod}</p>
                              <p>Status: <Badge variant="outline">{order.paymentStatus}</Badge></p>
                            </div>
                          </div>
                        </div>
                        
                        <div className="border-t pt-4">
                          <h4 className="font-semibold mb-3">Items</h4>
                          <div className="space-y-3 max-h-48 overflow-y-auto">
                            {order.items.map(item => (
                              <div key={item.id} className="flex justify-between text-sm">
                                <span>{item.quantity}x {item.productName}</span>
                                <span>{formatPrice(item.lineTotal)}</span>
                              </div>
                            ))}
                          </div>
                          <div className="border-t mt-4 pt-3 text-sm space-y-1 text-right">
                            <div className="text-muted-foreground">Subtotal: {formatPrice(order.subTotal)}</div>
                            <div className="text-muted-foreground">Shipping: {formatPrice(order.deliveryCharges || 0)}</div>
                            <div className="font-bold text-base mt-2">Total: {formatPrice(order.totalAmount)}</div>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </TableCell>
                </TableRow>
              ))}
              {data?.orders?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                    No orders found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
