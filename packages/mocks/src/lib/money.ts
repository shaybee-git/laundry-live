/** Seed prices are written in rupees for readability; the API speaks paisa. */
export const rs = (rupees: number): number => Math.round(rupees * 100);
