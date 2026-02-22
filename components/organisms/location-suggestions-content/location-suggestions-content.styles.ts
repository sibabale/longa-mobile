import { View } from "react-native";
import styled from "styled-components/native";

import { PressableScale } from "@/components/atoms/pressable-scale";

export const ResultItemTouchable = styled(PressableScale)<{
  $active?: boolean;
}>`
  padding-vertical: 16px;
  padding-horizontal: 12px;
  margin-horizontal: -12px;
  border-radius: 12px;
  border-width: 2px;
  background-color: ${(props) =>
    props.$active ? props.theme.colors.surface : "transparent"};
  border-color: ${(props) =>
    props.$active ? props.theme.colors.title : "transparent"};
`;

export const ResultRow = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 16px;
`;

export const ResultDetails = styled.View`
  flex: 1;
`;

export const ResultDivider = styled.View`
  height: 1px;
  background-color: ${(props) => props.theme.colors.surface};
`;

export const IconContainer = styled.View`
  width: 48px;
  height: 48px;
  border-radius: 24px;
  background-color: #9e9e9e;
  align-items: center;
  justify-content: center;
`;
