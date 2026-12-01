import { getTranslations } from "next-intl/server";
import {
  type CountsTableEvidence,
  judgeCounts,
  loraCounts,
} from "@/config/aiLabEvidence";
import { cn } from "@/lib/utils/cn";

type CountsTableProps = {
  evidence: CountsTableEvidence;
  className?: string;
};

const cell = "px-4 py-3 text-small text-foreground";
const head = "px-4 py-3 text-small font-medium text-muted";

/**
 * Tabelas de contagens "X de Y" (SPEC-016, ILU-RF-14): só texto e números em células,
 * sem barras, sem cor que codifique magnitude e sem percentuais. A legenda é o
 * `caption` da própria tabela.
 */
export async function CountsTable({ evidence, className }: CountsTableProps) {
  const t = await getTranslations("aiLab");
  const count = (value: number, total: number) =>
    t("evidence.tables.countOf", { count: value, total });

  return (
    <figure
      className={cn("max-w-full", className)}
      data-experiment-evidence="table"
      data-table-id={evidence.id}
    >
      <div className="max-w-[48rem] overflow-x-auto rounded-lg border border-border">
        {evidence.table === "judge" ? (
          <table className="w-full text-left">
            <caption className="border-t border-border bg-surface px-4 py-3 text-left text-small text-muted [caption-side:bottom]">
              {t("evidence.captions.judgeTable")}
            </caption>
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className={head}>
                  {t("evidence.tables.judge.statements")}
                </th>
                <th scope="col" className={head}>
                  {t("evidence.tables.judge.rejected")}
                </th>
                <th scope="col" className={head}>
                  {t("evidence.tables.judge.accepted")}
                </th>
              </tr>
            </thead>
            <tbody>
              {judgeCounts.rows.map((row) => (
                <tr key={row.key} className="border-b border-border">
                  <th scope="row" className={cn(cell, "font-normal")}>
                    {t(`evidence.tables.judge.${row.key}`, {
                      total: judgeCounts.total,
                    })}
                  </th>
                  <td className={cell}>{row.rejected}</td>
                  <td className={cell}>{row.accepted}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="w-full text-left">
            <caption className="border-t border-border bg-surface px-4 py-3 text-left text-small text-muted [caption-side:bottom]">
              {t("evidence.captions.loraTable")}
            </caption>
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className={head}>
                  {t("evidence.tables.lora.measure")}
                </th>
                <th scope="col" className={head}>
                  {t("evidence.tables.lora.off")}
                </th>
                <th scope="col" className={head}>
                  {t("evidence.tables.lora.on")}
                </th>
              </tr>
            </thead>
            <tbody>
              {loraCounts.rows.map((row) => (
                <tr key={row.key} className="border-b border-border">
                  <th scope="row" className={cn(cell, "font-normal")}>
                    {t(`evidence.tables.lora.${row.key}`)}
                  </th>
                  <td className={cell}>{count(row.off, row.total)}</td>
                  <td className={cell}>{count(row.on, row.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </figure>
  );
}
