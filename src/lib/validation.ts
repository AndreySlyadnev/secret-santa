import { z } from "zod";

const emailRule = z
  .string()
  .trim()
  .max(200)
  .refine((v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), {
    message: "Некорректный email",
  });

export const createGroupSchema = z.object({
  name: z.string().trim().min(1, "Укажите название группы").max(100),
  organizerName: z.string().trim().min(1, "Укажите ваше имя").max(100),
  organizerEmail: emailRule,
  budget: z.string().trim().max(100).optional(),
  deadline: z.string().trim().max(100).optional(),
});

export const addMembersSchema = z.object({
  key: z.string().min(1),
  members: z
    .array(
      z.object({
        name: z.string().trim().min(1, "Укажите имя").max(100),
        email: emailRule.optional(),
      }),
    )
    .min(1, "Добавьте хотя бы одного участника")
    .max(500),
});

export const organizerKeySchema = z.object({
  key: z.string().min(1),
});

export const confirmSchema = z.object({
  name: z.string().trim().min(1, "Укажите имя").max(100),
});

export const wishlistSchema = z.object({
  wishlist: z.string().trim().max(2000).optional(),
});
