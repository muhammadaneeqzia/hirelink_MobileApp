// TeamManagementScreen.js - Manage team members and permissions
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

// Team Member Card Component
const TeamMemberCard = ({ member, onPress, onRemove, colors }) => {
  return (
    <View
      style={[
        styles.memberCard,
        {
          backgroundColor: colors.backgroundSecondary,
          borderColor: colors.border,
        },
      ]}
    >
      <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
        <View style={styles.memberHeader}>
          <View
            style={[
              styles.avatarContainer,
              { backgroundColor: colors.primary + '20' },
            ]}
          >
            <Text style={[styles.avatarText, { color: colors.primary }]}>
              {member.name.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={styles.memberInfo}>
            <View style={styles.memberNameRow}>
              <Text style={[styles.memberName, { color: colors.text }]}>
                {member.name}
              </Text>
              {member.role === 'admin' && (
                <View
                  style={[
                    styles.roleBadge,
                    { backgroundColor: colors.primary + '20' },
                  ]}
                >
                  <Text style={[styles.roleText, { color: colors.primary }]}>
                    Admin
                  </Text>
                </View>
              )}
            </View>
            <Text style={[styles.memberEmail, { color: colors.textSecondary }]}>
              {member.email}
            </Text>
            <Text style={[styles.memberRole, { color: colors.textTertiary }]}>
              {member.role === 'admin' ? 'Administrator' : 'Team Member'}
            </Text>
          </View>
        </View>
      </TouchableOpacity>

      {member.role !== 'admin' && (
        <TouchableOpacity
          style={styles.removeButton}
          onPress={onRemove}
        >
          <MaterialIcons name="close" size={20} color={colors.error} />
        </TouchableOpacity>
      )}
    </View>
  );
};

export default function TeamManagementScreen({ navigation }) {
  const { themeColors } = useTheme();

  // Mock team data
  const [teamMembers] = useState([
    {
      id: '1',
      name: 'John Doe',
      email: 'john@techsolutions.com',
      role: 'admin',
    },
    {
      id: '2',
      name: 'Jane Smith',
      email: 'jane@techsolutions.com',
      role: 'member',
    },
    {
      id: '3',
      name: 'Mike Johnson',
      email: 'mike@techsolutions.com',
      role: 'member',
    },
  ]);

  const handleAddMember = () => {
    Alert.alert('Add Team Member', 'Invite a new team member');
  };

  const handleMemberPress = (member) => {
    Alert.alert('Member Details', `View details for ${member.name}`);
  };

  const handleRemoveMember = (member) => {
    Alert.alert(
      'Remove Team Member',
      `Are you sure you want to remove ${member.name} from the team?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => console.log('Remove member:', member.id),
        },
      ]
    );
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: themeColors.background }]}
      edges={['top']}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <MaterialIcons name="arrow-back" size={24} color={themeColors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: themeColors.text }]}>
          Team Management
        </Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={handleAddMember}
        >
          <MaterialIcons name="add" size={24} color={themeColors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Add Member Button */}
        <TouchableOpacity
          style={[styles.addMemberButton, { backgroundColor: themeColors.primary }]}
          onPress={handleAddMember}
        >
          <MaterialIcons name="person-add" size={20} color={themeColors.textInverse} />
          <Text style={[styles.addMemberText, { color: themeColors.textInverse }]}>
            Invite Team Member
          </Text>
        </TouchableOpacity>

        {/* Team Members List */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
            Team Members ({teamMembers.length})
          </Text>
          {teamMembers.map((member) => (
            <TeamMemberCard
              key={member.id}
              member={member}
              onPress={() => handleMemberPress(member)}
              onRemove={() => handleRemoveMember(member)}
              colors={themeColors}
            />
          ))}
        </View>

        {/* Permissions Info */}
        <View
          style={[
            styles.infoCard,
            {
              backgroundColor: themeColors.backgroundSecondary,
              borderColor: themeColors.border,
            },
          ]}
        >
          <MaterialIcons name="info" size={24} color={themeColors.primary} />
          <View style={styles.infoContent}>
            <Text style={[styles.infoTitle, { color: themeColors.text }]}>
              Team Permissions
            </Text>
            <Text style={[styles.infoText, { color: themeColors.textSecondary }]}>
              Admins can manage all aspects of the company profile and hiring process.
              Team members can view applications and manage job postings.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
  },
  addButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  addMemberButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    marginTop: 20,
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  addMemberText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  section: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  memberCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  memberHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  memberInfo: {
    flex: 1,
  },
  memberNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  memberName: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  roleBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  roleText: {
    fontSize: 10,
    fontWeight: '600',
  },
  memberEmail: {
    fontSize: 14,
    marginBottom: 2,
  },
  memberRole: {
    fontSize: 12,
  },
  removeButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoCard: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginTop: 24,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  infoText: {
    fontSize: 14,
    lineHeight: 20,
  },
});
