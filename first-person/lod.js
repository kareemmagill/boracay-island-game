// Smoothstep with an opaque core and a continuous fade to zero.
export function coverage(value,inner,outer){
  if(value<=inner)return 1;
  if(value>=outer)return 0;
  const x=(outer-value)/(outer-inner);
  return x*x*(3-2*x);
}

// An opaque ordered cutout avoids sorting and accumulating bright edges
// between tree branches and overlapping ground layers. Near objects pass
// the fast opaque path. CPU rendering uses the same material opacity.
export function fading(material){
  const compile=material.onBeforeCompile;
  const key=material.customProgramCacheKey();
  material.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer);
    shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>', `
      #include <clipping_planes_fragment>
      if(opacity < 1.0) {
        vec2 p=floor(gl_FragCoord.xy);
        float mask=fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));
        if(mask>=opacity)discard;
      }
    `);
  };
  material.customProgramCacheKey=()=>key+'-coverage';
  return material;
}

// Separate horizontal distance and altitude. Evaluating distance per fragment
// avoids a visible square of darker or more detailed ground at each tile edge.
// Use the island's existing texture, with identical coordinates and no extra pass.
export function terrainMaterial(material,vista,range,ground=false){
  const map=vista.material.map;
  if(!map)return material; // Software rasterizer reads material.opacity directly.
  const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer);
    const varying='varying vec2 landOffset;\n';
    shader.vertexShader=varying+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      landOffset=(mvPosition.xyz*mat3(viewMatrix)).xz;
    `);
    const fade=`opacity*(1.0-smoothstep(${(range-108).toFixed(1)},${(range-50).toFixed(1)},length(landOffset)))`;
    if(ground){
      shader.uniforms.baseMap={value:map};
      shader.uniforms.mapReady=vista.userData.atlasBlend;
      shader.fragmentShader=varying+'uniform sampler2D baseMap; uniform float mapReady;\n'+
        shader.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          float fadeAmount=${fade};
          if(fadeAmount<1.0 && mapReady>0.0){
            vec2 landUV=(landOffset+cameraPosition.xz)/vec2(7500.,-9000.)+vec2(.5,1.-4200./9000.);
            diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(baseMap,landUV).rgb,mapReady*(1.-fadeAmount));
          }
        `);
    }else{
      shader.fragmentShader=varying+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
        #include <clipping_planes_fragment>
        float fadeAmount=${fade};
        if(fadeAmount<1.){
          float threshold=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
          if(threshold>=fadeAmount)discard;
        }
      `);
    }
  };
  material.customProgramCacheKey=()=>key+'-terrain-'+range+'-'+ground;
  return material;
}
