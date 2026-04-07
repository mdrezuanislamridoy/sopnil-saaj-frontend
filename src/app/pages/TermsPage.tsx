export default function TermsPage() {
  return (
    <div className="min-h-screen bg-background py-12 md:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-8">Terms of Service</h1>
        <div className="prose prose-lg max-w-none space-y-6 text-muted-foreground">
          <section>
            <h2 className="text-2xl font-semibold text-foreground mb-3">Acceptance of Terms</h2>
            <p>By accessing and using this website, you accept and agree to be bound by these terms.</p>
          </section>
          <section>
            <h2 className="text-2xl font-semibold text-foreground mb-3">Product Information</h2>
            <p>We strive to provide accurate product information, but cannot guarantee complete accuracy.</p>
          </section>
          <section>
            <h2 className="text-2xl font-semibold text-foreground mb-3">Orders and Payment</h2>
            <p>All orders are subject to acceptance and availability. Prices are subject to change without notice.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
