import React from 'react';
import { View } from 'react-native';
import { Spacing } from '../../constants/theme';

interface SpacerProps {
  size?: keyof typeof Spacing;
  horizontal?: boolean;
}

export const Spacer: React.FC<SpacerProps> = ({ 
  size = 'md', 
  horizontal = false 
}) => {
  const space = Spacing[size];
  
  return (
    <View
      style={{
        width: horizontal ? space : undefined,
        height: horizontal ? undefined : space,
      }}
    />
  );
};