export const now = () => new Date();

export const monthAgo = (base = new Date()) => {
  const d = new Date(base);
  d.setMonth(d.getMonth() - 1);
  return d;
};