import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useSimulation } from '../context/SimulationContext';
import { IndustrialAsset } from '../types';
import {
  Maximize2,
  Minimize2,
  RefreshCw,
  Eye,
  Sliders,
  Radio,
  Activity,
  AlertTriangle,
  Shield,
  Layers,
  Zap,
  Info
} from 'lucide-react';

interface ThreeFacilityProps {
  height?: string;
  allowFullscreen?: boolean;
}

type VisualMode = 'NORMAL' | 'NETWORK' | 'PHYSICS' | 'THREAT';
type CameraView = 'OVERVIEW' | 'PUMP_STATION' | 'TANK_BATTERY' | 'CONTROL_RACK' | 'TURBINE';

export const ThreeFacility: React.FC<ThreeFacilityProps> = ({
  height = '500px',
  allowFullscreen = true
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { assets, selectedAssetId, selectAsset, playSound, isolateAssetSimulation } = useSimulation();

  const [visualMode, setVisualMode] = useState<VisualMode>('NORMAL');
  const [cameraView, setCameraView] = useState<CameraView>('OVERVIEW');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hoveredAsset, setHoveredAsset] = useState<string | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  // Three.js internal references
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const meshesRef = useRef<Map<string, THREE.Group>>(new Map());
  const pipesRef = useRef<THREE.LineSegments[]>([]);
  const flowParticlesRef = useRef<THREE.Points | null>(null);
  const animFrameId = useRef<number | null>(null);

  // Mouse interaction state
  const isDragging = useRef(false);
  const prevMousePos = useRef({ x: 0, y: 0 });
  const sphericalCoords = useRef({ radius: 24, theta: Math.PI / 4, phi: Math.PI / 3 });
  const targetLookAt = useRef(new THREE.Vector3(0, 1, 0));

  // Initialize Three.js scene
  useEffect(() => {
    if (!containerRef.current) return;
    const width = containerRef.current.clientWidth;
    const heightPx = containerRef.current.clientHeight;

    // 1. Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0x060810);
    scene.fog = new THREE.FogExp2(0x060810, 0.025);

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(45, width / heightPx, 0.1, 1000);
    cameraRef.current = camera;
    updateCameraPosition();

    // 3. Renderer
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setWebglFailed(true);
      return;
    }
    renderer.setSize(width, heightPx);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    // Append canvas
    containerRef.current.innerHTML = '';
    containerRef.current.appendChild(renderer.domElement);

    // 4. Lighting
    const ambientLight = new THREE.AmbientLight(0x1a2638, 1.8);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0x00f2fe, 1.2);
    dirLight.position.set(15, 25, 15);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    scene.add(dirLight);

    const accentLight = new THREE.PointLight(0x9d4edd, 2.5, 30);
    accentLight.position.set(-10, 8, -5);
    scene.add(accentLight);

    const cyanPoint = new THREE.PointLight(0x00f2fe, 3, 25);
    cyanPoint.position.set(5, 6, 8);
    scene.add(cyanPoint);

    // 5. Floor & Tactical Grid
    const floorGeo = new THREE.PlaneGeometry(36, 36);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x090d16,
      roughness: 0.85,
      metalness: 0.3
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.05;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(36, 36, 0x00f2fe, 0x152238);
    grid.position.y = 0;
    scene.add(grid);

    // Add perimeter tactical hazard borders
    const borderGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-18, 0.05, -18),
      new THREE.Vector3(18, 0.05, -18),
      new THREE.Vector3(18, 0.05, 18),
      new THREE.Vector3(-18, 0.05, 18),
      new THREE.Vector3(-18, 0.05, -18)
    ]);
    const borderMat = new THREE.LineBasicMaterial({ color: 0x00f2fe, transparent: true, opacity: 0.6 });
    scene.add(new THREE.Line(borderGeo, borderMat));

    // 6. Build Procedural 3D Assets
    buildIndustrialFacility(scene);

    // 7. Pipeline network with flowing particle simulation
    buildPipeNetwork(scene);

    // 8. Event Listeners for Raycasting & Orbit
    const dom = renderer.domElement;

    const onMouseDown = (e: MouseEvent) => {
      isDragging.current = true;
      prevMousePos.current = { x: e.clientX, y: e.clientY };
    };

    const onMouseMove = (e: MouseEvent) => {
      if (isDragging.current) {
        const dx = e.clientX - prevMousePos.current.x;
        const dy = e.clientY - prevMousePos.current.y;
        sphericalCoords.current.theta -= dx * 0.008;
        sphericalCoords.current.phi = Math.max(0.1, Math.min(Math.PI / 2.05, sphericalCoords.current.phi - dy * 0.008));
        prevMousePos.current = { x: e.clientX, y: e.clientY };
        updateCameraPosition();
      } else {
        // Raycast hover check
        handleRaycastHover(e, camera, width, heightPx);
      }
    };

    const onMouseUp = () => {
      isDragging.current = false;
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      sphericalCoords.current.radius = Math.max(8, Math.min(50, sphericalCoords.current.radius + e.deltaY * 0.03));
      updateCameraPosition();
    };

    const onClick = (e: MouseEvent) => {
      handleRaycastClick(e, camera, width, heightPx);
    };

    dom.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    dom.addEventListener('wheel', onWheel, { passive: false });
    dom.addEventListener('click', onClick);

    // Window resize handler
    const onResize = () => {
      if (!containerRef.current || !rendererRef.current || !cameraRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // 9. Animation Loop
    let clock = new THREE.Clock();
    const animate = () => {
      animFrameId.current = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const time = clock.getElapsedTime();

      // Animate flowing fluid particles
      if (flowParticlesRef.current) {
        const positions = flowParticlesRef.current.geometry.attributes.position.array as Float32Array;
        for (let i = 0; i < positions.length; i += 3) {
          positions[i] += Math.sin(time + i) * 0.02;
          positions[i + 1] += Math.cos(time + i) * 0.01;
        }
        flowParticlesRef.current.geometry.attributes.position.needsUpdate = true;
      }

      // Pulse highlights on selected or critical assets
      meshesRef.current.forEach((group, assetId) => {
        const aura = group.getObjectByName('aura');
        if (aura && aura instanceof THREE.Mesh) {
          const s = 1.0 + Math.sin(time * 4) * 0.08;
          aura.scale.set(s, s, s);
        }
      });

      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
    };
    animate();

    return () => {
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      dom.removeEventListener('mousedown', onMouseDown);
      dom.removeEventListener('wheel', onWheel);
      dom.removeEventListener('click', onClick);
      renderer.dispose();
    };
  }, []);

  const updateCameraPosition = () => {
    if (!cameraRef.current) return;
    const { radius, theta, phi } = sphericalCoords.current;
    const x = radius * Math.sin(phi) * Math.sin(theta);
    const y = radius * Math.cos(phi);
    const z = radius * Math.sin(phi) * Math.cos(theta);

    cameraRef.current.position.set(
      targetLookAt.current.x + x,
      targetLookAt.current.y + y,
      targetLookAt.current.z + z
    );
    cameraRef.current.lookAt(targetLookAt.current);
  };

  // Helper to construct all 3D assets
  const buildIndustrialFacility = (scene: THREE.Scene) => {
    meshesRef.current.clear();

    // 1. TANK_101 (Centerpiece pressure vessel)
    const tankGroup = new THREE.Group();
    tankGroup.position.set(0, 0, 0);
    tankGroup.userData = { assetId: 'TANK_101' };

    // Vessel Body
    const tankGeo = new THREE.CylinderGeometry(2.4, 2.4, 6.0, 32);
    const tankMat = new THREE.MeshStandardMaterial({
      color: 0x1b2838,
      metalness: 0.85,
      roughness: 0.25
    });
    const tankMesh = new THREE.Mesh(tankGeo, tankMat);
    tankMesh.position.y = 3.5;
    tankMesh.castShadow = true;
    tankMesh.receiveShadow = true;
    tankGroup.add(tankMesh);

    // Domed ends
    const domeGeo = new THREE.SphereGeometry(2.4, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    const domeMesh = new THREE.Mesh(domeGeo, tankMat);
    domeMesh.position.y = 6.5;
    tankGroup.add(domeMesh);

    // Glass sight gauge tube
    const gaugeGeo = new THREE.CylinderGeometry(0.12, 0.12, 4.5, 16);
    const gaugeMat = new THREE.MeshStandardMaterial({
      color: 0x00f2fe,
      emissive: 0x00f2fe,
      emissiveIntensity: 0.5,
      transparent: true,
      opacity: 0.8
    });
    const gaugeMesh = new THREE.Mesh(gaugeGeo, gaugeMat);
    gaugeMesh.position.set(2.5, 3.5, 0);
    tankGroup.add(gaugeMesh);

    // Tank Legs
    for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 2) {
      const legGeo = new THREE.BoxGeometry(0.3, 2.0, 0.3);
      const legMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.9, roughness: 0.3 });
      const leg = new THREE.Mesh(legGeo, legMat);
      leg.position.set(Math.cos(angle) * 2.0, 1.0, Math.sin(angle) * 2.0);
      tankGroup.add(leg);
    }

    addAssetSelectionAura(tankGroup, 3.2, 7.5);
    scene.add(tankGroup);
    meshesRef.current.set('TANK_101', tankGroup);

    // 2. PUMP_01 (High Pressure Feed Pump)
    const pump1Group = createPumpMesh('PUMP_01', [-6, 0, 3]);
    scene.add(pump1Group);
    meshesRef.current.set('PUMP_01', pump1Group);

    // 3. PUMP_02 (Secondary Booster Pump)
    const pump2Group = createPumpMesh('PUMP_02', [-6, 0, -3]);
    scene.add(pump2Group);
    meshesRef.current.set('PUMP_02', pump2Group);

    // 4. VALVE_201 (Flow Control Actuator)
    const valve1Group = createValveMesh('VALVE_201', [4, 0, 2]);
    scene.add(valve1Group);
    meshesRef.current.set('VALVE_201', valve1Group);

    // 5. VALVE_202 (Emergency Relief Valve)
    const valve2Group = createValveMesh('VALVE_202', [0, 6.8, 0], true);
    scene.add(valve2Group);
    meshesRef.current.set('VALVE_202', valve2Group);

    // 6. PLC_CORE_01 (Siemens S7 Controller Cabinet)
    const plc1Group = createCabinetMesh('PLC_CORE_01', [8, 0, -4], 0x00f2fe);
    scene.add(plc1Group);
    meshesRef.current.set('PLC_CORE_01', plc1Group);

    // 7. PLC_SAFETY_02 (Triconex Safety Interlock SIS)
    const plc2Group = createCabinetMesh('PLC_SAFETY_02', [8, 0, -6], 0xffaa00);
    scene.add(plc2Group);
    meshesRef.current.set('PLC_SAFETY_02', plc2Group);

    // 8. SWITCH_OT_01 (Cisco Stratix 5700 Managed Switch)
    const switchGroup = createSwitchRackMesh('SWITCH_OT_01', [8, 0, 4]);
    scene.add(switchGroup);
    meshesRef.current.set('SWITCH_OT_01', switchGroup);

    // 9. HMI_OPERATOR_01 (Supervisory SCADA Workstation)
    const hmiGroup = createHmiDeskMesh('HMI_OPERATOR_01', [6, 0, 0]);
    scene.add(hmiGroup);
    meshesRef.current.set('HMI_OPERATOR_01', hmiGroup);

    // 10. GENERATOR_TURBINE_01 (Auxiliary Steam Turbine)
    const turbineGroup = createTurbineMesh('TURBINE_01', [-3, 0, -6]);
    scene.add(turbineGroup);
    meshesRef.current.set('TURBINE_01', turbineGroup);
  };

  const createPumpMesh = (id: string, pos: [number, number, number]) => {
    const group = new THREE.Group();
    group.position.set(...pos);
    group.userData = { assetId: id };

    // Heavy concrete equipment skid
    const skidGeo = new THREE.BoxGeometry(2.4, 0.4, 1.4);
    const skidMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 });
    const skid = new THREE.Mesh(skidGeo, skidMat);
    skid.position.y = 0.2;
    group.add(skid);

    // Electric Motor Casing (Finned cylinder)
    const motorGeo = new THREE.CylinderGeometry(0.65, 0.65, 1.6, 24);
    const motorMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, metalness: 0.8, roughness: 0.3 });
    const motor = new THREE.Mesh(motorGeo, motorMat);
    motor.rotation.z = Math.PI / 2;
    motor.position.set(-0.4, 0.85, 0);
    group.add(motor);

    // Pump Volute / Impeller Housing
    const voluteGeo = new THREE.CylinderGeometry(0.75, 0.75, 0.6, 24);
    const voluteMat = new THREE.MeshStandardMaterial({ color: 0x223344, metalness: 0.9, roughness: 0.2 });
    const volute = new THREE.Mesh(voluteGeo, voluteMat);
    volute.rotation.z = Math.PI / 2;
    volute.position.set(0.6, 0.85, 0);
    group.add(volute);

    // Discharge Flange
    const flangeGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.8, 16);
    const flangeMat = new THREE.MeshStandardMaterial({ color: 0x334455, metalness: 0.8 });
    const flange = new THREE.Mesh(flangeGeo, flangeMat);
    flange.position.set(0.6, 1.35, 0);
    group.add(flange);

    addAssetSelectionAura(group, 2.6, 2.0);
    return group;
  };

  const createValveMesh = (id: string, pos: [number, number, number], isRelief = false) => {
    const group = new THREE.Group();
    group.position.set(...pos);
    group.userData = { assetId: id };

    // Valve Globe Body
    const bodyGeo = new THREE.SphereGeometry(0.45, 16, 16);
    const bodyMat = new THREE.MeshStandardMaterial({ color: isRelief ? 0x991b1b : 0x2563eb, metalness: 0.8 });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = isRelief ? 0 : 0.6;
    group.add(body);

    // Actuator Diaphragm Bonnet
    const actuatorGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.5, 16);
    const actuatorMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, metalness: 0.6 });
    const actuator = new THREE.Mesh(actuatorGeo, actuatorMat);
    actuator.position.y = isRelief ? 0.6 : 1.2;
    group.add(actuator);

    // Handwheel
    const wheelGeo = new THREE.TorusGeometry(0.35, 0.05, 8, 24);
    const wheelMat = new THREE.MeshStandardMaterial({ color: isRelief ? 0xef4444 : 0x00f2fe, metalness: 0.9 });
    const wheel = new THREE.Mesh(wheelGeo, wheelMat);
    wheel.rotation.x = Math.PI / 2;
    wheel.position.y = isRelief ? 0.95 : 1.55;
    group.add(wheel);

    addAssetSelectionAura(group, 1.5, 1.8);
    return group;
  };

  const createCabinetMesh = (id: string, pos: [number, number, number], ledColor: number) => {
    const group = new THREE.Group();
    group.position.set(...pos);
    group.userData = { assetId: id };

    // Industrial NEMA Enclosure
    const cabGeo = new THREE.BoxGeometry(1.2, 2.8, 0.8);
    const cabMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.3 });
    const cab = new THREE.Mesh(cabGeo, cabMat);
    cab.position.y = 1.4;
    group.add(cab);

    // Glass panel window
    const winGeo = new THREE.PlaneGeometry(0.8, 1.8);
    const winMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.1,
      metalness: 0.9,
      transparent: true,
      opacity: 0.85
    });
    const win = new THREE.Mesh(winGeo, winMat);
    win.position.set(0, 1.5, 0.41);
    group.add(win);

    // Status Indicator LEDs
    for (let i = 0; i < 4; i++) {
      const ledGeo = new THREE.SphereGeometry(0.04, 8, 8);
      const ledMat = new THREE.MeshBasicMaterial({ color: i === 0 ? ledColor : 0x10b981 });
      const led = new THREE.Mesh(ledGeo, ledMat);
      led.position.set(-0.25 + i * 0.15, 2.2, 0.42);
      group.add(led);
    }

    addAssetSelectionAura(group, 1.6, 3.2);
    return group;
  };

  const createSwitchRackMesh = (id: string, pos: [number, number, number]) => {
    const group = new THREE.Group();
    group.position.set(...pos);
    group.userData = { assetId: id };

    // Server Rack Frame
    const rackGeo = new THREE.BoxGeometry(1.4, 3.0, 1.0);
    const rackMat = new THREE.MeshStandardMaterial({ color: 0x0b0f19, metalness: 0.9, roughness: 0.4 });
    const rack = new THREE.Mesh(rackGeo, rackMat);
    rack.position.y = 1.5;
    group.add(rack);

    // 1U Managed Switch modules
    for (let u = 0; u < 4; u++) {
      const switchGeo = new THREE.BoxGeometry(1.2, 0.25, 0.8);
      const switchMat = new THREE.MeshStandardMaterial({ color: 0x1e293b });
      const switchMesh = new THREE.Mesh(switchGeo, switchMat);
      switchMesh.position.set(0, 1.0 + u * 0.45, 0.1);
      group.add(switchMesh);

      // Ethernet RJ45 / SFP ports
      for (let p = 0; p < 8; p++) {
        const portGeo = new THREE.BoxGeometry(0.06, 0.06, 0.02);
        const portMat = new THREE.MeshBasicMaterial({ color: p % 2 === 0 ? 0x00f2fe : 0x10b981 });
        const port = new THREE.Mesh(portGeo, portMat);
        port.position.set(-0.45 + p * 0.12, 1.0 + u * 0.45, 0.51);
        group.add(port);
      }
    }

    addAssetSelectionAura(group, 1.8, 3.4);
    return group;
  };

  const createHmiDeskMesh = (id: string, pos: [number, number, number]) => {
    const group = new THREE.Group();
    group.position.set(...pos);
    group.userData = { assetId: id };

    // Operator Console Desk
    const deskGeo = new THREE.BoxGeometry(2.2, 1.0, 1.2);
    const deskMat = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.5 });
    const desk = new THREE.Mesh(deskGeo, deskMat);
    desk.position.y = 0.5;
    group.add(desk);

    // Dual Curved SCADA Monitors
    [-0.5, 0.5].forEach(xOffset => {
      const screenGeo = new THREE.BoxGeometry(0.85, 0.55, 0.05);
      const screenMat = new THREE.MeshStandardMaterial({
        color: 0x00f2fe,
        emissive: 0x00f2fe,
        emissiveIntensity: 0.6,
        roughness: 0.2
      });
      const screen = new THREE.Mesh(screenGeo, screenMat);
      screen.position.set(xOffset, 1.35, 0.1);
      group.add(screen);
    });

    addAssetSelectionAura(group, 2.5, 2.0);
    return group;
  };

  const createTurbineMesh = (id: string, pos: [number, number, number]) => {
    const group = new THREE.Group();
    group.position.set(...pos);
    group.userData = { assetId: id };

    // Turbine Heavy Housing
    const casingGeo = new THREE.CylinderGeometry(1.1, 1.4, 3.2, 24);
    const casingMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, metalness: 0.85, roughness: 0.25 });
    const casing = new THREE.Mesh(casingGeo, casingMat);
    casing.rotation.z = Math.PI / 2;
    casing.position.y = 1.3;
    group.add(casing);

    // Exhaust Hood
    const hoodGeo = new THREE.ConeGeometry(1.5, 1.4, 24);
    const hoodMat = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.9 });
    const hood = new THREE.Mesh(hoodGeo, hoodMat);
    hood.position.set(1.8, 1.5, 0);
    group.add(hood);

    addAssetSelectionAura(group, 4.0, 2.5);
    return group;
  };

  const addAssetSelectionAura = (group: THREE.Group, radius: number, height: number) => {
    const auraGeo = new THREE.CylinderGeometry(radius / 2, radius / 2, height, 16, 1, true);
    const auraMat = new THREE.MeshBasicMaterial({
      color: 0x00f2fe,
      wireframe: true,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide
    });
    const aura = new THREE.Mesh(auraGeo, auraMat);
    aura.name = 'aura';
    aura.position.y = height / 2;
    group.add(aura);
  };

  const buildPipeNetwork = (scene: THREE.Scene) => {
    // Industrial pipeline network connecting pumps to vessel and valves
    const pipePoints: THREE.Vector3[][] = [
      // Pump 01 to Tank 101
      [new THREE.Vector3(-6, 1.35, 3), new THREE.Vector3(-3, 1.35, 3), new THREE.Vector3(-1.8, 1.35, 1.5), new THREE.Vector3(-1.8, 2.5, 0.5)],
      // Tank 101 to Valve 201
      [new THREE.Vector3(1.8, 1.5, 0), new THREE.Vector3(3.2, 1.5, 0), new THREE.Vector3(4, 0.6, 2)],
      // Valve 202 Relief pipe on top
      [new THREE.Vector3(0, 7.5, 0), new THREE.Vector3(0, 8.5, 0), new THREE.Vector3(2.5, 8.5, 0), new THREE.Vector3(2.5, 0.1, 0)]
    ];

    pipePoints.forEach(points => {
      const curve = new THREE.CatmullRomCurve3(points);
      const tubeGeo = new THREE.TubeGeometry(curve, 32, 0.14, 12, false);
      const tubeMat = new THREE.MeshStandardMaterial({
        color: 0x223344,
        metalness: 0.8,
        roughness: 0.3
      });
      const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
      scene.add(tubeMesh);
    });

    // Flowing particles along fluid lines
    const particleCount = 80;
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      const t = Math.random();
      particlePositions[i * 3] = -6 + t * 8;
      particlePositions[i * 3 + 1] = 1.35 + Math.sin(t * Math.PI) * 0.5;
      particlePositions[i * 3 + 2] = 3 - t * 2.5;
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0x00f2fe,
      size: 0.22,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending
    });

    const flowParticles = new THREE.Points(particleGeo, particleMat);
    scene.add(flowParticles);
    flowParticlesRef.current = flowParticles;
  };

  // Raycasting for interactive asset selection
  const handleRaycastClick = (e: MouseEvent, camera: THREE.PerspectiveCamera, w: number, h: number) => {
    if (!containerRef.current || !sceneRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const mouse = new THREE.Vector2(
      ((e.clientX - rect.left) / w) * 2 - 1,
      -((e.clientY - rect.top) / h) * 2 + 1
    );

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, camera);

    const hitGroups: string[] = [];
    meshesRef.current.forEach((group, assetId) => {
      const intersects = raycaster.intersectObjects(group.children, true);
      if (intersects.length > 0) {
        hitGroups.push(assetId);
      }
    });

    if (hitGroups.length > 0) {
      selectAsset(hitGroups[0]);
    }
  };

  const handleRaycastHover = (e: MouseEvent, camera: THREE.PerspectiveCamera, w: number, h: number) => {
    if (!containerRef.current || !sceneRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const mouse = new THREE.Vector2(
      ((e.clientX - rect.left) / w) * 2 - 1,
      -((e.clientY - rect.top) / h) * 2 + 1
    );

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, camera);

    let found: string | null = null;
    meshesRef.current.forEach((group, assetId) => {
      const intersects = raycaster.intersectObjects(group.children, true);
      if (intersects.length > 0) {
        found = assetId;
      }
    });

    setHoveredAsset(found);
  };

  // Update asset visual shaders based on visualMode and selection
  useEffect(() => {
    meshesRef.current.forEach((group, assetId) => {
      const asset = assets.find(a => a.id === assetId);
      const isSelected = selectedAssetId === assetId;
      const isHovered = hoveredAsset === assetId;
      const aura = group.getObjectByName('aura') as THREE.Mesh | undefined;

      if (aura && aura.material instanceof THREE.MeshBasicMaterial) {
        if (isSelected) {
          aura.material.opacity = 0.85;
          aura.material.color.setHex(0x00f2fe);
        } else if (isHovered) {
          aura.material.opacity = 0.45;
          aura.material.color.setHex(0x9d4edd);
        } else if (asset && asset.status === 'CRITICAL') {
          aura.material.opacity = 0.75;
          aura.material.color.setHex(0xff0055);
        } else if (asset && asset.status === 'WARNING') {
          aura.material.opacity = 0.4;
          aura.material.color.setHex(0xffaa00);
        } else {
          aura.material.opacity = 0.0;
        }
      }

      // Mode-specific coloring
      group.traverse(child => {
        if (child instanceof THREE.Mesh && child.name !== 'aura') {
          if (visualMode === 'PHYSICS' && asset) {
            // Heatmap coloring: based on physics risk
            const pRisk = asset.physicsRisk;
            if (pRisk > 70) {
              child.material.color?.setHex(0xff0055);
            } else if (pRisk > 35) {
              child.material.color?.setHex(0xf59e0b);
            } else {
              child.material.color?.setHex(0x10b981);
            }
          } else if (visualMode === 'NETWORK') {
            // Purdue network color
            if (asset?.purdueLevel === 'L0_PROCESS') child.material.color?.setHex(0x00f2fe);
            else if (asset?.purdueLevel === 'L1_CONTROL') child.material.color?.setHex(0x9d4edd);
            else child.material.color?.setHex(0x38bdf8);
          } else if (visualMode === 'THREAT' && asset) {
            if (asset.riskScore > 60) child.material.color?.setHex(0xff0055);
            else child.material.color?.setHex(0x1e293b);
          }
        }
      });
    });
  }, [visualMode, selectedAssetId, hoveredAsset, assets]);

  // Handle Camera Presets
  const setPresetCamera = (view: CameraView) => {
    setCameraView(view);
    playSound('tab');
    switch (view) {
      case 'OVERVIEW':
        sphericalCoords.current = { radius: 24, theta: Math.PI / 4, phi: Math.PI / 3 };
        targetLookAt.current.set(0, 1, 0);
        break;
      case 'PUMP_STATION':
        sphericalCoords.current = { radius: 10, theta: Math.PI / 2.5, phi: Math.PI / 3.2 };
        targetLookAt.current.set(-6, 1, 0);
        break;
      case 'TANK_BATTERY':
        sphericalCoords.current = { radius: 12, theta: Math.PI / 5, phi: Math.PI / 2.8 };
        targetLookAt.current.set(0, 3, 0);
        break;
      case 'CONTROL_RACK':
        sphericalCoords.current = { radius: 11, theta: -Math.PI / 4, phi: Math.PI / 3 };
        targetLookAt.current.set(8, 1.5, -2);
        break;
      case 'TURBINE':
        sphericalCoords.current = { radius: 10, theta: -Math.PI / 1.5, phi: Math.PI / 3.2 };
        targetLookAt.current.set(-3, 1, -6);
        break;
    }
    updateCameraPosition();
  };

  const selectedAsset = assets.find(a => a.id === selectedAssetId);

  return (
    <div
      className={`relative w-full overflow-hidden rounded-xl border border-cyan-500/20 bg-slate-950/80 backdrop-blur-md shadow-[0_0_30px_rgba(0,242,254,0.08)] ${
        isFullscreen ? 'fixed inset-0 z-50 h-screen rounded-none' : ''
      }`}
      style={{ height: isFullscreen ? '100vh' : height }}
    >
      {webglFailed ? (
        <div className="flex h-full items-center justify-center p-6 font-mono text-xs text-slate-300">
          WebGL is unavailable in this browser. Use Asset Explorer and Live Monitoring for the same simulated plant data.
        </div>
      ) : (
        <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      )}

      {/* Top Tactical Overlay Bar */}
      <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {/* Left: Mode Switcher */}
        <div className="flex items-center space-x-1 bg-slate-900/90 p-1 rounded-lg border border-cyan-500/30 backdrop-blur-md pointer-events-auto">
          {(['NORMAL', 'NETWORK', 'PHYSICS', 'THREAT'] as VisualMode[]).map(mode => (
            <button
              key={mode}
              onClick={() => {
                setVisualMode(mode);
                playSound('click');
              }}
              className={`px-3 py-1 text-xs font-mono font-semibold rounded transition-all duration-200 flex items-center space-x-1.5 ${
                visualMode === mode
                  ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/50 shadow-[0_0_12px_rgba(0,242,254,0.3)]'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              {mode === 'NORMAL' && <Eye className="w-3.5 h-3.5" />}
              {mode === 'NETWORK' && <Layers className="w-3.5 h-3.5" />}
              {mode === 'PHYSICS' && <Activity className="w-3.5 h-3.5" />}
              {mode === 'THREAT' && <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />}
              <span>{mode}</span>
            </button>
          ))}
        </div>

        {/* Right: Camera Presets & Fullscreen */}
        <div className="flex items-center space-x-2 pointer-events-auto">
          <div className="hidden sm:flex items-center space-x-1 bg-slate-900/90 p-1 rounded-lg border border-slate-700/60 backdrop-blur-md">
            {(
              [
                ['OVERVIEW', 'All'],
                ['PUMP_STATION', 'Pumps'],
                ['TANK_BATTERY', 'Vessel'],
                ['CONTROL_RACK', 'PLCs'],
                ['TURBINE', 'Turbine']
              ] as [CameraView, string][]
            ).map(([view, label]) => (
              <button
                key={view}
                onClick={() => setPresetCamera(view)}
                className={`px-2.5 py-1 text-xs font-mono rounded transition-colors ${
                  cameraView === view
                    ? 'bg-violet-600/30 text-violet-300 border border-violet-500/40'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            onClick={() => setPresetCamera('OVERVIEW')}
            title="Reset Camera"
            className="p-1.5 bg-slate-900/90 hover:bg-slate-800 rounded-lg border border-slate-700 text-slate-300 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          {allowFullscreen && (
            <button
              onClick={() => {
                setIsFullscreen(!isFullscreen);
                playSound('click');
              }}
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen 3D'}
              className="p-1.5 bg-slate-900/90 hover:bg-slate-800 rounded-lg border border-cyan-500/40 text-cyan-400 transition-colors"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          )}
        </div>
      </div>

      {/* Bottom Center: Interaction Hint */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 pointer-events-none">
        <div className="px-3 py-1 bg-slate-950/80 border border-slate-800/80 rounded-full text-[11px] font-mono text-slate-400 backdrop-blur-sm shadow-lg flex items-center space-x-2">
          <span className="inline-block w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          <span>Left-Drag: Orbit • Scroll: Zoom • Click asset to inspect</span>
        </div>
      </div>

      {/* Selected Asset HUD Overlay (Bottom-Right or Modal) */}
      {selectedAsset && (
        <div className="absolute bottom-4 right-4 w-80 max-w-[calc(100%-2rem)] bg-slate-950/90 border border-cyan-500/40 rounded-xl p-3.5 backdrop-blur-xl shadow-[0_0_25px_rgba(0,0,0,0.8)] transition-all">
          <div className="flex items-start justify-between border-b border-slate-800 pb-2 mb-2.5">
            <div>
              <div className="text-[10px] font-mono tracking-wider text-cyan-400 uppercase font-semibold">
                {selectedAsset.purdueLevel.replace('_', ' ')} • {selectedAsset.zone}
              </div>
              <h4 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                <span>{selectedAsset.name}</span>
              </h4>
            </div>
            <span
              className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded ${
                selectedAsset.status === 'CRITICAL'
                  ? 'bg-rose-500/20 text-rose-400 border border-rose-500/50'
                  : selectedAsset.status === 'WARNING'
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/50'
                  : selectedAsset.status === 'ISOLATED'
                  ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/50'
                  : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50'
              }`}
            >
              {selectedAsset.status}
            </span>
          </div>

          {/* Real-time telemetry mini-grid */}
          <div className="grid grid-cols-2 gap-2 text-xs font-mono mb-3">
            {selectedAsset.type === 'PUMP' && (
              <>
                <div className="bg-slate-900/70 p-1.5 rounded border border-slate-800">
                  <div className="text-[10px] text-slate-400">Shaft RPM</div>
                  <div className="text-slate-100 font-bold">{selectedAsset.telemetry.speed} RPM</div>
                </div>
                <div className="bg-slate-900/70 p-1.5 rounded border border-slate-800">
                  <div className="text-[10px] text-slate-400">Flow Rate</div>
                  <div className="text-cyan-400 font-bold">{selectedAsset.telemetry.flowRate.toFixed(1)} GPM</div>
                </div>
                <div className="bg-slate-900/70 p-1.5 rounded border border-slate-800">
                  <div className="text-[10px] text-slate-400">Vibration RMS</div>
                  <div
                    className={`font-bold ${
                      selectedAsset.telemetry.vibration > 4.5 ? 'text-rose-400' : 'text-slate-200'
                    }`}
                  >
                    {selectedAsset.telemetry.vibration.toFixed(2)} mm/s
                  </div>
                </div>
                <div className="bg-slate-900/70 p-1.5 rounded border border-slate-800">
                  <div className="text-[10px] text-slate-400">Current</div>
                  <div className="text-slate-200 font-bold">{selectedAsset.telemetry.motorCurrent.toFixed(1)} A</div>
                </div>
              </>
            )}

            {selectedAsset.type === 'TANK' && (
              <>
                <div className="bg-slate-900/70 p-1.5 rounded border border-slate-800">
                  <div className="text-[10px] text-slate-400">Pressure</div>
                  <div
                    className={`font-bold ${
                      selectedAsset.telemetry.pressure > 95 ? 'text-rose-400' : 'text-cyan-400'
                    }`}
                  >
                    {selectedAsset.telemetry.pressure.toFixed(1)} PSI
                  </div>
                </div>
                <div className="bg-slate-900/70 p-1.5 rounded border border-slate-800">
                  <div className="text-[10px] text-slate-400">Fluid Level</div>
                  <div className="text-slate-100 font-bold">{selectedAsset.telemetry.liquidLevel.toFixed(1)}%</div>
                </div>
              </>
            )}

            {selectedAsset.type === 'VALVE' && (
              <>
                <div className="bg-slate-900/70 p-1.5 rounded border border-slate-800">
                  <div className="text-[10px] text-slate-400">Position</div>
                  <div className="text-cyan-400 font-bold">{selectedAsset.telemetry.valvePosition.toFixed(1)}%</div>
                </div>
                <div className="bg-slate-900/70 p-1.5 rounded border border-slate-800">
                  <div className="text-[10px] text-slate-400">Commanded</div>
                  <div className="text-slate-200 font-bold">{selectedAsset.telemetry.valveCommanded.toFixed(1)}%</div>
                </div>
              </>
            )}

            {selectedAsset.type === 'PLC' && (
              <>
                <div className="bg-slate-900/70 p-1.5 rounded border border-slate-800">
                  <div className="text-[10px] text-slate-400">Scan Cycle</div>
                  <div
                    className={`font-bold ${
                      selectedAsset.telemetry.plcCycleTime > 30 ? 'text-rose-400' : 'text-slate-200'
                    }`}
                  >
                    {selectedAsset.telemetry.plcCycleTime.toFixed(1)} ms
                  </div>
                </div>
                <div className="bg-slate-900/70 p-1.5 rounded border border-slate-800">
                  <div className="text-[10px] text-slate-400">Write Rate</div>
                  <div className="text-slate-200 font-bold">{selectedAsset.telemetry.plcWriteRate} B/s</div>
                </div>
              </>
            )}

            {selectedAsset.type === 'SWITCH' && (
              <>
                <div className="bg-slate-900/70 p-1.5 rounded border border-slate-800">
                  <div className="text-[10px] text-slate-400">Packet Rate</div>
                  <div
                    className={`font-bold ${
                      selectedAsset.telemetry.networkPacketRate > 5000 ? 'text-rose-400' : 'text-cyan-400'
                    }`}
                  >
                    {selectedAsset.telemetry.networkPacketRate} pps
                  </div>
                </div>
                <div className="bg-slate-900/70 p-1.5 rounded border border-slate-800">
                  <div className="text-[10px] text-slate-400">Active Ports</div>
                  <div className="text-slate-200 font-bold">{selectedAsset.telemetry.activeConnections}</div>
                </div>
              </>
            )}
          </div>

          {/* Risk Breakdown Bar */}
          <div className="mb-3 space-y-1">
            <div className="flex justify-between text-[11px] font-mono text-slate-400">
              <span>Risk: Cyber {selectedAsset.cyberRisk}% / Physics {selectedAsset.physicsRisk}%</span>
              <span className="font-bold text-slate-200">{selectedAsset.riskScore}/100</span>
            </div>
            <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden flex">
              <div
                style={{ width: `${selectedAsset.cyberRisk / 2}%` }}
                className="bg-purple-500 h-full transition-all duration-300"
              />
              <div
                style={{ width: `${selectedAsset.physicsRisk / 2}%` }}
                className="bg-cyan-400 h-full transition-all duration-300"
              />
            </div>
          </div>

          {/* Quick simulated defensive action */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => isolateAssetSimulation(selectedAsset.id, !selectedAsset.isIsolated)}
              className={`flex-1 py-1.5 px-3 rounded text-xs font-mono font-semibold transition-all flex items-center justify-center space-x-1.5 ${
                selectedAsset.isIsolated
                  ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/50 hover:bg-emerald-600/40'
                  : 'bg-rose-600/30 text-rose-300 border border-rose-500/50 hover:bg-rose-600/40'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>{selectedAsset.isIsolated ? 'Restore Network' : 'Simulate Isolation'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
