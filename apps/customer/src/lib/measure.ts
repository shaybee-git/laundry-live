import type { ComponentRef } from 'react';
import type { View } from 'react-native';

export type Measurable = ComponentRef<typeof View>;

/** Centre of a view in window coordinates, for the fly-to-basket dot. */
export function centreOf(view: Measurable | null): Promise<{ x: number; y: number } | null> {
  return new Promise((resolve) => {
    if (!view) {
      resolve(null);
      return;
    }
    view.measureInWindow((x, y, width, height) => resolve({ x: x + width / 2, y: y + height / 2 }));
  });
}
