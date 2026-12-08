import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import ViewShot, { type ViewShotRef } from 'react-native-view-shot';

export interface DesignCaptureHandle {
  capture: () => Promise<string>;
}

interface DesignCaptureBoxProps {
  width: number;
  height: number;
  children: React.ReactNode;
}

const DesignCaptureBox = forwardRef<DesignCaptureHandle, DesignCaptureBoxProps>(
  function DesignCaptureBox({ width, height, children }, ref) {
    const innerRef = useRef<ViewShotRef | null>(null);

    useImperativeHandle(ref, () => ({
      capture: async () => {
        if (!innerRef.current || typeof innerRef.current.capture !== 'function') {
          throw new Error('Tuval yakalayıcı hazır değil.');
        }
        return innerRef.current.capture();
      },
    }));

    return (
      <ViewShot
        ref={innerRef}
        options={{
          format: 'png',
          quality: 1,
          width,
          height,
        }}
      >
        {children}
      </ViewShot>
    );
  }
);

export default DesignCaptureBox;
