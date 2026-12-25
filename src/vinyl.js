import {
  LatheGeometry,
  Mesh,
  OrthographicCamera,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
} from 'three'

// 以盘面半径为单位，沿中心孔、唱片沟槽、凸缘和侧壁旋转出实体截面。
const section = [
  [0.032, 0.018],
  [0.49, 0.018],
  [0.508, 0.012],
  [0.54, 0.012],
  [0.55, 0.009],
  [0.919, 0.009],
  [0.928, 0.011],
  [0.947, 0.011],
  [0.956, 0.008],
  [0.965, 0.01],
  [0.976, 0.018],
  [0.988, 0.018],
  [0.997, 0.012],
  [1, 0],
  [0.999, -0.018],
  [0.988, -0.027],
  [0.032, -0.027],
]
export function createVinyl(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true })
  if (!gl) return null
  const renderer = new WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true })
  renderer.setClearColor(0, 0)
  const scene = new Scene()
  const camera = new OrthographicCamera(-1.01, 1.01, 1.01, -1.01, 0.1, 10)
  camera.position.z = 4
  const geometry = new LatheGeometry(section.map(([r, h]) => new Vector2(r, h)).reverse(), 192)
  const material = new ShaderMaterial({
    uniforms: { light: { value: new Vector2() } },
    vertexShader: `
      varying vec2 disk;
      varying vec3 normalView;
      varying vec2 surface;
      void main(){
        disk=position.xz;
        normalView=normalMatrix*normal;
        vec4 p=modelViewMatrix*vec4(position,1.);
        surface=p.xy;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader: `
      varying vec2 disk;
      varying vec3 normalView;
      varying vec2 surface;
      uniform vec2 light;
      void main(){
        float r=length(disk);
        float a=atan(disk.y,disk.x);
        float b=atan(surface.y,surface.x)+light.x*.22-light.y*.14;
        // 光源固定在唱机之外，微小的压纹和分轨随盘面旋转。
        float arc=abs(cos(b-.91+.022*sin(3.*a)));
        float reflection=.135*pow(arc,14.)+.18*pow(arc,104.)+
                         .09*pow(abs(cos(b+.99)),30.);
        float sheen=.035*sin(4.*a+.4)+.014*cos(7.*a+.5);
        float groove=sin(920.*r+a+1.8*sin(101.*r));
        float track=step(.83,fract((r-.55)*10.5));
        float value=.089 + reflection*(.97+sheen*3.) + .028*groove + .009*cos(381.*r+a);
        value=mix(value,value*.58,track*.7);
        if(r<.547 || r>.922) value=.075+.57*reflection+.018*sin(800.*r);
        if(r>.96 || (r>.925&&r<.935)){
          vec3 n=normalize(normalView);
          value=.072+.36*pow(max(0.,dot(n,normalize(vec3(-.3,.52,.84)))),9.)+.29*reflection;
        }
        gl_FragColor=vec4(value*.98,value,value*1.055,1.);
      }`,
  })
  const mesh = new Mesh(geometry, material)
  mesh.rotation.order = 'ZXY'
  mesh.rotation.x = Math.PI / 2
  scene.add(mesh)
  return {
    resize(size) {
      renderer.setSize(size, size, false)
    },
    draw(angle, x, y, lift) {
      mesh.rotation.z = -angle
      mesh.rotation.x = Math.PI / 2 + lift * 0.024
      material.uniforms.light.value.set(x, y)
      renderer.render(scene, camera)
    },
    dispose() {
      geometry.dispose()
      material.dispose()
      renderer.dispose()
    },
  }
}
