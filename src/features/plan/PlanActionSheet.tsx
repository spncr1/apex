import { ThunderbellLoader } from '../../components/ThunderbellLoader';
import { MotionReveal } from '../../components/MotionCollapse';
import { MotionPressable as Pressable } from '../../components/MotionPressable';
import { ElectricFrame } from '../../components/ElectricFrame';
import { ChamferedFill } from '../../components/ChamferedFill';
import { ChamferedTextInput } from '../../components/ChamferedTextInput';
import { useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { PlanDetail } from '../../services/planningRepository';
import { colors, sizing, spacing, typography } from '../../theme/tokens';
import type { PlannedWorkoutRow } from '../../types/database';
import { formatNumericDate, parseNumericDate } from '../home/dates';

export type PlanAction =
  | { action: 'skip' }
  | { action: 'move'; date: string }
  | { action: 'swap'; other: PlannedWorkoutRow };

export function PlanActionSheet({
  plan,
  otherPlans,
  busy,
  error,
  onAction,
  onClose,
}: {
  plan: PlanDetail;
  otherPlans: PlannedWorkoutRow[];
  busy: boolean;
  error: string | null;
  onAction: (action: PlanAction) => void;
  onClose: () => void;
}) {
  const [mode, setMode] = useState<'menu' | 'move' | 'swap'>('menu');
  const [date, setDate] = useState(formatNumericDate(plan.plan.planned_date));
  const targetDate = parseNumericDate(date);
  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.panel}>
          <ElectricFrame variant="feature" cutoutColor={colors.modalBackdrop} />
          <Text style={styles.title}>{plan.plan.name_snapshot}</Text>
          <Text style={styles.meta}>
            {formatNumericDate(plan.plan.planned_date)} · Dated workout
          </Text>
          <ScrollView
            style={styles.options}
            keyboardShouldPersistTaps="handled"
          >
            <MotionReveal key={mode}>
              {mode === 'menu' ? (
                <>
                  <ActionButton
                    label="Swap with another workout"
                    onPress={() => setMode('swap')}
                  />
                  <ActionButton
                    label="Move to another date"
                    onPress={() => setMode('move')}
                  />
                  <ActionButton
                    label="Skip this workout"
                    onPress={() => onAction({ action: 'skip' })}
                    danger
                  />
                </>
              ) : null}
              {mode === 'swap' ? (
                <>
                  <Text style={styles.meta}>
                    Choose a scheduled workout on another date.
                  </Text>
                  {otherPlans.length ? (
                    otherPlans.map((other) => (
                      <ActionButton
                        key={other.id}
                        label={`${other.name_snapshot} · ${formatNumericDate(other.planned_date)}`}
                        onPress={() => onAction({ action: 'swap', other })}
                      />
                    ))
                  ) : (
                    <Text style={styles.meta}>
                      No other scheduled workouts are available.
                    </Text>
                  )}
                </>
              ) : null}
              {mode === 'move' ? (
                <>
                  <Text style={styles.meta}>
                    Destination date (DD/MM/YYYY). Occupied dates are allowed.
                  </Text>
                  <ChamferedTextInput
                    style={styles.input}
                    frameStyle={styles.inputFrame}
                    fill={colors.background}
                    value={date}
                    onChangeText={setDate}
                    maxLength={10}
                    placeholder="DD/MM/YYYY"
                    placeholderTextColor={colors.textMuted}
                    autoCapitalize="none"
                    accessibilityLabel="Move workout to date"
                  />
                  <ActionButton
                    label="Move workout"
                    disabled={
                      !targetDate || targetDate === plan.plan.planned_date
                    }
                    onPress={() => {
                      if (targetDate)
                        onAction({ action: 'move', date: targetDate });
                    }}
                  />
                </>
              ) : null}
              {error ? <Text style={styles.error}>{error}</Text> : null}
            </MotionReveal>
          </ScrollView>
          <View style={styles.footer}>
            {mode !== 'menu' ? (
              <ActionButton
                label="Back to actions"
                onPress={() => setMode('menu')}
                subtle
              />
            ) : null}
            <ActionButton label="Cancel" onPress={onClose} subtle />
          </View>
          {busy ? (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: spacing.sm,
              }}
            >
              <ThunderbellLoader compact label="Saving plan change" />
              <Text style={styles.meta}>Saving...</Text>
            </View>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

function ActionButton({
  label,
  onPress,
  danger = false,
  subtle = false,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  danger?: boolean;
  subtle?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      style={[
        styles.button,
        subtle && styles.subtleButton,
        disabled && styles.disabled,
      ]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
    >
      <ChamferedFill tone={subtle ? 'surface' : 'elevated'} />
      <Text
        style={[
          styles.buttonText,
          danger && styles.dangerText,
          subtle && styles.subtleText,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: colors.modalBackdrop,
  },
  panel: {
    backgroundColor: colors.surface,
    padding: spacing.lg,
    maxHeight: '85%',
  },
  title: {
    color: colors.textPrimary,
    fontFamily: typography.family.semibold,
    fontSize: 22,
  },
  meta: {
    color: colors.textMuted,
    fontFamily: typography.family.regular,
    fontSize: typography.size.label,
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  options: { maxHeight: 420 },
  button: {
    minHeight: sizing.touchTarget,
    justifyContent: 'center',
    backgroundColor: 'transparent',
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  buttonText: {
    color: colors.textPrimary,
    fontFamily: typography.family.semibold,
  },
  dangerText: { color: colors.danger },
  subtleButton: {},
  subtleText: { color: colors.accent },
  disabled: { opacity: 0.5 },
  inputFrame: { marginBottom: spacing.md },
  input: {
    minHeight: sizing.touchTarget,
    color: colors.textPrimary,
    paddingHorizontal: spacing.md,
  },
  footer: { marginTop: spacing.md },
  error: {
    color: colors.danger,
    fontFamily: typography.family.regular,
    marginBottom: spacing.md,
  },
});
