import type { Template } from "../../domain/models";

export const templateDetails: Record<
  string,
  { region: string; occasion: string }
> = {
  "monsoon-courtyard": { region: "Kerala", occasion: "Family memory" },
  "diwali-lights": { region: "India", occasion: "Diwali" },
  "train-home": { region: "India", occasion: "Homecoming" },
  "school-friends": { region: "India", occasion: "School reunion" },
  "maker-morning": { region: "Any region", occasion: "Business promotion" },
  "anniversary-table": { region: "Any region", occasion: "Anniversary" },
};
export type TemplateFilters = {
  query: string;
  category: string;
  region: string;
  style: string;
  duration: string;
};
export function matchesTemplate(
  template: Template,
  filters: TemplateFilters,
): boolean {
  const detail = templateDetails[template.id];
  const seconds = template.story.scenes.reduce(
    (sum, scene) => sum + scene.duration,
    0,
  );
  const search =
    `${template.story.title} ${template.story.synopsis} ${template.tags.join(" ")} ${detail?.occasion ?? ""} ${detail?.region ?? ""}`.toLocaleLowerCase();
  return (
    (filters.category === "All stories" ||
      template.category === filters.category) &&
    (filters.region === "Any region" || detail?.region === filters.region) &&
    (filters.style === "Any style" || template.story.style === filters.style) &&
    (filters.duration === "Any length" ||
      (filters.duration === "Under 30 sec" ? seconds < 30 : seconds >= 30)) &&
    search.includes(filters.query.trim().toLocaleLowerCase())
  );
}
