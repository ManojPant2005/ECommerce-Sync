import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useGetCart, useCreateOrder, getGetCartQueryKey } from "@workspace/api-client-react";
import { useLocation, Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { formatPrice } from "@/lib/utils";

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
import { Separator } from "@/components/ui/separator";
import { CreditCard, Truck, AlertCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const checkoutSchema = z.object({
  deliveryName: z.string().min(2, "Name is required"),
  deliveryEmail: z.string().email("Invalid email address"),
  deliveryPhone: z.string().min(10, "Valid phone number required"),
  deliveryAddress: z.string().min(5, "Address is required"),
  deliveryCity: z.string().min(2, "City is required"),
  deliveryState: z.string().min(2, "State is required"),
  deliveryPincode: z.string().min(4, "Valid zip/pin code required"),
  paymentMethod: z.enum(["Credit Card", "Cash on Delivery", "PayPal"]),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export function Checkout() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { data: cart, isLoading: isCartLoading } = useGetCart();
  const [orderError, setOrderError] = useState<string | null>(null);

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      deliveryName: user ? `${user.firstName} ${user.lastName}` : "",
      deliveryEmail: user?.email || "",
      deliveryPhone: user?.phoneNumber || "",
      deliveryAddress: user?.addressLine1 || "",
      deliveryCity: user?.city || "",
      deliveryState: user?.state || "",
      deliveryPincode: user?.pincode || "",
      paymentMethod: "Credit Card",
    },
  });

  const createOrderMutation = useCreateOrder({
    mutation: {
      onSuccess: (order) => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        // Assume API cleared cart or created order from it.
        setLocation(`/orders/track?number=${order.orderNumber}&email=${encodeURIComponent(order.deliveryEmail || '')}`);
      },
      onError: (error: any) => {
        setOrderError(error?.response?.data?.error || "Failed to process your order. Please try again.");
      }
    }
  });

  const onSubmit = (data: CheckoutFormValues) => {
    setOrderError(null);
    createOrderMutation.mutate({ 
      data: {
        ...data,
        paymentId: data.paymentMethod === "Credit Card" ? "mock-pi-" + Math.random().toString(36).substr(2, 9) : null
      } 
    });
  };

  if (isCartLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <Skeleton className="h-10 w-48 mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Skeleton className="lg:col-span-2 h-[600px]" />
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-24 text-center max-w-lg">
        <h1 className="text-3xl font-serif font-bold mb-4">Your Cart is Empty</h1>
        <p className="text-muted-foreground mb-8">You need to add products to your cart before checking out.</p>
        <Button asChild size="lg"><Link href="/shop">Go to Shop</Link></Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl pb-24">
      <h1 className="text-3xl font-serif font-bold mb-8 text-foreground">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Checkout Form */}
        <div className="lg:col-span-2 space-y-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              
              {orderError && (
                <div className="p-4 bg-destructive/10 text-destructive border border-destructive/20 rounded-md flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 mt-0.5" />
                  <p>{orderError}</p>
                </div>
              )}

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 font-serif text-xl">
                    <Truck className="h-5 w-5 text-primary" /> Delivery Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="deliveryName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name</FormLabel>
                          <FormControl><Input {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="deliveryEmail"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email Address</FormLabel>
                          <FormControl><Input type="email" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="deliveryPhone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone Number</FormLabel>
                          <FormControl><Input {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <Separator className="my-4" />
                  
                  <FormField
                    control={form.control}
                    name="deliveryAddress"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Street Address</FormLabel>
                        <FormControl><Input {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="deliveryCity"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>City</FormLabel>
                          <FormControl><Input {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="deliveryState"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>State / Province</FormLabel>
                          <FormControl><Input {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="deliveryPincode"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>ZIP / Postal Code</FormLabel>
                          <FormControl><Input {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 font-serif text-xl">
                    <CreditCard className="h-5 w-5 text-primary" /> Payment Method
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <FormField
                    control={form.control}
                    name="paymentMethod"
                    render={({ field }) => (
                      <FormItem className="space-y-3">
                        <FormControl>
                          <div className="flex flex-col gap-3">
                            {["Credit Card", "PayPal", "Cash on Delivery"].map((method) => (
                              <label key={method} className={`flex items-center gap-3 p-4 border rounded-md cursor-pointer transition-colors ${field.value === method ? 'bg-primary/5 border-primary/50' : 'hover:bg-muted/50 border-input'}`}>
                                <input 
                                  type="radio" 
                                  name={field.name}
                                  value={method}
                                  checked={field.value === method}
                                  onChange={field.onChange}
                                  className="h-4 w-4 text-primary accent-primary"
                                />
                                <span className="font-medium">{method}</span>
                              </label>
                            ))}
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  {form.watch("paymentMethod") === "Credit Card" && (
                    <div className="mt-4 p-4 bg-muted/30 border border-border rounded-md">
                      <p className="text-sm text-muted-foreground mb-3">
                        This is a demo application. Please do not enter real credit card details.
                      </p>
                      <div className="space-y-3 opacity-70 pointer-events-none">
                        <Input placeholder="Card Number (Demo)" />
                        <div className="grid grid-cols-2 gap-3">
                          <Input placeholder="MM/YY" />
                          <Input placeholder="CVC" />
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <div className="flex justify-end pt-4">
                <Button 
                  type="submit" 
                  size="lg" 
                  className="w-full md:w-auto px-8 h-12 text-lg"
                  disabled={createOrderMutation.isPending}
                >
                  {createOrderMutation.isPending ? "Processing..." : `Place Order - ${formatPrice(cart.total)}`}
                </Button>
              </div>
            </form>
          </Form>
        </div>

        {/* Order Summary Sidebar */}
        <div className="lg:col-span-1">
          <Card className="sticky top-24">
            <CardHeader className="bg-muted/30 border-b border-border pb-4">
              <CardTitle className="font-serif text-lg">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 mb-6">
                {cart.items.map((item) => (
                  <div key={item.id} className="flex gap-3 text-sm">
                    <div className="relative h-12 w-12 rounded border bg-muted shrink-0 overflow-hidden">
                      {item.product?.imageUrl && (
                        <img src={item.product.imageUrl} alt={item.product.name} className="w-full h-full object-cover" />
                      )}
                      <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[9px] text-primary-foreground font-bold">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <p className="font-medium truncate">{item.product?.name}</p>
                      <p className="text-muted-foreground">{formatPrice(item.price)}</p>
                    </div>
                    <div className="font-medium text-right shrink-0">
                      {formatPrice(item.price * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-3 pt-4 border-t border-border">
                <div className="flex justify-between text-muted-foreground text-sm">
                  <span>Subtotal</span>
                  <span>{formatPrice(cart.subtotal)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground text-sm">
                  <span>Shipping</span>
                  <span>{cart.deliveryCharges === 0 ? "Free" : formatPrice(cart.deliveryCharges)}</span>
                </div>
                
                <Separator className="my-2" />
                
                <div className="flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span className="text-primary">{formatPrice(cart.total)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
