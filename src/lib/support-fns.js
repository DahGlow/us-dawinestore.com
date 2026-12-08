import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { answerSupportQuestion } from "@/lib/support.server";

const historyItem = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().max(2000),
});

function summarize(thread) {
  const messages = Array.isArray(thread.messages) ? thread.messages : [];
  return {
    id: thread.id,
    title: thread.title || "Customer service chat",
    preview: thread.preview || "",
    agent_requested: Boolean(thread.agent_requested),
    message_count: messages.length,
    updated_date: thread.updated_date || thread.created_date || null,
  };
}

export const supportChatFn = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      threadId: z.string().max(120).nullish(),
      message: z.string().min(1).max(600),
      history: z.array(historyItem).max(12).optional(),
      wishlist: z.array(z.string().max(200)).max(20).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const user = context.user;
    const entities = context.getBase44().entities;

    let existing = null;
    if (data.threadId) {
      existing = await entities.SupportThread.get(data.threadId).catch(() => null);
      if (existing && existing.created_by_id !== user.id) existing = null;
    }

    const prior = Array.isArray(existing?.messages) && existing.messages.length ? existing.messages : data.history ?? [];

    const answer = await answerSupportQuestion({
      message: data.message,
      history: prior,
      user,
      wishlist: data.wishlist ?? [],
      base44: context.getBase44().asServiceRole,
    });

    const at = new Date().toISOString();
    const messages = [
      ...prior.slice(-20),
      { role: "user", content: data.message, at },
      { role: "assistant", content: answer.reply, products: answer.products, collections: answer.collections, at },
    ];

    const patch = {
      title: existing?.title || data.message.slice(0, 90),
      preview: answer.reply.slice(0, 140),
      messages,
    };

    const record = existing
      ? await entities.SupportThread.update(existing.id, patch)
      : await entities.SupportThread.create(patch);

    return { threadId: record.id, ...answer };
  });

export const getSupportThreadFn = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(120) }))
  .handler(async ({ data, context }) => {
    const thread = await context.getBase44().entities.SupportThread.get(data.id).catch((error) => {
      if (error?.status === 404) return null;
      throw error;
    });
    if (!thread || thread.created_by_id !== context.user.id) return null;
    return {
      id: thread.id,
      title: thread.title,
      rated: Boolean(thread.rated),
      messages: (thread.messages ?? []).map((message) => ({
        role: message.role,
        content: message.content,
        products: message.products ?? [],
        collections: message.collections ?? [],
      })),
    };
  });

export const listSupportThreadsFn = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const page = await context.getBase44().entities.SupportThread.filter({}, { sort: "-updated_date", limit: 20 });
    const items = (page?.items ?? page ?? []).filter((thread) => thread.created_by_id === context.user.id);
    return items.map(summarize);
  });

export const rateSupportThreadFn = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(120) }))
  .handler(async ({ data, context }) => {
    const thread = await context.getBase44().entities.SupportThread.get(data.id).catch(() => null);
    if (!thread || thread.created_by_id !== context.user.id) return { ok: false };
    await context.getBase44().entities.SupportThread.update(thread.id, { rated: true });
    return { ok: true };
  });

export const leaveSupportMessageFn = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ threadId: z.string().max(120).nullish(), message: z.string().min(1).max(600) }))
  .handler(async ({ data, context }) => {
    const entities = context.getBase44().entities;
    const at = new Date().toISOString();
    const entry = { role: "user", content: data.message, at };

    if (data.threadId) {
      const thread = await entities.SupportThread.get(data.threadId).catch(() => null);
      if (thread && thread.created_by_id === context.user.id) {
        await entities.SupportThread.update(thread.id, {
          agent_requested: true,
          preview: `Agent requested: ${data.message.slice(0, 110)}`,
          messages: [...(thread.messages ?? []).slice(-20), entry],
        });
        return { ok: true, threadId: thread.id };
      }
    }

    const record = await entities.SupportThread.create({
      title: data.message.slice(0, 90),
      preview: `Agent requested: ${data.message.slice(0, 110)}`,
      agent_requested: true,
      messages: [entry],
    });
    return { ok: true, threadId: record.id };
  });