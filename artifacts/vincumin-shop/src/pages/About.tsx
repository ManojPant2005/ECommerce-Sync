export function About() {
  return (
    <div className="container mx-auto px-4 py-16 max-w-4xl">
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-6">Our Story</h1>
        <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
          We believe that the soul of every great meal lies in its ingredients. VinCumin was born from a desire to bring the vibrant, authentic flavors of India to kitchens everywhere.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-12 items-center mb-24">
        <div className="bg-muted rounded-lg aspect-square overflow-hidden">
          <img 
            src="https://images.unsplash.com/photo-1596040033229-a9821ebd058d?q=80&w=2070&auto=format&fit=crop" 
            alt="Spices in market" 
            className="w-full h-full object-cover grayscale-[20%]"
          />
        </div>
        <div className="space-y-6">
          <h2 className="text-3xl font-serif font-bold">The Journey Begins</h2>
          <p className="text-muted-foreground leading-relaxed">
            Our founder, tracing his roots back to the spice farms of Kerala, realized that the spices available in local supermarkets lacked the essential vitality and aroma that defined his childhood memories. 
          </p>
          <p className="text-muted-foreground leading-relaxed">
            What started as carrying small batches of hand-ground turmeric and cardamom back from family visits soon turned into a mission: to create a direct bridge between passionate farmers and enthusiastic cooks.
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-12 items-center mb-24 flex-col-reverse md:flex-row-reverse">
        <div className="space-y-6 order-2 md:order-1">
          <h2 className="text-3xl font-serif font-bold">Our Sourcing Philosophy</h2>
          <p className="text-muted-foreground leading-relaxed">
            We don't buy from bulk wholesalers. We partner directly with small-scale farmers who prioritize sustainable agriculture and traditional harvesting methods.
          </p>
          <p className="text-muted-foreground leading-relaxed">
            Every spice in our catalog is rigorously selected for its oil content, color, and aroma. We grind in small batches to ensure that the jar you open in your kitchen smells exactly as it did the moment it was processed.
          </p>
        </div>
        <div className="bg-muted rounded-lg aspect-square overflow-hidden order-1 md:order-2">
          <img 
            src="https://images.unsplash.com/photo-1564149504298-00c351fd7f16?q=80&w=2070&auto=format&fit=crop" 
            alt="Grinding spices" 
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      <div className="bg-card p-12 rounded-xl border border-border text-center">
        <h2 className="text-3xl font-serif font-bold mb-6">Our Promise</h2>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto italic">
          "No fillers. No artificial colors. Just pure, unadulterated spice that transforms a simple dish into an experience."
        </p>
      </div>
    </div>
  );
}
