import type { AiLabExperimentKey } from "@/config/aiLab";
import { type EvidencePlacement, evidenceFor } from "@/config/aiLabEvidence";
import { CnnFilters } from "./CnnFilters";
import { CountsTable } from "./CountsTable";
import { ExperimentDiagram } from "./ExperimentDiagram";
import { ExperimentTerminal } from "./ExperimentTerminal";

type EvidenceFiguresProps = {
  experiment: AiLabExperimentKey;
  placement: EvidencePlacement;
};

/**
 * Figuras de um experimento em uma seção do detalhe (SPEC-016): terminal, tabelas de
 * contagens, filtros da CNN e diagrama do método, na ordem de `aiLabEvidence.ts`.
 * Sem figuras para o par, não renderiza nada.
 */
export function EvidenceFigures({
  experiment,
  placement,
}: EvidenceFiguresProps) {
  const items = evidenceFor(experiment, placement);

  if (items.length === 0) {
    return null;
  }

  return (
    <div className="space-y-10 pt-2">
      {items.map((item) => {
        if (item.type === "terminal") {
          return <ExperimentTerminal key={item.id} evidence={item} />;
        }
        if (item.type === "table") {
          return <CountsTable key={item.id} evidence={item} />;
        }
        if (item.type === "filters") {
          return <CnnFilters key={item.id} />;
        }
        return <ExperimentDiagram key={item.id} experiment={experiment} />;
      })}
    </div>
  );
}
