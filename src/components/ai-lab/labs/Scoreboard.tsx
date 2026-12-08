import { invencibleScoreboard } from "@/config/invencibleData";
import { cn } from "@/lib/utils/cn";

export type ScoreboardLabels = {
  caption: string;
  opponent: string;
  wins: string;
  draws: string;
  losses: string;
  games: string;
  groupNetwork: string;
  groupSearch: string;
  bots: readonly [string, string, string, string, string, string];
  legend: string;
};

type ScoreboardProps = {
  labels: ScoreboardLabels;
};

const cell = "px-3 py-2 text-small tabular-nums text-foreground";
const head = "px-3 py-2 text-small font-medium text-muted";

/**
 * Placar da rede contra os seis bots de referência (SPEC-017, LAB-RF-11), de
 * `evidence/summary.json`: vitórias, empates e derrotas em 10 partidas de cores
 * alternadas. A barra é só reforço visual; os números estão nas células.
 */
export function Scoreboard({ labels }: ScoreboardProps) {
  const groups = [
    { id: "network", title: labels.groupNetwork },
    { id: "networkSearch", title: labels.groupSearch },
  ] as const;

  return (
    <figure data-lab="scoreboard" className="max-w-full">
      <section
        aria-label={labels.caption}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: o placar rola na horizontal em telas estreitas e o bloco precisa de foco para ser operado pelo teclado
        tabIndex={0}
        className="relative max-w-[48rem] overflow-x-auto rounded-lg border border-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <table className="w-full text-left">
          <caption className="border-t border-border bg-surface px-3 py-2 text-left text-small text-muted [caption-side:bottom]">
            {labels.caption}
          </caption>
          <thead>
            <tr className="border-b border-border">
              <th scope="col" className={head}>
                {labels.opponent}
              </th>
              <th scope="col" className={head}>
                {labels.wins}
              </th>
              <th scope="col" className={head}>
                {labels.draws}
              </th>
              <th scope="col" className={head}>
                {labels.losses}
              </th>
              <th scope="col" className={cn(head, "hidden w-40 sm:table-cell")}>
                <span className="sr-only">{labels.games}</span>
              </th>
            </tr>
          </thead>
          {groups.map((group) => (
            <tbody key={group.id}>
              <tr className="border-b border-border bg-surface">
                <th
                  scope="colgroup"
                  colSpan={5}
                  className="px-3 py-2 text-small font-medium text-foreground"
                >
                  {group.title}
                </th>
              </tr>
              {labels.bots.map((bot, index) => {
                const [wins, draws, losses] = invencibleScoreboard[
                  `${group.id}-${index}`
                ] ?? [0, 0, 0];
                return (
                  <tr
                    key={bot}
                    className="border-b border-border"
                    data-row={`${group.id}-${index}`}
                  >
                    <th scope="row" className={cn(cell, "font-normal")}>
                      {bot}
                    </th>
                    <td className={cell}>{wins}</td>
                    <td className={cell}>{draws}</td>
                    <td className={cell}>{losses}</td>
                    <td
                      className="hidden px-3 py-2 sm:table-cell"
                      aria-hidden="true"
                    >
                      <span className="flex h-2.5 w-36 gap-px overflow-hidden rounded-full bg-border">
                        <span
                          className="bg-primary"
                          style={{ flexGrow: wins }}
                        />
                        <span
                          className="bg-muted"
                          style={{ flexGrow: draws }}
                        />
                        <span
                          className="bg-error"
                          style={{ flexGrow: losses }}
                        />
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          ))}
        </table>
      </section>
      <figcaption className="mt-3 max-w-[39rem] text-small text-muted">
        {labels.legend}
      </figcaption>
    </figure>
  );
}
