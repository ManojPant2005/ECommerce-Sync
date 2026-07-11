import { useState, useEffect } from "react";
import { useLocation, useSearch } from "wouter";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTrackOrder } from "@workspace/api-client-react";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, Truck, CheckCircle2, Clock } from "lucide-react";
import { formatPrice } from "@/lib/utils";

const trackSchema = z.object({
  orderNumber: z.string().min(1, "Order number is required"),
  email: z.string().email("Please enter a valid email address"),
});

type TrackFormValues = z.infer<typeof trackSchema>;

export function TrackOrder() {
  const searchString = useSearch();
  const searchParams = new URLSearchParams(searchString);
  const initialOrderNumber = searchParams.get("number") || "";
  const initialEmail = searchParams.get("email") || "";

  const [searchParams_state, setSearchParams] = useState<{orderNumber: string, email: string} | null>(
    initialOrderNumber && initialEmail ? { orderNumber: initialOrderNumber, email: initialEmail } : null
  );

  const form = useForm<TrackFormValues>({
    resolver: zodResolver(trackSchema),
    defaultValues: {
      orderNumber: initialOrderNumber,
      email: initialEmail,
    },
  });

  const { data: order, isLoading, error, refetch } = useTrackOrder(
    searchParams_state || { orderNumber: "", email: "" },
    { query: { enabled: !!searchParams_state, retry: false } }
  );

  useEffect(() => {
    if (searchParams_state) {
      refetch();
    }
  }, [searchParams_state, refetch]);

  const onSubmit = (data: TrackFormValues) => {
    setSearchParams(data);
  };

  const getStatusIcon = (status: string) => {
    switch(status) {
      case "Pending Review": return <Clock className="h-6 w-6 text-yellow-500" />;
      case "Processing": return <Package className="h-6 w-6 text-blue-500" />;
      case "Shipped": 
      case "Out for Delivery": return <Truck className="h-6 w-6 text-primary" />;
      case "Delivered": return <CheckCircle2 className="h-6 w-6 text-green-500" />;
      default: return <Package className="h-6 w-6 text-muted-foreground" />;
    }
  };

  return (
    <div className="container mx-auto px-4 py-16 max-w-4xl">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-serif font-bold text-foreground mb-4">Track Your Order</h1>
        <p className="text-muted-foreground text-lg">
          Enter your order number and email address to check the status.
        </p>
      </div>

      <Card className="mb-12 shadow-sm max-w-xl mx-auto border-border">
        <CardContent className="p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="orderNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Order Number</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. ORD-12345" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email Address</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="Email used for the order" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full mt-2" disabled={isLoading}>
                {isLoading ? "Tracking..." : "Track Order"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {error && !isLoading && (
        <div className="text-center p-8 bg-destructive/10 text-destructive rounded-lg border border-destructive/20 max-w-xl mx-auto">
          <p className="font-medium">We couldn't find an order matching those details.</p>
          <p className="text-sm mt-2 opacity-80">Please check the order number and email address and try again.</p>
        </div>
      )}

      {order && !isLoading && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <Card>
            <CardHeader className="bg-muted/30 border-b border-border">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <CardTitle className="font-serif text-xl mb-1">Order {order.orderNumber}</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Placed on {new Date(order.orderDate).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-3 bg-background px-4 py-2 rounded-full border border-border shadow-sm w-fit">
                  {getStatusIcon(order.orderStatus)}
                  <span className="font-medium">{order.orderStatus}</span>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid md:grid-cols-2 gap-8 mb-8">
                <div>
                  <h3 className="font-semibold mb-3 text-sm text-muted-foreground uppercase tracking-wider">Delivery Details</h3>
                  <p className="font-medium">{order.deliveryName}</p>
                  <p className="text-muted-foreground">{order.deliveryAddress}</p>
                  <p className="text-muted-foreground">{order.deliveryCity}, {order.deliveryState} {order.deliveryPincode}</p>
                  {order.expectedDeliveryDate && (
                    <p className="mt-3 text-sm font-medium text-primary">
                      Expected delivery: {new Date(order.expectedDeliveryDate).toLocaleDateString()}
                    </p>
                  )}
                </div>
                <div>
                  <h3 className="font-semibold mb-3 text-sm text-muted-foreground uppercase tracking-wider">Order Summary</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal:</span>
                      <span>{formatPrice(order.subTotal)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Shipping:</span>
                      <span>{order.deliveryCharges ? formatPrice(order.deliveryCharges) : 'Free'}</span>
                    </div>
                    <div className="flex justify-between font-bold pt-2 border-t">
                      <span>Total:</span>
                      <span>{formatPrice(order.totalAmount)}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-4 text-sm text-muted-foreground uppercase tracking-wider">Items</h3>
                <div className="space-y-4">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex gap-4 p-4 border border-border rounded-lg bg-card/50">
                      <div className="h-16 w-16 bg-muted rounded overflow-hidden shrink-0">
                        {item.productImage ? (
                          <img src={item.productImage} alt={item.productName} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-muted text-muted-foreground text-xs">No img</div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <p className="font-medium line-clamp-1">{item.productName}</p>
                        <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                      </div>
                      <div className="font-medium shrink-0 flex items-center">
                        {formatPrice(item.lineTotal)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
