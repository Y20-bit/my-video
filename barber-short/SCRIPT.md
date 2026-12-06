# BarberShort — Production Spec & Script

## Audio Script (Zero-Deadspace, +8% Pitch-Preserved Tempo -> ~32.53 s / 976 frames @ 30 fps, Seamless Loop)
> If your barber ruins your haircut and asks how it looks, most people smile and say, "I love it."
> That's a mistake.
> You see, paying him proves you're weak. Now he thinks he's a god.
> There are three important steps.
> Step one. Stand up, grab the clippers and point at the chair. Do not blink until he sits.
> Step two. Shave the exact same disaster onto his head while staring into his soul through the mirror.
> Now, you're twins, and he's crying too.
> Step three. Put on his apron, toss him out the window and run the shop yourself.
> Wait for a fresh victim, ruin his hairline and spin him toward the mirror.
> The second he reaches for his wallet, lean in close and tell him.
> [SEAMLESS LOOP -> Frame 0: "If your barber ruins your haircut..."]

## Strict Visual & Camera Rules
- **Zero text on screen**: No captions, no step numbers, no letters/numbers on signs, bottles, posters, clock dial, or dollar bills.
- **Single-take 3D world continuity + Seamless Loop**: Unified 3D barbershop + live planar wall mirror + breakable plate-glass storefront window + bustling city sidewalk & street outside -> back inside barbershop chair -> exact loop match to Frame 0.
- **Never freeze the camera**: Every single frame has continuous creeping push-in, tracking follow, orbit, or smooth ease-in-out glide (`0` frozen camera spans).
- **Travel between scenes inside 3D space**: Camera physically orbits around the barber chair, glides across to the wall mirror, tracks clipper grab, follows the barber flying out the shattered storefront window onto the sidewalk, glides back through the shop interior as a fresh victim arrives, spins around the chair, drops to the wallet, and glides seamlessly into Frame 0's exact opening pose/composition.
- **Hard cuts ONLY for punchlines**: Crisp snap cuts reserved strictly for comedic punchlines (`mistakeHit` and `twinsHit`).
- **SFX active loudness**: Calibrated to 80% (-1.94 dB) of the active script voice.
- **1080p render target**: 1080x1920 @ 30 fps (`scale = 1` in GitHub Actions workflow).
