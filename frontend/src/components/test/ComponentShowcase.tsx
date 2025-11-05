/**
 * Component Showcase
 *
 * A comprehensive demonstration of all our new design system components.
 * This serves as both a testing ground and documentation for developers.
 */

import React, { useState } from 'react';
import { Button } from '../../../components/ui/buttons/Button';
import { Input, Textarea } from '../ui/Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../ui/Card';
import { Badge, NotificationBadge, StatusBadge } from '../ui/Badge';
import { Modal, ModalTrigger, ModalContent, ModalHeader, ModalTitle, ModalDescription, ModalBody, ModalFooter, ModalClose, ConfirmModal, AlertModal } from '../ui/Modal';
import { Box, Flex, Grid, Stack, Text, Heading, Container, Separator } from '../../design-system/primitives';

export const ComponentShowcase: React.FC = () => {
  const [inputValue, setInputValue] = useState('');
  const [textareaValue, setTextareaValue] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showAlertModal, setShowAlertModal] = useState(false);

  return (
    <Container size="full" padding="lg" className="py-8">
      <Stack gap={8}>
        {/* Header */}
        <Box className="text-center">
          <Heading level={1} className="mb-4">🎨 Design System Component Showcase</Heading>
          <Text size="lg" color="secondary" className="max-w-2xl mx-auto">
            Explore our comprehensive component library built with modern design principles and accessibility in mind.
          </Text>
        </Box>

        <Separator />

        {/* Buttons Section */}
        <Stack gap={6}>
          <Heading level={2}>🔘 Buttons</Heading>

          <Stack gap={4}>
            <div>
              <Text weight="semibold" className="mb-3">Button Variants</Text>
              <Flex gap={3} wrap="wrap">
                <Button variant="primary">Primary</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="link">Link</Button>
                <Button variant="destructive">Destructive</Button>
                <Button variant="success">Success</Button>
                <Button variant="warning">Warning</Button>
                <Button variant="info">Info</Button>
                <Button variant="quality">Quality</Button>
                <Button variant="teal">Teal</Button>
              </Flex>
            </div>

            <div>
              <Text weight="semibold" className="mb-3">Button Sizes</Text>
              <Flex gap={3} align="center" wrap="wrap">
                <Button size="xs">Extra Small</Button>
                <Button size="sm">Small</Button>
                <Button size="default">Default</Button>
                <Button size="lg">Large</Button>
                <Button size="xl">Extra Large</Button>
              </Flex>
            </div>

            <div>
              <Text weight="semibold" className="mb-3">Button States</Text>
              <Flex gap={3} wrap="wrap">
                <Button loading>Loading</Button>
                <Button disabled>Disabled</Button>
                <Button leftIcon="📧">With Icon</Button>
                <Button rightIcon="→">Right Icon</Button>
                <Button loading loadingText="Saving...">Custom Loading</Button>
              </Flex>
            </div>
          </Stack>
        </Stack>

        <Separator />

        {/* Inputs Section */}
        <Stack gap={6}>
          <Heading level={2}>📝 Form Elements</Heading>

          <Grid cols={2} gap={6}>
            <Stack gap={4}>
              <Text weight="semibold">Input Variants</Text>

              <Input
                label="Default Input"
                placeholder="Enter text..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                helperText="This is helper text"
              />

              <Input
                label="Input with Error"
                placeholder="Enter text..."
                error="This field is required"
              />

              <Input
                label="Success Input"
                placeholder="Enter text..."
                success="Looks good!"
              />

              <Input
                label="Warning Input"
                placeholder="Enter text..."
                warning="Please double-check this value"
              />

              <Input
                variant="filled"
                label="Filled Input"
                placeholder="Filled variant..."
              />

              <Input
                variant="ghost"
                label="Ghost Input"
                placeholder="Ghost variant..."
              />
            </Stack>

            <Stack gap={4}>
              <Text weight="semibold">Input with Addons</Text>

              <Input
                label="With Left Icon"
                placeholder="Search..."
                leftIcon="🔍"
              />

              <Input
                label="With Right Icon"
                placeholder="Password"
                type="password"
                rightIcon="👁️"
              />

              <Input
                label="With Left Addon"
                placeholder="username"
                leftAddon="@"
              />

              <Input
                label="With Right Addon"
                placeholder="100"
                rightAddon=".00"
              />

              <Input
                label="URL Input"
                placeholder="mysite"
                leftAddon="https://"
                rightAddon=".com"
              />

              <Textarea
                label="Textarea"
                placeholder="Enter your message..."
                value={textareaValue}
                onChange={(e) => setTextareaValue(e.target.value)}
                helperText="Maximum 500 characters"
              />
            </Stack>
          </Grid>
        </Stack>

        <Separator />

        {/* Badges Section */}
        <Stack gap={6}>
          <Heading level={2}>🏷️ Badges</Heading>

          <Stack gap={4}>
            <div>
              <Text weight="semibold" className="mb-3">Basic Badges</Text>
              <Flex gap={2} wrap="wrap">
                <Badge>Default</Badge>
                <Badge variant="secondary">Secondary</Badge>
                <Badge variant="success">Success</Badge>
                <Badge variant="warning">Warning</Badge>
                <Badge variant="error">Error</Badge>
                <Badge variant="info">Info</Badge>
                <Badge variant="quality">Quality</Badge>
                <Badge variant="teal">Teal</Badge>
              </Flex>
            </div>

            <div>
              <Text weight="semibold" className="mb-3">Badge Variants</Text>
              <Flex gap={2} wrap="wrap">
                <Badge variant="outline-success">Outlined</Badge>
                <Badge variant="solid-error">Solid</Badge>
                <Badge variant="soft-info">Soft</Badge>
                <Badge dot variant="success">With Dot</Badge>
                <Badge removable onRemove={() => console.log('Removed')}>Removable</Badge>
              </Flex>
            </div>

            <div>
              <Text weight="semibold" className="mb-3">Specialized Badges</Text>
              <Flex gap={3} align="center" wrap="wrap">
                <NotificationBadge count={5} />
                <NotificationBadge count={99} />
                <NotificationBadge count={150} max={99} />
                <NotificationBadge showDot />
                <StatusBadge status="online" showText />
                <StatusBadge status="busy" showText />
                <StatusBadge status="away" showText />
                <StatusBadge status="offline" showText />
              </Flex>
            </div>
          </Stack>
        </Stack>

        <Separator />

        {/* Cards Section */}
        <Stack gap={6}>
          <Heading level={2}>🃏 Cards</Heading>

          <Grid cols={3} gap={6}>
            <Card variant="default">
              <CardHeader>
                <CardTitle>Default Card</CardTitle>
                <CardDescription>This is a standard card with default styling.</CardDescription>
              </CardHeader>
              <CardContent>
                <Text>Card content goes here. You can put any components inside.</Text>
              </CardContent>
              <CardFooter>
                <Button size="sm">Action</Button>
              </CardFooter>
            </Card>

            <Card variant="elevated" interactive>
              <CardHeader>
                <CardTitle>Elevated Card</CardTitle>
                <CardDescription>This card has enhanced shadow and is interactive.</CardDescription>
              </CardHeader>
              <CardContent>
                <Text>Click anywhere on this card to see the interaction effect.</Text>
              </CardContent>
            </Card>

            <Card variant="outlined">
              <CardHeader>
                <CardTitle>Outlined Card</CardTitle>
                <CardDescription>This card uses border styling instead of shadow.</CardDescription>
              </CardHeader>
              <CardContent>
                <Badge variant="success">Active</Badge>
              </CardContent>
            </Card>

            <Card variant="gradient" size="lg">
              <CardHeader>
                <CardTitle>Gradient Card</CardTitle>
                <CardDescription>This card features a beautiful gradient background.</CardDescription>
              </CardHeader>
              <CardContent>
                <Text>Perfect for highlighting special content.</Text>
              </CardContent>
            </Card>

            <Card variant="success">
              <CardHeader>
                <CardTitle>Status Card</CardTitle>
                <CardDescription>Cards can have semantic colors for different states.</CardDescription>
              </CardHeader>
              <CardContent>
                <Text>This card indicates a successful state.</Text>
              </CardContent>
            </Card>

            <Card variant="glass">
              <CardHeader>
                <CardTitle>Glass Card</CardTitle>
                <CardDescription>A modern glass-morphism effect card.</CardDescription>
              </CardHeader>
              <CardContent>
                <Text>Great for overlaying content.</Text>
              </CardContent>
            </Card>
          </Grid>

          {/* Stats Cards */}
          <div>
            <Text weight="semibold" className="mb-4">Statistics Cards</Text>
            <Grid cols={4} gap={4}>
              <Card>
                <CardHeader>
                  <CardTitle>Total Users</CardTitle>
                  <CardDescription>Active users this month</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">12,384</div>
                  <div className="text-green-600 text-sm">+12.5% 👥</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Revenue</CardTitle>
                  <CardDescription>Total revenue</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">$54,328</div>
                  <div className="text-green-600 text-sm">+8.2% 💰</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Conversion</CardTitle>
                  <CardDescription>Conversion rate</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">3.2%</div>
                  <div className="text-red-600 text-sm">-2.1% 📈</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Bounce Rate</CardTitle>
                  <CardDescription>Page bounce rate</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">23.1%</div>
                  <div className="text-red-600 text-sm">-5.3% 📊</div>
                </CardContent>
              </Card>
            </Grid>
          </div>

          {/* Feature Cards */}
          <div>
            <Text weight="semibold" className="mb-4">Feature Cards</Text>
            <Grid cols={2} gap={6}>
              <Card>
                <CardHeader>
                  <CardTitle>AI-Powered Analytics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-4xl mb-2">🤖</div>
                  <CardDescription>Get intelligent insights from your data with our advanced AI algorithms that help you make better decisions.</CardDescription>
                </CardContent>
                <CardFooter>
                  <Badge>New</Badge>
                </CardFooter>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Real-time Collaboration</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-4xl mb-2">🤝</div>
                  <CardDescription>Work together seamlessly with your team in real-time. See changes as they happen and collaborate effectively.</CardDescription>
                </CardContent>
                <CardFooter>
                  <Badge>Popular</Badge>
                </CardFooter>
              </Card>
            </Grid>
          </div>
        </Stack>

        <Separator />

        {/* Modals Section */}
        <Stack gap={6}>
          <Heading level={2}>🪟 Modals & Dialogs</Heading>

          <Flex gap={4} wrap="wrap">
            <Modal>
              <ModalTrigger asChild>
                <Button>Basic Modal</Button>
              </ModalTrigger>
              <ModalContent>
                <ModalHeader>
                  <ModalTitle>Modal Title</ModalTitle>
                  <ModalDescription>
                    This is a basic modal dialog. You can put any content here.
                  </ModalDescription>
                </ModalHeader>
                <ModalBody>
                  <Text>This is the modal body content. You can include forms, text, images, or any other components.</Text>
                  <Input label="Example Input" placeholder="Type something..." className="mt-4" />
                </ModalBody>
                <ModalFooter>
                  <ModalClose asChild>
                    <Button variant="secondary">Cancel</Button>
                  </ModalClose>
                  <Button>Save Changes</Button>
                </ModalFooter>
              </ModalContent>
            </Modal>

            <Button onClick={() => setShowConfirmModal(true)}>
              Confirm Modal
            </Button>

            <Button onClick={() => setShowAlertModal(true)} variant="info">
              Alert Modal
            </Button>

            <Modal>
              <ModalTrigger asChild>
                <Button variant="outline">Large Modal</Button>
              </ModalTrigger>
              <ModalContent size="2xl">
                <ModalHeader>
                  <ModalTitle>Large Modal</ModalTitle>
                  <ModalDescription>
                    This modal is much larger and can contain more content.
                  </ModalDescription>
                </ModalHeader>
                <ModalBody>
                  <Grid cols={2} gap={6}>
                    <Stack gap={4}>
                      <Input label="First Name" placeholder="John" />
                      <Input label="Last Name" placeholder="Doe" />
                      <Input label="Email" type="email" placeholder="john@example.com" />
                    </Stack>
                    <Stack gap={4}>
                      <Input label="Phone" placeholder="+1 (555) 123-4567" />
                      <Input label="Company" placeholder="Acme Corp" />
                      <Textarea label="Notes" placeholder="Additional notes..." />
                    </Stack>
                  </Grid>
                </ModalBody>
                <ModalFooter>
                  <ModalClose asChild>
                    <Button variant="secondary">Cancel</Button>
                  </ModalClose>
                  <Button>Create Contact</Button>
                </ModalFooter>
              </ModalContent>
            </Modal>
          </Flex>

          {/* Specialized Modals */}
          <ConfirmModal
            open={showConfirmModal}
            onOpenChange={setShowConfirmModal}
            title="Delete Item"
            description="Are you sure you want to delete this item? This action cannot be undone."
            variant="destructive"
            confirmText="Delete"
            cancelText="Cancel"
            onConfirm={() => {
              console.log('Item deleted');
              setShowConfirmModal(false);
            }}
            onCancel={() => setShowConfirmModal(false)}
          />

          <AlertModal
            open={showAlertModal}
            onOpenChange={setShowAlertModal}
            title="Success!"
            description="Your changes have been saved successfully."
            variant="success"
            onAction={() => setShowAlertModal(false)}
          />
        </Stack>

        <Separator />

        {/* Design System Info */}
        <Card variant="gradient" className="mt-8">
          <CardContent className="text-center py-8">
            <Heading level={3} className="mb-4">🎯 Design System Complete</Heading>
            <Text size="lg" className="mb-6 max-w-2xl mx-auto">
              Our comprehensive design system provides consistent, accessible, and beautiful components
              for building modern applications. All components are built with TypeScript, accessibility,
              and developer experience in mind.
            </Text>
            <Flex justify="center" gap={4}>
              <Badge variant="quality" size="lg">Design Tokens</Badge>
              <Badge variant="teal" size="lg">Accessibility</Badge>
              <Badge variant="success" size="lg">TypeScript</Badge>
              <Badge variant="info" size="lg">Responsive</Badge>
            </Flex>
          </CardContent>
        </Card>
      </Stack>
    </Container>
  );
};