import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { measure } from "@/components/projects/layout";
import type { GalleryEvidence } from "@/config/aiLabEvidence";
import { cn } from "@/lib/utils/cn";

type ExperimentGalleryProps = {
  evidence: GalleryEvidence;
  className?: string;
};

/**
 * Capturas reais dos aplicativos (SPEC-017, LAB-RF-12): cada imagem abre em tamanho
 * original em outra aba. Largura e altura declaradas evitam deslocamento de layout e
 * as imagens carregam sob demanda. A legenda diz o que é, que a interface do app é em
 * português e de onde vem a captura.
 */
export async function ExperimentGallery({
  evidence,
  className,
}: ExperimentGalleryProps) {
  const t = await getTranslations("aiLab");
  const tNav = await getTranslations("navigation");
  const many = evidence.images.length > 1;

  return (
    <figure
      className={cn("max-w-full", className)}
      data-experiment-evidence="gallery"
      data-gallery-id={evidence.id}
    >
      <div
        className={cn("grid gap-4", many ? "md:grid-cols-2" : "max-w-[48rem]")}
      >
        {evidence.images.map((image) => (
          <a
            key={image.src}
            href={image.src}
            target="_blank"
            rel="noopener noreferrer"
            style={many ? { maxWidth: image.width } : undefined}
            className="group block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-primary"
          >
            <Image
              src={image.src}
              alt={t(`images.${image.alt}`)}
              width={image.width}
              height={image.height}
              sizes={
                many
                  ? "(min-width: 1024px) 420px, (min-width: 768px) 45vw, 100vw"
                  : "(min-width: 1024px) 760px, 100vw"
              }
              className="h-auto w-full rounded-lg border border-border transition-colors duration-(--duration-fast) group-hover:border-neural-purple/60"
            />
            <span className="sr-only">
              {t("evidence.gallery.open")} {tNav("newTab")}
            </span>
          </a>
        ))}
      </div>
      <figcaption className={cn("mt-3 text-small text-muted", measure)}>
        {t(`evidence.captions.${evidence.caption}`)}
      </figcaption>
    </figure>
  );
}
