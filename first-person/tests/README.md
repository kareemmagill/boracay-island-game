# Jetpack descent and driver recovery

## What changed at 62 metres

In the first build of this mode, one metre of descent made an entire street appear at once. Watch the palms, road and hotel façades in the two columns. Each row shows consecutive frames on the same flight path over White Beach.

| First-person renderer | 62.5 m | 61.5 m |
| --- | --- | --- |
| Before | ![The street is blurred and the palms are missing](captures/before-62.5m.jpg) | ![Detailed palms and buildings appear together](captures/before-61.5m.jpg) |
| Optimized | ![The street and palms are already visible](captures/after-62.5m.jpg) | ![The same features remain visible one metre lower](captures/after-61.5m.jpg) |

The old renderer went from 253,643 to 551,406 triangles between those frames. The optimized renderer drew 97,600 in both. It preloads the closest terrain tiles below 245 m, builds at most one new nearby tile per frame on mobile after startup, and fades each layer separately. As you descend, detailed buildings fade in from 192 to 82 m, ground detail from 148 to 55 m and foliage from 115 to 40 m. The fade pattern can look grainy at reduced resolution.

### Measurements

These captures compare the first playable version on this branch (`2c437b5`) with the version after the rendering and camera changes (`d23de00`). Both used the same island data. The classic game uses a separate renderer and is outside this comparison.

| Measure | Before | Optimized |
| --- | ---: | ---: |
| Peak triangles during descent | 561,568 | 97,600 |
| Peak draw calls during descent | 266 | 43 |
| Median scene update | 6.8 ms | 3.6 ms |
| 95th percentile scene update | 10.6 ms | 9.6 ms |
| Slowest scene update during descent | 636 ms | 14.5 ms |
| Mean RGB change from 62.5 to 61.5 m | 10.88% | 4.77% |
| Mean RGB change from 32.5 to 31.5 m | 10.36% | 9.49% |

These are single paired runs with 73 descent samples each, using headless Chromium 156, Playwright 1.62, a 740 × 360 touch viewport at DPR 2, 4× CPU slowdown and a 256 MB V8 old-space limit. The game saw four cores and 2 GB of device memory as browser hints. The mobile profile reduced the drawing buffer from 1110 × 540 to 872 × 424 while leaving the HUD at its own resolution.

Scene updates include game logic, terrain, camera and HUD work before the renderer call. Timings vary with host load and exclude GPU drawing. They cannot predict frame rates on a physical phone. The RGB measurement compares consecutive 400 × 150 pixel crops at the same point in the replay. Camera motion, resolution and texture detail also affect the score.

### Replay the comparison

Follow the [simulator setup](../README.md#low-resource-phone-simulator). From the repository root with the first-person commits available locally, run the following commands. Each run saves frames and a JSON report. Open the resulting HTML file to scrub through the paired frames.

```sh
out=$(mktemp -d)
mkdir "$out/baseline"
git archive 2c437b5 boracay.json first-person | tar -x -C "$out/baseline"
python3 first-person/tests/mobile.py --game "$out/baseline/first-person" --out "$out/before"
python3 first-person/tests/mobile.py --out "$out/after"
python3 first-person/tests/compare.py "$out/before" "$out/after" "$out/comparison.html"
echo "$out/comparison.html"
```

## Recover a stopped car

1. Start a courier job with **G**, enter the yellow convertible with **E** and hold **W**. The car should pass the parked red convertible near the start.
2. Steer left toward the sloping beach until blocked. Look sideways and wait. The camera should stay in the driver's seat without gradually tilting into the bodywork.
3. Release the throttle. Press **F** or tap **Reposition car**. The windshield should frame the road, the current delivery should remain active and **Exit vehicle** should still be available.
4. Drive forward, then stop and exit. The HUD should switch back to on-foot controls.

![Touch view after recovery with the road ahead, active courier job and Exit vehicle control](captures/recovered.png)

`node first-person/tests/driving.mjs` checks both lanes at 4,598 positions in total, all eight parking bays, braking, reverse and traffic. It also checks the driver's eye position and view through 300 stationary updates on a slope, recovery onto the road and turns through and beyond 90 degrees.
