import { demoCase } from "../data/demoCase";
import type { CaseFile, ReviewState } from "../types";
import { analyzeCase, setReviewState } from "./analyze";

type Listener = () => void;

let caseFile: CaseFile = analyzeCase(demoCase);
const listeners = new Set<Listener>();

function emit() {
  for (const listener of listeners) listener();
}

export function getCaseFile(): CaseFile {
  return caseFile;
}

export function subscribeCaseFile(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function reviewCaseItem(
  kind: "risk" | "matrix",
  id: string,
  state: ReviewState,
  actor = "demo-reviewer",
): void {
  caseFile = setReviewState(caseFile, kind, id, state, actor);
  emit();
}

export function reanalyzeCase(): void {
  caseFile = analyzeCase(demoCase);
  emit();
}
