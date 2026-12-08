declare module 'jpeg-js' {
  export interface DecodeOptions {
    useTArray?: boolean;
    formatAsRGBA?: boolean;
    colorTransform?: boolean;
    tolerantDecoding?: boolean;
    maxResolutionInMP?: number;
    maxMemoryUsageInMB?: number;
  }

  export interface RawImageData {
    width: number;
    height: number;
    data: Uint8Array;
  }

  export function decode(
    jpegData: ArrayBufferLike | ArrayLike<number>,
    opts?: DecodeOptions
  ): RawImageData;

  const jpeg: {
    decode: typeof decode;
  };

  export default jpeg;
}
