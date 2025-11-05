import React from 'react';
import { Button } from './Button';
import { Download, Save, Trash2 } from 'lucide-react';

export const ButtonTest: React.FC = () => {
  return (
    <div className="p-8 space-y-8 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold text-gray-900">Button Component Test</h1>

      {/* Primary Buttons */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Primary Buttons</h2>
        <div className="flex gap-4 flex-wrap">
          <Button variant="primary">Save Changes</Button>
          <Button variant="primary" size="sm">Small Button</Button>
          <Button variant="primary" size="lg">Large Button</Button>
          <Button variant="primary" leftIcon={<Save className="w-4 h-4" />}>
            Save with Icon
          </Button>
          <Button variant="primary" loading>Loading...</Button>
        </div>
      </div>

      {/* Secondary Buttons */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Secondary Buttons</h2>
        <div className="flex gap-4 flex-wrap">
          <Button variant="secondary">Cancel</Button>
          <Button variant="secondary" rightIcon={<Download className="w-4 h-4" />}>
            Download
          </Button>
          <Button variant="secondary" fullWidth>
            Full Width Secondary
          </Button>
        </div>
      </div>

      {/* Other Variants */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Other Variants</h2>
        <div className="flex gap-4 flex-wrap">
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="link">Link Style</Button>
          <Button variant="destructive" leftIcon={<Trash2 className="w-4 h-4" />}>
            Delete
          </Button>
        </div>
      </div>

      {/* Size Variants */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Size Variants</h2>
        <div className="flex gap-4 items-center flex-wrap">
          <Button size="sm">Small</Button>
          <Button size="default">Default</Button>
          <Button size="lg">Large</Button>
          <Button size="xl">Extra Large</Button>
          <Button size="icon">📁</Button>
        </div>
      </div>

      {/* Disabled States */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Disabled States</h2>
        <div className="flex gap-4 flex-wrap">
          <Button variant="primary" disabled>Disabled Primary</Button>
          <Button variant="secondary" disabled>Disabled Secondary</Button>
          <Button variant="outline" disabled>Disabled Outline</Button>
        </div>
      </div>
    </div>
  );
};

export default ButtonTest;