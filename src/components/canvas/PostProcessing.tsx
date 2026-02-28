import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';

export function PostProcessing() {
  return (
    <EffectComposer>
      <Bloom
        intensity={0.65}
        luminanceThreshold={0.25}
        luminanceSmoothing={0.6}
        mipmapBlur
      />
      <Vignette offset={0.45} darkness={0.5} />
    </EffectComposer>
  );
}
