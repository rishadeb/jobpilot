import { ApplicationFeatures } from "@/components/homepage/ApplicationFeatures";
import { CallToAction } from "@/components/homepage/CallToAction";
import { DashboardShowcase } from "@/components/homepage/DashboardShowcase";
import { Hero } from "@/components/homepage/Hero";
import { JobSearchFeatures } from "@/components/homepage/JobSearchFeatures";
import { Testimonial } from "@/components/homepage/Testimonial";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-surface">
      <Navbar />
      <main className="mx-auto w-full max-w-[1440px] border-x border-border">
        <Hero />
        <DashboardShowcase />
        <div className="section-divider" aria-hidden="true" />
        <JobSearchFeatures />
        <div className="section-divider" aria-hidden="true" />
        <ApplicationFeatures />
        <div className="section-divider" aria-hidden="true" />
        <Testimonial />
        <div className="section-divider" aria-hidden="true" />
        <CallToAction />
        <div className="section-divider" aria-hidden="true" />
      </main>
      <Footer />
    </div>
  );
}
