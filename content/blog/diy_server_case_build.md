---
title: "DIY Server Case Build"
date: 2026-12-28T12:00:00Z
publishDate: 2026-12-28T12:00:00Z
draft: false
tags: ["diy", "build", "project", "server"]
summary: "Your rig deserves a quality home, build one!"
cardImage: "cardimage.jpg"
---

{{< ctx-bar >}}
<span><strong>Model in this build:</strong> Qwen3.8-Flash-Next-NVFP4 in Deepseek Harness </span>

<span><strong>Server Hardware:</strong> ASRock Taichi x570, Ryzen 5 5600X, RTX PRO 6000 Blackwell, EVGA RTX 3090 FTW3, MSI MAG A1250GL, 7x Arctic P14 Pro </span>
<span><strong>Build Materials:</strong> 2020 Aluminum extrusion, 6mm Baltic birch </span>
{{< /ctx-bar >}}

<details>
<summary><strong>📊 Expand All Items/Build Details</strong></summary>

#### Everything bought for the build

| Item | Notes | Link |
|---|---|---|
| 2020 aluminum extrusion | V-slot, 8× 500 mm + 8× 200 mm (4 posts, 4 depth rails cut to 460 mm, 4 width rails, 4 spare bay bars) | [Amazon](https://www.amazon.com/dp/B0FD2QS8JN) |
| Connector kit | 30-set 2020 profile connectors with M5 hardware | [Amazon](https://www.amazon.com/dp/B0BFRB35Z8) |
| M5 European-profile T-nuts | 20-series M5, extra bag for the V-slot test fit | in the cart shot below |
| M5 × 8 mm button-head screws | 50-pack | in the cart shot below |
| Hanpex 12" heavy-duty mitre box | frame rail cuts | in the cart shot below |
| 8-in-1 multi-blade hand saw | frame rail cuts | in the cart shot below |
| Vertical GPU mount | secondary GPU bracket | [Amazon](https://www.amazon.com/dp/B0FKMXZHDD) |
| Fan rail spacers | 8 mm spacers, seat fan faces flush with the frame | [Amazon](https://www.amazon.com/dp/B0DJ2D9QQS) |
| Nylon filter mesh | 80-mesh nylon for the intake filters | [Amazon](https://www.amazon.com/dp/B0GPX74QTD) |
| PCIe riser cable | feeds the vertically mounted 3090 | [Amazon](https://www.amazon.com/dp/B0FGJJ37G7) |
| Case feet | lift the finished case a couple inches | [Amazon](https://www.amazon.com/dp/B0GS997HTY) |
| Panels and finish | 6 mm Baltic birch, black latex paint, 5.5" hole saw | local hardware |

{{< figure src="images/purchased-2020-extrusion-cart.png" caption="The extrusion-side cart: 2020 V-slot bars, connector kit, T-nuts, M5 screws, mitre box, and hand saw." width="70%" >}}

#### Measurements from the Stage 1 frame sheet

| Check | Target | Tolerance |
|---|---|---|
| Outside dimensions | 500 × 500 × 240 mm (19.7 × 19.7 × 9.45 in) | ± 1.5 mm |
| Inside dimensions | 460 × 460 × 200 mm (18.1 × 18.1 × 7.87 in) | — |
| Face diagonals | 707 mm, both diagonals equal | ≤ 2 mm difference |
| Depth rails R2–R4 vs R1 | equal | ± 0.5 mm |
| M5 tightening | firm hand + a nudge | ≈ 4–5 N·m, no ratchet |

- **Cut list:** 4 × 500 mm posts (uncut) · 4 × 460 mm depth rails cut from 500 mm bars (saw at 461 mm, file to 460 mm) · 4 × 200 mm width rails (uncut) · 4 spare 200 mm bars for the GPU bay.
- **Hardware count:** 8 corners × 3 brackets = 24 of the kit's 30 brackets · 24 × 2 faces = 48 M5 × 8 bolts/nuts/washers · 48 T-nuts preloaded (2 per member end, 12 members) before the box closes.
- **Other numbers:** 8 tray-notch spots for brackets B and C · 8 mm fan-rail spacers · 5.5" hole saw fan openings · 80-mesh nylon filters · 6 mm Baltic birch panels.

</details>

## Intro

It's been a few months since my slippery slope slide turned into a plummet off a cliff. I somehow managed to justify a jump from dual 3090s to an RTX PRO 6000 Blackwell. I slotted it alone into my existing rig built in a Cooler Master QUBE 540. Until then my two 3090s were tight together with the Slot 1 card choking on the heat pouring off the back of the other. This was relatively acceptable with these two budget cards deeply TDP limited. Fans were loud but temperatures stayed safe. With the introduction of the unreasonably expensive 6000 I still wanted to have one of the 3090s available for a secondary task model, TTS, embedding, or even image/video gen but it was not reasonable to have these cards next to each other in the PCIe slots straight up.

{{< slideshow title="Three configurations in the old QUBE 540" >}}
images/00-6000-solo.jpg | RTX 6000 solo
images/00-6000-slot-1-3090-slot-2.jpg | RTX 6000 in slot 1, 3090 FTW3 in slot 2
images/00-3090-slot-1-6000-slot-2.jpg | 3090 FTW3 in slot 1, RTX 6000 in slot 2
{{< /slideshow >}}

With the 6000 in slot 1 and the fat EVGA FTW3 3090 in slot 2 the 6000 was sucking pre-heated air from the back of the 3090. With the cards in the opposite slots the 3090's shroud made physical contact with the 6000. Neither configuration supported the 6000's passthrough design or optimally kept the cards cool. I started looking for cases that would give me the best cooling in the most compact design and genuinely couldn't find anything. The options were either open mining rigs, inefficient riser setups, or gigantic cases that would still result in one card not getting the ideal airflow for its needs. I settled on creating my own.

## Design

My core focuses were size and airflow. I thought for a while how to give the 6000 fresh air passing through while still getting the 3090 fresh air to vent 90 degrees. I did some initial measurements and drew up some rudimentary sketches. I passed my notes and drawings to my local Qwen3.8-Flash-Next through Deepseek Harness to formalize the diagram and plan the materials & build. 

<table style="width:100%; table-layout:fixed;">
<tr>
<th style="width:50%">Initial sketch</th>
<th style="width:50%">Initial render</th>
</tr>
<tr>
<td style="width:50%"><img src="images/initial-sketch.jpeg" alt="Hand-drawn notebook sketch of the case layout and dimensions" style="width:100%"></td>
<td style="width:50%"><img src="images/initial-render.png" alt="Initial 3D render of the case layout with intake and exhaust airflow arrows" style="width:100%"></td>
</tr>
</table>

<table style="width:100%; table-layout:fixed;">
<tr>
<th style="width:50%">Assembled frame</th>
<th style="width:50%">Exploded view</th>
</tr>
<tr>
<td style="width:50%"><img src="images/plan-frame.png" alt="3D render of the 2020 aluminum extrusion frame with labeled posts, rails, and corner brackets" style="width:100%"></td>
<td style="width:50%"><img src="images/plan-frame-exploded.png" alt="Exploded 3D view of the same frame showing every member and bracket" style="width:100%"></td>
</tr>
</table>

<details>
<summary><strong>🖥 Qwen3.8-Flash-Next build sheet — Stage 1: the 2020 frame, interactive 3D</strong></summary>

The viewer below is the real artifact: three.js with its assets bundled into the page, drag to orbit and scroll to zoom. It also carries the cut list, bracket assignments, assembly sequence, and measurement fields that save to `localStorage`. Expand to load it.

<iframe src="/blog/diy_server_case_build/viewers/frame-build-sheet.html" loading="lazy" title="Qwen3.8-Flash-Next interactive 3D 2020 frame build sheet" style="width:100%;height:1080px;border:1px solid #2a2a3a;border-radius:8px;background:#12161d"></iframe>

[Open full](/blog/diy_server_case_build/viewers/frame-build-sheet.html) &#8599;

</details>

The core design element that separates this case from off-the-shelf options is the vertically mounted GPU chamber on the right side. This gives GPU 2 its own fresh air from the 'front' of the case and vents it out the top. GPU 1 gets fresh air from the 'side' of the case and also vents it up out the top. Both stay cool without dumping heat onto the other. We have 4 intake fans total: 
- 2 in the side serving the primary GPU/CPU
- 2 in the front serving the secondary GPU

And 3 exhaust fans on the top.

I'd never done a build like this before, so I found brainstorming with the agent instrumental to confirm my dimensions and investigate the best way to get this built. I hadn't even heard of aluminum extrusion before the model brought it up as an option. I settled on 2020 aluminum extrusion for the frame — a perfect thickness for strength but not too heavy. Thanks to aluminum's relative softness, pieces can easily be cut to any length by hand and there are countless ways to attach them with the T shape (or V shape) channel. I went with 6mm Baltic birch thanks to its consistent density and edge quality. I also deviated from the model's design a bit by attaching the fans to the frame itself so the panels could come and go uninterrupted. I could simply unscrew the panel screws from the T-nuts and remove the panel without having to also detach/unplug fans.

## Build

{{< slideshow title="Cutting and assembling the frame · 1–7" >}}
images/01-hand-saw.jpg | Hand saw and mitre box
images/02-cut-setup.jpg | Cut setup
images/03-cut-setup.jpg | Cut setup
images/04-cut-2020-aluminum-extrusion.jpg | Cutting the 2020 extrusion
images/05-cut-2020-aluminum-extrusion.jpg | Cutting the 2020 extrusion
images/06-frame-fit.jpg | Frame fit
images/07-frame-90-degree-attachment.jpg | 90° corner brackets attached
{{< /slideshow >}}

I started by cutting the frame pieces to length with a mitre box and hand saw. The frame came together with 90 degree corner brackets and was incredibly strong. I could probably stand on this bad boy.

{{< slideshow title="Motherboard tray and GPU mount · 8–16" >}}
images/08-planning-motherboard-tray.jpg | Planning the motherboard tray
images/09-planning-gpu-2-location.jpg | Planning GPU 2 location
images/10-planning-gpu-2-location.jpg | Planning GPU 2 location
images/11-cut-motherboard-tray.jpg | Cutting the motherboard tray
images/12-motherboard-tray-brace-version-1.jpg | Motherboard tray brace, version 1
images/13-frame-with-mobo-tray-brace-and-gpu-mount.jpg | Frame with tray brace and GPU mount
images/14-frame-with-mobo-tray-brace-and-gpu-mount.jpg | Frame with tray brace and GPU mount
images/15-gpu-mount.jpg | GPU mount
images/16-painted-mobo-tray.jpg | Painted motherboard tray
{{< /slideshow >}}

Next I prepped, cut, and painted the motherboard tray from a thin aluminum sheet. I notched the corners so it sat flush with the back, and settled on a full height vertical brace column. Originally I was going to do just a small arm into the middle so I could route cables behind the tray, but it was less stable than desired. I also planned out and mounted the secondary GPU mount.

{{< slideshow title="Fan mounts · 17–20" >}}
images/17-fan-mounts-installed.jpg | Fan mounts installed
images/18-fan-fit-test.jpg | Fan fit test
images/19-fan-fit-test.jpg | Fan fit test
images/20-fan-fit-test.jpg | Fan fit test
{{< /slideshow >}}

The fan mounting took some serious planning. I went with thin aluminum pieces stretching across the case with holes to mount the fans to. 8mm spacers placed the bars just right such that the face of the fans would be flush with the exterior plane of the frame.

{{< slideshow title="Panels: measuring, cutting, fitting · 21–26" >}}
images/21-cut-panels-dry-fit.jpg | Cut panels dry fit
images/22-front-top-back-panels-attached.jpg | Front, top, and back panels attached
images/23-front-top-back-panels-attached.jpg | Front, top, and back panels attached
images/24.5-panels-attached.jpg | Panels attached
images/25-panels-attached-open-back.jpg | Panels attached — open back
images/26-panels-attached-open-front.jpg | Panels attached — open front
{{< /slideshow >}}

Panels were measured, cut, and fitted. Just as with the frame, my measurements & cuts weren't perfect but well within tolerance. There were no notable gaps and everything looked clean.

{{< slideshow title="Fan cutouts and paint · 27–29" >}}
images/27-initial-fan-holes-cut.jpg | Initial fan holes cut
images/28-fan-holes-cut.jpg | Fan holes cut
images/29-case-panels-painted.jpg | Case panels painted
{{< /slideshow >}}

I used a 5.5" hole saw to cut the panels matching the fan locations and painted the set. The painting process was a bit of a nightmare: doing a coat, waiting an hour until dry to the touch, flipping the panels for a coat there, waiting an hour until dry, repeat. Nature decided it was time for the biggest storm of the year as well so some of the panels got wet and ruined a few coats. In the future I'll create a spray paint chamber in the garage and do things that way.

{{< slideshow title="Motherboard, fans, and GPU 2 · 30–31" >}}
images/30-motherboard-installed.jpg | Motherboard installed
images/31-fans-and-gpu-2-mounted.jpg | Fans and GPU 2 mounted
{{< /slideshow >}}

Fitting the parts together is where everything started feeling good. The motherboard was tough to mount. I needed to buy longer standoffs than I had thanks to the bottom of the motherboard having a thick cover. The fans took some unique effort to install. Not all my holes were perfectly lined up.

{{< slideshow title="PSU mounting · 32–34" >}}
images/32-psu-vent-hole.jpg | PSU vent hole
images/33-psu-fitting.jpg | PSU fitting
images/34-psu-panel-plan.jpg | PSU panel plan
{{< /slideshow >}}

Mounting the PSU proved to be a unique challenge. I wanted it flush with the exterior of the case but it also needed to be robustly mounted. I ended up cutting a piece from the front panel to attach it to, then screwed that to the frame.

{{< slideshow title="RTX 6000 fit and first boot · 35–37" >}}
images/35-gpu-1-fit-check.jpg | GPU 1 fit check
images/36-all-components-in.jpg | All components in
images/37-first-boot.jpg | First boot
{{< /slideshow >}}

I cabled everything and slotted in the 6000 (supported by my hand or kept upright until the back panel came together to support it). First boot was a success!

{{< slideshow title="Filters, panels, and the finished case · 38–43" >}}
images/38-mesh-dust-filter-prep.jpg | 80-mesh nylon dust filter prep
images/39-all-together.jpg | All together
images/40-all-together.jpg | All together
images/41-all-together-back.jpg | All together — back
images/42-running-close-up.jpg | Running — close up
images/43-running-back.jpg | Running — back
{{< /slideshow >}}

I prepped the 80-mesh nylon filters, attached all the panels, and got the case into position where it remains to this day.

## Post Build Review

Everything really came together. The case is of course a bit bigger than my previous, but the options for configuration are huge. It stays vertical and takes up less floor space than the original case, it allows me to run both GPUs with optimal airflow, and it even opens the option to use the 3rd PCIe slot for another GPU if I ever decide to.

The temps and noise are incredible. Even at full usage (450 W on the 6000, 300 W on the 3090) I see the 6000 peak around 72°C and the 3090 peak around 60°C. Both cards idle in the mid 20s. At full load the CoolerControl profile I have applied to the fans results in a barely audible noise. I can be working while it's going full boar and it doesn't bother me at all. Before at least one card would be maxing its fans, and the case fans would be spinning WAY faster/louder.

I did not end up creating a vertical divider panel to keep the GPU chamber completely sealed and separate from the main chamber. It would have reduced cable space and with a quick A/B test I found the temps to not change much with 1 GPU running vs 2 as neither card deviated by more than 1°C from the individual tests. It doesn't appear the heat from either is impacting the other.

I also decided not to cut a hole in the side panel for an intake fan over the CPU cooler. My 5600X barely generates much heat, so I figured the existing flow was enough. If it ever overheats, or I get a more power-hungry CPU, I'll cut another hole. That's one of the biggest benefits to the extrusion frame — it is super customizable.

Since finishing the build I removed the dust filters from the inside of the panels. They weren't precise/taut enough so the material kept getting pulled into the fans and making noise. The magnets also failed to stay stuck to the panels and filters. For now I've just attached the material to the outside of the case temporarily. I'll work on improving the filters in the near future.

I also added some feet to the bottom of the case to lift it a couple inches.

{{< verdict >}}
<p class="verdict-lead">tl;dr</p>

I would strongly recommend designing and building your own case based on your hardware and needs. Off-the-shelf options try too hard to match the general population's needs. Make an initial plan, review it with your agent, and execute! Sometimes you just have to take things into your own hands. Your models deserve a better home than a bunch of GPUs strung together with floss.

{{< /verdict >}}

## Bonus content

I also had Qwen3.8-Flash-Next put together an IKEA-style assembly instruction manual for "the bit". Not accurate or useful, but I thought it was pretty cute:

{{< slideshow title="SKRUVSTÄLL — IKEA-style frame manual" >}}
ikea/00-prompt.png | The ask: "For fun can you give me an ikea instructions manual style of the frame cuts and assembly?"
ikea/01-cover.png | SKRUVSTÄLL cover — page 1 of 7
ikea/02-the-bag.png | THE BAG — page 2 of 7
ikea/03-the-four-cuts.png | THE FOUR CUTS — page 3 of 7
ikea/04-the-nuts.png | THE NUTS — page 4 of 7
{{< /slideshow >}}

The rest of the sheets (5–7) live in the [full SKRUVSTÄLL manual](/blog/diy_server_case_build/viewers/skruvstall-instructions.html) &#8599;