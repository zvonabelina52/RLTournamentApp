import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import Button from '@/src/components/Button';
import StatusView from '@/src/components/StatusView';
import { colors } from '@/src/theme';

export default function NotFound() {
  const router = useRouter();
  return (
    <View style={styles.container}>
      <StatusView title="Page not found" message="This address doesn’t match anything in the app.">
        <Button label="Go to the schedule" onPress={() => router.replace('/')} />
      </StatusView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', backgroundColor: colors.pitch },
});
