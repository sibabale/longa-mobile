import styled from "styled-components/native";

import { PressableScale } from "@/components/atoms/pressable-scale";

export const Button = styled(PressableScale)`
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-vertical: 10px;
  padding-horizontal: 20px;
  border-radius: 100px;
  gap: 8px;
  background-color: ${(props) => props.theme.colors.surface};
`;

export const Label = styled.Text`
  font-size: 18px;
  font-weight: 600;
  font-family: ${(props) => props.theme.fonts.semiBold};
  color: ${(props) => props.theme.colors.title};
`;
