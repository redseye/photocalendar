// iOS home-screen widget layout (expo-widgets), the counterpart of the Android
// widgets in widget.tsx. The 'widget' function is turned into a string at build
// time and runs inside the widget extension on its own: it can only use
// @expo/ui/swift-ui and its props, not even the other constants in this file.
// Keep this file free of other imports: app.json's initialLayout bundles it at
// build time with every package stubbed out.
import { HStack, Image, Text, ZStack } from '@expo/ui/swift-ui';
import {
  aspectRatio,
  background,
  clipShape,
  containerBackground,
  font,
  foregroundStyle,
  frame,
  padding,
  resizable,
  scaleEffect,
  shapes,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

// Strings only: the timeline is kept in UserDefaults, which can't hold null.
export interface PhotoWidgetProps {
  imageUri: string; // file:// URI in widgetsDirectory, '' when the day has no photo
  question: string; // the day's question (questions.ts), '' when there is none
}

const PhotoWidgetLayout = (props: PhotoWidgetProps, environment: WidgetEnvironment) => {
  'widget';
  // Same as src/colors.ts.
  const surface = '#FFFDF8';
  const textColor = '#3D352E';
  const muted = '#8A7F73';
  const placeholder = '#EDE7DD';
  const isMedium = environment.widgetFamily === 'systemMedium';

  const root = [
    frame({ maxWidth: Infinity, maxHeight: Infinity }),
    background(surface),
    containerBackground(surface, 'widget'),
  ];

  const placeholderBox = [
    frame({ maxWidth: Infinity, maxHeight: Infinity }),
    background(placeholder, shapes.roundedRectangle({ cornerRadius: 8 })),
  ];
  // Shown whole, keeping the photo's own aspect ratio, and centred in its box.
  const photoBox = [
    resizable(),
    aspectRatio({ contentMode: 'fit' }),
    clipShape('roundedRectangle', 8),
    frame({ maxWidth: Infinity, maxHeight: Infinity }),
  ];
  // Beside the question (medium) the box is square, as on the Android 4x2
  // widget: the HStack offers it half the width, so it ends up min(height, half).
  if (isMedium) {
    placeholderBox.push(aspectRatio({ ratio: 1, contentMode: 'fit' }));
    photoBox.push(aspectRatio({ ratio: 1, contentMode: 'fit' }));
  }
  // Drawn at 90% of the box (PHOTO_SCALE in widget.tsx); filling it edge to
  // edge would crop the photo. Last, so the box itself keeps its full size.
  placeholderBox.push(scaleEffect(0.9));
  photoBox.push(scaleEffect(0.9));

  const photo =
    props.imageUri !== '' ? (
      <Image uiImage={props.imageUri} modifiers={photoBox} />
    ) : (
      <ZStack modifiers={placeholderBox}>
        <Text modifiers={[font({ size: 12 }), foregroundStyle(muted)]}>這天沒有圖片</Text>
      </ZStack>
    );

  // Medium (4x2): photo on the left, the day's question on the right.
  // The text is offered only the space beside the photo, so a long question ends in "…".
  if (isMedium) {
    return (
      <HStack spacing={0} modifiers={root}>
        {photo}
        <Text
          modifiers={[
            font({ size: 13 }),
            foregroundStyle(props.question === '' ? muted : textColor),
            frame({ maxWidth: Infinity, maxHeight: Infinity, alignment: 'leading' }),
            padding({ all: 12 }),
          ]}
        >
          {props.question === '' ? '這天沒有提問' : props.question}
        </Text>
      </HStack>
    );
  }

  // Small (2x2) and large (4x4): only the photo.
  return <ZStack modifiers={root}>{photo}</ZStack>;
};

// The name must match the widget in app.json (expo-widgets plugin).
export default createWidget<PhotoWidgetProps>('PhotoWidget', PhotoWidgetLayout, {
  imageUri: '',
  question: '',
});
