import React, { forwardRef, useImperativeHandle } from 'react';
import { View } from 'react-native';
import type { DesignCaptureHandle } from './DesignCaptureBox';

interface DesignCaptureBoxProps {
  width: number;
  height: number;
  children: React.ReactNode;
}

const DesignCaptureBox = forwardRef<DesignCaptureHandle, DesignCaptureBoxProps>(
  function DesignCaptureBox({ children }, ref) {
    useImperativeHandle(ref, () => ({
      capture: async () => '',
    }));

    return <View>{children}</View>;
  }
);

export default DesignCaptureBox;
