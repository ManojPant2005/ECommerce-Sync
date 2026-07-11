import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "Where do your spices come from?",
    answer: "We source our spices directly from small-scale farmers in India, primarily focusing on regions like Kerala (known for its cardamom and pepper), Rajasthan (turmeric and chilies), and Gujarat. We believe in direct trade to ensure fair compensation for farmers and the freshest possible product for you."
  },
  {
    question: "Are your products organic?",
    answer: "Many of our farmers use traditional, sustainable farming methods that do not involve synthetic pesticides or fertilizers. While not all are certified organic (certification is often prohibitively expensive for small farms), we prioritize sourcing from farms that treat the land with respect."
  },
  {
    question: "How long do spices stay fresh?",
    answer: "Whole spices can last 2-3 years when stored properly. Ground spices are best used within 6 months. To maximize shelf life, store your spices in airtight containers in a cool, dark place away from the stove or direct sunlight."
  },
  {
    question: "Do you offer international shipping?",
    answer: "Currently, we only ship within the contiguous United States. We hope to expand to Canada and the UK in the near future."
  },
  {
    question: "What is your return policy?",
    answer: "Because spices are food products, we cannot accept returns on opened items. However, if you are unsatisfied with the quality of any product, please contact us within 14 days of receipt, and we will make it right with a replacement or refund."
  },
  {
    question: "Are your spice blends gluten-free?",
    answer: "Our single-origin spices are naturally gluten-free. Most of our blends are also gluten-free, but they are processed in a facility that may handle wheat products. Please check individual product descriptions for specific allergen information."
  }
];

export function FAQ() {
  return (
    <div className="container mx-auto px-4 py-16 max-w-3xl">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-serif font-bold text-foreground mb-4">Frequently Asked Questions</h1>
        <p className="text-muted-foreground text-lg">
          Answers to common questions about our products, sourcing, and shipping.
        </p>
      </div>

      <Accordion type="single" collapsible className="w-full bg-card rounded-lg border border-border px-6 py-2">
        {faqs.map((faq, index) => (
          <AccordionItem key={index} value={`item-${index}`}>
            <AccordionTrigger className="text-left font-serif text-lg py-5 hover:text-primary">
              {faq.question}
            </AccordionTrigger>
            <AccordionContent className="text-muted-foreground text-base leading-relaxed pb-6">
              {faq.answer}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
