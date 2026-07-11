import { useGetCart, useUpdateCartItem, useRemoveCartItem, getGetCartQueryKey } from "@workspace/api-client-react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { formatPrice } from "@/lib/utils";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";

export function Cart() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { data: cart, isLoading } = useGetCart();

  const updateMutation = useUpdateCartItem({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
      }
    }
  });

  const removeMutation = useRemoveCartItem({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
      }
    }
  });

  const handleUpdateQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) return;
    updateMutation.mutate({ productId, data: { quantity } });
  };

  const handleRemove = (productId: number) => {
    removeMutation.mutate({ productId });
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <Skeleton className="h-10 w-48 mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-32 w-full rounded-lg" />)}
          </div>
          <Skeleton className="h-64 w-full rounded-lg" />
        </div>
      </div>
    );
  }

  const hasItems = cart && cart.items && cart.items.length > 0;

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl pb-24">
      <h1 className="text-3xl font-serif font-bold mb-8 text-foreground">Shopping Cart</h1>

      {!hasItems ? (
        <Card className="border-dashed bg-card/50">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="h-20 w-20 bg-muted rounded-full flex items-center justify-center mb-6 text-muted-foreground">
              <ShoppingBag className="h-10 w-10" />
            </div>
            <h2 className="text-2xl font-serif font-semibold mb-2">Your cart is empty</h2>
            <p className="text-muted-foreground max-w-md mb-8">
              Looks like you haven't added any spices to your cart yet. Discover our authentic collection.
            </p>
            <Button size="lg" asChild>
              <Link href="/shop">Continue Shopping</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-card rounded-lg border border-border shadow-sm overflow-hidden">
              <div className="hidden sm:grid grid-cols-12 gap-4 p-4 border-b border-border bg-muted/30 text-sm font-medium text-muted-foreground">
                <div className="col-span-6">Product</div>
                <div className="col-span-3 text-center">Quantity</div>
                <div className="col-span-3 text-right">Total</div>
              </div>
              
              <ul className="divide-y divide-border">
                {cart.items.map((item) => (
                  <li key={item.id} className="p-4 flex flex-col sm:grid sm:grid-cols-12 gap-4 items-center sm:items-start transition-colors hover:bg-muted/10">
                    <div className="col-span-6 flex items-center gap-4 w-full">
                      <Link href={`/shop/${item.productId}`} className="shrink-0">
                        <div className="h-20 w-20 md:h-24 md:w-24 bg-muted rounded overflow-hidden">
                          {item.product?.imageUrl ? (
                            <img src={item.product.imageUrl} alt={item.product.name} className="h-full w-full object-cover" />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center text-xs text-muted-foreground">No image</div>
                          )}
                        </div>
                      </Link>
                      <div className="flex flex-col flex-1 min-w-0">
                        <Link href={`/shop/${item.productId}`} className="font-serif font-semibold text-lg line-clamp-2 hover:text-primary transition-colors">
                          {item.product?.name}
                        </Link>
                        <span className="text-sm text-muted-foreground mb-2">{formatPrice(item.price)} each</span>
                        <button 
                          onClick={() => handleRemove(item.productId)}
                          className="text-sm text-destructive hover:underline self-start flex items-center"
                          disabled={removeMutation.isPending}
                        >
                          <Trash2 className="h-3 w-3 mr-1" /> Remove
                        </button>
                      </div>
                    </div>
                    
                    <div className="col-span-3 flex justify-center w-full sm:w-auto mt-2 sm:mt-0">
                      <div className="flex items-center border border-input rounded bg-background h-9">
                        <button 
                          className="px-2 md:px-3 text-muted-foreground hover:text-foreground disabled:opacity-50"
                          onClick={() => handleUpdateQuantity(item.productId, item.quantity - 1)}
                          disabled={item.quantity <= 1 || updateMutation.isPending}
                        >
                          <Minus className="h-3 w-3 md:h-4 md:w-4" />
                        </button>
                        <div className="w-8 md:w-10 text-center text-sm font-medium">
                          {item.quantity}
                        </div>
                        <button 
                          className="px-2 md:px-3 text-muted-foreground hover:text-foreground disabled:opacity-50"
                          onClick={() => handleUpdateQuantity(item.productId, item.quantity + 1)}
                          disabled={updateMutation.isPending || (item.product && item.quantity >= item.product.stock)}
                        >
                          <Plus className="h-3 w-3 md:h-4 md:w-4" />
                        </button>
                      </div>
                    </div>
                    
                    <div className="col-span-3 flex justify-end w-full sm:w-auto mt-2 sm:mt-0 font-medium">
                      {formatPrice(item.price * item.quantity)}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-1">
            <Card className="sticky top-24 shadow-sm">
              <CardHeader>
                <CardTitle className="font-serif text-xl">Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span>{formatPrice(cart.subtotal)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Shipping</span>
                  <span>{cart.deliveryCharges === 0 ? "Free" : formatPrice(cart.deliveryCharges)}</span>
                </div>
                
                <Separator />
                
                <div className="flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span className="text-primary">{formatPrice(cart.total)}</span>
                </div>
                
                {cart.deliveryCharges === 0 && (
                  <p className="text-xs text-center text-accent-foreground font-medium mt-2">
                    ✓ You've unlocked free shipping!
                  </p>
                )}
              </CardContent>
              <CardFooter className="flex-col gap-3">
                <Button 
                  className="w-full h-12 text-base" 
                  size="lg"
                  onClick={() => setLocation("/checkout")}
                >
                  Proceed to Checkout <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                <Button variant="ghost" className="w-full" asChild>
                  <Link href="/shop">Continue Shopping</Link>
                </Button>
              </CardFooter>
            </Card>
          </div>

        </div>
      )}
    </div>
  );
}
