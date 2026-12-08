import { getLocale, getTranslations } from "next-intl/server";
import { measure } from "@/components/projects/layout";
import type { LabEvidence } from "@/config/aiLabEvidence";
import { cn } from "@/lib/utils/cn";
import { DoodleCurves, type DoodleCurvesLabels } from "../labs/DoodleCurves";
import {
  DoodleEvaluation,
  type DoodleEvaluationLabels,
} from "../labs/DoodleEvaluation";
import { GameReplay, type GameReplayLabels } from "../labs/GameReplay";
import {
  InvencibleCurves,
  type InvencibleCurvesLabels,
} from "../labs/InvencibleCurves";
import { Scoreboard, type ScoreboardLabels } from "../labs/Scoreboard";
import { ShapeExplorer, type ShapeExplorerLabels } from "../labs/ShapeExplorer";
import { ShapeLab, type ShapeLabLabels } from "../labs/ShapeLab";

type LabFigureProps = {
  evidence: LabEvidence;
  className?: string;
};

/**
 * Demonstração ou gráfico dos destaques (SPEC-017): título, abertura e legenda em HTML de
 * servidor, o componente interativo no meio e um aviso para quem está sem JavaScript.
 * Os textos de cada demonstração (`aiLab.labs.<chave>`) chegam ao componente como dados,
 * porque só os namespaces de navegação vão ao navegador.
 */
export async function LabFigure({ evidence, className }: LabFigureProps) {
  const t = await getTranslations("aiLab.labs");
  const locale = await getLocale();
  const labels = <T,>() =>
    (t.raw as (key: string) => unknown)(evidence.lab) as T;

  const body = () => {
    switch (evidence.lab) {
      case "shapeLab":
        return <ShapeLab locale={locale} labels={labels<ShapeLabLabels>()} />;
      case "shapeExplorer":
        return (
          <ShapeExplorer
            locale={locale}
            labels={labels<ShapeExplorerLabels>()}
          />
        );
      case "doodleCurves":
        return (
          <DoodleCurves locale={locale} labels={labels<DoodleCurvesLabels>()} />
        );
      case "doodleEvaluation":
        return (
          <DoodleEvaluation
            locale={locale}
            labels={labels<DoodleEvaluationLabels>()}
          />
        );
      case "gameReplay":
        return <GameReplay labels={labels<GameReplayLabels>()} />;
      case "invencibleCurves":
        return (
          <InvencibleCurves
            locale={locale}
            labels={labels<InvencibleCurvesLabels>()}
          />
        );
      case "scoreboard":
        return <Scoreboard labels={labels<ScoreboardLabels>()} />;
    }
  };

  const withTitle = evidence.lab !== "scoreboard";
  return (
    <figure
      className={cn("max-w-full", className)}
      data-experiment-evidence="lab"
      data-lab-id={evidence.lab}
    >
      {withTitle ? (
        <>
          <h3 className="text-h4 text-foreground">
            {t(`${evidence.lab}.title`)}
          </h3>
          <p className="mt-2 mb-5 max-w-[36rem] text-body text-muted">
            {t(`${evidence.lab}.intro`)}
          </p>
        </>
      ) : null}
      {body()}
      <noscript>
        <p className="mt-3 text-small text-muted">{t("needsJs")}</p>
      </noscript>
      {withTitle ? (
        <figcaption className={cn("mt-4 text-small text-muted", measure)}>
          {t(`${evidence.lab}.caption`)}
        </figcaption>
      ) : null}
    </figure>
  );
}
