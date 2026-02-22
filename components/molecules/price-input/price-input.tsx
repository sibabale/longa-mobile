import { useCallback, useRef, useState } from "react";
import { useTheme } from "styled-components/native";

import { Text } from "@/components/atoms";

import { Input, InputContainer, Prefix, Wrapper } from "@/components/molecules/price-input/price-input.styles";

export type PriceInputProps = {
  value?: number;
  onChangePriceCents?: (cents: number) => void;
  placeholder?: string;
  testID?: string;
  minCents?: number;
  /** Currency symbol to display (e.g. "R", "$"). Defaults to "R". */
  currencySymbol?: string;
};

/**
 * Price input that displays a currency prefix. Value is in cents.
 * User types whole amount (e.g. 150 for R150); we convert to cents (15000).
 * Uses uncontrolled input (defaultValue) to avoid platform number-pad behavior
 * that can alter displayed digits when using controlled value.
 */
export function PriceInput({
  value,
  onChangePriceCents,
  placeholder = "0",
  testID = "price-input",
  minCents = 100,
  currencySymbol = "R",
}: PriceInputProps) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);

  const handleChangeText = useCallback(
    (text: string) => {
      const digitsOnly = text.replace(/\D/g, "").slice(0, 5);
      const whole = digitsOnly === "" ? 0 : parseInt(digitsOnly, 10);
      if (Number.isFinite(whole)) {
        const cents = Math.max(0, whole * 100);
        onChangePriceCents?.(cents);
      }
    },
    [onChangePriceCents],
  );

  const handleFocus = useCallback(() => setFocused(true), []);
  const handleBlur = useCallback(() => setFocused(false), []);

  return (
    <Wrapper testID={testID}>
      <InputContainer $focused={focused}>
        <Prefix>
          <Text
            fontSize="24px"
            fontFamily={theme.fonts.semiBold}
            color={theme.colors.tagline}
          >
            {currencySymbol}
          </Text>
        </Prefix>
        <Input
          testID={`${testID}-field`}
          defaultValue={value != null ? String(Math.round(value / 100)) : ""}
          onChangeText={handleChangeText}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={placeholder}
          placeholderTextColor={theme.colors.tagline}
          keyboardType="phone-pad"
          autoCorrect={false}
          maxLength={5}
        />
      </InputContainer>
    </Wrapper>
  );
}
