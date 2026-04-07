export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background py-12 md:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-8">Privacy Policy</h1>
        <div className="prose prose-lg max-w-none space-y-6 text-muted-foreground">
          <section>
            <h2 className="text-2xl font-semibold text-foreground mb-3">Information We Collect</h2>
            <p>We collect information you provide when creating an account, placing orders, or contacting us.</p>
          </section>
          <section>
            <h2 className="text-2xl font-semibold text-foreground mb-3">How We Use Your Information</h2>
            <p>Your information is used to process orders, improve our services, and communicate with you about your orders and promotions.</p>
          </section>
          <section>
            <h2 className="text-2xl font-semibold text-foreground mb-3">Data Security</h2>
            <p>We implement appropriate security measures to protect your personal information.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
