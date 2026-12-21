import { getTranslations } from "next-intl/server";
import { measure } from "@/components/projects/layout";
import { Container } from "@/components/ui/Container";
import { technologyCategories } from "@/config/technologies";
import { TechnologyCategorySection } from "./TechnologyCategorySection";
import { TechnologySearch } from "./TechnologySearch";

/** Conteúdo da página Technologies (SPEC-005): abertura e categorias. */
export async function TechnologiesContent() {
  const t = await getTranslations("technologies");
  const tProjects = await getTranslations("projects");

  return (
    <div className="py-20 md:py-24">
      <Container>
        <header className="pb-16 md:pb-20">
          <h1 className="text-h1 text-foreground">{t("title")}</h1>
          <p className={`mt-6 text-body-lg text-muted ${measure}`}>
            {t("intro")}
          </p>
          <p className="mt-4 max-w-[30rem] text-small text-muted">
            {t("note")}
          </p>
        </header>

        <TechnologySearch
          listId="technologies-list"
          entries={technologyCategories.flatMap((category) =>
            category.technologies.map((technology) => ({
              name: technology.name,
              terms: [
                ...(technology.experience ? [t("experience")] : []),
                ...technology.projects.map((key) =>
                  tProjects(`items.${key}.name`),
                ),
              ],
            })),
          )}
          labels={{
            label: t("search.label"),
            placeholder: t("search.placeholder"),
            clear: t("search.clear"),
            suggestions: t("search.suggestions"),
            showing: t("search.showing"),
            of: t("search.of"),
            empty: t("search.empty"),
          }}
        />

        <div id="technologies-list">
          {technologyCategories.map((category) => (
            <TechnologyCategorySection key={category.key} category={category} />
          ))}
        </div>
      </Container>
    </div>
  );
}
