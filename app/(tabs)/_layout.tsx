import { Tabs } from 'expo-router';
import {
  CalendarDays,
  ChartNoAxesCombined,
  Dumbbell,
  House,
  UsersRound,
} from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { PlatformPressable } from 'expo-router/build/react-navigation/elements';

import { ChamferedFill } from '../../src/components/ChamferedFill';
import { colors, spacing, typography } from '../../src/theme/tokens';
import { useDesktopLayout } from '../../src/theme/useDesktopLayout';
import { ElectricNavigationFrame } from '../../src/components/ElectricNavigationFrame';

export default function TabLayout() {
  const desktop = useDesktopLayout();
  return (
    <Tabs
      backBehavior="history"
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        tabBarStyle: desktop ? styles.desktopBar : styles.bar,
        tabBarBackground: () => <ElectricNavigationFrame />,
        tabBarItemStyle: desktop ? undefined : styles.item,
        tabBarIconStyle: desktop ? undefined : styles.icon,
        tabBarLabelStyle: styles.label,
        tabBarActiveTintColor: colors.textOnAccent,
        tabBarInactiveTintColor: colors.textPrimary,
        tabBarButton: (props) => {
          const selected = props['aria-selected'] === true;
          return (
            <PlatformPressable
              {...props}
              style={[props.style, styles.tabButton]}
              pressOpacity={0.88}
              hoverEffect={
                selected
                  ? undefined
                  : { color: colors.surfaceElevated, hoverOpacity: 1 }
              }
            >
              {selected ? <ChamferedFill /> : null}
              <View style={styles.tabForeground}>{props.children}</View>
            </PlatformPressable>
          );
        },
        tabBarHideOnKeyboard: true,
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => <House color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="plan"
        options={{
          title: 'Plan',
          tabBarIcon: ({ color, size }) => (
            <CalendarDays color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="exercises"
        options={{
          title: 'Exercises',
          tabBarIcon: ({ color, size }) => (
            <Dumbbell color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          title: 'Progress',
          tabBarIcon: ({ color, size }) => (
            <ChartNoAxesCombined color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="social"
        options={{
          title: 'Social',
          tabBarIcon: ({ color, size }) => (
            <UsersRound color={color} size={size} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  desktopBar: { display: 'none' },
  bar: {
    height: 82,
    marginHorizontal: spacing.sm,
    marginBottom: spacing.xl,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xs,
    borderTopWidth: 0,
    backgroundColor: colors.background,
  },
  item: {
    marginHorizontal: spacing.xs,
    marginVertical: spacing.xs,
  },
  tabButton: { borderRadius: 0 },
  tabForeground: {
    position: 'relative',
    zIndex: 1,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { zIndex: 1, transform: [{ translateY: spacing.sm }] },
  label: {
    zIndex: 1,
    fontFamily: typography.family.semibold,
    fontSize: 11,
    marginBottom: spacing.xs,
    transform: [{ translateY: spacing.sm }],
  },
});
