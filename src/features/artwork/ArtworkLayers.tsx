import { Asset } from 'expo-asset';
import { useId, useState } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { colors, radii } from '../../theme/tokens';
import { cardArtworkFraming, type ArtworkEntry } from './artworkLibrary';
import { ArtworkFilterImage } from './ArtworkFilterImage';
import { useIronManArtworkSize } from './useIronManArtworkSize';

export function CutoutArtwork({
  artwork,
  style,
  fadeColor = colors.background,
}: {
  artwork: ArtworkEntry;
  style?: StyleProp<ViewStyle>;
  fadeColor?: string;
}) {
  const ironManSize = useIronManArtworkSize();
  return (
    <View
      pointerEvents="none"
      style={[
        styles.cutout,
        style,
        artwork.hero === 'iron-man' && {
          ...ironManSize,
          maxWidth: ironManSize.width,
        },
      ]}
    >
      <ArtworkFilterImage
        source={artwork.source}
        filters={artwork.filters}
        style={[styles.image, { opacity: artwork.opacity ?? 0.86 }]}
        resizeMode="contain"
      />
      <Svg style={styles.fade} width="100%" height="100%">
        <Defs>
          <LinearGradient id="cutoutFade" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={fadeColor} stopOpacity="0" />
            <Stop offset="0.65" stopColor={fadeColor} stopOpacity="0" />
            <Stop offset="1" stopColor={fadeColor} stopOpacity="1" />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#cutoutFade)" />
      </Svg>
    </View>
  );
}

export function CardArtwork({
  artwork,
  placement,
  surface = colors.surface,
}: {
  artwork: ArtworkEntry;
  placement: 'goal' | 'record' | 'workout';
  surface?: string;
}) {
  const [bounds, setBounds] = useState({ width: 0, height: 0 });
  const fadeId = `card-artwork-fade-${useId().replace(/:/g, '')}`;
  const source = Asset.fromModule(artwork.source);
  const framing = cardArtworkFraming.get(artwork.source) ?? {
    focusX: 0.5,
    focusY: 0.35,
  };
  const ratio =
    source.width && source.height ? source.width / source.height : 1;
  const maxWidth = placement === 'goal' ? 420 : 320;
  // Fill the card's height; individual focal points decide what stays visible
  // when a wide image extends beyond the right edge.
  const imageWidth =
    placement === 'workout'
      ? bounds.height * ratio
      : Math.max(
          bounds.height * ratio,
          Math.min(
            maxWidth,
            Math.max(bounds.width * 0.6, bounds.height * 0.95 * ratio),
          ) * (framing.zoom ?? 1),
        );
  const imageHeight = imageWidth / ratio;
  const imageLeft =
    placement === 'workout'
      ? Math.max(
          bounds.width - imageWidth,
          bounds.width * 0.82 - framing.focusX * imageWidth,
        )
      : bounds.width * (placement === 'goal' ? 0.77 : 0.75) -
        framing.focusX * imageWidth;
  const preferredTop =
    bounds.height * (placement === 'goal' ? 0.35 : 0.4) -
    framing.focusY * imageHeight;
  const imageTop =
    placement === 'workout'
      ? 0
      : Math.min(0, Math.max(bounds.height - imageHeight, preferredTop));
  // Keep the artwork's left edge fully under the card colour, then reveal it gradually.
  const fadeStart =
    placement === 'workout'
      ? 0.22
      : bounds.width > 0
        ? Math.min(
            0.68,
            Math.max(
              0.32,
              (imageLeft +
                Math.min(
                  bounds.width * (placement === 'record' ? 0.035 : 0.08),
                  placement === 'record' ? 12 : 28,
                )) /
                bounds.width,
            ),
          )
        : 0.42;
  const fadeEnd =
    placement === 'workout'
      ? 1
      : Math.min(1, fadeStart + (placement === 'record' ? 0.36 : 0.42));
  const fadeSpan = fadeEnd - fadeStart;

  return (
    <View
      pointerEvents="none"
      style={styles.card}
      onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout;
        setBounds((current) =>
          current.width === width && current.height === height
            ? current
            : { width, height },
        );
      }}
    >
      {bounds.width > 0 && bounds.height > 0 ? (
        <ArtworkFilterImage
          source={artwork.source}
          filters={framing.filters ?? artwork.filters}
          style={{
            position: 'absolute',
            left: imageLeft,
            top: imageTop,
            width: imageWidth,
            height: imageHeight,
            opacity: framing.opacity ?? Math.max(artwork.opacity ?? 0.6, 0.86),
            zIndex: 0,
          }}
          resizeMode="contain"
        />
      ) : null}
      <Svg style={[styles.fade, styles.cardFade]} width="100%" height="100%">
        <Defs>
          <LinearGradient id={fadeId} x1="0%" y1="0%" x2="100%" y2="0%">
            <Stop offset="0%" stopColor={surface} stopOpacity="1" />
            <Stop
              offset={`${fadeStart * 100}%`}
              stopColor={surface}
              stopOpacity="1"
            />
            <Stop
              offset={`${(fadeStart + fadeSpan * 0.18) * 100}%`}
              stopColor={surface}
              stopOpacity="0.97"
            />
            <Stop
              offset={`${(fadeStart + fadeSpan * 0.38) * 100}%`}
              stopColor={surface}
              stopOpacity="0.75"
            />
            <Stop
              offset={`${(fadeStart + fadeSpan * 0.68) * 100}%`}
              stopColor={surface}
              stopOpacity="0.3"
            />
            <Stop
              offset={`${fadeEnd * 100}%`}
              stopColor={surface}
              stopOpacity="0"
            />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${fadeId})`} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  cutout: { overflow: 'hidden' },
  card: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
    borderRadius: radii.lg,
  },
  image: { width: '100%', height: '100%' },
  fade: { ...StyleSheet.absoluteFill },
  cardFade: { zIndex: 1 },
});
