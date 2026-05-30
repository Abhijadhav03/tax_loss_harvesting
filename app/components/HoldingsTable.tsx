"use client";

import React, { useState, useMemo } from "react";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { useHarvesting, getHoldingKey } from "../context/HarvestingContext";
import { Holding } from "../types";

const INITIAL_VISIBLE = 4;

function formatGain(value: number): string {
  const abs = Math.abs(value);
  if (abs < 0.01 && abs > 0) {
    return value >= 0 ? "+ < $0.01" : "- < $0.01";
  }
  const formatted = abs.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  if (value < 0) return `-$${formatted}`;
  if (value > 0) return `+$${formatted}`;
  return `$${formatted}`;
}

function formatHolding(value: number): string {
  if (value === 0) return "0";
  if (Math.abs(value) < 0.000001) return "< 0.000001";
  if (Math.abs(value) >= 1) {
    return value.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }
  return value.toFixed(6);
}

function formatPrice(value: number): string {
  if (value > 0 && value < 0.01) {
    return `$ ${value.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 8,
    })}`;
  }
  return `$ ${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function GainCell({ gain, balance, coin }: { gain: number; balance: number; coin: string }) {
  const isPositive = gain > 0;
  const isNegative = gain < 0;
  const isNearZero = Math.abs(gain) < 0.01;

  let colorClass = "";
  if (isPositive) colorClass = "gain-positive";
  else if (isNegative) colorClass = "gain-negative";

  return (
    <td className={`gain-cell ${colorClass}`}>
      <span className="gain-value" style={{ fontWeight: colorClass ? 600 : undefined }}>
        {formatGain(gain)}
      </span>
      {!isNearZero && balance > 0 && (
        <span className="gain-balance">
          {formatHolding(balance)} {coin}
        </span>
      )}
    </td>
  );
}

function HoldingRow({
  holding,
  isSelected,
  onToggle,
}: {
  holding: Holding;
  isSelected: boolean;
  onToggle: () => void;
}) {
  const currentValue = holding.currentPrice * holding.totalHolding;

  return (
    <tr className={`holding-row ${isSelected ? "holding-row-selected" : ""}`}>
      <td className="checkbox-cell">
        <label className="checkbox-wrapper">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={onToggle}
            aria-label={`Select ${holding.coinName}`}
          />
          <span className="checkbox-custom" />
        </label>
      </td>
      <td className="asset-cell">
        <div className="asset-info">
          <img
            src={holding.logo}
            alt={holding.coin}
            width={32}
            height={32}
            className="coin-logo"
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                "https://koinx-statics.s3.ap-south-1.amazonaws.com/currencies/DefaultCoin.svg";
            }}
          />
          <div className="asset-names">
            <span className="asset-symbol">{holding.coin}</span>
            <span className="asset-name">{holding.coinName}</span>
          </div>
        </div>
      </td>
      <td className="holdings-cell">
        <span className="holding-amount">
          {formatHolding(holding.totalHolding)} {holding.coin}
        </span>
        <span className="holding-avg">
          {formatPrice(holding.averageBuyPrice)}/{holding.coin}
        </span>
      </td>
      <td className="price-cell">{formatPrice(holding.currentPrice)}</td>
      <GainCell gain={holding.stcg.gain} balance={holding.stcg.balance} coin={holding.coin} />
      <GainCell gain={holding.ltcg.gain} balance={holding.ltcg.balance} coin={holding.coin} />
      <td className="sell-cell">
        {isSelected ? (
          <span className="sell-amount">
            {formatHolding(holding.totalHolding)} {holding.coin}
          </span>
        ) : (
          <span className="sell-dash">-</span>
        )}
      </td>
    </tr>
  );
}

export default function HoldingsTable() {
  const { holdings, selectedKeys, toggleHolding, toggleAll } = useHarvesting();
  const [showAll, setShowAll] = useState(false);
  const [sortConfig, setSortConfig] = useState<{ key: 'stcg' | 'ltcg' | null, direction: 'asc' | 'desc' }>({ key: null, direction: 'desc' });

  const handleSort = (key: 'stcg' | 'ltcg') => {
    let direction: 'asc' | 'desc' = 'desc';
    if (sortConfig.key === key && sortConfig.direction === 'desc') {
      direction = 'asc';
    } else if (sortConfig.key === key && sortConfig.direction === 'asc') {
      setSortConfig({ key: null, direction: 'desc' });
      return;
    }
    setSortConfig({ key, direction });
  };

  const sortedHoldings = useMemo(() => {
    let sortableItems = [...holdings];
    if (sortConfig.key !== null) {
      sortableItems.sort((a, b) => {
        const aGain = sortConfig.key === 'stcg' ? a.stcg.gain : a.ltcg.gain;
        const bGain = sortConfig.key === 'stcg' ? b.stcg.gain : b.ltcg.gain;
        if (aGain < bGain) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aGain > bGain) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    } else {
      // Default sort by Total Current Value desc
      sortableItems.sort((a, b) => {
        const aValue = a.currentPrice * a.totalHolding;
        const bValue = b.currentPrice * b.totalHolding;
        return bValue - aValue;
      });
    }
    return sortableItems;
  }, [holdings, sortConfig]);

  const visibleHoldings = showAll
    ? sortedHoldings
    : sortedHoldings.slice(0, INITIAL_VISIBLE);

  const allSelected =
    holdings.length > 0 &&
    holdings.every((h) => selectedKeys.has(getHoldingKey(h)));

  const someSelected =
    holdings.some((h) => selectedKeys.has(getHoldingKey(h))) && !allSelected;

  return (
    <div className="holdings-section" id="holdings-table">
      <h2 className="holdings-title">Holdings</h2>

      <div className="table-wrapper">
        <table className="holdings-table">
          <thead>
            <tr>
              <th className="checkbox-cell">
                <label className="checkbox-wrapper">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    ref={(el) => {
                      if (el) el.indeterminate = someSelected;
                    }}
                    onChange={toggleAll}
                    aria-label="Select all holdings"
                    id="select-all-checkbox"
                  />
                  <span className="checkbox-custom" />
                </label>
              </th>
              <th className="th-asset">Asset</th>
              <th className="th-holdings">
                <span>Holdings</span>
                <span className="th-sub">Current Market Rate</span>
              </th>
              <th className="th-value">Total Current Value</th>
              <th 
                className="th-stcg" 
                onClick={() => handleSort('stcg')}
                style={{ cursor: "pointer", userSelect: "none" }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                  Short-term
                  {sortConfig.key === 'stcg' ? (
                    sortConfig.direction === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />
                  ) : (
                    <ArrowUpDown size={14} style={{ opacity: 0.3 }} />
                  )}
                </div>
              </th>
              <th 
                className="th-ltcg" 
                onClick={() => handleSort('ltcg')}
                style={{ cursor: "pointer", userSelect: "none" }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                  Long-term
                  {sortConfig.key === 'ltcg' ? (
                    sortConfig.direction === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />
                  ) : (
                    <ArrowUpDown size={14} style={{ opacity: 0.3 }} />
                  )}
                </div>
              </th>
              <th className="th-sell">Amount to Sell</th>
            </tr>
          </thead>
          <tbody>
            {visibleHoldings.map((holding) => {
              const key = getHoldingKey(holding);
              return (
                <HoldingRow
                  key={key}
                  holding={holding}
                  isSelected={selectedKeys.has(key)}
                  onToggle={() => toggleHolding(key)}
                />
              );
            })}
          </tbody>
        </table>
      </div>

      {holdings.length > INITIAL_VISIBLE && (
        <button
          className="view-all-btn"
          onClick={() => setShowAll(!showAll)}
          id="view-all-button"
        >
          {showAll ? "Show less" : "View all"}
        </button>
      )}
    </div>
  );
}
