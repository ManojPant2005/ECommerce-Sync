import { useListCarousel, useListFeaturedProducts, useListTestimonials } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, Star, Truck, ShieldCheck, Leaf } from "lucide-react";
import useEmblaCarousel from "embla-carousel-react";
import { formatPrice } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

export function Home() {
  const { data: carouselSlides, isLoading: isLoadingCarousel } = useListCarousel();
  const { data: featuredProducts, isLoading: isLoadingFeatured } = useListFeaturedProducts();
  const { data: testimonials, isLoading: isLoadingTestimonials } = useListTestimonials();

  const [emblaRef] = useEmblaCarousel({ loop: true, align: "center" });
  const [testimonialRef] = useEmblaCarousel({ loop: true, align: "center" });

  const activeSlides = carouselSlides?.filter(slide => slide.isActive)?.sort((a, b) => a.sortOrder - b.sortOrder) || [];
  const activeTestimonials = testimonials?.filter(t => t.isActive)?.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)) || [];

  return (
    <div className="flex flex-col gap-16 pb-16">
      {/* Hero Carousel */}
      <section className="relative w-full overflow-hidden bg-muted">
        {isLoadingCarousel ? (
          <Skeleton className="w-full h-[60vh] md:h-[80vh] rounded-none" />
        ) : activeSlides.length > 0 ? (
          <div className="overflow-hidden" ref={emblaRef}>
            <div className="flex h-[60vh] md:h-[80vh]">
              {activeSlides.map((slide) => (
                <div key={slide.id} className="relative flex-[0_0_100%] min-w-0 h-full">
                  <div className="absolute inset-0 bg-black/40 z-10" />
                  {slide.imageUrl && (
                    <img 
                      src={slide.imageUrl} 
                      alt={slide.title} 
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  )}
                  <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center px-4">
                    <div className="max-w-3xl space-y-6 animate-in slide-in-from-bottom-8 duration-700 fade-in zoom-in-95">
                      <h1 className="text-4xl md:text-6xl lg:text-7xl font-serif font-bold text-white drop-shadow-lg">
                        {slide.title}
                      </h1>
                      {slide.subtitle && (
                        <p className="text-lg md:text-xl lg:text-2xl text-white/90 font-medium drop-shadow">
                          {slide.subtitle}
                        </p>
                      )}
                      {slide.linkUrl && (
                        <div className="pt-4">
                          <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 text-lg px-8 h-14" asChild>
                            <Link href={slide.linkUrl}>Shop Now</Link>
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="h-[60vh] flex items-center justify-center bg-card">
            <div className="text-center space-y-4">
              <h1 className="text-4xl font-serif font-bold text-primary">VinCumin</h1>
              <p className="text-lg text-muted-foreground">Authentic Spices Delivered</p>
            </div>
          </div>
        )}
      </section>

      {/* Features */}
      <section className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-8 border-y border-border/50">
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="h-12 w-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-2">
              <Leaf className="h-6 w-6" />
            </div>
            <h3 className="font-serif font-semibold text-lg">Sustainably Sourced</h3>
            <p className="text-sm text-muted-foreground">Direct from farmers who care about quality and the environment.</p>
          </div>
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="h-12 w-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-2">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h3 className="font-serif font-semibold text-lg">Premium Quality</h3>
            <p className="text-sm text-muted-foreground">Rigorous testing ensures you only get the freshest spices.</p>
          </div>
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="h-12 w-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-2">
              <Truck className="h-6 w-6" />
            </div>
            <h3 className="font-serif font-semibold text-lg">Fast Delivery</h3>
            <p className="text-sm text-muted-foreground">Carefully packaged and shipped quickly to your door.</p>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="container mx-auto px-4">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-3xl font-serif font-bold tracking-tight text-foreground mb-2">Featured Selections</h2>
            <p className="text-muted-foreground">Our most loved spices and blends.</p>
          </div>
          <Button variant="ghost" className="hidden sm:flex" asChild>
            <Link href="/shop">
              View All <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>

        {isLoadingFeatured ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="space-y-4">
                <Skeleton className="w-full aspect-square rounded-lg" />
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-1/3" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts?.slice(0, 4).map((product) => (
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
                    {product.stock <= 0 && (
                      <div className="absolute top-2 left-2 bg-destructive text-destructive-foreground text-xs px-2 py-1 rounded font-medium">
                        Out of Stock
                      </div>
                    )}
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
        )}
        <div className="mt-8 flex justify-center sm:hidden">
          <Button variant="outline" className="w-full" asChild>
            <Link href="/shop">View All Products</Link>
          </Button>
        </div>
      </section>

      {/* Testimonials */}
      {activeTestimonials.length > 0 && (
        <section className="bg-primary/5 py-16 mt-8">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-serif font-bold text-center mb-12">What Our Customers Say</h2>
            
            <div className="overflow-hidden" ref={testimonialRef}>
              <div className="flex">
                {activeTestimonials.map((testimonial) => (
                  <div key={testimonial.id} className="flex-[0_0_100%] md:flex-[0_0_50%] lg:flex-[0_0_33.33%] min-w-0 pl-6 pr-6">
                    <Card className="h-full bg-card border-none shadow-sm flex flex-col">
                      <CardContent className="p-8 flex-1 flex flex-col">
                        <div className="flex gap-1 mb-6 text-accent">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className={`h-5 w-5 ${i < testimonial.rating ? 'fill-current' : 'text-muted fill-muted'}`} />
                          ))}
                        </div>
                        <p className="text-muted-foreground italic flex-1 text-lg leading-relaxed mb-8">"{testimonial.content}"</p>
                        <div className="flex items-center gap-4 mt-auto">
                          {testimonial.authorImage ? (
                            <img src={testimonial.authorImage} alt={testimonial.authorName} className="h-12 w-12 rounded-full object-cover bg-muted" />
                          ) : (
                            <div className="h-12 w-12 rounded-full bg-primary/20 text-primary flex items-center justify-center font-serif font-bold text-xl">
                              {testimonial.authorName.charAt(0)}
                            </div>
                          )}
                          <div>
                            <p className="font-semibold font-serif">{testimonial.authorName}</p>
                            {testimonial.authorTitle && <p className="text-sm text-muted-foreground">{testimonial.authorTitle}</p>}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
