import React from 'react';
import { View, Text, TextInput, StyleSheet, Pressable, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuthBackground } from '../../components/AuthBackground';
import { useForm, Controller } from 'react-hook-form';
import { Btn } from '../../components/Btn';
import { useAuth } from '../../context/AuthContext';
import { C } from '../../constants/colors';

type Form = { name: string; phone: string; email: string; password: string };

export function SignupScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const { control, handleSubmit, formState: { errors } } = useForm<Form>({
    defaultValues: { name: '', phone: '', email: '', password: '' },
  });

  const onSubmit = (data: Form) => {
    login({ name: data.name, phone: '+234 ' + data.phone, email: data.email, isMechanic: false });
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <AuthBackground />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.topbar}>
          <Pressable style={styles.back} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={22} color={C.ink} />
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <Text style={styles.h1}>Create account</Text>
          <Text style={styles.sub}>Join Mecon to get help on the road in minutes.</Text>

          <View style={styles.fields}>
            <Controller control={control} name="name" rules={{ required: true }}
              render={({ field: { onChange, value } }) => (
                <View>
                  <Text style={styles.lab}>Full name</Text>
                  <View style={[styles.input, errors.name && styles.inputError]}>
                    <Ionicons name="person-outline" size={20} color={C.inkFaint} />
                    <TextInput value={value} onChangeText={onChange} placeholder="Adaeze Obi" placeholderTextColor={C.inkFaint} style={styles.inp} autoCapitalize="words" />
                  </View>
                </View>
              )} />

            <Controller control={control} name="phone" rules={{ required: true, minLength: 10 }}
              render={({ field: { onChange, value } }) => (
                <View>
                  <Text style={styles.lab}>Phone number</Text>
                  <View style={[styles.input, errors.phone && styles.inputError]}>
                    <Text style={styles.prefix}>+234</Text>
                    <TextInput value={value} onChangeText={v => onChange(v.replace(/\D/g, '').slice(0, 10))} keyboardType="phone-pad" placeholder="801 234 5678" placeholderTextColor={C.inkFaint} style={[styles.inp, styles.mono]} />
                  </View>
                </View>
              )} />

            <Controller control={control} name="email" rules={{ required: true, pattern: /\S+@\S+\.\S+/ }}
              render={({ field: { onChange, value } }) => (
                <View>
                  <Text style={styles.lab}>Email</Text>
                  <View style={[styles.input, errors.email && styles.inputError]}>
                    <Ionicons name="mail-outline" size={20} color={C.inkFaint} />
                    <TextInput value={value} onChangeText={onChange} placeholder="you@email.com" placeholderTextColor={C.inkFaint} style={styles.inp} keyboardType="email-address" autoCapitalize="none" />
                  </View>
                </View>
              )} />

            <Controller control={control} name="password" rules={{ required: true, minLength: 6 }}
              render={({ field: { onChange, value } }) => (
                <View>
                  <Text style={styles.lab}>Password</Text>
                  <View style={[styles.input, errors.password && styles.inputError]}>
                    <Ionicons name="shield-outline" size={20} color={C.inkFaint} />
                    <TextInput value={value} onChangeText={onChange} placeholder="At least 6 characters" placeholderTextColor={C.inkFaint} style={styles.inp} secureTextEntry />
                  </View>
                </View>
              )} />
          </View>

          <View style={{ marginTop: 24 }}>
            <Btn label="Create account" onPress={handleSubmit(onSubmit)} variant="primary" size="lg" full />
          </View>
          <Pressable onPress={() => router.push('/(auth)/login')} style={styles.loginLink}>
            <Text style={styles.loginText}>
              Already registered? <Text style={{ color: C.primary, fontWeight: '700' }}>Log in</Text>
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  topbar: { padding: 16, paddingBottom: 0 },
  back: { width: 42, height: 42, borderRadius: 21, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: 20, paddingTop: 8, paddingBottom: 40 },
  h1: { fontSize: 30, fontWeight: '800', letterSpacing: -0.8, color: C.ink, marginBottom: 8 },
  sub: { fontSize: 15.5, color: C.inkSoft, lineHeight: 22, marginBottom: 26 },
  fields: { gap: 14 },
  lab: { fontSize: 13, fontWeight: '600', color: C.inkSoft, marginBottom: 7, marginLeft: 2 },
  input: { flexDirection: 'row', alignItems: 'center', height: 56, backgroundColor: C.surface, borderRadius: 15, borderWidth: 1.5, borderColor: C.line, paddingHorizontal: 16, gap: 10 },
  inputError: { borderColor: '#e53e3e' },
  inp: { flex: 1, fontSize: 16, color: C.ink },
  prefix: { fontSize: 16, fontWeight: '700', color: C.inkSoft },
  mono: { fontVariant: ['tabular-nums'] },
  loginLink: { alignItems: 'center', marginTop: 18, paddingVertical: 4 },
  loginText: { fontSize: 14, color: C.inkSoft },
});
