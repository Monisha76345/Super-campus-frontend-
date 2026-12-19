import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { useAppAlert } from '@/components/ui';
import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { ProjectSubSheet } from '@/features/projects/components/project-sub-sheet';
import { CAMPUS_PAYMENT_METHOD, DEFAULT_FUND_AMOUNT } from '@/features/projects/constants/project.constants';
import { useProjectActions } from '@/features/projects/hooks/use-project-actions';
import { fundingFormSchema } from '@/features/projects/schemas/project.schema';
import type { FundingType, Project } from '@/features/projects/types/project.types';
import { errorMessage } from '@/lib/api/error-message';
import { firstIssueMessage } from '@/lib/validation/field-errors';
import { useColors } from '@/theme/app-theme';

const PRESET_AMOUNTS = ['200', '500', '1000', '2500'] as const;
const CURRENCY_LOCALE = 'en-IN';

type ProjectFundSheetProps = {
  project: Project;
  fundingType: FundingType;
  onClose: () => void;
  onFunded: (project: Project) => void;
};

export function ProjectFundSheet({ project, fundingType, onClose, onFunded }: ProjectFundSheetProps) {
  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const { showAlert } = useAppAlert();
  const { fund } = useProjectActions();

  const [amount, setAmount] = useState<string>(DEFAULT_FUND_AMOUNT);
  const [notes, setNotes] = useState('');
  const [amountError, setAmountError] = useState<string | null>(null);

  const handleConfirm = async () => {
    const parsed = fundingFormSchema.safeParse({ amount, fundingType, notes });
    if (!parsed.success) {
      setAmountError(firstIssueMessage(parsed.error));
      return;
    }
    setAmountError(null);
    try {
      const result = await fund.mutate(project.id, { ...parsed.data, paymentMethod: CAMPUS_PAYMENT_METHOD });
      onFunded(result.project);
      onClose();
      showAlert(
        'Payment Verified & Recorded',
        `Successfully contributed ₹${parsed.data.amount.toLocaleString(CURRENCY_LOCALE)} via Campus Gateway!\nTransaction ID: ${result.contribution.transactionId}`,
        'success',
      );
    } catch (err) {
      showAlert('Funding Error', errorMessage(err, 'Could not complete contribution.'), 'error');
    }
  };

  return (
    <ProjectSubSheet
      title="Support Project Funding"
      subtitle={`Select amount to contribute to “${project.title}”. All payments are verified on the campus ledger.`}
      onClose={onClose}
    >
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.presetAmountsRow}>
          {PRESET_AMOUNTS.map((preset) => {
            const active = amount === preset;
            return (
              <Pressable
                key={preset}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={[styles.presetChip, active && styles.presetChipActive]}
                onPress={() => setAmount(preset)}
              >
                <Text style={[styles.presetChipText, active && styles.presetChipTextActive]}>₹{preset}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.amountInputRow}>
          <Text style={styles.currencySymbol}>₹</Text>
          <TextInput
            style={styles.amountInput}
            keyboardType="numeric"
            value={amount}
            onChangeText={setAmount}
            placeholder="Custom Amount"
            placeholderTextColor={Colors.text.tertiary}
            accessibilityLabel="Contribution amount"
          />
        </View>
        {amountError ? <Text style={styles.errorText}>{amountError}</Text> : null}

        <TextInput
          style={styles.notesInput}
          value={notes}
          onChangeText={setNotes}
          placeholder="Add an encouraging note or specify grant allocation..."
          placeholderTextColor={Colors.text.tertiary}
          multiline
        />

        <View style={styles.gatewayNotice}>
          <Ionicons name="shield-checkmark" size={16} color={Colors.status.success} />
          <Text style={styles.gatewayNoticeText}>Secured Campus Gateway • Instant verification</Text>
        </View>

        <Pressable
          accessibilityRole="button"
          style={styles.confirmFundBtn}
          onPress={handleConfirm}
          disabled={fund.isPending}
        >
          {fund.isPending ? (
            <ActivityIndicator size="small" color={Colors.text.onBrand} />
          ) : (
            <Text style={styles.confirmFundBtnText}>Pay & Contribute ₹{amount}</Text>
          )}
        </Pressable>
      </ScrollView>
    </ProjectSubSheet>
  );
}

function createStyles(Colors: ColorTokens) {
  return StyleSheet.create({
    errorText: {
      fontFamily: Typography.medium,
      fontSize: 12,
      color: Colors.status.error,
      marginTop: -8,
      marginBottom: 10,
    },
    presetAmountsRow: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 14,
    },
    presetChip: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: 8,
      borderRadius: 10,
      backgroundColor: Colors.background.surface,
      borderWidth: 1,
      borderColor: Colors.border.card,
    },
    presetChipActive: {
      backgroundColor: Colors.status.success,
      borderColor: Colors.status.success,
    },
    presetChipText: {
      fontFamily: Typography.bold,
      fontSize: 13,
      color: Colors.text.primary,
    },
    presetChipTextActive: {
      color: Colors.text.onBrand,
    },
    amountInputRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: Colors.background.surface,
      borderWidth: 1,
      borderColor: Colors.border.card,
      borderRadius: 12,
      paddingHorizontal: 14,
      marginBottom: 12,
      height: 48,
    },
    currencySymbol: {
      fontFamily: Typography.bold,
      fontSize: 18,
      color: Colors.text.primary,
      marginRight: 6,
    },
    amountInput: {
      flex: 1,
      fontFamily: Typography.bold,
      fontSize: 18,
      color: Colors.text.primary,
      paddingVertical: 0,
    },
    notesInput: {
      backgroundColor: Colors.background.surface,
      borderWidth: 1,
      borderColor: Colors.border.card,
      borderRadius: 12,
      padding: 12,
      fontFamily: Typography.regular,
      fontSize: 13,
      color: Colors.text.primary,
      height: 70,
      textAlignVertical: 'top',
      marginBottom: 14,
    },
    gatewayNotice: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginBottom: 16,
    },
    gatewayNoticeText: {
      fontFamily: Typography.medium,
      fontSize: 12,
      color: Colors.status.success,
    },
    confirmFundBtn: {
      backgroundColor: Colors.status.success,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 13,
      borderRadius: 14,
    },
    confirmFundBtnText: {
      fontFamily: Typography.bold,
      fontSize: 14.5,
      fontWeight: '700',
      color: Colors.text.onBrand,
    },
  });
}
