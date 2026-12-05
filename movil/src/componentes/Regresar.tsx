import { Pressable, StyleSheet, Text } from 'react-native';
import { comun } from '../tema.ts';

interface Props {
  texto: string;
  onPress: () => void;
}

export function Regresar({ texto, onPress }: Props) {
  return (
    <Pressable onPress={onPress} style={estilos.regresar} accessibilityRole="button" accessibilityLabel={`Volver a ${texto}`}>
      <Text style={comun.etiqueta}>‹  {texto}</Text>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  regresar: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 20 },
});
