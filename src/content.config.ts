import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { AREA_IDS } from './config/areas';
import { EDITION_ID, editionMismatch, isStudyId } from './lib/rules';

// Validation messages are in Spanish, like the field names.

/** Entry id = path without extension, e.g. `2026-12-03-slug/es`. */
const idFromPath = ({ entry }: { entry: string }) =>
  entry.replace(/\\/g, '/').replace(/\.(md|ya?ml)$/, '');

const articleMeta = defineCollection({
  loader: glob({
    pattern: '*/meta.yaml',
    base: './src/content/articulos',
    generateId: ({ entry }) => idFromPath({ entry }).replace(/\/meta$/, ''),
  }),
  schema: z
    .strictObject({
      fecha_publicacion: z.coerce.date(),
      edicion: z.string().regex(EDITION_ID, 'Formato AAAA-SNN, por ejemplo 2026-S49'),
      area: z.enum(AREA_IDS),
      nivel: z.union([z.literal(1), z.literal(2), z.literal(3)]),
      ejemplo: z.boolean().default(false),
      estudio: z.strictObject({
        titulo_original: z.string().min(1),
        autores: z.array(z.string().min(1)).min(1),
        publicado_en: z.string().min(1),
        fecha_estudio: z.coerce.date(),
        identificador: z
          .string()
          .refine(isStudyId, 'Debe ser un DOI (10.xxxx/...) o arXiv:XXXX.XXXXX'),
        enlace: z.url(),
        revisado_por_pares: z.boolean(),
        codigo: z.union([z.literal(''), z.url()]).default(''),
      }),
    })
    .superRefine((meta, ctx) => {
      const mismatch = editionMismatch(meta.fecha_publicacion, meta.edicion);
      if (mismatch) ctx.addIssue({ code: 'custom', path: ['edicion'], message: mismatch });
      if (meta.estudio.publicado_en === 'arXiv' && meta.estudio.revisado_por_pares) {
        ctx.addIssue({
          code: 'custom',
          path: ['estudio', 'revisado_por_pares'],
          message: 'Un estudio publicado solo en arXiv no está revisado por pares',
        });
      }
    }),
});

const articleTexts = defineCollection({
  loader: glob({ pattern: '*/{es,en}.md', base: './src/content/articulos', generateId: idFromPath }),
  schema: z.strictObject({
    titulo: z.string().min(1),
    pregunta: z.string().trim().min(1).endsWith('?', 'La pregunta debe terminar en «?»'),
    etiquetas: z.array(z.string().min(1)).default([]),
    detalles: z.array(z.string().min(1)).default([]),
    curiosidad: z.string().trim().min(1).optional(),
  }),
});

const editions = defineCollection({
  loader: glob({ pattern: '*/{es,en}.md', base: './src/content/ediciones', generateId: idFromPath }),
  schema: z.strictObject({}),
});

const pages = defineCollection({
  loader: glob({ pattern: '*/{es,en}.md', base: './src/content/paginas', generateId: idFromPath }),
  schema: z.strictObject({ titulo: z.string().min(1) }),
});

export const collections = { articleMeta, articleTexts, editions, pages };
