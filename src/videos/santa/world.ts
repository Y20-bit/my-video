import * as THREE from "three";
import { WorldHandles } from "./build";
import { StoryFrame } from "./story";
import { F } from "./timing";
import { applyLights, computeLightState, loopWave, SceneLights } from "./lights";

export function updateWorld(
  frame: number,
  world: WorldHandles,
  lights: SceneLights,
  scene: THREE.Scene,
  story: StoryFrame
): ReturnType<typeof computeLightState> {
  const lightState = computeLightState(frame);

  world.roomA.root.visible = frame < F.sneakRoof + 45;
  world.roomB.root.visible = frame >= F.nextDec - 18;
  world.roofGroup.visible = frame >= F.sneakRoof - 35 && frame < F.lockDoor;
  world.northPoleGroup.visible = frame >= F.stealSleigh - 15 && frame < F.nextDec + 25;

  scene.background = lightState.bgColor;
  if (scene.fog instanceof THREE.Fog) {
    scene.fog.color.copy(lightState.fogColor);
    scene.fog.near = lightState.fogNear;
    scene.fog.far = lightState.fogFar;
  }

  const u = (story.frame / 1150) * Math.PI * 2;
  world.auroraMat.uniforms.uPhase.value = story.frame / 1150;

  for (const room of [world.roomA, world.roomB]) {
    room.flames.forEach((fm, idx) => {
      const flick = 0.84 + 0.24 * Math.sin(u * 28 + idx * 1.4);
      fm.scale.set(0.95 + 0.1 * Math.cos(u * 21 + idx), flick, 1.0);
    });
    room.treeOrnaments.forEach((orb, idx) => {
      const m = orb.material as THREE.MeshPhongMaterial;
      m.emissiveIntensity = 0.85 + 0.45 * Math.sin(u * 14 + idx * 1.7);
    });
  }

  world.roomA.switchToggle.rotation.x = 0.45 - 0.90 * story.switchUp;
  world.roomA.ceilingCone.visible = story.switchUp > 0.45;
  world.roomA.windowL.rotation.y = -story.windowOpen * 1.65;
  world.roomA.windowR.rotation.y = story.windowOpen * 1.65;
  world.roomA.tableMilkGlass.visible = story.milkOnTable;
  world.roomA.tableMilkSurface.rotation.z = story.milkSlosh;
  world.roomA.cakeGroup.visible = story.birthdayCakeVisible;

  world.roomB.switchToggle.rotation.x = 0.45;
  world.roomB.ceilingCone.visible = false;
  world.roomB.windowL.rotation.y = 0;
  world.roomB.windowR.rotation.y = 0;
  world.roomB.tableMilkGlass.visible = false;
  world.roomB.cakeGroup.visible = false;

  world.sleighGroup.position.set(story.sleighPos[0], story.sleighPos[1], story.sleighPos[2]);
  world.sleighGroup.rotation.set(story.sleighRot[0], story.sleighRot[1], story.sleighRot[2]);
  world.carrotProp.visible = story.carrotVisible;
  world.carrotProp.position.set(story.carrotPos[0], story.carrotPos[1], story.carrotPos[2]);
  world.carrotProp.rotation.z = 0.55 + 0.1 * Math.sin(u * 16);

  world.doorL.rotation.y = -story.doorOpen * 1.55;
  world.doorR.rotation.y = story.doorOpen * 1.55;
  world.padlockGroup.visible = story.padlockShut > 0.02;
  world.padlockGroup.position.set(
    -1.0,
    1.35 + (1 - story.padlockShut) * 0.45,
    3.38 + (1 - story.padlockShut) * 0.25
  );
  world.padlockShackle.position.y = 0.16 + (1 - story.padlockShut) * 0.14;

  const snowArr = world.snowSystem.geometry.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < snowArr.count; i++) {
    const baseX = -8 + ((i * 73.1) % 116);
    const baseY = ((i * 31.7) % 16);
    const driftY = ((baseY - (story.frame / 1150) * 16 * 3) % 16 + 16) % 16;
    snowArr.setXY(i, baseX + 0.6 * loopWave(frame, 4, i * 0.5), driftY);
  }
  snowArr.needsUpdate = true;

  const empArr = world.emberSystem.geometry.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < empArr.count; i++) {
    const isB = i >= empArr.count / 2;
    const bx = (isB ? 96 : 0) - 1.68 + ((i % 7) - 3) * 0.08;
    const rise = (((i * 0.19 + (story.frame / 1150) * 18) % 1.1) + 1.1) % 1.1;
    empArr.setXY(i, bx + 0.05 * Math.sin(u * 20 + i), 0.34 + rise);
  }
  empArr.needsUpdate = true;

  const tgtVec = new THREE.Vector3(...story.cam.target);
  const sleighVec = new THREE.Vector3(...story.sleighPos);
  const noseVec = new THREE.Vector3(
    story.rudolph.pos[0] + (story.rudolph.rotY > 0 ? 0.52 : -0.52),
    story.rudolph.pos[1] + 1.05,
    story.rudolph.pos[2]
  );
  applyLights(lights, lightState, tgtVec, sleighVec, noseVec);

  return lightState;
}
