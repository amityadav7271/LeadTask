import React from 'react';
import { ScrollView } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

import {
  Container,
  ScreenHeader,
  Stack,
  Grid,
  Typography,
  StatCard,
  Card,
  Badge,
  Button,
  IconButton,
  ListItem,
  EmptyState,
  Spacer,
} from '../components';
import { Colors } from '../constants/theme';

export const ExampleScreen: React.FC = () => {
  return (
    <Container backgroundColor={Colors.background}>
      <ScreenHeader
        title="UI Components"
        subtitle="Enhanced component showcase"
        leftAction={{
          icon: <Icon name="arrow-back" size={24} color={Colors.textPrimary} />,
          onPress: () => console.log('Back pressed'),
        }}
        rightAction={{
          icon: <Icon name="settings" size={24} color={Colors.textPrimary} />,
          onPress: () => console.log('Settings pressed'),
        }}
        elevated
      />

      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Stack spacing="xl">
          {/* Typography Examples */}
          <Card variant="default" padding="lg">
            <Stack spacing="md">
              <Typography variant="headline" weight="bold">Typography Variants</Typography>
              <Typography variant="hero" weight="bold" color="primary">Hero Text</Typography>
              <Typography variant="title1" weight="semibold">Title 1</Typography>
              <Typography variant="body" color="secondary">Body text with secondary color</Typography>
              <Typography variant="caption" color="tertiary">Caption text</Typography>
            </Stack>
          </Card>

          {/* Stats Grid */}
          <Stack spacing="md">
            <Typography variant="headline" weight="bold">Stats Grid</Typography>
            <Grid columns={2} responsive>
              <StatCard
                title="Total Users"
                value="1,234"
                icon={<Icon name="people" size={20} color={Colors.primary} />}
                color={Colors.primary}
                animated
                delay={0}
              />
              <StatCard
                title="Revenue"
                value="$45.2K"
                icon={<Icon name="trending-up" size={20} color={Colors.success} />}
                color={Colors.success}
                animated
                delay={150}
              />
              <StatCard
                title="Orders"
                value="892"
                icon={<Icon name="bag" size={20} color={Colors.warning} />}
                color={Colors.warning}
                animated
                delay={300}
              />
              <StatCard
                title="Growth"
                value="+12%"
                icon={<Icon name="arrow-up" size={20} color={Colors.secondary} />}
                color={Colors.secondary}
                animated
                delay={450}
              />
            </Grid>
          </Stack>

          {/* Badges */}
          <Card variant="default" padding="lg">
            <Stack spacing="md">
              <Typography variant="headline" weight="bold">Badges</Typography>
              <Stack direction="horizontal" spacing="sm" wrap>
                <Badge variant="primary" size="sm" rounded>Primary</Badge>
                <Badge variant="success" size="md" outlined>Success</Badge>
                <Badge variant="warning" size="lg" icon={<Icon name="warning" size={12} color={Colors.white} />}>
                  Warning
                </Badge>
                <Badge variant="error" size="md">Error</Badge>
              </Stack>
            </Stack>
          </Card>

          {/* Buttons */}
          <Card variant="default" padding="lg">
            <Stack spacing="md">
              <Typography variant="headline" weight="bold">Buttons & Icons</Typography>
              <Stack direction="horizontal" spacing="md" wrap>
                <Button
                  title="Primary"
                  variant="primary"
                  onPress={() => console.log('Primary pressed')}
                />
                <Button
                  title="Secondary"
                  variant="secondary"
                  onPress={() => console.log('Secondary pressed')}
                />
                <Button
                  title="Outline"
                  variant="outline"
                  onPress={() => console.log('Outline pressed')}
                />
              </Stack>
              
              <Stack direction="horizontal" spacing="md" align="center">
                <IconButton
                  variant="primary"
                  size="md"
                  onPress={() => console.log('Icon pressed')}
                >
                  <Icon name="heart" size={20} color={Colors.white} />
                </IconButton>
                <IconButton
                  variant="ghost"
                  size="lg"
                  onPress={() => console.log('Ghost pressed')}
                >
                  <Icon name="share" size={24} color={Colors.primary} />
                </IconButton>
                <IconButton
                  variant="outline"
                  size="sm"
                  rounded
                  onPress={() => console.log('Outline pressed')}
                >
                  <Icon name="add" size={16} color={Colors.primary} />
                </IconButton>
              </Stack>
            </Stack>
          </Card>

          {/* List Items */}
          <Card variant="default" padding="lg">
            <Stack spacing="md">
              <Typography variant="headline" weight="bold">List Items</Typography>
              <Stack spacing="sm">
                <ListItem
                  title="Settings"
                  subtitle="Manage your preferences"
                  leftElement={
                    <Icon name="settings" size={24} color={Colors.primary} />
                  }
                  rightElement={
                    <Icon name="chevron-forward" size={20} color={Colors.textTertiary} />
                  }
                  onPress={() => console.log('Settings pressed')}
                  variant="minimal"
                />
                <ListItem
                  title="Notifications"
                  subtitle="Push notifications and alerts"
                  description="Get notified about important updates and messages"
                  leftElement={
                    <Icon name="notifications" size={24} color={Colors.warning} />
                  }
                  rightElement={
                    <Badge variant="error" size="sm" rounded>3</Badge>
                  }
                  onPress={() => console.log('Notifications pressed')}
                  variant="card"
                />
              </Stack>
            </Stack>
          </Card>

          {/* Empty State */}
          <EmptyState
            icon={<Icon name="document-text" size={32} color={Colors.primary} />}
            title="No Documents"
            description="You haven't created any documents yet. Start by creating your first document."
            action={{
              title: 'Create Document',
              onPress: () => console.log('Create pressed'),
              variant: 'primary'
            }}
          />

          <Spacer size="xxxl" />
        </Stack>
      </ScrollView>
    </Container>
  );
};