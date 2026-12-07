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
// The 4x2 question is drawn at the largest of these sizes (dp) that fits.
const QUESTION_MIN_FONT = 11;
const QUESTION_MAX_FONT = 20;
// A 13dp line of Chinese takes about 19dp; counting 20 keeps the last line whole.
const LINE_HEIGHT_RATIO = 20 / 13;
// Wrapping units: a Latin word or number (decimals such as 2.0 included), or
// one character, with any opening punctuation before it and closing punctuation
// after it, since Android does not break inside these.
const WRAP_UNIT = /[「『（“‘(]*(?:[A-Za-z0-9]+(?:\.[0-9]+)*|.)[」』）”’)，。、？！：；…,.?!:;]*/gu;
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

// Width of a character in ems. Chinese characters and full-width punctuation
// take a whole em; Latin letters, digits and ASCII punctuation are narrower,
// and 0.6 is a little more than they take.
function charEms(ch: string): number {
  return (ch.codePointAt(0) ?? 0) <= 0x024f ? 0.6 : 1;
}

// How many lines the text wraps to when a line is lineEms ems wide.
function countLines(text: string, lineEms: number): number {
  let lines = 1;
  let used = 0;
  for (const unit of text.match(WRAP_UNIT) ?? []) {
    let width = 0;
    for (const ch of unit) width += charEms(ch);
    if (used > 0 && used + width > lineEms) {
      lines += 1;
      used = 0;
    }
    used += width;
    // A unit wider than a whole line is broken across lines.
    while (used > lineEms) {
      lines += 1;
      used -= lineEms;
    }
  }
  return lines;
}

// The largest font size at which the whole text fits in the box, and how many
// lines the box holds at that size. Below QUESTION_MIN_FONT the text is not
// shrunk further; its end is cut off with an ellipsis instead.
function fitQuestion(text: string, box: Size): { fontSize: number; maxLines: number } {
  // 2dp to spare, so that rounding to pixels does not push a character over.
  const width = Math.max(QUESTION_MAX_FONT, box.width - 2);
  const linesThatFit = (fontSize: number) =>
    Math.max(1, Math.floor(box.height / (fontSize * LINE_HEIGHT_RATIO)));
  for (let fontSize = QUESTION_MAX_FONT; fontSize > QUESTION_MIN_FONT; fontSize -= 1) {
    const maxLines = linesThatFit(fontSize);
    if (countLines(text, width / fontSize) <= maxLines) return { fontSize, maxLines };
  }
  return { fontSize: QUESTION_MIN_FONT, maxLines: linesThatFit(QUESTION_MIN_FONT) };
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
  const question = data.question === '' ? '這天沒有提問' : data.question;
  // The text gets what the photo leaves, less the padding on each side.
  const fit = fitQuestion(question, {
    width: width - box.width - TEXT_PADDING * 2,
    height: height - TEXT_PADDING * 2,
  });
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
          text={question}
          maxLines={fit.maxLines}
          truncate="END"
          allowFontScaling={false}
          style={{ fontSize: fit.fontSize, color: data.question === '' ? colors.muted : colors.text }}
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
