import type { TechIconDef } from "@/data/techIcons";

/** Props for {@link TechGlyph}. */
export interface TechGlyphProps {
  /** Which icon to draw, from techIcons. */
  def: TechIconDef;
  /** Width and height in pixels. */
  size: number;
}

/** Draws a technology icon: a Simple Icons brand path, or a Lucide icon for brands without one. Decorative only. */
const TechGlyph = ({ def, size }: TechGlyphProps) =>
  def.kind === "svg" ? (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={def.color} aria-hidden="true"><path d={def.path} /></svg>
  ) : (
    <def.Icon size={size} color={def.color} strokeWidth={2} aria-hidden="true" />
  );

export default TechGlyph;
