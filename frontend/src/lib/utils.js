export function formatMessageTime(date) {
  return new Date(date).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

// "today at 14:05", "yesterday at 09:12", "Nov 28 at 18:00" (year added if not this year)
export function formatLastSeen(date) {
  if (!date) return null;
  const d = new Date(date);
  const now = new Date();
  const time = formatMessageTime(d);

  const startOfDay = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  // Math.round absorbs the 23/25-hour days around daylight-saving changes
  const daysAgo = Math.round((startOfDay(now) - startOfDay(d)) / 86_400_000);

  if (daysAgo <= 0) return `today at ${time}`;
  if (daysAgo === 1) return `yesterday at ${time}`;
  const day = d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    ...(d.getFullYear() !== now.getFullYear() && { year: "numeric" }),
  });
  return `${day} at ${time}`;
}

export function getPresenceText(user, isOnline) {
  if (isOnline) return "Online";
  return user?.lastSeen ? `Last seen ${formatLastSeen(user.lastSeen)}` : "Offline";
}

// Axios errors without a response (network down, server offline) have no `response`
export function getErrorMessage(error, fallback = "Something went wrong") {
  return error?.response?.data?.message || error?.message || fallback;
}
