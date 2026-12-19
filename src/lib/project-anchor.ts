export const projectAnchor = (name: string) =>
  "project-" + name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
