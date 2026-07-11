import { useListOrders } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/utils";
import { Package, ExternalLink } from "lucide-react";

export function Orders() {
  const { data: ordersData, isLoading } = useListOrders();
  const orders = ordersData?.orders || [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Pending Review": return "bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20";
      case "Processing": return "bg-blue-500/10 text-blue-600 hover:bg-blue-500/20";
      case "Shipped": 
      case "Out for Delivery": return "bg-primary/10 text-primary hover:bg-primary/20";
      case "Delivered": return "bg-green-500/10 text-green-600 hover:bg-green-500/20";
      case "Cancelled": return "bg-destructive/10 text-destructive hover:bg-destructive/20";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <h1 className="text-3xl font-serif font-bold mb-8">My Orders</h1>

      {isLoading ? (
        <div className="space-y-6">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-48 w-full rounded-lg" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <Card className="border-dashed bg-card/50">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center mb-4 text-muted-foreground">
              <Package className="h-8 w-8" />
            </div>
            <h2 className="text-xl font-serif font-semibold mb-2">No orders yet</h2>
            <p className="text-muted-foreground mb-6">When you place an order, it will appear here.</p>
            <Button asChild>
              <Link href="/shop">Start Shopping</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <Card key={order.id} className="overflow-hidden">
              <CardHeader className="bg-muted/30 border-b border-border pb-4 pt-5 px-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex gap-6 sm:gap-12">
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Order Placed</p>
                      <p className="font-medium text-sm">{new Date(order.orderDate).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Total</p>
                      <p className="font-medium text-sm">{formatPrice(order.totalAmount)}</p>
                    </div>
                    <div className="hidden sm:block">
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Ship To</p>
                      <p className="font-medium text-sm line-clamp-1">{order.deliveryName}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex flex-col sm:items-end">
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1 sm:hidden">Order #</p>
                      <p className="font-mono text-sm">{order.orderNumber}</p>
                    </div>
                    <Button variant="outline" size="sm" className="hidden sm:flex" asChild>
                      <Link href={`/orders/track?number=${order.orderNumber}&email=${encodeURIComponent(order.user?.email || '')}`}>
                        Track <ExternalLink className="ml-2 h-3 w-3" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="mb-6 flex items-center justify-between">
                  <h3 className="font-semibold flex items-center gap-2">
                    Status: <Badge className={`border-none ${getStatusColor(order.orderStatus)}`}>{order.orderStatus}</Badge>
                  </h3>
                  <Button variant="outline" size="sm" className="sm:hidden" asChild>
                    <Link href={`/orders/track?number=${order.orderNumber}&email=${encodeURIComponent(order.user?.email || '')}`}>
                      Track
                    </Link>
                  </Button>
                </div>
                
                <div className="space-y-4">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex gap-4 items-center">
                      <div className="h-16 w-16 bg-muted rounded border overflow-hidden shrink-0">
                        {item.productImage ? (
                          <img src={item.productImage} alt={item.productName} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-muted flex items-center justify-center text-xs">No img</div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <Link href={`/shop/${item.productId}`} className="font-medium hover:text-primary transition-colors line-clamp-1">
                          {item.productName}
                        </Link>
                        <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                      </div>
                      <div className="font-medium shrink-0">
                        {formatPrice(item.lineTotal)}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
