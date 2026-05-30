"use client";

import React from "react";
import { HarvestingProvider, useHarvesting } from "./context/HarvestingContext";
import Header from "./components/Header";
import Disclaimer from "./components/Disclaimer";
import CapitalGainsCards from "./components/CapitalGainsCards";
import HoldingsTable from "./components/HoldingsTable";
import LoadingSpinner from "./components/LoadingSpinner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
function PageContent() {
  const { isLoading, error } = useHarvesting();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="error-container">
          <div className="error-icon">⚠️</div>
          <p className="error-message">{error}</p>
          <button
            className="retry-btn"
            onClick={() => window.location.reload()}
            id="retry-button"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-title-row">
        <h1 className="page-title">Tax Harvesting</h1>
        <Tooltip>
          <TooltipTrigger asChild>
            <a href="#" className="how-it-works">
              How it works?
            </a>
          </TooltipTrigger>
          <TooltipContent>
            <p>Lorem ipsum dolor sit amet. Lorem ipsum dolor sit amet, consectetur adip sapiente minima!</p>
          </TooltipContent>
        </Tooltip>
      </div>

      <Disclaimer />
      <CapitalGainsCards />
      <HoldingsTable />
    </div>
  );
}

export default function Home() {
  return (
    <>
      <Header />
      <HarvestingProvider>
        <PageContent />
      </HarvestingProvider>
    </>
  );
}
