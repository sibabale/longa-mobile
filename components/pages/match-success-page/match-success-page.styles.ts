import { View } from "react-native";
import styled from "styled-components/native";

import { PressableScale } from "@/components/atoms/pressable-scale";

export const Container = styled.View`
  flex: 1;
  justify-content: space-between;
  background-color: ${(props) => props.theme.colors.background};
`;

export const ContentWrapper = styled.View`
  flex: 1;
  justify-content: center;
  align-items: center;
  padding-horizontal: 32px;
  padding-vertical: 24px;
`;

export const IconWrapper = styled.View`
  margin-bottom: 24px;
`;

export const TripSummary = styled.View`
  align-items: center;
  margin-top: 8px;
`;

export const ButtonContainer = styled.View`
  padding-horizontal: 24px;
  padding-bottom: 24px;
`;

export const GoHomeButton = styled(PressableScale)`
  width: 100%;
  background-color: #000000;
  border-radius: 100px;
  padding-vertical: 16px;
  align-items: center;
  justify-content: center;
`;

export const GoHomeButtonLabel = styled.Text`
  font-size: 17px;
  font-family: ${(props) => props.theme.fonts.semiBold};
  color: #ffffff;
`;
