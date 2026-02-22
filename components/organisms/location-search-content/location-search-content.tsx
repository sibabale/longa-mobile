import { Image } from "expo-image";
import { View } from "react-native";

import { PressableScale } from "@/components/atoms";
import { useTheme } from "styled-components/native";

import { Text } from "@/components/atoms";

import {
  ResultDetails,
  ResultDivider,
  ResultItem,
  ResultRow,
} from "./location-search-content.styles";

export type RideItem = {
  driver: string;
  date: string;
  time: string;
  price: string;
  /** Trip ID from API; used when navigating to ride details */
  tripId?: string;
};

export type LocationSearchContentProps = {
  items: RideItem[];
  testID?: string;
  selectedIndex?: number;
  onItemPress?: (index: number) => void;
};

const carImage = require("@/components/atoms/images/car.png");

export function LocationSearchContent({
  items,
  testID = "location-search-content",
  selectedIndex,
  onItemPress,
}: LocationSearchContentProps) {
  const theme = useTheme();
  const isSelectable = onItemPress !== undefined;

  return (
    <View testID={testID}>
      {items.map((item, index) => {
        const content = (
          <ResultItem
            testID={`${testID}-item-${index}`}
            $selectable={isSelectable}
            $selected={isSelectable && selectedIndex === index}
          >
            <ResultRow>
              <View testID={`${testID}-car-${index}`}>
                <Image
                  source={carImage}
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 12,
                    backgroundColor: theme.colors.surface,
                  }}
                  contentFit="contain"
                />
              </View>
              <ResultDetails>
                <Text
                  fontSize="17px"
                  textAlign="left"
                  fontFamily={theme.fonts.semiBold}
                  color={theme.colors.title}
                  testID={`${testID}-driver-${index}`}
                >
                  {item.price ? `${item.driver} • ${item.price}` : item.driver}
                </Text>
                <Text
                  fontSize="14px"
                  textAlign="left"
                  fontFamily={theme.fonts.regular}
                  color={theme.colors.tagline}
                  testID={`${testID}-datetime-${index}`}
                >
                  {item.date} • {item.time}
                </Text>
              </ResultDetails>
            </ResultRow>
          </ResultItem>
        );

        return (
          <View key={index}>
            {isSelectable ? (
              <PressableScale
                onPress={() => onItemPress?.(index)}
                accessibilityRole="button"
                accessibilityLabel={
                  item.price
                    ? `Select ${item.driver}, ${item.date} ${item.time}, ${item.price}`
                    : `Select ${item.driver}, ${item.date} ${item.time}`
                }
                accessibilityState={{ selected: selectedIndex === index }}
                testID={`${testID}-pressable-${index}`}
                style={{ width: "100%" }}
              >
                {content}
              </PressableScale>
            ) : (
              content
            )}
            {index < items.length - 1 && (
              <ResultDivider testID={`${testID}-divider-${index}`} />
            )}
          </View>
        );
      })}
    </View>
  );
}
