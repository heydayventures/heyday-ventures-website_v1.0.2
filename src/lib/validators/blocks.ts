import { z } from "zod";
import type { BlockType } from "@prisma/client";

export const HeroContentSchema = z.object({
  headline: z.string().default("Heyday Ventures"),
  subhead: z.string().default(""),
  ctaLabel: z.string().default("Talk to us"),
  ctaHref: z.string().default("/contact"),
  imageUrl: z.string().optional().nullable(),
});

export const TextBlockSchema = z.object({
  title: z.string().default(""),
  body: z.string().default(""),
});

export const ImageBlockSchema = z.object({
  mediaId: z.string().optional().nullable(),
  url: z.string().default(""),
  alt: z.string().default(""),
});

export const FeatureGridSchema = z.object({
  items: z
    .array(
      z.object({
        title: z.string().default(""),
        body: z.string().default(""),
        href: z.string().optional(),
      }),
    )
    .default([]),
});

export const CtaSchema = z.object({
  title: z.string().default(""),
  body: z.string().default(""),
  ctaLabel: z.string().default("Talk to us"),
  ctaHref: z.string().default("/contact"),
});

export const StatsSchema = z.object({
  items: z
    .array(
      z.object({
        label: z.string().default(""),
        value: z.string().default(""),
      }),
    )
    .default([]),
});

export const CustomJsonSchema = z.record(z.string(), z.unknown()).default({});

export const BlockContentByType = {
  HERO: HeroContentSchema,
  TEXT_BLOCK: TextBlockSchema,
  IMAGE_BLOCK: ImageBlockSchema,
  FEATURE_GRID: FeatureGridSchema,
  CTA: CtaSchema,
  STATS: StatsSchema,
  CUSTOM_JSON: CustomJsonSchema,
} as const;

export type ParsedBlockContent = {
  [K in keyof typeof BlockContentByType]: z.infer<(typeof BlockContentByType)[K]>;
};

export function parseBlockContent(type: BlockType, raw: unknown) {
  const schema = BlockContentByType[type];
  const result = schema.safeParse(raw ?? {});
  if (result.success) return result.data;
  return schema.parse({});
}

export type ContentBlockRow = {
  id: string;
  type: BlockType;
  key: string;
  sortOrder: number;
  content: unknown;
};

export function parsePageBlocks<T extends ContentBlockRow>(blocks: T[]) {
  return blocks.map((block) => ({
    ...block,
    content: parseBlockContent(block.type, block.content),
  }));
}
