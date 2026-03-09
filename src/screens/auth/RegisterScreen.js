import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, typography, spacing, radius } from '../../theme/colors';
import { useAuth } from '../../context/AuthContext';

const ROLES = [
  {
    id: 'giver',
    emoji: '🐾',
    title: "I'm rehoming a pet",
    subtitle: 'List your pet and find them a loving home',
  },
  {
    id: 'finder',
    emoji: '🏠',
    title: "I'm looking to adopt",
    subtitle: 'Browse and swipe to find your perfect match',
  },
];

const RegisterScreen = ({ navigation }) => {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const errs = {};
    if (!name.trim()) errs.name = 'Name is required';
    if (!email.trim()) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) errs.email = 'Enter a valid email';
    if (!password) errs.password = 'Password is required';
    else if (password.length < 6) errs.password = 'At least 6 characters';
    if (password !== confirmPassword) errs.confirmPassword = 'Passwords do not match';
    if (!role) errs.role = 'Please select your role';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await register({ name: name.trim(), email: email.trim().toLowerCase(), password, role });
    } catch (e) {
      Alert.alert('Registration Failed', 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const Field = ({ label, value, onChangeText, errKey, ...props }) => (
    <View style={styles.fieldGroup}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, errors[errKey] && styles.inputError]}
        value={value}
        onChangeText={(t) => {
          onChangeText(t);
          if (errors[errKey]) setErrors((e) => ({ ...e, [errKey]: null }));
        }}
        placeholderTextColor={colors.textMuted}
        {...props}
      />
      {errors[errKey] && <Text style={styles.errorText}>{errors[errKey]}</Text>}
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.kav}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Back */}
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>

          <Text style={styles.pageTitle}>Create Account</Text>
          <Text style={styles.pageSubtitle}>Join PawMatch and start making connections 🐾</Text>

          {/* Fields */}
          <Field
            label="Full Name"
            value={name}
            onChangeText={setName}
            errKey="name"
            placeholder="Jane Smith"
            autoCapitalize="words"
          />
          <Field
            label="Email"
            value={email}
            onChangeText={setEmail}
            errKey="email"
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          {/* Password */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Password</Text>
            <View style={[styles.inputRow, errors.password && styles.inputError]}>
              <TextInput
                style={styles.inputInner}
                value={password}
                onChangeText={(t) => {
                  setPassword(t);
                  if (errors.password) setErrors((e) => ({ ...e, password: null }));
                }}
                placeholder="At least 6 characters"
                placeholderTextColor={colors.textMuted}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                <Text style={styles.eyeEmoji}>{showPassword ? '🙈' : '👁️'}</Text>
              </TouchableOpacity>
            </View>
            {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
          </View>

          <Field
            label="Confirm Password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            errKey="confirmPassword"
            placeholder="Repeat your password"
            secureTextEntry={!showPassword}
          />

          {/* Role Selection */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>I am...</Text>
            <Text style={styles.roleHint}>You can change this later in settings</Text>
            {ROLES.map((r) => (
              <TouchableOpacity
                key={r.id}
                style={[styles.roleCard, role === r.id && styles.roleCardActive]}
                onPress={() => {
                  setRole(r.id);
                  if (errors.role) setErrors((e) => ({ ...e, role: null }));
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.roleEmoji}>{r.emoji}</Text>
                <View style={styles.roleText}>
                  <Text style={[styles.roleTitle, role === r.id && styles.roleTitleActive]}>
                    {r.title}
                  </Text>
                  <Text style={styles.roleSubtitle}>{r.subtitle}</Text>
                </View>
                <View style={[styles.roleCheck, role === r.id && styles.roleCheckActive]}>
                  {role === r.id && <Text style={styles.roleCheckMark}>✓</Text>}
                </View>
              </TouchableOpacity>
            ))}
            {errors.role && <Text style={styles.errorText}>{errors.role}</Text>}
          </View>

          {/* Register Button */}
          <TouchableOpacity
            style={[styles.registerBtn, loading && styles.btnDisabled]}
            onPress={handleRegister}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.registerBtnText}>Create Account 🐾</Text>
            )}
          </TouchableOpacity>

          <View style={styles.loginRow}>
            <Text style={styles.loginPrompt}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.loginLink}>Sign in</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default RegisterScreen;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  kav: { flex: 1 },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: spacing['2xl'],
    paddingBottom: spacing['3xl'],
  },
  backBtn: { paddingTop: spacing.base, paddingBottom: spacing.sm },
  backText: { color: colors.primary, fontSize: typography.base, fontWeight: '600' },
  pageTitle: {
    fontSize: typography['3xl'],
    fontWeight: '800',
    color: colors.textPrimary,
    marginTop: spacing.base,
    letterSpacing: -0.5,
  },
  pageSubtitle: {
    fontSize: typography.base,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    marginBottom: spacing.xl,
  },
  fieldGroup: { marginBottom: spacing.base },
  label: {
    fontSize: typography.sm,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  input: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    fontSize: typography.base,
    color: colors.textPrimary,
    backgroundColor: colors.white,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.white,
    paddingRight: spacing.sm,
  },
  inputInner: {
    flex: 1,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    fontSize: typography.base,
    color: colors.textPrimary,
  },
  inputError: { borderColor: colors.danger },
  eyeBtn: { padding: spacing.sm },
  eyeEmoji: { fontSize: 18 },
  errorText: {
    color: colors.danger,
    fontSize: typography.xs,
    marginTop: spacing.xs,
  },
  roleHint: {
    fontSize: typography.xs,
    color: colors.textLight,
    marginBottom: spacing.sm,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.base,
    marginBottom: spacing.sm,
    backgroundColor: colors.white,
  },
  roleCardActive: {
    borderColor: colors.primary,
    backgroundColor: '#FFF5F5',
  },
  roleEmoji: { fontSize: 28, marginRight: spacing.md },
  roleText: { flex: 1 },
  roleTitle: {
    fontSize: typography.base,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  roleTitleActive: { color: colors.primary },
  roleSubtitle: {
    fontSize: typography.xs,
    color: colors.textSecondary,
  },
  roleCheck: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.sm,
  },
  roleCheckActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  roleCheckMark: { color: colors.white, fontSize: 13, fontWeight: '700' },
  registerBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.full,
    paddingVertical: spacing.base,
    alignItems: 'center',
    marginTop: spacing.md,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  btnDisabled: { opacity: 0.7 },
  registerBtnText: { color: colors.white, fontSize: typography.md, fontWeight: '700' },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.xl,
  },
  loginPrompt: { color: colors.textSecondary, fontSize: typography.base },
  loginLink: { color: colors.primary, fontSize: typography.base, fontWeight: '700' },
});
