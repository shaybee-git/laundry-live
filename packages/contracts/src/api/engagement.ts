import { z } from 'zod';
import { Id, Instant } from './common';

export const NotificationKind = z.enum(['order', 'offer']);

export const AppNotification = z.object({
  id: Id,
  kind: NotificationKind,
  icon: z.string().max(40),
  title: z.string().max(80),
  body: z.string().max(160),
  at: Instant,
  read: z.boolean(),
  /** In-app path the tap opens, e.g. `/order/01J…`. Never an external URL. */
  link: z
    .string()
    .regex(/^\/[A-Za-z0-9/_-]*$/)
    .max(120),
});
export type AppNotification = z.infer<typeof AppNotification>;

export const NotificationList = z.object({
  items: z.array(AppNotification).max(100),
  unread: z.int().min(0),
});
export type NotificationList = z.infer<typeof NotificationList>;

export const ChatMessage = z.object({
  id: Id,
  from: z.enum(['me', 'rider', 'support']),
  text: z.string().max(1000),
  at: Instant,
  read: z.boolean(),
});
export type ChatMessage = z.infer<typeof ChatMessage>;

export const ChatThread = z.object({
  orderId: Id,
  rider: z.object({ name: z.string().max(60), initials: z.string().max(3) }),
  etaMinutes: z.int().min(0).max(600).nullable(),
  messages: z.array(ChatMessage).max(500),
  /** The other side is typing right now. */
  typing: z.boolean(),
});
export type ChatThread = z.infer<typeof ChatThread>;

export const SendChatMessage = z.strictObject({ text: z.string().trim().min(1).max(1000) });

export const Faq = z.object({
  id: Id,
  question: z.string().max(160),
  answer: z.string().max(1000),
});
export type Faq = z.infer<typeof Faq>;
export const FaqList = z.object({ items: z.array(Faq).max(100) });
