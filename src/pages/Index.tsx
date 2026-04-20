import Navbar from "@/components/Navbar";
import HeroSection from "@/components/landing/HeroSection";
import ComparisonSection from "@/components/landing/ComparisonSection";
import LearningPathSection from "@/components/landing/LearningPathSection";
import PreviewSections from "@/components/landing/PreviewSections";
import WhyNotesSection from "@/components/landing/WhyNotesSection";
import StudyResourcesSection from "@/components/landing/StudyResourcesSection";
import HowItWorksSection from "@/components/landing/HowItWorksSection";
import TestimonialsSection from "@/components/landing/TestimonialsSection";
import ContactAndCTA from "@/components/landing/ContactAndCTA";
import Footer from "@/components/landing/Footer";
import DSAPathBot from "@/components/DSAPathBot";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        {/* 1. HOOK — Problem + Solution positioning */}
        <HeroSection />

        {/* 2. DECISION — Show learning paths immediately after hero */}
        <LearningPathSection />

        {/* 3. CLARITY — Quick explanation AFTER path selection */}
        <ComparisonSection />

        {/* 4. EXPLORATION — User dives into actual content structure */}
        <PreviewSections />

        {/* 5. PRODUCT VALUE — Introduce premium notes after user sees the learning depth */}
        <WhyNotesSection />

        {/* 6. CURATED RESOURCES — Trust building + useful links */}
        <StudyResourcesSection />

        {/* 7. PROCESS — Explain HOW to purchase AFTER user already wants the product */}
        <HowItWorksSection />

        {/* 7. TRUST — Social proof just before final conversion push */}
        <TestimonialsSection />

        {/* 8. LEAD CAPTURE + CONTACT + FINAL CTA — all in one component */}
        <ContactAndCTA />
      </main>
      <Footer />
      <DSAPathBot />
    </div>
  );
};

export default Index;
