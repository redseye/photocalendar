// Android home-screen widgets (react-native-android-widget).
// The library renders this JSX to a bitmap at the widget's reported size (dp).
import { Image, type ImageRequireSource } from 'react-native';
import {
  FlexWidget,
  ImageWidget,
  requestWidgetUpdate,
  TextWidget,
  type WidgetInfo,
  type WidgetTaskHandler,
} from 'react-native-android-widget';
import { colors } from './colors';
import { effectiveTodayKey } from './dates';
import { updateIosWidget } from './iosWidget';
import { photoFor } from './photo';
import { questionFor } from './questions';

// Must match the widget names in app.json (react-native-android-widget plugin).
// Photo4x4 is the 4x3 widget: renaming it would remove the ones already placed.
const WIDGET_NAMES = ['Photo2x2', 'Photo4x4', 'Photo4x2'];
const WIDE_WIDGET = 'Photo4x2';

const TEXT_PADDING = 12;
// The photo is shown whole inside this share of its box; filling the box
// edge to edge would crop it.
const PHOTO_SCALE = 0.9;

interface WidgetData {
  dateKey: string;
  question: string; // '' when the day has none
}

interface Size {
  width: number;
  height: number;
}

function loadWidgetData(): WidgetData {
  const dateKey = effectiveTodayKey();
  return { dateKey, question: questionFor(dateKey) ?? '' };
}

// Largest size that keeps the photo's own aspect ratio and fits in the box.
// ImageWidget scales the bitmap to exactly imageWidth x imageHeight, so this
// is what prevents distortion; it also keeps the bitmap no larger than shown.
function fitPhoto(photo: ImageRequireSource, box: Size): Size {
  const source = Image.resolveAssetSource(photo);
  const width = source?.width ?? 1;
  const height = source?.height ?? 1;
  const scale = Math.min(box.width / width, box.height / height);
  return {
    width: Math.max(1, Math.floor(width * scale)),
    height: Math.max(1, Math.floor(height * scale)),
  };
}

// Takes up the whole box and centres the photo in it, at most PHOTO_SCALE of
// the box on either side.
function Photo({ dateKey, box }: { dateKey: string; box: Size }) {
  const photo = photoFor(dateKey);
  const inner = {
    width: Math.max(1, Math.floor(box.width * PHOTO_SCALE)),
    height: Math.max(1, Math.floor(box.height * PHOTO_SCALE)),
  };
  const size = photo == null ? inner : fitPhoto(photo, inner);
  return (
    <FlexWidget
      style={{
        width: box.width,
        height: box.height,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {photo == null ? (
        <FlexWidget
          style={{
            width: size.width,
            height: size.height,
            backgroundColor: colors.placeholder,
            borderRadius: 8,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <TextWidget text="這天沒有圖片" style={{ fontSize: 12, color: colors.muted }} />
        </FlexWidget>
      ) : (
        <ImageWidget
          image={photo}
          imageWidth={size.width}
          imageHeight={size.height}
          radius={8}
          style={{ width: size.width, height: size.height }}
        />
      )}
    </FlexWidget>
  );
}

// 2x2 and 4x3 (resizable): only the photo.
function SquareWidget({ data, width, height }: { data: WidgetData } & Size) {
  return (
    <FlexWidget
      clickAction="OPEN_APP"
      style={{
        width: 'match_parent',
        height: 'match_parent',
        backgroundColor: colors.surface,
        borderRadius: 16,
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Photo dateKey={data.dateKey} box={{ width, height }} />
    </FlexWidget>
  );
}

// 4x2: photo on the left, the day's question on the right.
function WideWidget({ data, width, height }: { data: WidgetData } & Size) {
  const box = { width: Math.min(height, Math.floor(width * 0.5)), height };
  // A 13dp line of Chinese takes about 19dp; counting 20 keeps the last line whole.
  const questionLines = Math.max(1, Math.floor((height - TEXT_PADDING * 2) / 20));
  return (
    <FlexWidget
      clickAction="OPEN_APP"
      style={{
        width: 'match_parent',
        height: 'match_parent',
        backgroundColor: colors.surface,
        borderRadius: 16,
        flexDirection: 'row',
        alignItems: 'center',
      }}
    >
      <Photo dateKey={data.dateKey} box={box} />
      <FlexWidget
        style={{
          flex: 1,
          height: 'match_parent',
          padding: TEXT_PADDING,
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        <TextWidget
          text={data.question === '' ? '這天沒有提問' : data.question}
          maxLines={questionLines}
          truncate="END"
          allowFontScaling={false}
          style={{ fontSize: 13, color: data.question === '' ? colors.muted : colors.text }}
        />
      </FlexWidget>
    </FlexWidget>
  );
}

function renderPhotoWidget(info: WidgetInfo, data: WidgetData) {
  const Layout = info.widgetName === WIDE_WIDGET ? WideWidget : SquareWidget;
  return <Layout data={data} width={info.width} height={info.height} />;
}

export const widgetTaskHandler: WidgetTaskHandler = async ({
  widgetInfo,
  widgetAction,
  renderWidget,
}) => {
  switch (widgetAction) {
    case 'WIDGET_ADDED':
    case 'WIDGET_UPDATE': // includes the periodic updatePeriodMillis update
    case 'WIDGET_RESIZED':
      renderWidget(renderPhotoWidget(widgetInfo, loadWidgetData()));
      break;
    default:
      // WIDGET_DELETED needs no work; taps use OPEN_APP, handled natively.
      break;
  }
};

// Redraws every placed widget. Called from the app on note save
// and app foreground.
export async function updateAllWidgets(): Promise<void> {
  const data = loadWidgetData();
  await Promise.all(
    WIDGET_NAMES.map((widgetName) =>
      requestWidgetUpdate({
        widgetName,
        renderWidget: (info) => renderPhotoWidget(info, data),
      })
    )
  );
  // Refills the iOS widget's timeline; a no-op on Android, where the above does the work.
  await updateIosWidget();
}
