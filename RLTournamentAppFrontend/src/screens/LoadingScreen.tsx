import { StyleSheet, View } from 'react-native';
import StatusView from '../components/StatusView';
import { colors } from '../theme';

export default function LoadingScreen({ message }: { message?: string }) {
  return (
    <View style={styles.container}>
      <StatusView loading title="Tourney Notifier" message={message} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', backgroundColor: colors.pitch },
});
