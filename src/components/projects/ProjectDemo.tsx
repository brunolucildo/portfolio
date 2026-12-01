import { getTranslations } from "next-intl/server";
import type { ProjectDemoConfig } from "@/config/projects";
import { cn } from "@/lib/utils/cn";
import { measure } from "./layout";
import { ProjectDemoPlayer } from "./ProjectDemoPlayer";

type ProjectDemoProps = {
  demo: ProjectDemoConfig | null;
  className?: string;
};

/**
 * Figura da demonstração em GIF do projeto (SPEC-015, RLX-RF-07): o quadro
 * estático com o botão de reprodução e a legenda, acima das telas. Sem demo,
 * não renderiza nada.
 */
export async function ProjectDemo({ demo, className }: ProjectDemoProps) {
  if (!demo) {
    return null;
  }

  const t = await getTranslations("projects");

  return (
    <figure className={className} data-project-demo={demo.key}>
      <ProjectDemoPlayer
        poster={demo.poster}
        gif={demo.gif}
        width={demo.width}
        height={demo.height}
        alt={t(`demo.${demo.key}.alt`)}
        labels={{
          play: t("demo.labels.play"),
          pause: t("demo.labels.pause"),
          error: t("demo.labels.error"),
        }}
      />
      <figcaption className={cn("mt-3 text-small text-muted", measure)}>
        {t(`demo.${demo.key}.caption`)}
      </figcaption>
    </figure>
  );
}
