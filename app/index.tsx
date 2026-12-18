import { Text, View } from 'react-native';

export default function Home() {
  return (
    <View style={{ flex: 1, backgroundColor: '#fff', padding: 24, justifyContent: 'center' }}>
      <Text style={{ fontSize: 28, fontWeight: '700' }}>推しの私服を、自分の身長で着る。</Text>
      <Text style={{ marginTop: 12 }}>K-POP私服コーデ帳 Expo版の土台です。</Text>
    </View>
  );
}
