import { useId } from 'react';
import { Platform, View, type ImageStyle, type StyleProp } from 'react-native';
import Svg, {
  FeColorMatrix,
  FeGaussianBlur,
  FeOffset,
  Filter,
  Image as SvgImage,
} from 'react-native-svg';
import { FilterImage, type Filters } from 'react-native-svg/filter-image';

type Props = {
  source: number;
  filters: Filters;
  style: StyleProp<ImageStyle>;
  resizeMode: 'contain' | 'cover';
};

// FilterImage forwards React Native image props to an SVG image on web.
// Render that SVG directly there so resizeMode and accessible do not leak into the DOM.
export function ArtworkFilterImage({
  source,
  filters,
  style,
  resizeMode,
}: Props) {
  const filterId = `artwork-filter-${useId().replace(/:/g, '')}`;

  if (Platform.OS !== 'web') {
    return (
      <FilterImage
        source={source}
        filters={filters}
        style={style}
        resizeMode={resizeMode}
        accessible={false}
      />
    );
  }

  return (
    <View style={[style, { overflow: 'hidden' }]} pointerEvents="none">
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
          filter={filters.length > 0 ? `url(#${filterId})` : undefined}
        />
      </Svg>
    </View>
  );
}
