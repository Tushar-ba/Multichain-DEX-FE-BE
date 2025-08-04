export * from "./dashboard/dashboard";
export * from "./Token/Token";
export * from "./Slippage/slippage";
export * from "./liquidity/Liquidity";
export * from "./wallet/wallet";

export const resetApp = (payload) => ({
  type: "RESET_APP",
  payload,
});
