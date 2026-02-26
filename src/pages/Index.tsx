import Navbar from "@/components/landing/Navbar";
import HeroSection from "@/components/landing/HeroSection";
import LearningPathSection from "@/components/landing/LearningPathSection";
import HowItWorksSection from "@/components/landing/HowItWorksSection";
import PreviewSections from "@/components/landing/PreviewSections";
import ComparisonSection from "@/components/landing/ComparisonSection";
import WhyNotesSection from "@/components/landing/WhyNotesSection";
import TestimonialsSection from "@/components/landing/TestimonialsSection";
import ContactAndCTA from "@/components/landing/ContactAndCTA";
import Footer from "@/components/landing/Footer";
import DSAPathBot from "@/components/DSAPathBot";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <HeroSection />
        <LearningPathSection />
        <HowItWorksSection />
        <PreviewSections />
        <ComparisonSection />
        <WhyNotesSection />
        <TestimonialsSection />
        <ContactAndCTA />
      </main>
      <Footer />
      <DSAPathBot />
    </div>
  );
};

export default Index;
