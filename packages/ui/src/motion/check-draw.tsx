import { useEffect } from 'react';
import Animated, {
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { EASE_OUT } from './timing';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const LENGTH = 40;

export interface CheckDrawProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
  /** Change to replay the stroke. */
  playKey?: number | string;
}

/** A check mark that draws itself (order placed): 700 ms after a 300 ms pause. */
export function CheckDraw({
  size = 50,
  color = '#172554',
  strokeWidth = 2.6,
  playKey,
}: CheckDrawProps) {
  const reduceMotion = useReducedMotion();
  const offset = useSharedValue(reduceMotion ? 0 : LENGTH);

  useEffect(() => {
    if (reduceMotion) {
      offset.value = 0;
      return;
    }
    offset.value = LENGTH;
    offset.value = withDelay(300, withTiming(0, { duration: 700, easing: EASE_OUT }));
  }, [playKey, reduceMotion, offset]);

  const animatedProps = useAnimatedProps(() => ({ strokeDashoffset: offset.value }));

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
      <AnimatedPath
        d="M5 12.5 10 17 19 7"
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={LENGTH}
        animatedProps={animatedProps}
      />
    </Svg>
  );
}
