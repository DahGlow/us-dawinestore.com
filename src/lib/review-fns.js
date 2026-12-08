import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

const handleInput = z.object({
  handle: z.string().min(1).max(200),
  limit: z.number().min(1).max(20).optional(),
  cursor: z.string().max(400).nullish(),
});

export const listReviewsFn = createServerFn({ method: "GET" })
  .validator(handleInput)
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const page = await base44.entities.Review.filter(
      { product_handle: data.handle },
      { sort: "-created_date", limit: data.limit || 3, cursor: data.cursor || undefined },
    );

    const items = page?.items ?? (Array.isArray(page) ? page : []);
    const total = await base44.entities.Review.count({ product_handle: data.handle }).catch(() => items.length);

    let average = 0;
    try {
      const aggregate = await base44.entities.Review.aggregate({
        query: { product_handle: data.handle },
        avg: ["rating"],
      });
      average = Number(aggregate?.rows?.[0]?.avg_rating || 0);
    } catch {
      average = 0;
    }
    if (!average && items.length) {
      average = items.reduce((sum, review) => sum + Number(review.rating || 0), 0) / items.length;
    }

    return {
      items,
      next_cursor: page?.next_cursor ?? null,
      has_more: Boolean(page?.has_more),
      total,
      average: Number(average.toFixed(2)),
    };
  });

export const createReviewFn = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      product_handle: z.string().min(1).max(200),
      product_title: z.string().max(300).optional(),
      rating: z.number().min(1).max(5),
      title: z.string().max(120).optional(),
      body: z.string().min(4).max(4000),
      fit: z.enum(["Small", "True to size", "Large"]).optional(),
      size: z.string().max(30).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const user = context.user;
    const author = user?.full_name?.trim() || user?.email?.split("@")[0] || "DawineStore customer";
    return context.getBase44().entities.Review.create({
      product_handle: data.product_handle,
      product_title: data.product_title || "",
      rating: Math.round(data.rating),
      title: data.title || "",
      body: data.body.trim(),
      fit: data.fit || "True to size",
      size: data.size || "",
      author_name: author,
      helpful: 0,
    });
  });

export const markReviewHelpfulFn = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(100) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44().asServiceRole;
    const review = await base44.entities.Review.get(data.id);
    const helpful = Number(review?.helpful || 0) + 1;
    await base44.entities.Review.update(data.id, { helpful });
    return { helpful };
  });