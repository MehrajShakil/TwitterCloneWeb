// Every notification request lives here. The API always uses the signed-in user.
import { api } from "./api";

function toNotification(dto) {
  return {
    id: dto.id,
    message: dto.message, // "liked your tweet"
    name: dto.actorName,
    username: dto.actorUsername,
    avatar: dto.actorAvatarUrl ?? "", // "" -> initials
    tweetId: dto.tweetId,
    commentId: dto.commentId,
    preview: dto.preview,
    isRead: dto.isRead,
    createdAt: dto.createdAt,
  };
}

// Newest first, 20 at a time. `before` is the createdAt of the last one you have.
export async function getNotifications(before) {
  const query = before ? `?before=${encodeURIComponent(before)}` : "";
  const res = await api(`/api/notifications${query}`);
  return { notifications: res.notifications.map(toNotification), hasMore: res.hasMore };
}

export const getUnreadCount = async () => (await api("/api/notifications/unread-count")).count;

export async function markAsRead(id) {
  try {
    await api(`/api/notifications/${id}/read`, { method: "PATCH" });
  } catch (err) {
    if (err.status !== 404) throw err; // 404 = already gone, for example after an unlike
  }
}

export const markAllAsRead = () => api("/api/notifications/read-all", { method: "PATCH" });
