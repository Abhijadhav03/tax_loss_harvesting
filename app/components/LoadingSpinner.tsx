"use client";

import React from "react";

export default function LoadingSpinner() {
  return (
    <div className="loading-container" id="loading-spinner">
      {/* Capital gains skeleton */}
      <div className="cards-row">
        <div className="skeleton-card">
          <div className="skeleton-line skeleton-title" />
          <div className="skeleton-line skeleton-wide" />
          <div className="skeleton-line skeleton-wide" />
          <div className="skeleton-line skeleton-wide" />
          <div className="skeleton-line skeleton-medium" />
        </div>
        <div className="skeleton-card skeleton-card-blue">
          <div className="skeleton-line skeleton-title" />
          <div className="skeleton-line skeleton-wide" />
          <div className="skeleton-line skeleton-wide" />
          <div className="skeleton-line skeleton-wide" />
          <div className="skeleton-line skeleton-medium" />
        </div>
      </div>

      {/* Table skeleton */}
      <div className="skeleton-table">
        <div className="skeleton-line skeleton-title" style={{ width: 120 }} />
        {[...Array(5)].map((_, i) => (
          <div key={i} className="skeleton-row">
            <div className="skeleton-line skeleton-cell" />
            <div className="skeleton-line skeleton-cell" />
            <div className="skeleton-line skeleton-cell-short" />
            <div className="skeleton-line skeleton-cell-short" />
            <div className="skeleton-line skeleton-cell-short" />
          </div>
        ))}
      </div>
    </div>
  );
}
