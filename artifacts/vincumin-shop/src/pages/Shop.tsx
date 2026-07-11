import { useState, useMemo } from "react";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { Link, useSearch } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatPrice } from "@/lib/utils";
import { Search, Filter, X } from "lucide-react";
import { useDebounce } from "@/hooks/use-debounce";

export function Shop() {
  const searchString = useSearch();
  const searchParams = new URLSearchParams(searchString);
  const categoryParam = searchParams.get("category");

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  
  const [category, setCategory] = useState<string>(categoryParam || "all");
  const [sort, setSort] = useState<string>("featured");

  const { data: categories, isLoading: isLoadingCategories } = useListCategories();

  const queryParams = useMemo(() => {
    const params: any = {};
    if (debouncedSearch) params.search = debouncedSearch;
    if (category && category !== "all") params.category = category;
    return params;
  }, [debouncedSearch, category]);

  const { data: productsResponse, isLoading: isLoadingProducts } = useListProducts(queryParams);

  // Client-side sorting since API doesn't seem to have a sort param out of the box based on schemas
  const sortedProducts = useMemo(() => {
    if (!productsResponse?.products) return [];
    const products = [...productsResponse.products];
    
    switch (sort) {
      case "price-asc":
        return products.sort((a, b) => (a.discountPrice || a.price) - (b.discountPrice || b.price));
      case "price-desc":
        return products.sort((a, b) => (b.discountPrice || b.price) - (a.discountPrice || a.price));
      case "name-asc":
        return products.sort((a, b) => a.name.localeCompare(b.name));
      case "name-desc":
        return products.sort((a, b) => b.name.localeCompare(a.name));
      case "featured":
      default:
        return products.sort((a, b) => {
          if (a.isFeatured === b.isFeatured) {
             return (a.sortOrder || 0) - (b.sortOrder || 0);
          }
          return a.isFeatured ? -1 : 1;
        });
    }
  }, [productsResponse?.products, sort]);

  const handleClearFilters = () => {
    setSearch("");
    setCategory("all");
    setSort("featured");
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row gap-8">
        
        {/* Sidebar Filters */}
        <aside className="w-full md:w-64 flex-shrink-0 space-y-8">
          <div>
            <h1 className="text-3xl font-serif font-bold mb-6">Shop</h1>
            
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search products..." 
                  className="pl-9 bg-card"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div>
                <h3 className="font-medium mb-3 flex items-center gap-2">
                  <Filter className="h-4 w-4" /> Categories
                </h3>
                {isLoadingCategories ? (
                  <div className="space-y-2">
                    {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-6 w-full" />)}
                  </div>
                ) : (
                  <div className="flex flex-col space-y-1">
                    <button
                      onClick={() => setCategory("all")}
                      className={`text-left px-3 py-2 text-sm rounded-md transition-colors ${
                        category === "all" ? "bg-primary/10 text-primary font-medium" : "hover:bg-muted text-muted-foreground"
                      }`}
                    >
                      All Products
                    </button>
                    {categories?.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setCategory(cat)}
                        className={`text-left px-3 py-2 text-sm rounded-md transition-colors ${
                          category === cat ? "bg-primary/10 text-primary font-medium" : "hover:bg-muted text-muted-foreground"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div className="text-sm text-muted-foreground">
              {isLoadingProducts ? (
                <Skeleton className="h-5 w-32" />
              ) : (
                <span>Showing <span className="font-medium text-foreground">{sortedProducts.length}</span> products</span>
              )}
            </div>
            
            <div className="flex items-center gap-4">
              {(search || category !== "all") && (
                <Button variant="ghost" size="sm" onClick={handleClearFilters} className="text-muted-foreground">
                  <X className="mr-2 h-4 w-4" /> Clear filters
                </Button>
              )}
              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger className="w-[180px] bg-card">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="featured">Featured</SelectItem>
                  <SelectItem value="price-asc">Price: Low to High</SelectItem>
                  <SelectItem value="price-desc">Price: High to Low</SelectItem>
                  <SelectItem value="name-asc">Name: A to Z</SelectItem>
                  <SelectItem value="name-desc">Name: Z to A</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {isLoadingProducts ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="space-y-4">
                  <Skeleton className="w-full aspect-square rounded-lg" />
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-4 w-1/3" />
                </div>
              ))}
            </div>
          ) : sortedProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {sortedProducts.map((product) => (
                <Link key={product.id} href={`/shop/${product.id}`} className="group group/card block">
                  <Card className="overflow-hidden border-transparent bg-transparent hover:bg-card hover:border-border transition-all duration-300 shadow-none hover:shadow-sm">
                    <div className="aspect-square bg-muted relative overflow-hidden rounded-t-lg">
                      {product.imageUrl ? (
                        <img 
                          src={product.imageUrl} 
                          alt={product.name} 
                          className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                          No image
                        </div>
                      )}
                      <div className="absolute top-2 left-2 flex flex-col gap-2">
                        {product.stock <= 0 && (
                          <Badge variant="destructive" className="font-medium">
                            Out of Stock
                          </Badge>
                        )}
                        {product.discountPrice && (
                          <Badge className="bg-accent text-accent-foreground border-none font-medium">
                            Sale
                          </Badge>
                        )}
                      </div>
                    </div>
                    <CardContent className="p-4 px-2 sm:px-4">
                      <p className="text-xs text-muted-foreground mb-1 font-medium tracking-wide uppercase">{product.category}</p>
                      <h3 className="font-serif font-semibold text-lg mb-2 group-hover:text-primary transition-colors line-clamp-1">{product.name}</h3>
                      <div className="flex items-center gap-2">
                        {product.discountPrice ? (
                          <>
                            <span className="font-semibold text-primary">{formatPrice(product.discountPrice)}</span>
                            <span className="text-sm text-muted-foreground line-through">{formatPrice(product.price)}</span>
                          </>
                        ) : (
                          <span className="font-semibold text-foreground">{formatPrice(product.price)}</span>
                        )}
                        {product.unit && <span className="text-sm text-muted-foreground">/ {product.unit}</span>}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-24 text-center border rounded-lg border-dashed bg-card/50">
              <div className="h-16 w-16 text-muted-foreground mb-4 opacity-50">
                <Search className="w-full h-full" />
              </div>
              <h3 className="text-xl font-serif font-semibold mb-2">No products found</h3>
              <p className="text-muted-foreground max-w-md mb-6">
                We couldn't find any products matching your search or filter criteria.
              </p>
              <Button onClick={handleClearFilters} variant="outline">Clear all filters</Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
