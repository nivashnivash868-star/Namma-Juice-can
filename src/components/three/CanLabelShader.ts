import * as THREE from "three";

export interface LabelShaderUniforms {
  uSpot: { value: number };
  uReadRow: { value: number };
  uFrost: { value: number };
  uCondCoverage: { value: THREE.Texture | null };
  uCondNormal: { value: THREE.Texture | null };
}

export function createLabelMaterial(
  labelTex: THREE.CanvasTexture | null,
  roughnessMap: THREE.CanvasTexture,
  condCoverage: THREE.Texture,
  condNormal: THREE.Texture
): { material: THREE.MeshPhysicalMaterial; uniforms: LabelShaderUniforms } {
  const uniforms: LabelShaderUniforms = {
    uSpot: { value: 0 },
    uReadRow: { value: 0 },
    uFrost: { value: 0 },
    uCondCoverage: { value: condCoverage },
    uCondNormal: { value: condNormal },
  };

  const material = new THREE.MeshPhysicalMaterial({
    map: labelTex,
    metalness: 0.15,
    roughness: 0.24,
    roughnessMap,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
  });

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uSpot = uniforms.uSpot;
    shader.uniforms.uReadRow = uniforms.uReadRow;
    shader.uniforms.uFrost = uniforms.uFrost;
    shader.uniforms.uCondCoverage = uniforms.uCondCoverage;
    shader.uniforms.uCondNormal = uniforms.uCondNormal;

    shader.fragmentShader =
      `
      uniform float uSpot;
      uniform float uReadRow;
      uniform float uFrost;
      uniform sampler2D uCondCoverage;
      uniform sampler2D uCondNormal;
      ` + shader.fragmentShader;

    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <map_fragment>",
      `
      #ifdef USE_MAP
        vec2 lblUv = vMapUv;
        if (uFrost > 0.01) {
          vec4 cov = texture2D(uCondCoverage, lblUv * vec2(2.0, 1.5));
          float bead = cov.g * uFrost;
          vec2 nrm = (texture2D(uCondNormal, lblUv * vec2(2.0, 1.5)).xy - 0.5) * 0.025 * bead;
          lblUv += nrm;
        }
        vec4 sampledDiffuseColor = texture2D( map, lblUv );
        if (uFrost > 0.01) {
          vec4 cov = texture2D(uCondCoverage, vMapUv * vec2(2.0, 1.5));
          float mist = cov.r * uFrost;
          float bead = cov.g * uFrost;
          sampledDiffuseColor.rgb = mix(sampledDiffuseColor.rgb, vec3(0.86, 0.93, 0.98), mist * 0.48);
          sampledDiffuseColor.rgb *= mix(1.0, 0.84, bead * 0.65);
        }
        diffuseColor *= sampledDiffuseColor;
      #endif
      `
    );

    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <dithering_fragment>",
      `
      if (uSpot > 0.001) {
        float backMask = 1.0 - smoothstep(0.18, 0.36, abs(vMapUv.x - 0.5));
        float rowDist = abs((1.0 - vMapUv.y) - uReadRow);
        float band = exp(-rowDist * rowDist * 190.0);
        float dimFactor = mix(1.0, 0.12 + band * 1.15 * (1.0 - backMask * 0.7), uSpot);
        gl_FragColor.rgb *= dimFactor;
        gl_FragColor.rgb += vec3(1.0, 0.42, 0.12) * band * 0.16 * uSpot;
      }
      #include <dithering_fragment>
      `
    );
  };

  return { material, uniforms };
}
