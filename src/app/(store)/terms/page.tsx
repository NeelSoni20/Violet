import { Card } from "@/components/ui/Card";

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-orange-700">
          Store Policies
        </p>
        <h1 className="font-display mt-1 text-3xl font-bold text-[#141210]">
          Terms & Conditions
        </h1>
      </div>

      <Card className="space-y-3 text-sm leading-relaxed text-[#5c554c]">
        <p>
          By placing an order through{" "}
          <span className="font-medium text-[#141210]">Violet</span>, you agree
          to our standard terms regarding pricing, order processing, shipping
          timelines, Cash on Delivery fulfillment, and 7-day post-delivery
          returns.
        </p>
      </Card>
    </div>
  );
}
