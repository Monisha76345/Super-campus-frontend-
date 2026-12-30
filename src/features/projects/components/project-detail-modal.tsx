import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { DownloadBannerHost, LogoLoader, useAppAlert } from '@/components/ui';
import { type ColorTokens, withAlpha } from '@/constants/colors';
import { CenteredDialog } from '@/constants/theme';
import { Typography } from '@/constants/fonts';
import { useChatActions } from '@/features/chat';
import { ProjectApplicantsSheet } from '@/features/projects/components/project-applicants-sheet';
import { ProjectApplySheet } from '@/features/projects/components/project-apply-sheet';
import { ProjectBackersSheet } from '@/features/projects/components/project-backers-sheet';
import { ProjectFundSheet } from '@/features/projects/components/project-fund-sheet';
import { DEFAULT_PROJECT_PDF_NAME } from '@/features/projects/constants/project.constants';
import { useProjectDocument } from '@/features/projects/hooks/use-project-document';
import type { FundingType, Project, ProjectStatus } from '@/features/projects/types/project.types';
import { attachedProjectPdf, isLocalFileUri } from '@/features/projects/utils/project-documents';
import { creatorRoleBadge, projectStatusBadge, supportNeed } from '@/features/projects/utils/project-display';
import { errorMessage } from '@/lib/api/error-message';
import { useColors } from '@/theme/app-theme';

const PERCENT = 100;
const SCRIM_COLOR = 'rgba(0, 0, 0, 0.75)';
const CURRENCY_LOCALE = 'en-IN';
const DEFAULT_APPLY_ROLE = 'Team Member';

type ProjectDetailModalProps = {
  project: Project;
  currentUserId?: string;
  isAdmin?: boolean;
  onClose: () => void;
  onEdit?: (project: Project) => void;
  /** Rejects on failure; the modal reports the error. */
  onStatusChange: (projectId: string, newStatus: ProjectStatus) => Promise<void>;
  /** Rejects on failure; the modal reports the error. */
  onDelete?: (projectId: string) => Promise<void>;
  onProjectUpdated?: (updated: Project) => void;
};

type ApplyDraft = { role: string; supportId: string };

export function ProjectDetailModal({
  project,
  currentUserId,
  isAdmin,
  onClose,
  onEdit,
  onStatusChange,
  onDelete,
  onProjectUpdated,
}: ProjectDetailModalProps) {
  const router = useRouter();
  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const { showAlert } = useAppAlert();
  const { startDirect } = useChatActions();
  const pdfDocument = useProjectDocument();

  const [updating, setUpdating] = useState(false);
  const [fundType, setFundType] = useState<FundingType | null>(null);
  const [applyDraft, setApplyDraft] = useState<ApplyDraft | null>(null);
  const [showApplicantsModal, setShowApplicantsModal] = useState(false);
  const [showBackersModal, setShowBackersModal] = useState(false);

  const attachedPdf = attachedProjectPdf(project);
  const isOwner = project.creatorId === currentUserId;
  const canManage = isOwner || isAdmin;
  const messaging = startDirect.isPending;

  const target = project.fundingTarget || 0;
  const raised = project.fundingRaised || 0;
  const rawPercent = target > 0 ? Math.round((raised / target) * PERCENT) : raised > 0 ? PERCENT : 0;
  const progressPercent = Math.max(0, Math.min(PERCENT, rawPercent));

  const hireStudents = supportNeed(project, 'HIRE_STUDENTS');
  const hireMentor = supportNeed(project, 'HIRE_MENTOR');
  const collegeFunding = supportNeed(project, 'COLLEGE_FUNDING');
  const crowdfunding = supportNeed(project, 'CROWDFUNDING');
  const hasFunding = !!collegeFunding || !!crowdfunding || target > 0 || raised > 0;

  const handleDownloadPdf = async () => {
    if (!attachedPdf) {
      showAlert('No Document', 'No PDF file attached to this project.', 'warning');
      return;
    }
    if (pdfDocument.isPending) return;
    try {
      await pdfDocument.mutate(attachedPdf);
    } catch (err) {
      console.error('[project-pdf] Download failed', err);
      if (isLocalFileUri(attachedPdf.uri) || attachedPdf.uri.startsWith('content://')) {
        showAlert(
          'Document Unavailable',
          'This PDF was saved as a local device path before cloud upload was enabled. Ask the project owner to edit the project and re-attach the PDF.',
          'warning',
        );
        return;
      }
      showAlert('Download Failed', errorMessage(err, 'Could not download the project PDF document.'), 'error');
    }
  };

  const handleMessageCreator = async () => {
    if (messaging) return;
    try {
      await startDirect.mutate(project.creatorId);
      onClose();
      router.push({
        pathname: '/inbox',
        params: {
          recipientId: project.creatorId,
          recipientName: project.creatorName || 'Project Creator',
        },
      });
    } catch {
      onClose();
      router.push('/inbox');
    }
  };

  const handleUpdateStatus = async (status: ProjectStatus) => {
    setUpdating(true);
    try {
      await onStatusChange(project.id, status);
    } catch (err) {
      showAlert('Error', errorMessage(err, 'Could not update status'), 'error');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = () => {
    if (!onDelete) return;
    showAlert('Delete Project', 'Are you sure you want to delete this project? This action cannot be undone.', 'warning', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await onDelete(project.id);
            onClose();
          } catch (err) {
            showAlert('Error', errorMessage(err, 'Could not delete project'), 'error');
          }
        },
      },
    ]);
  };

  const openApplySheet = () =>
    setApplyDraft({
      role: hireStudents?.rolesNeeded || hireMentor?.rolesNeeded || DEFAULT_APPLY_ROLE,
      supportId: hireStudents?.id || hireMentor?.id || '',
    });

  const badge = projectStatusBadge(project.status, Colors);
  const roleBadge = creatorRoleBadge(project.creatorRole, Colors, 'Faculty Lead');

  return (
    <>
      <Modal
        visible
        animationType="fade"
        transparent
        onRequestClose={onClose}
      >
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.badgesRow}>
              <View style={[styles.statusBadge, { backgroundColor: badge.bg }]}>
                <Text style={[styles.statusBadgeText, { color: badge.color }]}>{badge.label}</Text>
              </View>
              <View style={styles.categoryBadge}>
                <Text style={styles.categoryBadgeText}>{project.category}</Text>
              </View>
            </View>

            <View style={styles.headerActions}>
              {canManage && onEdit && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Edit Project"
                  onPress={() => {
                    onClose();
                    onEdit(project);
                  }}
                  style={styles.headerEditBtn}
                >
                  <Ionicons name="pencil" size={16} color={Colors.primary.accent} />
                </Pressable>
              )}
              <Pressable onPress={onClose} style={styles.closeBtn}>
                <Ionicons name="close" size={20} color={Colors.text.secondary} />
              </Pressable>
            </View>
          </View>

          <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
            <Text style={styles.title}>{project.title}</Text>
            <Text style={styles.description}>{project.shortDescription}</Text>

            {/* Creator Card */}
            <View style={styles.creatorCard}>
              <View style={styles.creatorHeader}>
                <View style={styles.creatorAvatarCircle}>
                  <Text style={styles.creatorAvatarText}>
                    {(project.creatorName || 'C').charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.creatorInfoCol}>
                  <View style={styles.creatorNameRow}>
                    <Text style={styles.creatorName} numberOfLines={1}>
                      {project.creatorName || 'Campus Member'}
                    </Text>
                    <View style={[styles.rolePill, { backgroundColor: roleBadge.bg, borderColor: roleBadge.border }]}>
                      <Text style={[styles.rolePillText, { color: roleBadge.color }]}>{roleBadge.label}</Text>
                    </View>
                  </View>

                  {/* Role details */}
                  {project.creatorRole === 'FACULTY' ? (
                    <View style={styles.detailChipsRow}>
                      {project.creatorDepartment ? (
                        <View style={styles.chipTag}>
                          <Ionicons name="business-outline" size={12} color={Colors.text.secondary} />
                          <Text style={styles.chipTagText}>Dept: {project.creatorDepartment}</Text>
                        </View>
                      ) : null}
                      {project.creatorEmployeeId ? (
                        <View style={styles.chipTag}>
                          <Ionicons name="id-card-outline" size={12} color={Colors.text.secondary} />
                          <Text style={styles.chipTagText}>ID: {project.creatorEmployeeId}</Text>
                        </View>
                      ) : null}
                    </View>
                  ) : project.creatorRole === 'ALUMNI' ? (
                    <View style={styles.detailChipsRow}>
                      {project.creatorBatch ? (
                        <View style={styles.chipTag}>
                          <Ionicons name="school-outline" size={12} color={Colors.text.secondary} />
                          <Text style={styles.chipTagText}>Batch of {project.creatorBatch}</Text>
                        </View>
                      ) : null}
                      {project.creatorDepartment ? (
                        <View style={styles.chipTag}>
                          <Ionicons name="business-outline" size={12} color={Colors.text.secondary} />
                          <Text style={styles.chipTagText}>{project.creatorDepartment}</Text>
                        </View>
                      ) : null}
                    </View>
                  ) : (
                    <View style={styles.detailChipsRow}>
                      {project.creatorUsn ? (
                        <View style={styles.chipTag}>
                          <Ionicons name="id-card-outline" size={12} color={Colors.text.secondary} />
                          <Text style={styles.chipTagText}>USN: {project.creatorUsn}</Text>
                        </View>
                      ) : null}
                      {project.creatorDepartment ? (
                        <View style={styles.chipTag}>
                          <Ionicons name="business-outline" size={12} color={Colors.text.secondary} />
                          <Text style={styles.chipTagText}>{project.creatorDepartment}</Text>
                        </View>
                      ) : null}
                    </View>
                  )}
                </View>
              </View>

              {/* Message Creator Button */}
              {!isOwner && (
                <Pressable
                  style={styles.messageCreatorBtn}
                  onPress={handleMessageCreator}
                  disabled={messaging}
                >
                  <Ionicons name="chatbubble-ellipses" size={15} color="#FFFFFF" />
                  <Text style={styles.messageCreatorText}>
                    {messaging ? 'Opening chat...' : 'Message Project Lead'}
                  </Text>
                </Pressable>
              )}
            </View>

            {/* FUNDING PROGRESS CARD (Crowdfunding / College Funding) */}
            {hasFunding && (
              <View style={styles.fundingCard}>
                <View style={styles.fundingHeader}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Ionicons name="wallet" size={18} color="#10B981" />
                    <Text style={styles.fundingTitle}>Project Funding & Grants</Text>
                  </View>
                  <View style={styles.verifiedGatewayBadge}>
                    <Ionicons name="checkmark-circle" size={12} color="#10B981" />
                    <Text style={styles.verifiedGatewayText}>Verified Gateway</Text>
                  </View>
                </View>

                <View style={styles.fundingMetricsRow}>
                  <View>
                    <Text style={styles.fundingRaisedAmount}>
                      ₹{raised.toLocaleString(CURRENCY_LOCALE)}
                    </Text>
                    <Text style={styles.fundingTargetText}>
                      raised of ₹{target > 0 ? target.toLocaleString(CURRENCY_LOCALE) : 'Open'} goal
                    </Text>
                  </View>
                  <View style={styles.backersBadge}>
                    <Text style={styles.backersCountText}>{project.backersCount || 0}</Text>
                    <Text style={styles.backersLabelText}>Supporters</Text>
                  </View>
                </View>

                {/* Progress bar */}
                <View style={styles.progressBarBg}>
                  <View style={[styles.progressBarFill, { width: `${progressPercent}%` }]} />
                </View>
                <Text style={styles.progressPercentText}>{progressPercent}% funded</Text>

                {/* Action Buttons for Funding */}
                <View style={styles.fundingActionsRow}>
                  <Pressable
                    style={styles.fundNowBtn}
                    onPress={() => setFundType(collegeFunding ? 'COLLEGE_FUNDING' : 'CROWDFUNDING')}
                  >
                    <Ionicons name="heart" size={16} color="#FFFFFF" />
                    <Text style={styles.fundNowBtnText}>Back / Fund Project</Text>
                  </Pressable>

                  {canManage && (
                    <Pressable
                      style={styles.viewBackersBtn}
                      onPress={() => setShowBackersModal(true)}
                    >
                      <Ionicons name="people-outline" size={15} color={Colors.primary.accent} />
                      <Text style={styles.viewBackersText}>View Backers</Text>
                    </Pressable>
                  )}
                </View>
              </View>
            )}

            {/* TEAM RECRUITMENT / MENTORSHIP ACTION */}
            {(hireStudents || hireMentor) && (
              <View style={styles.recruitmentCard}>
                <View style={styles.recruitmentHeader}>
                  <Ionicons name="people" size={18} color="#3B82F6" />
                  <Text style={styles.recruitmentTitle}>Open Roles & Team Recruitment</Text>
                </View>
                {hireStudents && (
                  <View style={styles.recruitmentRow}>
                    <Text style={styles.recruitmentRoleTitle}>
                      Students Needed: {hireStudents.rolesNeeded || 'Open Contributor'}
                    </Text>
                    <Text style={styles.recruitmentRoleDesc}>
                      {hireStudents.numberOfStudents ? `Positions: ${hireStudents.numberOfStudents} • ` : ''}
                      {hireStudents.commitment || 'Part-time'}
                    </Text>
                  </View>
                )}
                {hireMentor && (
                  <View style={styles.recruitmentRow}>
                    <Text style={styles.recruitmentRoleTitle}>
                      Mentor Needed: {hireMentor.mentorDomain || hireMentor.rolesNeeded || 'Domain Advisor'}
                    </Text>
                    <Text style={styles.recruitmentRoleDesc}>
                      Commitment: {hireMentor.commitment || 'Periodic Sessions'}
                    </Text>
                  </View>
                )}

                <View style={styles.recruitmentActionsRow}>
                  {!isOwner && (
                    <Pressable
                      style={styles.applyBtn}
                      onPress={openApplySheet}
                    >
                      <Ionicons name="hand-right" size={15} color="#FFFFFF" />
                      <Text style={styles.applyBtnText}>Apply to Join</Text>
                    </Pressable>
                  )}

                  {canManage && (
                    <Pressable
                      style={styles.viewApplicantsBtn}
                      onPress={() => setShowApplicantsModal(true)}
                    >
                      <Ionicons name="list-outline" size={15} color="#3B82F6" />
                      <Text style={styles.viewApplicantsText}>View Applicants</Text>
                    </Pressable>
                  )}
                </View>
              </View>
            )}

            {/* Key Information Grid */}
            <View style={styles.infoGrid}>
              <View style={styles.infoCol}>
                <Text style={styles.infoLabel}>Stage</Text>
                <Text style={styles.infoValue}>{project.stage}</Text>
              </View>
              <View style={styles.infoCol}>
                <Text style={styles.infoLabel}>Duration</Text>
                <Text style={styles.infoValue}>{project.duration}</Text>
              </View>
              <View style={styles.infoCol}>
                <Text style={styles.infoLabel}>Location</Text>
                <Text style={styles.infoValue}>{project.location}</Text>
              </View>
            </View>

            {/* Full Details */}
            {project.moreDetails && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>About the Project</Text>
                <Text style={styles.bodyText}>{project.moreDetails}</Text>
              </View>
            )}

            {/* Skills */}
            {project.skills.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Skills & Technologies</Text>
                <View style={styles.skillsRow}>
                  {project.skills.map((skill) => (
                    <View key={skill} style={styles.skillPill}>
                      <Text style={styles.skillText}>{skill}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* PDF Document Preview & Download Card */}
            {attachedPdf && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Project Documentation</Text>
                <Pressable
                  style={styles.pdfCard}
                  onPress={handleDownloadPdf}
                  accessibilityRole="button"
                  accessibilityLabel="Download Project PDF"
                >
                  <View style={styles.pdfIconBox}>
                    <Ionicons name="document-text" size={24} color="#EF4444" />
                    <View style={styles.pdfTag}>
                      <Text style={styles.pdfTagText}>PDF</Text>
                    </View>
                  </View>
                  <View style={styles.pdfDetails}>
                    <Text style={styles.pdfName} numberOfLines={1}>
                      {attachedPdf.name || DEFAULT_PROJECT_PDF_NAME}
                    </Text>
                    <Text style={styles.pdfSize}>Original attached document</Text>
                  </View>
                  <View style={styles.pdfActionPill}>
                    {pdfDocument.isPending ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <>
                        <Ionicons name="download-outline" size={14} color="#FFFFFF" />
                        <Text style={styles.pdfActionText}>Download PDF</Text>
                      </>
                    )}
                  </View>
                </Pressable>
              </View>
            )}

            {/* Status Management Actions (For Owner / Admin) */}
            {canManage && (
              <View style={styles.manageBox}>
                <Text style={styles.manageTitle}>Manage Project Status</Text>
                <Text style={styles.manageSub}>
                  Transition your project status as milestones are reached.
                </Text>

                {updating ? (
                  <LogoLoader size={32} text="Updating status..." style={{ marginVertical: 8 }} />
                ) : (
                  <View style={styles.statusButtonsRow}>
                    {project.status !== 'OPEN' && (
                      <Pressable
                        onPress={() => handleUpdateStatus('OPEN')}
                        style={[styles.statusActionBtn, { borderColor: Colors.accent.green }]}
                      >
                        <Text style={[styles.statusActionText, { color: Colors.accent.green }]}>
                          Mark Open
                        </Text>
                      </Pressable>
                    )}

                    {project.status !== 'ACTIVE' && (
                      <Pressable
                        onPress={() => handleUpdateStatus('ACTIVE')}
                        style={[styles.statusActionBtn, { borderColor: Colors.accent.blue }]}
                      >
                        <Text style={[styles.statusActionText, { color: Colors.accent.blue }]}>
                          Mark Active
                        </Text>
                      </Pressable>
                    )}

                    {project.status !== 'COMPLETED' && (
                      <Pressable
                        onPress={() => handleUpdateStatus('COMPLETED')}
                        style={[styles.statusActionBtn, { borderColor: Colors.accent.indigo }]}
                      >
                        <Text style={[styles.statusActionText, { color: Colors.accent.indigo }]}>
                          Mark Completed
                        </Text>
                      </Pressable>
                    )}
                  </View>
                )}

                {onDelete && (
                  <Pressable onPress={handleDelete} style={styles.deleteBtn}>
                    <Ionicons name="trash-outline" size={16} color="#EF4444" />
                    <Text style={styles.deleteBtnText}>Delete Project</Text>
                  </Pressable>
                )}
              </View>
            )}
          </ScrollView>
        </View>
      </View>
      <DownloadBannerHost />
    </Modal>

      {fundType && (
        <ProjectFundSheet
          project={project}
          fundingType={fundType}
          onClose={() => setFundType(null)}
          onFunded={(updated) => onProjectUpdated?.(updated)}
        />
      )}

      {applyDraft && (
        <ProjectApplySheet
          project={project}
          initialRole={applyDraft.role}
          supportId={applyDraft.supportId}
          onClose={() => setApplyDraft(null)}
        />
      )}

      {showApplicantsModal && (
        <ProjectApplicantsSheet projectId={project.id} onClose={() => setShowApplicantsModal(false)} />
      )}

      {showBackersModal && (
        <ProjectBackersSheet projectId={project.id} onClose={() => setShowBackersModal(false)} />
      )}
    </>
  );
}

function createStyles(Colors: ColorTokens) {
  return StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: SCRIM_COLOR,
      justifyContent: 'center',
      paddingHorizontal: CenteredDialog.screenInset,
    },
    sheet: {
      backgroundColor: Colors.campusGlass.dialogFill,
      borderWidth: 1,
      borderColor: Colors.campusGlass.modalBorder,
      boxShadow: Colors.campusGlass.shadowModal,
      overflow: 'hidden',
      borderRadius: 24,
      maxHeight: '92%',
      paddingBottom: 24,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingTop: 18,
      paddingBottom: 12,
      borderBottomWidth: 1,
      borderBottomColor: Colors.border.subtle,
    },
    badgesRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    statusBadge: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 12,
    },
    statusBadgeText: {
      fontFamily: Typography.bold,
      fontSize: 12,
      fontWeight: '700',
    },
    categoryBadge: {
      backgroundColor: Colors.background.surface,
      borderWidth: 1,
      borderColor: Colors.border.card,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 12,
    },
    categoryBadgeText: {
      fontFamily: Typography.medium,
      fontSize: 12,
      color: Colors.text.secondary,
    },
    headerActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    headerEditBtn: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: Colors.primary.accent + '15',
      alignItems: 'center',
      justifyContent: 'center',
    },
    closeBtn: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: Colors.background.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    body: {
      paddingHorizontal: 20,
      paddingTop: 16,
      paddingBottom: 32,
    },
    title: {
      fontFamily: Typography.bold,
      fontSize: 22,
      fontWeight: '800',
      color: Colors.text.primary,
      lineHeight: 28,
      marginBottom: 6,
    },
    description: {
      fontFamily: Typography.regular,
      fontSize: 14.5,
      color: Colors.text.secondary,
      lineHeight: 20,
      marginBottom: 16,
    },
    // Creator Card
    creatorCard: {
      backgroundColor: Colors.background.surface,
      borderWidth: 1,
      borderColor: Colors.border.card,
      borderRadius: 16,
      padding: 14,
      marginBottom: 16,
    },
    creatorHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    creatorAvatarCircle: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: Colors.primary.accent,
      alignItems: 'center',
      justifyContent: 'center',
    },
    creatorAvatarText: {
      fontFamily: Typography.bold,
      fontSize: 18,
      color: Colors.text.onBrand,
    },
    creatorInfoCol: {
      flex: 1,
    },
    creatorNameRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      flexWrap: 'wrap',
    },
    creatorName: {
      fontFamily: Typography.bold,
      fontSize: 15,
      fontWeight: '700',
      color: Colors.text.primary,
    },
    rolePill: {
      paddingHorizontal: 7,
      paddingVertical: 2,
      borderRadius: 6,
      borderWidth: 1,
    },
    rolePillText: {
      fontFamily: Typography.bold,
      fontSize: 10.5,
      fontWeight: '700',
    },
    detailChipsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginTop: 4,
      flexWrap: 'wrap',
    },
    chipTag: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: Colors.background.elevated,
      paddingHorizontal: 7,
      paddingVertical: 2,
      borderRadius: 6,
    },
    chipTagText: {
      fontFamily: Typography.medium,
      fontSize: 11,
      color: Colors.text.secondary,
    },
    messageCreatorBtn: {
      marginTop: 12,
      backgroundColor: Colors.primary.main,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingVertical: 9,
      borderRadius: 10,
    },
    messageCreatorText: {
      fontFamily: Typography.bold,
      fontSize: 13,
      fontWeight: '700',
      color: Colors.text.onBrand,
    },
    // Funding Card
    fundingCard: {
      backgroundColor: withAlpha(Colors.accent.green, 0.08),
      borderWidth: 1,
      borderColor: withAlpha(Colors.accent.green, 0.25),
      borderRadius: 16,
      padding: 16,
      marginBottom: 16,
    },
    fundingHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    fundingTitle: {
      fontFamily: Typography.bold,
      fontSize: 14.5,
      fontWeight: '700',
      color: Colors.text.primary,
    },
    verifiedGatewayBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 3,
      backgroundColor: withAlpha(Colors.accent.green, 0.15),
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 6,
    },
    verifiedGatewayText: {
      fontFamily: Typography.bold,
      fontSize: 10,
      color: Colors.accent.green,
      fontWeight: '700',
    },
    fundingMetricsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 10,
    },
    fundingRaisedAmount: {
      fontFamily: Typography.bold,
      fontSize: 22,
      fontWeight: '800',
      color: Colors.accent.green,
    },
    fundingTargetText: {
      fontFamily: Typography.medium,
      fontSize: 12,
      color: Colors.text.secondary,
    },
    backersBadge: {
      alignItems: 'center',
      backgroundColor: Colors.background.surface,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
    },
    backersCountText: {
      fontFamily: Typography.bold,
      fontSize: 16,
      fontWeight: '800',
      color: Colors.text.primary,
    },
    backersLabelText: {
      fontFamily: Typography.medium,
      fontSize: 10.5,
      color: Colors.text.tertiary,
    },
    progressBarBg: {
      width: '100%',
      height: 8,
      backgroundColor: Colors.background.surface,
      borderRadius: 4,
      overflow: 'hidden',
      marginBottom: 4,
    },
    progressBarFill: {
      height: '100%',
      backgroundColor: Colors.accent.green,
      borderRadius: 4,
    },
    progressPercentText: {
      fontFamily: Typography.bold,
      fontSize: 11,
      color: Colors.accent.green,
      textAlign: 'right',
      marginBottom: 12,
    },
    fundingActionsRow: {
      flexDirection: 'row',
      gap: 10,
    },
    fundNowBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      backgroundColor: Colors.accent.green,
      paddingVertical: 10,
      borderRadius: 12,
    },
    fundNowBtnText: {
      fontFamily: Typography.bold,
      fontSize: 13.5,
      fontWeight: '700',
      color: Colors.text.onBrand,
    },
    viewBackersBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 12,
      backgroundColor: Colors.background.surface,
      borderWidth: 1,
      borderColor: Colors.border.card,
    },
    viewBackersText: {
      fontFamily: Typography.bold,
      fontSize: 12.5,
      color: Colors.primary.accent,
    },
    // Recruitment Card
    recruitmentCard: {
      backgroundColor: withAlpha(Colors.accent.blue, 0.08),
      borderWidth: 1,
      borderColor: withAlpha(Colors.accent.blue, 0.25),
      borderRadius: 16,
      padding: 16,
      marginBottom: 16,
    },
    recruitmentHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginBottom: 10,
    },
    recruitmentTitle: {
      fontFamily: Typography.bold,
      fontSize: 14.5,
      fontWeight: '700',
      color: Colors.text.primary,
    },
    recruitmentRow: {
      marginBottom: 8,
    },
    recruitmentRoleTitle: {
      fontFamily: Typography.bold,
      fontSize: 13,
      fontWeight: '700',
      color: Colors.accent.blue,
    },
    recruitmentRoleDesc: {
      fontFamily: Typography.regular,
      fontSize: 12,
      color: Colors.text.secondary,
      marginTop: 1,
    },
    recruitmentActionsRow: {
      flexDirection: 'row',
      gap: 10,
      marginTop: 8,
    },
    applyBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      backgroundColor: Colors.accent.blue,
      paddingVertical: 10,
      borderRadius: 12,
    },
    applyBtnText: {
      fontFamily: Typography.bold,
      fontSize: 13.5,
      fontWeight: '700',
      color: Colors.text.onBrand,
    },
    viewApplicantsBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 12,
      backgroundColor: Colors.background.surface,
      borderWidth: 1,
      borderColor: Colors.border.card,
    },
    viewApplicantsText: {
      fontFamily: Typography.bold,
      fontSize: 12.5,
      color: Colors.accent.blue,
    },
    // Info Grid
    infoGrid: {
      flexDirection: 'row',
      backgroundColor: Colors.background.surface,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: Colors.border.card,
      padding: 14,
      marginBottom: 16,
    },
    infoCol: {
      flex: 1,
      alignItems: 'center',
    },
    infoLabel: {
      fontFamily: Typography.medium,
      fontSize: 11,
      color: Colors.text.tertiary,
      marginBottom: 3,
    },
    infoValue: {
      fontFamily: Typography.bold,
      fontSize: 13,
      fontWeight: '700',
      color: Colors.text.primary,
    },
    // Section
    section: {
      marginBottom: 16,
    },
    sectionTitle: {
      fontFamily: Typography.bold,
      fontSize: 14.5,
      fontWeight: '700',
      color: Colors.text.primary,
      marginBottom: 8,
    },
    bodyText: {
      fontFamily: Typography.regular,
      fontSize: 13.5,
      color: Colors.text.secondary,
      lineHeight: 20,
    },
    skillsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    skillPill: {
      backgroundColor: Colors.background.surface,
      borderWidth: 1,
      borderColor: Colors.border.card,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 8,
    },
    skillText: {
      fontFamily: Typography.medium,
      fontSize: 12,
      color: Colors.text.primary,
    },
    // PDF Card
    pdfCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: Colors.background.surface,
      borderWidth: 1,
      borderColor: Colors.border.card,
      borderRadius: 14,
      padding: 12,
      gap: 12,
    },
    pdfIconBox: {
      width: 44,
      height: 44,
      borderRadius: 10,
      backgroundColor: withAlpha(Colors.status.error, 0.1),
      alignItems: 'center',
      justifyContent: 'center',
    },
    pdfTag: {
      backgroundColor: Colors.status.error,
      paddingHorizontal: 4,
      borderRadius: 3,
      marginTop: 2,
    },
    pdfTagText: {
      fontFamily: Typography.bold,
      fontSize: 8,
      color: Colors.text.onBrand,
    },
    pdfDetails: {
      flex: 1,
    },
    pdfName: {
      fontFamily: Typography.bold,
      fontSize: 13.5,
      color: Colors.text.primary,
    },
    pdfSize: {
      fontFamily: Typography.regular,
      fontSize: 11.5,
      color: Colors.text.secondary,
      marginTop: 2,
    },
    pdfActionPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: Colors.status.error,
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 14,
    },
    pdfActionText: {
      fontFamily: Typography.bold,
      fontSize: 12,
      color: Colors.text.onBrand,
      fontWeight: '700',
    },
    // Manage Box
    manageBox: {
      backgroundColor: Colors.background.surface,
      borderWidth: 1,
      borderColor: Colors.border.card,
      borderRadius: 16,
      padding: 16,
      marginTop: 8,
    },
    manageTitle: {
      fontFamily: Typography.bold,
      fontSize: 14,
      fontWeight: '700',
      color: Colors.text.primary,
      marginBottom: 3,
    },
    manageSub: {
      fontFamily: Typography.regular,
      fontSize: 12,
      color: Colors.text.secondary,
      marginBottom: 12,
    },
    statusButtonsRow: {
      flexDirection: 'row',
      gap: 8,
    },
    statusActionBtn: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: 9,
      borderRadius: 10,
      borderWidth: 1,
      backgroundColor: Colors.campusGlass.canvas,
    },
    statusActionText: {
      fontFamily: Typography.bold,
      fontSize: 12,
      fontWeight: '700',
    },
    deleteBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      marginTop: 14,
      paddingVertical: 8,
    },
    deleteBtnText: {
      fontFamily: Typography.bold,
      fontSize: 12.5,
      color: Colors.status.error,
    },
    // Sub Modals (Funding, Apply, Lists)
  });
}
