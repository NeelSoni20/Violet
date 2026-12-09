import { Card } from "@/components/ui/Card";

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-orange-700">
          Customer Care
        </p>
        <h1 className="font-display mt-1 text-3xl font-bold text-[#141210]">
          Contact Us
        </h1>
        <p className="mt-2 text-sm text-[#5c554c]">
          Have a question about an order, shipping, or product availability at{" "}
          <span className="font-medium text-[#141210]">Violet</span>? Reach out
          to our support team anytime.
        </p>
      </div>

      <Card className="space-y-3 text-sm text-[#141210]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5c554c]">
            Email
          </p>
          <p className="mt-0.5 font-medium">support@violetstore.example</p>
        </div>
        <div className="border-t border-[#f0e9df] pt-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5c554c]">
            Support Hours
          </p>
          <p className="mt-0.5">Monday – Friday, 9:00 AM – 6:00 PM</p>
        </div>
      </Card>
    </div>
  );
}
