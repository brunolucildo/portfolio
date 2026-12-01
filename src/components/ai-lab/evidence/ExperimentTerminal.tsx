import { getTranslations } from "next-intl/server";
import { measure } from "@/components/projects/layout";
import type { TerminalEvidence } from "@/config/aiLabEvidence";
import { cn } from "@/lib/utils/cn";
import { type PlayerLine, TerminalPlayer } from "./TerminalPlayer";

type ExperimentTerminalProps = {
  evidence: TerminalEvidence;
  className?: string;
};

/**
 * Terminal que reproduz uma saída com fonte registrada (SPEC-016, ILU-RF-03 a
 * ILU-RF-05): o tipo da saída, o aviso de que nada roda no navegador, a fonte com
 * link e a legenda do que foi omitido ou convertido.
 */
export async function ExperimentTerminal({
  evidence,
  className,
}: ExperimentTerminalProps) {
  const t = await getTranslations("aiLab");
  const tNav = await getTranslations("navigation");

  const lines: PlayerLine[] = evidence.lines.map((line) =>
    line.role === "omission"
      ? { role: "omission", text: t(`evidence.omissions.${line.key}`) }
      : line,
  );

  return (
    <figure
      className={cn("max-w-full", className)}
      data-experiment-evidence="terminal"
      data-terminal-id={evidence.id}
      data-terminal-kind={evidence.kind}
    >
      <div className="max-w-[48rem] rounded-lg border border-border bg-surface">
        <TerminalPlayer
          lines={lines}
          kindLabel={t(`evidence.kind.${evidence.kind}`)}
          lang={evidence.lang}
          labels={{ skip: t("evidence.skip"), replay: t("evidence.replay") }}
        />
      </div>
      <p className={cn("mt-3 text-small text-muted", measure)}>
        {t("evidence.notice")}
      </p>
      <p className={cn("mt-1 text-small text-muted", measure)}>
        {t("evidence.source")}:{" "}
        <a
          href={evidence.source.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary underline-offset-4 hover:underline"
        >
          {evidence.source.label}
          <span className="sr-only"> {tNav("newTab")}</span>
        </a>
      </p>
      <figcaption className={cn("mt-1 text-small text-muted", measure)}>
        {t(`evidence.captions.${evidence.caption}`)}
      </figcaption>
    </figure>
  );
}
