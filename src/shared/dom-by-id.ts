// Lay phan tu theo id — thieu la loi HTML, nem ngay thay vi de null lan xuong duoi.
export function byId<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (!found) throw new Error(`thieu phan tu #${id} trong ${location.pathname}`);
  return found as T;
}
