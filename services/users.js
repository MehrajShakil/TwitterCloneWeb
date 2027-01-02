// User requests that aren't about the signed-in account (that's AuthProvider).
import { api } from "./api";

// Up to 5 other users whose username or name starts with `query`.
export async function searchUsers(query) {
  const dtos = await api(`/api/users/search?q=${encodeURIComponent(query)}`);
  return dtos.map((dto) => ({
    id: dto.id,
    name: dto.name,
    username: dto.username,
    avatar: dto.avatarUrl ?? "", // "" -> initials
  }));
}
