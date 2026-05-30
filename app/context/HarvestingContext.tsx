"use client";

import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useMemo,
  useCallback,
} from "react";
import { Holding, CapitalGains } from "../types";
import { fetchHoldings, fetchCapitalGains } from "../api/mockApi";

/* ── helpers ─────────────────────────────────────────────── */

export function getHoldingKey(h: Holding): string {
  return `${h.coin}::${h.coinName}`;
}

/* ── state shape ─────────────────────────────────────────── */

interface HarvestingState {
  holdings: Holding[];
  capitalGains: CapitalGains | null;
  selectedKeys: Set<string>;
  isLoading: boolean;
  error: string | null;
}

const initialState: HarvestingState = {
  holdings: [],
  capitalGains: null,
  selectedKeys: new Set(),
  isLoading: true,
  error: null,
};

/* ── actions ─────────────────────────────────────────────── */

type Action =
  | { type: "LOAD_SUCCESS"; holdings: Holding[]; capitalGains: CapitalGains }
  | { type: "LOAD_ERROR"; error: string }
  | { type: "TOGGLE_HOLDING"; key: string }
  | { type: "TOGGLE_ALL" };

function reducer(state: HarvestingState, action: Action): HarvestingState {
  switch (action.type) {
    case "LOAD_SUCCESS":
      return {
        ...state,
        holdings: action.holdings,
        capitalGains: action.capitalGains,
        isLoading: false,
        error: null,
      };
    case "LOAD_ERROR":
      return { ...state, isLoading: false, error: action.error };
    case "TOGGLE_HOLDING": {
      const next = new Set(state.selectedKeys);
      if (next.has(action.key)) next.delete(action.key);
      else next.add(action.key);
      return { ...state, selectedKeys: next };
    }
    case "TOGGLE_ALL": {
      const allKeys = state.holdings.map(getHoldingKey);
      const allSelected = allKeys.every((k) => state.selectedKeys.has(k));
      return {
        ...state,
        selectedKeys: allSelected ? new Set() : new Set(allKeys),
      };
    }
    default:
      return state;
  }
}

/* ── derived computations ────────────────────────────────── */

function computeAfterHarvesting(
  base: CapitalGains,
  holdings: Holding[],
  selectedKeys: Set<string>
): CapitalGains {
  let stcgProfits = base.stcg.profits;
  let stcgLosses = base.stcg.losses;
  let ltcgProfits = base.ltcg.profits;
  let ltcgLosses = base.ltcg.losses;

  for (const h of holdings) {
    if (!selectedKeys.has(getHoldingKey(h))) continue;

    // short-term
    if (h.stcg.gain >= 0) {
      stcgProfits += h.stcg.gain;
    } else {
      stcgLosses += Math.abs(h.stcg.gain);
    }

    // long-term
    if (h.ltcg.gain >= 0) {
      ltcgProfits += h.ltcg.gain;
    } else {
      ltcgLosses += Math.abs(h.ltcg.gain);
    }
  }

  return {
    stcg: { profits: stcgProfits, losses: stcgLosses },
    ltcg: { profits: ltcgProfits, losses: ltcgLosses },
  };
}

/* ── context value ───────────────────────────────────────── */

interface HarvestingContextValue {
  holdings: Holding[];
  capitalGains: CapitalGains | null;
  afterHarvestingGains: CapitalGains | null;
  selectedKeys: Set<string>;
  isLoading: boolean;
  error: string | null;
  preRealisedGains: number;
  postRealisedGains: number;
  savings: number;
  toggleHolding: (key: string) => void;
  toggleAll: () => void;
}

const HarvestingContext = createContext<HarvestingContextValue | null>(null);

/* ── provider ────────────────────────────────────────────── */

export function HarvestingProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [holdings, cgResponse] = await Promise.all([
          fetchHoldings(),
          fetchCapitalGains(),
        ]);
        if (!cancelled) {
          dispatch({
            type: "LOAD_SUCCESS",
            holdings,
            capitalGains: cgResponse.capitalGains,
          });
        }
      } catch (e) {
        if (!cancelled) {
          dispatch({
            type: "LOAD_ERROR",
            error: e instanceof Error ? e.message : "Failed to load data",
          });
        }
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const afterHarvestingGains = useMemo(() => {
    if (!state.capitalGains) return null;
    return computeAfterHarvesting(
      state.capitalGains,
      state.holdings,
      state.selectedKeys
    );
  }, [state.capitalGains, state.holdings, state.selectedKeys]);

  const preRealisedGains = useMemo(() => {
    if (!state.capitalGains) return 0;
    const netST =
      state.capitalGains.stcg.profits - state.capitalGains.stcg.losses;
    const netLT =
      state.capitalGains.ltcg.profits - state.capitalGains.ltcg.losses;
    return netST + netLT;
  }, [state.capitalGains]);

  const postRealisedGains = useMemo(() => {
    if (!afterHarvestingGains) return 0;
    const netST =
      afterHarvestingGains.stcg.profits - afterHarvestingGains.stcg.losses;
    const netLT =
      afterHarvestingGains.ltcg.profits - afterHarvestingGains.ltcg.losses;
    return netST + netLT;
  }, [afterHarvestingGains]);

  const savings = useMemo(() => {
    const diff = preRealisedGains - postRealisedGains;
    return diff > 0 ? diff : 0;
  }, [preRealisedGains, postRealisedGains]);

  const toggleHolding = useCallback(
    (key: string) => dispatch({ type: "TOGGLE_HOLDING", key }),
    []
  );

  const toggleAll = useCallback(
    () => dispatch({ type: "TOGGLE_ALL" }),
    []
  );

  const value: HarvestingContextValue = {
    holdings: state.holdings,
    capitalGains: state.capitalGains,
    afterHarvestingGains,
    selectedKeys: state.selectedKeys,
    isLoading: state.isLoading,
    error: state.error,
    preRealisedGains,
    postRealisedGains,
    savings,
    toggleHolding,
    toggleAll,
  };

  return (
    <HarvestingContext.Provider value={value}>
      {children}
    </HarvestingContext.Provider>
  );
}

/* ── hook ────────────────────────────────────────────────── */

export function useHarvesting(): HarvestingContextValue {
  const ctx = useContext(HarvestingContext);
  if (!ctx)
    throw new Error("useHarvesting must be used inside HarvestingProvider");
  return ctx;
}
