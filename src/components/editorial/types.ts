import type { CourseManifest, CourseUnit, Doc } from '../../data/manifest';
import type { Design } from '../../data/design';
import type { MaterialType } from '../../data/materialTypes';

export interface StudentUnitProps {
  manifest: CourseManifest;
  unit: CourseUnit;
  title: string;
  eyebrow: string;
  back: { href: string; label: string };
  /** Student intro from the unit's content entry; absent for review units. */
  intro?: { hook: string; guidingQuestion?: string; realWorld: { title: string; blurb: string }[]; iCan: string[] };
  Content?: any;
  /** Used as the hero text when there is no intro. */
  description?: string;
  /** Whether this unit has a parent guide; otherwise Parent goes to the overview. */
  hasParentGuide?: boolean;
  actions?: { href: string; title: string; description: string; cta: string }[];
  prev?: CourseUnit;
  next?: CourseUnit;
  /** The strand workbook (Math), shown as "Workbook" in the toolkit. */
  strandWorkbook?: { label: string; href: string };
  /** Extra toolkit entries after the built-in ones (Math 9: Worksheet Creator). */
  toolkitExtra?: ToolItem[];
  /** Force a look; otherwise the course switch in src/data/design.ts decides. */
  design?: Design;
  /** Marks a style-try preview. */
  preview?: boolean;
}

export interface ToolItem {
  label: string;
  href: string;
  type: MaterialType;
  hint?: string;
  /** SVG shapes on a 24 px grid, instead of the type's icon. */
  icon?: string;
}

export interface QuickLink {
  label: string;
  href: string;
  type: MaterialType;
  hint?: string;
}

export type { Doc };
