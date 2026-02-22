import { ScrollView, TextInput, TouchableOpacity, View } from 'react-native';
import styled from 'styled-components/native';

export const Container = styled(View)`
  position: relative;
  width: 100%;
`;

export const Input = styled(TextInput)`
  padding: 14px 16px;
  border-radius: 12px;
  font-size: 16px;
  font-family: ${(props) => props.theme.fonts.regular};
  color: ${(props) => props.theme.colors.title};
  background-color: ${(props) => props.theme.colors.surface};
  border-width: 1px;
  border-color: ${(props) => props.theme.colors.surface};
`;

export const SuggestionsWrapper = styled(ScrollView)`
  max-height: 200px;
  margin-top: 4px;
  border-radius: 12px;
  background-color: ${(props) => props.theme.colors.surface};
  overflow: hidden;
`;

export const SuggestionItem = styled(TouchableOpacity)`
  padding: 14px 16px;
  border-bottom-width: 1px;
  border-bottom-color: ${(props) => props.theme.colors.background};
`;

export const LoadingPlaceholder = styled(View)`
  margin-top: 4px;
  padding: 14px 16px;
  border-radius: 12px;
  background-color: ${(props) => props.theme.colors.surface};
`;
