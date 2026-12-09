import { Card } from "@/components/ui/Card";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-orange-700">
          Our Story
        </p>
        <h1 className="font-display mt-1 text-3xl font-bold text-[#141210]">
          About Us
        </h1>
      </div>

      <Card className="space-y-4 leading-relaxed text-[#5c554c]">
        <p className="text-sm sm:text-base">
          <span className="font-semibold text-[#141210]">Violet</span> curates
          focused electronics, mechanical desk accessories, architectural home
          lighting, and everyday apparel backed by fast fulfillment and
          transparent order tracking.
        </p>
        <div className="grid grid-cols-1 gap-4 border-t border-[#f0e9df] pt-4 text-xs sm:grid-cols-3">
          <div>
            <p className="font-semibold text-[#141210]">Curated Selection</p>
            <p className="mt-0.5">Every item vetted for build quality and utility.</p>
          </div>
          <div>
            <p className="font-semibold text-[#141210]">Cash on Delivery</p>
            <p className="mt-0.5">Simple doorstep payment with clear tracking.</p>
          </div>
          <div>
            <p className="font-semibold text-[#141210]">7-Day Returns</p>
            <p className="mt-0.5">Straightforward return requests from My Orders.</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
