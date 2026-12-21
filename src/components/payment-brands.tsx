import type { PaymentBrand as BrandId } from "@/lib/payments";

const BRAND_LABELS: Record<BrandId, string> = {
  visa: "VISA",
  mastercard: "Mastercard",
  amex: "AMEX",
  imagin: "imagin",
  bizum: "Bizum",
  paypal: "PayPal",
  applepay: "Apple Pay",
  googlepay: "G Pay",
};

export const ALL_PAYMENT_BRANDS: BrandId[] = [
  "visa",
  "mastercard",
  "amex",
  "imagin",
  "bizum",
  "paypal",
  "applepay",
  "googlepay",
];

export function PaymentBrand({ brand }: { brand: BrandId }) {
  return <span className={`pay-brand pay-brand-${brand}`}>{BRAND_LABELS[brand]}</span>;
}

export function PaymentBrands({
  brands = ALL_PAYMENT_BRANDS,
  className,
}: {
  brands?: BrandId[];
  className?: string;
}) {
  return (
    <span className={`pay-brands${className ? ` ${className}` : ""}`}>
      {brands.map((brand) => (
        <PaymentBrand key={brand} brand={brand} />
      ))}
    </span>
  );
}
