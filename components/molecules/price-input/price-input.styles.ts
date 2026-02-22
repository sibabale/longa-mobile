import styled from "styled-components/native";

export const Wrapper = styled.View`
  width: 100%;
`;

export const InputContainer = styled.View<{ $focused?: boolean }>`
  flex-direction: row;
  align-items: center;
  border-width: 1px;
  border-radius: 12px;
  border-color: ${(props) =>
    props.$focused ? props.theme.colors.title : props.theme.colors.tagline + "40"};
  background-color: ${(props) => props.theme.colors.surface};
  padding-horizontal: 16px;
  min-height: 56px;
`;

export const Prefix = styled.View`
  margin-right: 8px;
`;

export const Input = styled.TextInput`
  flex: 1;
  font-size: 24px;
  font-family: ${(props) => props.theme.fonts.semiBold};
  color: ${(props) => props.theme.colors.title};
  padding-vertical: 12px;
`;
