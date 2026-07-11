import { useState } from "react";
import { useGetProduct, useAddToCart, getGetCartQueryKey, useListProducts } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/utils";
import { Minus, Plus, ShoppingCart, Truck, Shield, ArrowLeft, Check } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";

export function ProductDetail() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: product, isLoading } = useGetProduct(id, {
    query: { enabled: !!id }
  });

  const { data: relatedProductsResponse } = useListProducts(
    { category: product?.category, limit: 5 },
    { query: { enabled: !!product?.category } }
  );

  const relatedProducts = relatedProductsResponse?.products?.filter(p => p.id !== id).slice(0, 4) || [];

  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);

  const addToCartMutation = useAddToCart({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        setIsAdding(true);
        setTimeout(() => setIsAdding(false), 2000);
        toast({
          title: "Added to cart",
          description: `${quantity}x ${product?.name} added to your cart.`,
        });
        setQuantity(1);
      },
      onError: () => {
        toast({
          title: "Error",
          description: "Could not add item to cart. Please try again.",
          variant: "destructive"
        });
      }
    }
  });

  const handleAddToCart = () => {
    if (!product || product.stock <= 0) return;
    addToCartMutation.mutate({ data: { productId: product.id, quantity } });
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6"><Skeleton className="h-6 w-32" /></div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <Skeleton className="aspect-square w-full rounded-lg" />
          <div className="space-y-6">
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="h-8 w-1/3" />
            <Skeleton className="h-32 w-full" />
            <div className="flex gap-4">
              <Skeleton className="h-12 w-32" />
              <Skeleton className="h-12 flex-1" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h1 className="text-3xl font-serif font-bold mb-4">Product Not Found</h1>
        <p className="text-muted-foreground mb-8">The product you're looking for doesn't exist or has been removed.</p>
        <Button asChild><Link href="/shop">Back to Shop</Link></Button>
      </div>
    );
  }

  const outOfStock = product.stock <= 0;

  return (
    <div className="container mx-auto px-4 py-8 pb-24">
      <Link href="/shop" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary transition-colors mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Shop
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16">
        {/* Images */}
        <div className="space-y-4">
          <div className="aspect-square bg-muted rounded-lg overflow-hidden relative">
            {product.imageUrl ? (
              <img 
                src={product.imageUrl} 
                alt={product.name} 
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                No image available
              </div>
            )}
            {outOfStock && (
              <div className="absolute top-4 left-4 bg-destructive text-destructive-foreground px-3 py-1 rounded font-medium shadow-sm">
                Out of Stock
              </div>
            )}
            {product.discountPrice && !outOfStock && (
              <div className="absolute top-4 left-4 bg-accent text-accent-foreground px-3 py-1 rounded font-medium shadow-sm">
                Sale
              </div>
            )}
          </div>
        </div>

        {/* Info */}
        <div className="flex flex-col">
          <div className="mb-2">
            <Link href={`/shop?category=${product.category}`} className="text-sm font-medium tracking-wide uppercase text-muted-foreground hover:text-primary transition-colors">
              {product.category}
            </Link>
          </div>
          
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-serif font-bold text-foreground mb-4">
            {product.name}
          </h1>

          <div className="flex items-end gap-4 mb-6">
            {product.discountPrice ? (
              <div className="flex flex-col">
                <span className="text-3xl font-semibold text-primary">{formatPrice(product.discountPrice)}</span>
                <span className="text-lg text-muted-foreground line-through">{formatPrice(product.price)}</span>
              </div>
            ) : (
              <span className="text-3xl font-semibold text-foreground">{formatPrice(product.price)}</span>
            )}
            {(product.weight || product.unit) && (
              <span className="text-muted-foreground mb-1">/ {product.weight} {product.unit}</span>
            )}
          </div>

          <p className="text-muted-foreground text-lg leading-relaxed mb-8">
            {product.description || "No description available for this product."}
          </p>

          <div className="space-y-6 mb-8 mt-auto">
            {product.tags && (
              <div className="flex gap-2 flex-wrap mb-4">
                {product.tags.split(',').map(tag => tag.trim()).filter(Boolean).map((tag, i) => (
                  <Badge key={i} variant="secondary" className="font-normal">{tag}</Badge>
                ))}
              </div>
            )}
            
            <div className="flex items-center gap-4">
              <div className="flex items-center border border-input rounded-md bg-card">
                <button 
                  type="button" 
                  className="px-4 py-3 text-muted-foreground hover:text-foreground disabled:opacity-50"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={outOfStock || quantity <= 1}
                >
                  <Minus className="h-4 w-4" />
                </button>
                <div className="w-12 text-center font-medium">
                  {quantity}
                </div>
                <button 
                  type="button" 
                  className="px-4 py-3 text-muted-foreground hover:text-foreground disabled:opacity-50"
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  disabled={outOfStock || quantity >= product.stock}
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <Button 
                size="lg" 
                className="flex-1 h-[50px] text-lg transition-all duration-300 relative overflow-hidden"
                disabled={outOfStock || addToCartMutation.isPending}
                onClick={handleAddToCart}
              >
                <div className={`absolute inset-0 flex items-center justify-center transition-transform duration-300 bg-primary ${isAdding ? 'translate-y-0' : 'translate-y-full'}`}>
                  <Check className="mr-2 h-5 w-5" /> Added
                </div>
                <div className={`flex items-center justify-center transition-transform duration-300 ${isAdding ? '-translate-y-full' : 'translate-y-0'}`}>
                  <ShoppingCart className="mr-2 h-5 w-5" />
                  {outOfStock ? 'Out of Stock' : 'Add to Cart'}
                </div>
              </Button>
            </div>
            
            {!outOfStock && product.stock <= 5 && (
              <p className="text-sm text-accent-foreground font-medium flex items-center">
                <span className="w-2 h-2 rounded-full bg-accent mr-2 inline-block animate-pulse"></span>
                Only {product.stock} left in stock - order soon
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 py-6 border-t border-border mt-8">
            <div className="flex items-start gap-3">
              <div className="mt-1 bg-primary/10 p-2 rounded-full text-primary">
                <Truck className="h-4 w-4" />
              </div>
              <div>
                <h4 className="text-sm font-semibold">Fast Delivery</h4>
                <p className="text-xs text-muted-foreground">Usually ships within 24h</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="mt-1 bg-primary/10 p-2 rounded-full text-primary">
                <Shield className="h-4 w-4" />
              </div>
              <div>
                <h4 className="text-sm font-semibold">Quality Guarantee</h4>
                <p className="text-xs text-muted-foreground">Authentic sourcing</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="mt-24 border-t border-border pt-12">
          <h2 className="text-2xl font-serif font-bold mb-8">You Might Also Like</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((p) => (
              <Link key={p.id} href={`/shop/${p.id}`} className="group block">
                <Card className="border-transparent bg-transparent hover:bg-card hover:border-border transition-all shadow-none">
                  <div className="aspect-square bg-muted rounded-t-lg overflow-hidden mb-3">
                    {p.imageUrl ? (
                      <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    ) : (
                      <div className="w-full h-full bg-muted"></div>
                    )}
                  </div>
                  <CardContent className="p-3">
                    <h3 className="font-serif font-semibold line-clamp-1 group-hover:text-primary transition-colors">{p.name}</h3>
                    <div className="mt-1">
                      <span className="font-semibold">{formatPrice(p.discountPrice || p.price)}</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
