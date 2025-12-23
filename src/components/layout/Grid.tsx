import React from 'react';
import { View, StyleSheet, ViewStyle, Dimensions } from 'react-native';
import { Spacing } from '../../constants/theme';

const { width: screenWidth } = Dimensions.get('window');

interface GridProps {
  children: React.ReactNode;
  columns?: number;
  gap?: number;
  style?: ViewStyle;
  responsive?: boolean;
}

interface GridItemProps {
  children: React.ReactNode;
  span?: number;
  style?: ViewStyle;
}

export const Grid: React.FC<GridProps> = ({
  children,
  columns = 2,
  gap = Spacing.md,
  style,
  responsive = true,
}) => {
  // Responsive breakpoints
  const getColumns = () => {
    if (!responsive) return columns;
    
    if (screenWidth > 768) return Math.min(columns + 1, 4); // Tablet
    if (screenWidth > 480) return columns; // Large phone
    return Math.max(columns - 1, 1); // Small phone
  };

  const actualColumns = getColumns();

  return (
    <View style={[styles.grid, { gap }, style]}>
      {React.Children.map(children, (child, index) => {
        if (React.isValidElement(child)) {
          const itemWidth = (screenWidth - (gap * (actualColumns + 1))) / actualColumns;
          return React.cloneElement(child, {
            ...child.props,
            style: [
              child.props.style,
              { width: itemWidth, marginBottom: gap },
            ],
          });
        }
        return child;
      })}
    </View>
  );
};

export const GridItem: React.FC<GridItemProps> = ({
  children,
  span = 1,
  style,
}) => {
  return (
    <View style={[styles.gridItem, style]}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridItem: {
    flex: 1,
  },
});