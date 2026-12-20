export const STATUSES = ["Applied", "Online Test", "Interview", "Offer", "Rejected"];

export const formatDate = (value) => (value ? new Date(value).toLocaleDateString() : "-");
export const daysLeft = (value) => {
  if (!value) return "";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(value);
  due.setHours(0, 0, 0, 0);
  const diff = Math.round((due - today) / 86400000);
  if (diff < 0) return "Overdue";
  if (diff === 0) return "Due today";
  if (diff === 1) return "Due tomorrow";
  return `${diff} days left`;
};