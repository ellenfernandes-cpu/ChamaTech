import { useContext } from "react";
import { ChamaAIContext } from "./ChamaAIContext";

export function useChamaAI() {
  return useContext(ChamaAIContext);
}
