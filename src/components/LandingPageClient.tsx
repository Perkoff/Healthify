"use client";

import React from "react";
import { Navbar } from "./Navbar";
import { HeroSection } from "./HeroSection";
import { SimpleIdeaSection } from "./SimpleIdeaSection";
import { FirstVisitStepper } from "./FirstVisitStepper";
import { TokenDemoSection } from "./TokenDemoSection";
import { JourneyTimelineSection } from "./JourneyTimelineSection";
import { RewardsLadderSection } from "./RewardsLadderSection";
import { BringFriendsSection } from "./BringFriendsSection";
import { PipelineSection } from "./PipelineSection";
import { OwnerControlsSection } from "./OwnerControlsSection";
import { WhatYouGetSection } from "./WhatYouGetSection";
import { FinalCtaSection } from "./FinalCtaSection";
import { Footer } from "./Footer";
import { FloatingActions } from "./FloatingActions";
import { DemoModal } from "./DemoModal";

export function LandingPageClient() {
  const [modalOpen, setModalOpen] = React.useState(false);
  const [modalSource, setModalSource] = React.useState("navbar");

  const handleOpenDemo = (source: string) => {
    setModalSource(source);
    setModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F1EFDF] text-[#42506E]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-pill focus:bg-[#1A47AE] focus:text-[#F1EFDF] focus:font-bold"
      >
        Skip to main content
      </a>

      <Navbar onOpenDemo={handleOpenDemo} />

      <main id="main-content" className="flex-1">
        <HeroSection onOpenDemo={handleOpenDemo} />
        <SimpleIdeaSection />
        <FirstVisitStepper />
        <TokenDemoSection />
        <JourneyTimelineSection />
        <RewardsLadderSection />
        <BringFriendsSection />
        <PipelineSection />
        <OwnerControlsSection />
        <WhatYouGetSection />
        <FinalCtaSection />
      </main>

      <Footer />
      <FloatingActions onOpenDemo={handleOpenDemo} />
      <DemoModal
        open={modalOpen}
        source={modalSource}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
