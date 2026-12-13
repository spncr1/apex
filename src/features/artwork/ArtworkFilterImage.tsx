import { useEffect, useId, useState } from 'react';
import {
  Animated,
  Platform,
  StyleSheet,
  View,
  type ImageStyle,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Svg, {
  FeColorMatrix,
  FeGaussianBlur,
  FeOffset,
  Filter,
  Image as SvgImage,
} from 'react-native-svg';
import { FilterImage, type Filters } from 'react-native-svg/filter-image';

import { motion } from '../../theme/motion';

type Props = {
  source: number;
  filters: Filters;
  style: StyleProp<ImageStyle>;
  resizeMode: 'contain' | 'cover';
};

// Keep image props on the native image; the wrapper controls its entrance fade.
export function ArtworkFilterImage({
  source,
  filters,
  style,
  resizeMode,
}: Props) {
  const filterId = 'artwork-filter-' + useId().replace(/:/g, '');
  const [opacity] = useState(() => new Animated.Value(0));
  const rawOpacity = StyleSheet.flatten(style)?.opacity;
  const targetOpacity = typeof rawOpacity === 'number' ? rawOpacity : 1;

  useEffect(() => {
    opacity.setValue(0);
    const animation = Animated.timing(opacity, {
      toValue: targetOpacity,
      duration: motion.artworkFadeMs,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [opacity, source, targetOpacity]);

  return (
    <Animated.View
      style={[style as StyleProp<ViewStyle>, { opacity, overflow: 'hidden' }]}
      pointerEvents="none"
    >
      {Platform.OS !== 'web' ? (
        <FilterImage
          source={source}
          filters={filters}
          style={styles.image}
          resizeMode={resizeMode}
          accessible={false}
        />
      ) : (
        <View style={styles.image} pointerEvents="none">
          <Svg width="100%" height="100%">
            {filters.length > 0 ? (
              <Filter id={filterId}>
                {filters.map((item, index) => {
                  switch (item.name) {
                    case 'feColorMatrix': {
                      const { name, ...props } = item;
                      return <FeColorMatrix key={index} {...props} />;
                    }
                    case 'feGaussianBlur': {
                      const { name, ...props } = item;
                      return <FeGaussianBlur key={index} {...props} />;
                    }
                    case 'feOffset': {
                      const { name, ...props } = item;
                      return <FeOffset key={index} {...props} />;
                    }
                  }
                })}
              </Filter>
            ) : null}
            <SvgImage
              href={source}
              width="100%"
              height="100%"
              preserveAspectRatio={
                resizeMode === 'contain' ? 'xMidYMid meet' : 'xMidYMid slice'
              }
              filter={filters.length > 0 ? 'url(#' + filterId + ')' : undefined}
            />
          </Svg>
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  image: { width: '100%', height: '100%' },
});
