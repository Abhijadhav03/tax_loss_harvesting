"use client";

import React, { useState } from "react";

const disclaimers = [
  "Tax-loss harvesting is currently not allowed under Indian tax regulations. Please consult your tax advisor before making any decisions.",
  "Tax harvesting does not apply to derivatives or futures. These are handled separately as business income under tax rules.",
  "Price and market value data is fetched from Coingecko, not from individual exchanges. As a result, values may slightly differ from the ones on your exchange.",
  "Some countries do not have a short-term / long-term bifurcation. For now, we are calculating everything as long-term.",
  "Only realized losses are considered for harvesting. Unrealized losses in held assets are not counted.",
];

export default function Disclaimer() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="disclaimer">
      <button
        className="disclaimer-toggle"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        id="disclaimer-toggle"
      >
        <span className="disclaimer-toggle-left">
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="info-icon"
          >
            <circle cx="10" cy="10" r="9" stroke="#0052FE" strokeWidth="2" />
            <text
              x="10"
              y="14.5"
              textAnchor="middle"
              fill="#0052FE"
              fontSize="12"
              fontWeight="700"
              fontFamily="Inter, sans-serif"
            >
              i
            </text>
          </svg>
          <span className="disclaimer-title">
            Important Notes & Disclaimers
          </span>
        </span>
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          className={`chevron ${isOpen ? "chevron-open" : ""}`}
        >
          <path
            d="M5 7.5L10 12.5L15 7.5"
            stroke="#6B7280"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <div
        className={`disclaimer-body ${isOpen ? "disclaimer-body-open" : ""}`}
      >
        <div className="disclaimer-body-inner">
          <ul className="disclaimer-list">
            {disclaimers.map((text, i) => (
              <li key={i}>{text}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
