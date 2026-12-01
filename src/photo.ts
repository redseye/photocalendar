// The one photo lookup shared by the day page and the widgets.
import type { ImageRequireSource } from 'react-native';
import { photos } from './photos.generated';

// The day's own photo, else none (the day page and widgets show 「這天沒有圖片」).
export function photoFor(dateKey: string): ImageRequireSource | undefined {
  return photos[dateKey];
}
