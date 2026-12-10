const icons = import.meta.glob("../assets/tech/*.svg", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;

type TechIconProps = {
  name: string;
  variant: "light" | "dark";
  className?: string;
};

export const TechIcon = ({ name, variant, className }: TechIconProps) => {
  const src = icons[`../assets/tech/${name}-${variant}.svg`];
  if (!src) return null;

  return <img src={src} alt="" aria-hidden="true" loading="lazy" decoding="async" width={20} height={20} className={className} />;
};
