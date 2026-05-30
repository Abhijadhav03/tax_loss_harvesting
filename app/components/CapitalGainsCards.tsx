"use client";

import React from "react";
import { useHarvesting } from "../context/HarvestingContext";
import { CapitalGains } from "../types";

function formatCardCurrency(value: number): string {
  const abs = Math.abs(value);
  const formatted = abs.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  if (value < 0) return `- $ ${formatted}`;
  return `$ ${formatted}`;
}

interface CardProps {
  title: string;
  gains: CapitalGains;
  variant: "pre" | "post";
  realisedGains: number;
  savings?: number;
}

function GainsCard({ title, gains, variant, realisedGains, savings }: CardProps) {
  const stNet = gains.stcg.profits - gains.stcg.losses;
  const ltNet = gains.ltcg.profits - gains.ltcg.losses;

  const isPre = variant === "pre";

  return (
    <div className={`gains-card ${isPre ? "gains-card-pre" : "gains-card-post"}`}>
      <h2 className="gains-card-title">{title}</h2>

      <div className="gains-table">
        {/* Header row */}
        <div className="gains-row gains-header-row">
          <div className="gains-label" />
          <div className="gains-value">Short-term</div>
          <div className="gains-value">Long-term</div>
        </div>

        {/* Profits */}
        <div className="gains-row">
          <div className="gains-label">Profits</div>
          <div className="gains-value">{formatCardCurrency(gains.stcg.profits)}</div>
          <div className="gains-value">{formatCardCurrency(gains.ltcg.profits)}</div>
        </div>

        {/* Losses */}
        <div className="gains-row">
          <div className="gains-label">Losses</div>
          <div className="gains-value">{formatCardCurrency(-gains.stcg.losses)}</div>
          <div className="gains-value">{formatCardCurrency(-gains.ltcg.losses)}</div>
        </div>

        {/* Net Capital Gains */}
        <div className="gains-row">
          <div className="gains-label">Net Capital Gains</div>
          <div className="gains-value">{formatCardCurrency(stNet)}</div>
          <div className="gains-value">{formatCardCurrency(ltNet)}</div>
        </div>
      </div>

      {/* Realised / Effective Capital Gains */}
      <div className="gains-total">
        <span className="gains-total-label">
          {isPre ? "Realised Capital Gains:" : "Effective Capital Gains:"}
        </span>
        <span className="gains-total-value">
          {realisedGains < 0
            ? `- $${Math.abs(realisedGains).toLocaleString("en-US", { maximumFractionDigits: 0 })}`
            : `$${realisedGains.toLocaleString("en-US", { maximumFractionDigits: 0 })}`}
        </span>
      </div>

      {/* Savings message (post card only) */}
      {!isPre && savings !== undefined && savings > 0 && (
        <div className="savings-banner" id="savings-banner">
          <span className="savings-emoji">🎉</span>
          <span>
            You are going to save upto{" "}
            <strong>
              $ {savings.toLocaleString("en-US", { maximumFractionDigits: 0 })}
            </strong>
          </span>
        </div>
      )}
    </div>
  );
}

export default function CapitalGainsCards() {
  const {
    capitalGains,
    afterHarvestingGains,
    preRealisedGains,
    postRealisedGains,
    savings,
  } = useHarvesting();

  if (!capitalGains || !afterHarvestingGains) return null;

  return (
    <div className="cards-row" id="capital-gains-cards">
      <GainsCard
        title="Pre Harvesting"
        gains={capitalGains}
        variant="pre"
        realisedGains={preRealisedGains}
      />
      <GainsCard
        title="After Harvesting"
        gains={afterHarvestingGains}
        variant="post"
        realisedGains={postRealisedGains}
        savings={savings}
      />
    </div>
  );
}
