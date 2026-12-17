import { zodResolver } from '@hookform/resolvers/zod';
import { MIN_TOUCH_TARGET, colors, fontSize, radius, spacing } from '@haycerca/shared';
import { ArrowLeft } from 'lucide-react-native';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { AppButton } from '../../components/app-button';
import { type LoginInput, type LoginValues, loginSchema } from './login-schema';
import type { SignInResult } from './session-store';

type Props = {
  /** Aviso previo, por ejemplo "Tu sesión venció". */
  notice: string | null;
  onSubmit: (values: LoginValues) => Promise<SignInResult>;
  onBack: () => void;
};

export function LoginScreen({ notice, onSubmit, onBack }: Props) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput, unknown, LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });

  const submit = handleSubmit(async (values) => {
    setServerError(null);
    const result = await onSubmit(values);
    if (!result.ok) setServerError(result.message);
  });

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Pressable
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel="Volver"
          style={styles.back}
        >
          <ArrowLeft color={colors.primary} size={24} />
          <Text style={styles.backText}>Volver</Text>
        </Pressable>

        <Text style={styles.title} accessibilityRole="header">
          Entrar como dueño
        </Text>
        <Text style={styles.help}>
          Usa el usuario y la contraseña que te dio el administrador de HayCerca.
        </Text>

        {notice ? (
          <View style={styles.notice} accessibilityRole="alert">
            <Text style={styles.noticeText}>{notice}</Text>
          </View>
        ) : null}

        <View style={styles.field}>
          <Text style={styles.label}>Usuario</Text>
          <Controller
            control={control}
            name="username"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                style={styles.input}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="username"
                textContentType="username"
                returnKeyType="next"
                accessibilityLabel="Usuario"
              />
            )}
          />
          {errors.username ? <Text style={styles.error}>{errors.username.message}</Text> : null}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Contraseña</Text>
          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                style={styles.input}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="password"
                textContentType="password"
                returnKeyType="done"
                onSubmitEditing={submit}
                accessibilityLabel="Contraseña"
              />
            )}
          />
          <Pressable
            onPress={() => setShowPassword((value) => !value)}
            accessibilityRole="button"
            accessibilityLabel={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            style={styles.toggle}
          >
            <Text style={styles.toggleText}>{showPassword ? 'Ocultar' : 'Mostrar'}</Text>
          </Pressable>
          {errors.password ? <Text style={styles.error}>{errors.password.message}</Text> : null}
        </View>

        {serverError ? (
          <Text style={styles.error} accessibilityRole="alert">
            {serverError}
          </Text>
        ) : null}

        <AppButton
          label={isSubmitting ? 'Entrando...' : 'Entrar'}
          onPress={() => void submit()}
          disabled={isSubmitting}
        />
        <Text style={styles.footnote}>
          La primera vez que entras necesitas internet. Después podrás actualizar tu stock sin
          conexión.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: spacing.md, gap: spacing.md },
  back: {
    minHeight: MIN_TOUCH_TARGET,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  backText: { fontSize: fontSize.body, color: colors.primary, fontWeight: '600' },
  title: { fontSize: fontSize.title, fontWeight: '700', color: colors.text },
  help: { fontSize: fontSize.body, color: colors.textMuted },
  notice: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
    padding: spacing.md,
  },
  noticeText: { fontSize: fontSize.body, color: colors.text },
  field: { gap: spacing.xs },
  label: { fontSize: fontSize.body, fontWeight: '600', color: colors.text },
  input: {
    minHeight: MIN_TOUCH_TARGET + 4,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    fontSize: fontSize.body,
    color: colors.text,
    backgroundColor: colors.background,
  },
  toggle: { minHeight: MIN_TOUCH_TARGET, justifyContent: 'center', alignSelf: 'flex-start' },
  toggleText: { fontSize: fontSize.body, color: colors.primary, fontWeight: '600' },
  error: { fontSize: fontSize.body, color: colors.soldOut },
  footnote: { fontSize: fontSize.caption, color: colors.textMuted },
});
