import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import ActionButton from '../../../components/ActionButton';
import ChipOption from '../../../components/ChipOption';
import { useStepTracker } from '../../../hooks/useStepTracker';
import { ActivityLevel, BiologicalSex } from '../../../storage/storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../auth/context/AuthContext';

export default function ProfileScreen() {
  const { profile, updateProfile, isSavingProfile } = useStepTracker();

  const { signOut } = useAuth()

  const [ageInput, setAgeInput] = useState(String(profile.age));
  const [weightInput, setWeightInput] = useState(String(profile.weightKg));
  const [heightInput, setHeightInput] = useState(String(profile.heightCm));
  const [strideInput, setStrideInput] = useState(
    String(profile.strideLengthCm),
  );
  const [goalInput, setGoalInput] = useState(String(profile.dailyStepGoal));
  const [exerciseGoalInput, setExerciseGoalInput] = useState(
    String(profile.dailyExerciseGoalMinutes),
  );
  const [waterGoalInput, setWaterGoalInput] = useState(
    String(profile.dailyWaterGoalMl),
  );
  const [sleepGoalInput, setSleepGoalInput] = useState(
    String(profile.sleepGoalHours),
  );
  const [biologicalSex, setBiologicalSex] = useState<BiologicalSex>(
    profile.biologicalSex,
  );
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(
    profile.activityLevel,
  );

  useEffect(() => {
    setAgeInput(String(profile.age));
    setWeightInput(String(profile.weightKg));
    setHeightInput(String(profile.heightCm));
    setStrideInput(String(profile.strideLengthCm));
    setGoalInput(String(profile.dailyStepGoal));
    setExerciseGoalInput(String(profile.dailyExerciseGoalMinutes));
    setWaterGoalInput(String(profile.dailyWaterGoalMl));
    setSleepGoalInput(String(profile.sleepGoalHours));
    setBiologicalSex(profile.biologicalSex);
    setActivityLevel(profile.activityLevel);
  }, [profile]);

  const handleSaveProfile = () => {
    updateProfile({
      age: Number(ageInput),
      biologicalSex,
      activityLevel,
      weightKg: Number(weightInput),
      heightCm: Number(heightInput),
      strideLengthCm: Number(strideInput),
      dailyStepGoal: Number(goalInput),
      dailyExerciseGoalMinutes: Number(exerciseGoalInput),
      dailyWaterGoalMl: Number(waterGoalInput),
      sleepGoalHours: Number(sleepGoalInput),
    });
  };
  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: () => {
            signOut()
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <Text style={styles.eyebrow}>Manage your Profile</Text>
          <Text style={styles.title}>Profile</Text>
          <Text style={styles.description}>These inputs power all own-source estimates for calories, distance,
            wellness, and activity.</Text>
        </View>
        <View style={styles.panel}>


          <View style={styles.choiceBlock}>
            <Text style={styles.inputLabel}>Biological sex</Text>
            <View style={styles.choiceRow}>
              <ChipOption
                label="Male"
                value="male"
                selectedValue={biologicalSex}
                onSelect={setBiologicalSex}
              />
              <ChipOption
                label="Female"
                value="female"
                selectedValue={biologicalSex}
                onSelect={setBiologicalSex}
              />
            </View>
          </View>

          <View style={styles.choiceBlock}>
            <Text style={styles.inputLabel}>Lifestyle activity</Text>
            <View style={styles.choiceRow}>
              <ChipOption
                label="Low"
                value="low"
                selectedValue={activityLevel}
                onSelect={setActivityLevel}
              />
              <ChipOption
                label="Light"
                value="light"
                selectedValue={activityLevel}
                onSelect={setActivityLevel}
              />
              <ChipOption
                label="Moderate"
                value="moderate"
                selectedValue={activityLevel}
                onSelect={setActivityLevel}
              />
              <ChipOption
                label="High"
                value="high"
                selectedValue={activityLevel}
                onSelect={setActivityLevel}
              />
              <ChipOption
                label="Athlete"
                value="athlete"
                selectedValue={activityLevel}
                onSelect={setActivityLevel}
              />
            </View>
          </View>

          <View style={styles.inputRow}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Age</Text>
              <TextInput
                keyboardType="numeric"
                value={ageInput}
                onChangeText={setAgeInput}
                style={styles.input}
                placeholder="28"
                placeholderTextColor="#94a3b8"
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Weight (kg)</Text>
              <TextInput
                keyboardType="numeric"
                value={weightInput}
                onChangeText={setWeightInput}
                style={styles.input}
                placeholder="70"
                placeholderTextColor="#94a3b8"
              />
            </View>
          </View>

          <View style={styles.inputRow}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Height (cm)</Text>
              <TextInput
                keyboardType="numeric"
                value={heightInput}
                onChangeText={setHeightInput}
                style={styles.input}
                placeholder="170"
                placeholderTextColor="#94a3b8"
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Stride (cm)</Text>
              <TextInput
                keyboardType="numeric"
                value={strideInput}
                onChangeText={setStrideInput}
                style={styles.input}
                placeholder="70"
                placeholderTextColor="#94a3b8"
              />
            </View>
          </View>

          <View style={styles.inputRow}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Step goal</Text>
              <TextInput
                keyboardType="numeric"
                value={goalInput}
                onChangeText={setGoalInput}
                style={styles.input}
                placeholder="8000"
                placeholderTextColor="#94a3b8"
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Exercise goal</Text>
              <TextInput
                keyboardType="numeric"
                value={exerciseGoalInput}
                onChangeText={setExerciseGoalInput}
                style={styles.input}
                placeholder="45"
                placeholderTextColor="#94a3b8"
              />
            </View>
          </View>

          <View style={styles.inputRow}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Water goal (ml)</Text>
              <TextInput
                keyboardType="numeric"
                value={waterGoalInput}
                onChangeText={setWaterGoalInput}
                style={styles.input}
                placeholder="2500"
                placeholderTextColor="#94a3b8"
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Sleep goal (hours)</Text>
              <TextInput
                keyboardType="numeric"
                value={sleepGoalInput}
                onChangeText={setSleepGoalInput}
                style={styles.input}
                placeholder="8"
                placeholderTextColor="#94a3b8"
              />
            </View>
          </View>

          <ActionButton
            title={isSavingProfile ? 'Saving...' : 'Save Inputs'}
            onPress={handleSaveProfile}
            variant='secondary'
          />
        </View>
        <View style={{ marginTop: 20 }}>
          <ActionButton
            title="Sign Out"
            onPress={handleSignOut}
            variant='primary'
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f2eee5',
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 36,
    gap: 18,
  },

  panel: {
    borderRadius: 26,
    padding: 20,
    backgroundColor: '#fffaf1',
  },
  panelTitle: {
    color: '#14212f',
    fontSize: 22,
    fontWeight: '800',
  },
  panelSubtitle: {
    color: '#667085',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
    marginBottom: 18,
  },

  heroCard: {
    borderRadius: 28,
    padding: 22,
    backgroundColor: '#17352d',
  },
  eyebrow: {
    color: '#98e0c0',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  title: {
    color: '#fffaf1',
    fontSize: 34,
    fontWeight: '800',
    marginTop: 10,
  },
  description: {
    color: '#d5eee2',
    fontSize: 15,
    lineHeight: 22,
    marginTop: 10,
  },
  choiceBlock: {
    marginBottom: 16,
  },
  choiceRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  choiceChip: {
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#ede7da',
  },
  choiceChipSelected: {
    backgroundColor: '#16362e',
  },
  choiceChipText: {
    color: '#374151',
    fontSize: 13,
    fontWeight: '700',
  },
  choiceChipTextSelected: {
    color: '#ffffff',
  },

  inputRow: {
    flexDirection: 'row',
    gap: 12,
  },
  inputGroup: {
    flex: 1,
    marginBottom: 14,
  },
  inputLabel: {
    color: '#344054',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d8d3c8',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 16,
    color: '#14212f',
    backgroundColor: '#ffffff',
  },
  errorText: {
    color: '#b42318',
    fontSize: 14,
    lineHeight: 20,
    paddingHorizontal: 4,
  },
});
