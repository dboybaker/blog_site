---
title: "The Big Benchmark Rerun"
date: 2026-12-24T12:00:00Z
publishDate: 2026-12-24T12:00:00Z
draft: false
tags: ["benchmark", "vllm", "llama.cpp", "quench6k", "maya", "basalt"]
summary: "41 models, 12 benchmarks, one GPU, one judge. The whole collection re-benchmarked from scratch so the numbers on the page can actually be compared."
cardImage: "cardimage.png"
---

{{< ctx-bar >}}
<span><strong>Tested in this article: </strong> 41 models, full suite (12 benchmarks + Word500)</span>
<span><strong>Hardware:</strong> RTX PRO 6000 Blackwell (450W) · 96 GB VRAM, 128 GB DDR4</span>
<span><strong>OS:</strong> Debian 13</span>
<span><strong>Serving:</strong> OpenAI-compatible endpoint through llama-swap, parameters tuned per model</span>
<span><strong>Judge:</strong> deepseek/deepseek-v4-flash-0731 at temperature 0.0 via OpenRouter</span>
<span><strong>Suite:</strong> v2.3, run December 10 to 24, 2026</span>
{{< /ctx-bar >}}

{{< chart type="scatter" height="480" >}}
{
  "datasets": [
    {
      "label": "Large (>50B)",
      "data": [
        {
          "x": 95.0,
          "y": 0.828,
          "label": "Mistral-5-Nano-MXFP4-Basalt\n95B · Overall 0.8280"
        },
        {
          "x": 157.0,
          "y": 0.8199,
          "label": "Hy4-Flash-NVFP4-Quench6K\n157B · Overall 0.8199"
        },
        {
          "x": 95.0,
          "y": 0.8103,
          "label": "Mistral-5-Nano-MXFP4-Quench6K\n95B · Overall 0.8103"
        },
        {
          "x": 125.0,
          "y": 0.7961,
          "label": "Swift-1.5-Qwen3.8-Flash-Next-NVFP4\n125B · Overall 0.7961"
        },
        {
          "x": 125.0,
          "y": 0.7511,
          "label": "Qwen3.8-Flash-Next-NVFP4-Quench6K\n125B · Overall 0.7511"
        },
        {
          "x": 125.0,
          "y": 0.7481,
          "label": "Qwen3.8-Flash-Next-UD-Q4_K_XL\n125B · Overall 0.7481"
        },
        {
          "x": 125.0,
          "y": 0.7473,
          "label": "Qwen3.8-Flash-Next-NVFP4\n125B · Overall 0.7473"
        },
        {
          "x": 320.0,
          "y": 0.7309,
          "label": "GLM-5.3-Flash-Maya-M\n320B · Overall 0.7309"
        },
        {
          "x": 122.0,
          "y": 0.682,
          "label": "Qwen3.5-122B-A10B-Q4_K_M\n122B · Overall 0.6820"
        }
      ],
      "pointRadius": 6,
      "pointHoverRadius": 8,
      "pointBackgroundColor": "rgba(255, 107, 156, 0.65)",
      "pointBorderColor": "rgba(255, 107, 156, 1)",
      "pointBorderWidth": 1.5
    },
    {
      "label": "Medium (15–50B)",
      "data": [
        {
          "x": 30.0,
          "y": 0.8286,
          "label": "Muse-Glimmer-1.5-BF16\n30B · Overall 0.8286"
        },
        {
          "x": 31.0,
          "y": 0.8218,
          "label": "Gemma4-31B-it-QAT-UD-Q4_K_XL\n31B · Overall 0.8218"
        },
        {
          "x": 30.0,
          "y": 0.8174,
          "label": "Muse-Glimmer-1.5-NVFP4-Basalt\n30B · Overall 0.8174"
        },
        {
          "x": 31.0,
          "y": 0.8153,
          "label": "Gemma4-31B-Q8\n31B · Overall 0.8153"
        },
        {
          "x": 30.0,
          "y": 0.7964,
          "label": "Muse-Glimmer-30B-UD-Q8_K_XL\n30B · Overall 0.7964"
        },
        {
          "x": 26.4,
          "y": 0.7719,
          "label": "Inkling-2-Mini-NVFP4\n26.4B · Overall 0.7719"
        },
        {
          "x": 26.0,
          "y": 0.7612,
          "label": "Gemma4-26B-BF16\n26B · Overall 0.7612"
        },
        {
          "x": 35.0,
          "y": 0.7591,
          "label": "Qwen4-35B-NVFP4-Quench6K\n35B · Overall 0.7591"
        },
        {
          "x": 35.0,
          "y": 0.7584,
          "label": "Qwen4-35B-NVFP4\n35B · Overall 0.7584"
        },
        {
          "x": 26.0,
          "y": 0.7509,
          "label": "Gemma4-26B-NVFP4\n26B · Overall 0.7509"
        },
        {
          "x": 27.0,
          "y": 0.7336,
          "label": "Qwen3.8-27B-NVFP4\n27B · Overall 0.7336"
        },
        {
          "x": 27.0,
          "y": 0.7323,
          "label": "Qwen3.8-27B-FP8\n27B · Overall 0.7323"
        },
        {
          "x": 27.0,
          "y": 0.7318,
          "label": "Qwen3.8-27B-Q8\n27B · Overall 0.7318"
        },
        {
          "x": 35.0,
          "y": 0.6619,
          "label": "Qwen3.6-35B-A3B-UD-Q6_K_XL\n35B · Overall 0.6619"
        },
        {
          "x": 27.0,
          "y": 0.6615,
          "label": "Qwen3.6-27B-Q8_0\n27B · Overall 0.6615"
        },
        {
          "x": 27.0,
          "y": 0.6524,
          "label": "Qwen3.6-27B-INT4\n27B · Overall 0.6524"
        }
      ],
      "pointRadius": 6,
      "pointHoverRadius": 8,
      "pointBackgroundColor": "rgba(124, 92, 252, 0.65)",
      "pointBorderColor": "rgba(124, 92, 252, 1)",
      "pointBorderWidth": 1.5
    },
    {
      "label": "Small (≤15B)",
      "data": [
        {
          "x": 15.0,
          "y": 0.7329,
          "label": "MiniCPM5-15B-A2.5B\n15B · Overall 0.7329"
        },
        {
          "x": 12.0,
          "y": 0.7027,
          "label": "Gemma4-12B-Q4\n12B · Overall 0.7027"
        },
        {
          "x": 3.0,
          "y": 0.6538,
          "label": "Nanbeige4.2-3B-Q8\n3B · Overall 0.6538"
        },
        {
          "x": 3.0,
          "y": 0.6394,
          "label": "Nanbeige4.2-3B-Q4_K_M\n3B · Overall 0.6394"
        },
        {
          "x": 8.0,
          "y": 0.6073,
          "label": "Gemma4-E4B-it-Q4_0\n8B · Overall 0.6073"
        },
        {
          "x": 2.0,
          "y": 0.5989,
          "label": "MiniCPM5-2B\n2B · Overall 0.5989"
        },
        {
          "x": 4.0,
          "y": 0.5624,
          "label": "Spark-X2.5-4B\n4B · Overall 0.5624"
        },
        {
          "x": 9.0,
          "y": 0.5487,
          "label": "Qwen3.8-9B-Distill\n9B · Overall 0.5487"
        },
        {
          "x": 7.9,
          "y": 0.5383,
          "label": "Ling-3.0-tiny-Q4_K_M\n7.9B · Overall 0.5383"
        },
        {
          "x": 4.0,
          "y": 0.5358,
          "label": "Spark-X2.6-4B-Q8\n4B · Overall 0.5358"
        },
        {
          "x": 5.1,
          "y": 0.5158,
          "label": "Gemma4-E2B-it-Q4_0\n5.1B · Overall 0.5158"
        },
        {
          "x": 2.6,
          "y": 0.5131,
          "label": "LFM2.5-2.6B\n2.6B · Overall 0.5131"
        },
        {
          "x": 8.0,
          "y": 0.4927,
          "label": "LFM2.5-8B-A1B\n8B · Overall 0.4927"
        },
        {
          "x": 7.9,
          "y": 0.4621,
          "label": "Ling-3.0-tiny\n7.9B · Overall 0.4621"
        },
        {
          "x": 1.7,
          "y": 0.331,
          "label": "Spark-X2.5-1.7B\n1.7B · Overall 0.3310"
        },
        {
          "x": 1.0,
          "y": 0.1806,
          "label": "Gemma3-1B-Q4_0\n1B · Overall 0.1806"
        }
      ],
      "pointRadius": 6,
      "pointHoverRadius": 8,
      "pointBackgroundColor": "rgba(92, 214, 224, 0.65)",
      "pointBorderColor": "rgba(92, 214, 224, 1)",
      "pointBorderWidth": 1.5
    }
  ],
  "title": {
    "display": true,
    "text": "Overall vs. parameter count – all 41 models",
    "font": {
      "size": 16,
      "weight": 700,
      "style": "italic"
    },
    "padding": {
      "top": 2,
      "bottom": 2
    }
  },
  "subtitle": {
    "display": true,
    "text": "A 30B model leads the fleet. A 320B model lands 22nd.",
    "padding": {
      "top": 0,
      "bottom": 12
    }
  },
  "scales": {
    "x": {
      "type": "logarithmic",
      "min": 1,
      "max": 400,
      "ticks": {
        "color": "#9898a8"
      },
      "grid": {
        "color": "rgba(42, 42, 58, 0.5)"
      },
      "title": {
        "display": true,
        "text": "Parameter count (billions, log scale)",
        "color": "#9898a8"
      }
    },
    "y": {
      "min": 0.15,
      "max": 0.85,
      "ticks": {
        "color": "#9898a8"
      },
      "grid": {
        "color": "rgba(42, 42, 58, 0.5)"
      },
      "title": {
        "display": true,
        "text": "Overall",
        "color": "#9898a8"
      }
    }
  }
}
{{< /chart >}}

<p style="text-align: center; color: #9898a8; font-size: 13px; margin-top: -14px;">Overall = equal-weight mean of 12 benchmarks · December 2026 rerun · 41 models</p>

## Why rerun everything

I was initially spurred by the desire to expand the suite selection. My original set was missing long-context reasoning and some more modern math, science, and coding tests. If I were going to add new benchmarks I was going to have to run all the models I previously had against them.

In addition, for the better part of a year my benchmark numbers were a bit of a patchwork. A model here, a quant there, each one run whenever it landed (either newly released or just finally pulled and run). Sometimes on different hardware, sometimes in between two versions of the suite, sometimes half-finished and left in a folder with a hopeful name. I always had it in mind to ensure comparability even when making changes, but some details slipped through. For example some models were run with their model-defined temperature, while others were overridden by the suite. The results were fine for answering the question I actually had at the time, which was usually "is this new thing good enough to keep?" It did not work for putting two numbers side by side and trusting the difference in the long run though.

So I sidestepped a simple add and re-ran the whole collection. Every model I've ever touched and then some. Same GPU, same suite version, same serving param setup. Forty-one models over two weeks. If a number did not come from this pass, it now does not appear on the benchmarks page. That is the entire point of this post, and also the reason it took two weeks of my poor GPU's life.

## What the suite looks like now

The suite started as six benchmarks: BFCL v4, IFEval, MMLU-Pro, Arena-Hard, HumanEval+, and MBPP+. Those six are still here. The update added six more, all aimed at the things the original set barely touched: hard reasoning, math, and long context.

| Benchmark | What it measures | Samples |
|---|---|---|
| BFCL v4 | Tool and function calling | 300 |
| IFEval | Strict instruction following | 250 |
| MMLU-Pro | Knowledge and reasoning across 14 subjects | 420 |
| Arena-Hard | Open-ended prompts, judged against a reference model | 75 prompts |
| HumanEval+ | Python coding, hidden unit tests | 164 |
| MBPP+ | Python coding, short problems | 378 |
| GPQA-Diamond | Graduate-level science multiple choice | 198 |
| AIME 2025 | Competition math, 2025 set | 30 |
| AIME 2026 | Competition math, 2026 set | 30 |
| LiveCodeBench v6 | Recent coding problems, contamination-resistant | 100 |
| SimpleQA | Short factual questions, single verifiable answer | 250 |
| AA-LCR | Long-context reasoning over very long documents | 50 |

Word500 stands as its own thing as it's of my creation and outputs deeper results than a simple success/failure. As covered in the [initial blog post](/blog/word500_benchmark/) it contains six boards (three with a screenshot, three described in text), 10 samples each, 60 for vision-capable models and 30 NoVision-only for text-only models. On it's own its a great indicator to a model's reasoning ability, efficiency, and vision capabilities.

A few of the changes in this pass were not new benchmarks, but they change numbers regardless:

- **Audit the judge!** Arena-Hard verdicts now carry an audit trail, and invalid verdicts were retried at staggered temperatures. A score that depends on a judge should at least prove the judge showed up.
- **AA-LCR needs its space.** Models without a ton of context found the long context test failing. This is not what I wanted so any that failed for this reason were rerun with fewer parallel streams. Models that simply don't support enough ctx per stream were excluded.
- **Confirm the thinking policy.** Reasoning on for Arena-Hard and the six reasoning benches, forced off for BFCL-v4, MMLU-Pro, HumanEval+, MBPP+, and IFEval. I actually checked reasoning token counts in the raw output this time to confirm each model actually complied. Going forward this will be standard practice.
- **Latency!** (mean seconds per sample). With every previous run being done on a different hardware set, latency wasn't usable. Now with everything run on the same GPU at the same TDP with the same RAM it can actually mean something. Batch size is tuned per model though, so treat latency as an efficiency hint rather than a controlled speed test.


## The fleet, by size

I am grouping models by total parameter count since that's what people actually use to decide what fits. Large is over 50B (9 models), Medium is 15 to 50B (16 models), Small is 15B and under (16 models). A couple judgment calls: 
- Models with engrams are listed by their base model param count. Engrams stay nicely in SSD so it doesn't seem reasonable to add. 
- I'm counting MoE by their full param count, so keep that in mind when considering "size". A dense 27B is a lot "bigger" in practice than an MoE 26b.

{{< rank-chart data="big_benchmark_rerun" >}}

The headline is that the top of this table is not a 320B model. Muse-Glimmer-1.5-BF16 leads at 0.8286 at only 30B, and the top eight models all sit within 0.04 of each other. GLM-5.3-Flash at 320B lands 22nd, but this could be thanks to the lobotomized quant I have to run to make it fit. Qwen3.5-122B lands 24th. Size clearly helps at the bottom of the table (everything under 0.55 is a small model), but above 25B the spread is mostly about the architecture, not just the parameter count.

**Large (over 50B):** Mistral-5-Nano-MXFP4-Basalt leads this class at 0.8280, with Hy4-Flash-NVFP4-Quench6K (0.8199) and its Quench6K sibling (0.8103) right behind. The 125B Flash-Next family clusters at 0.747 to 0.751, except Swift-1.5, a fine-tune of the same base, which jumps to 0.7961. That gap is the most interesting number in this class: same weights lineage, same GPU, a fine-tune worth five points of Overall. That is the same direction I found in my [Swift1.5 comparison blog post](/blog/swift1.5_nvidia_nvfp4_comparison/), but notably more dramatic.

**Medium (15 to 50B):** The class with the most surprises. Muse-Glimmer-1.5 takes the first and third spots (BF16 0.8286, NVFP4-Basalt 0.8174), Gemma4-31B-it-QAT-UD-Q4_K_XL is second at 0.8218, and Inkling-2-Mini at 26.4B is the class's long-context specialist (more on that below). The 27B Qwen3.8 trio sits in a dead heat at 0.732 to 0.734 regardless of quantization.

**Small (15B and under):** MiniCPM5-15B-A2.5B is the "biggest" of the small and leads the class at 0.7329, with Gemma4-12B-Q4 second at 0.7027. Below them the class falls off a cliff. Nanbeige4.2-3B-Q8 at 0.6538 is the best sub-10B model in the fleet, beating every 8B and 9B, and its Q4_K_M sibling is fourth at 0.6394. Then Gemma4-E4B at 0.6073, MiniCPM5-2B at 0.5989, and a long tail under 0.55. Gemma3-1B at 0.1806 is not really in the same league (much older), and it is missing AA-LCR entirely because its 32k context cannot fit the prompts.

Overall, for reference, is an equal-weight average of the benchmark columns shown. It is a convenience number for sorting, not a measurement. The benchmarks page recomputes it live as you check and uncheck columns, and I used all 12 for every ranking in this post.


## Standouts

**Muse-Glimmer-1.5** is star child of this rerun. A 30B model that leads the entire fleet at 0.8286, takes two of the top Medium spots, leads IFEval at 0.96, and finishes second on Word500 at 58/60. Both quants (BF16 and NVFP4-Basalt) land in the top five. The original glimmer was good but not like this. I did not expect a 30B to sit above every 125B and 320B model I own, but there it is. I'll DEFINITELY need to confirm this with some in-harness benchmarks. Hopefully it isn't a repeat of Gemma4-31b's good benchmark numbers that do not represent its real behavior.

**Mistral-5-Nano-MXFP4-Basalt** is the Large class winner and the best single-benchmark performer in the suite. It leads GPQA-Diamond (0.8990), AIME 2026 (0.9333), and MBPP+ (0.9921). The Quench6K engine version is nearly as good overall (0.8103) and is oddly dramatically more efficient on Word500. The one soft spot is SimpleQA, where both Mistral builds score under 0.07. Knowledge and math, NICE. Factual recall, apparently not.

**Inkling-2-Mini** splits in two. It ties for the Arena-Hard lead at 0.9976 and leads AA-LCR outright at 0.86, the best long-context score in the collection by two points. Then it scores 0.04 on SimpleQA, which is in the bottom quarter. If you need a model that argues well and digs through long documents, this is your model. If you need it to remember a fact look elsewhere.

**Hy4-Flash-NVFP4-Quench6K** leads AIME 2025 at 0.9333, is second on GPQA-Diamond (0.8788), 14th on Arena-Hard (0.9793), and went 30/30 on Word500 NoVision. That perfect Word500 score is genuine (raw-verified), but it is also the easy version of the test: text descriptions instead of screenshots. A vision run is still planned. Take the perfect score with that caveat attached.

**Gemma4-31B-it-QAT-UD-Q4_K_XL** leads BFCL-v4 at 0.89 and is second on LiveCodeBench v6 at 0.98. The QAT build at Q4_K_XL beats its own Q8 sibling on Overall (0.8218 to 0.8153), which is not the direction I would have bet on, but at this point I'm not surprised. The Gemma4 family remains a favorite for general chat, but its benchmarks do not indicate its actual in-harness capabilities. Despite its amazing BFCL score it is unreasonbaly lazy with tool calls.

**Swift-1.5** is the fine-tune result I keep coming back to. The base Flash-Next models land at 0.747 to 0.751. Swift-1.5, fine-tuned from the same base, lands at 0.7961, ties for the HumanEval+ lead, and ties for second on AA-LCR (0.84). Swift-1.5's training is really cooking. It was worth more than doubling the model size would have been. (The Flash-Next models themselves are already 125B, so that comparison is a bit unfair. Still, a five-point jump from fine-tuning alone is a lot.)

**Nanbeige4.2-3B-Q8** wins the sub-10B bracket outright, and it is not close. This aligns with it being my victor in the [small model tournament](/blog/small_llm_quant_finale/#conclusion). A 3B model at 0.6538, ahead of the 9B Qwen3.8-9B-Distill (0.5487) and the 8B LFM2.5-8B (0.4927), and only the 12B and 15B models in the Small class beat it. It also scored 15/30 on Word500, one of only three small models to break 0.4 there. If you are fitting a model on a small card, this is the one to look at first (do consider the looping nature though. It can be slow and the KV takes up a lot of space).

**Qwen3.5-122B-A10B-Q4_K_M** is the similar to Inkling. It leads SimpleQA by a wide margin (0.3240, next best 0.2720) and is second on BFCL (0.8867), but scores 0.2333 and 0.20 on the AIME sets. A model that knows a lot and cannot do math. It has honestly aged quite well though.

## Quantization barely matters (mostly)

I ran the same base model in multiple quants often enough to answer the question I've always asked: [does the quant cost me anything](/blog/qwen36-quant-shootout)

| Base model | Quants, Overall |
|---|---|
| Qwen3.8-27B | FP8 0.7323 · Q8 0.7318 · NVFP4 0.7336 |
| Qwen4-35B | NVFP4 0.7584 · Quench6K 0.7591 |
| Gemma4-26B | BF16 0.7612 · NVFP4 0.7509 |
| Muse-Glimmer-1.5 | BF16 0.8286 · NVFP4-Basalt 0.8174 |
| Gemma4-31B | Q8 0.8153 · QAT Q4_K_XL 0.8218 |
| Nanbeige4.2-3B | Q8 0.6538 · Q4_K_M 0.6394 |

The 27B Qwen3.8 trio is within 0.002 of each other. The Qwen4 pair is within 0.001. Even the worst case here, Nanbeige at 3B, is a 0.014 gap. On the traditional benchmarks, quantization is a rounding error. Pick the one that fits your card and chill.

Word500 tells a different story, because Word500 punishes reasoning style, and quants change reasoning style. Qwen3.8-27B scores 0.8333 at Q8, 0.70 at FP8, and 0.6167 at NVFP4 on the same 60 boards. Gemma4-26B goes the other way: NVFP4 0.50, BF16 0.3667. This highlights how traditional benchmarks can miss where real world reasoning can fail. Creative benchmarking and in-harness tests are critical for comparison.


## Word500: the thinking test

[Word500](/blog/word500_benchmark/) is six boards of a five-letter guessing game. The model gets a screenshot (or a text description, for NoVision runs), guesses, and gets told how many letters are right and in the right place, right but misplaced, or wrong. The traditional benchmarks measure what a model knows. Word500 measures whether it can hold a constraint in its head and not repeat itself for thirty thousand tokens.

The chart below plots every model's Word500 accuracy against its average completion tokens. Top left is the corner you want: right answers, few tokens.

{{< chart type="scatter" height="440" >}}
{
  "datasets": [
    {
      "label": "Word500: accuracy vs avg completion tokens",
      "data": [{"x": 7411, "y": 0.4667, "label": "Gemma4-31B-Q8: 28/60 (0.467) \u00b7 7,411 avg tokens"}, {"x": 19171, "y": 0.6167, "label": "Qwen3.8-27B-NVFP4: 37/60 (0.617) \u00b7 19,171 avg tokens"}, {"x": 17067, "y": 0.9333, "label": "Qwen3.8-Flash-Next-NVFP4: 56/60 (0.933) \u00b7 17,067 avg tokens"}, {"x": 13304, "y": 0.5, "label": "Gemma4-26B-NVFP4: 30/60 (0.500) \u00b7 13,304 avg tokens"}, {"x": 21779, "y": 0.7667, "label": "Inkling-2-Mini-NVFP4: 46/60 (0.767) \u00b7 21,779 avg tokens"}, {"x": 13872, "y": 0.1833, "label": "Gemma4-12B-Q4: 11/60 (0.183) \u00b7 13,872 avg tokens"}, {"x": 30429, "y": 0.5, "label": "Nanbeige4.2-3B-Q8: 15/30 (0.500) \u00b7 30,429 avg tokens"}, {"x": 24968, "y": 0.4667, "label": "Spark-X2.6-4B-Q8: 14/30 (0.467) \u00b7 24,968 avg tokens"}, {"x": 16149, "y": 0.8833, "label": "Qwen3.8-Flash-Next-UD-Q4_K_XL: 53/60 (0.883) \u00b7 16,149 avg tokens"}, {"x": 23460, "y": 0.4333, "label": "Qwen3.5-122B-A10B-Q4_K_M: 26/60 (0.433) \u00b7 23,460 avg tokens"}, {"x": 11882, "y": 0.8, "label": "Swift-1.5-Qwen3.8-Flash-Next-NVFP4: 48/60 (0.800) \u00b7 11,882 avg tokens"}, {"x": 18241, "y": 0.9167, "label": "GLM-5.3-Flash-Maya-M: 55/60 (0.917) \u00b7 18,241 avg tokens"}, {"x": 19393, "y": 0.3, "label": "Qwen3.6-27B-Q8_0: 18/60 (0.300) \u00b7 19,393 avg tokens"}, {"x": 18162, "y": 0.25, "label": "Qwen3.6-27B-INT4: 15/60 (0.250) \u00b7 18,162 avg tokens"}, {"x": 14048, "y": 0.5833, "label": "Muse-Glimmer-30B-UD-Q8_K_XL: 35/60 (0.583) \u00b7 14,048 avg tokens"}, {"x": 13335, "y": 0.3667, "label": "Gemma4-26B-BF16: 22/60 (0.367) \u00b7 13,335 avg tokens"}, {"x": 14811, "y": 0.7, "label": "Qwen3.8-27B-FP8: 42/60 (0.700) \u00b7 14,811 avg tokens"}, {"x": 19995, "y": 0.05, "label": "Qwen3.8-9B-Distill: 3/60 (0.050) \u00b7 19,995 avg tokens"}, {"x": 49570, "y": 0.2667, "label": "Spark-X2.5-4B: 8/30 (0.267) \u00b7 49,570 avg tokens"}, {"x": 44724, "y": 0.0, "label": "Spark-X2.5-1.7B: 0/30 (0.000) \u00b7 44,724 avg tokens"}, {"x": 6616, "y": 0.0, "label": "Gemma4-E4B-it-Q4_0: 0/60 (0.000) \u00b7 6,616 avg tokens"}, {"x": 3904, "y": 0.0, "label": "Gemma4-E2B-it-Q4_0: 0/60 (0.000) \u00b7 3,904 avg tokens"}, {"x": 49989, "y": 0.0, "label": "LFM2.5-2.6B: 0/30 (0.000) \u00b7 49,989 avg tokens"}, {"x": 32449, "y": 0.0, "label": "LFM2.5-8B-A1B: 0/30 (0.000) \u00b7 32,449 avg tokens"}, {"x": 32192, "y": 0.0, "label": "Ling-3.0-tiny: 0/30 (0.000) \u00b7 32,192 avg tokens"}, {"x": 12277, "y": 0.9667, "label": "Muse-Glimmer-1.5-BF16: 58/60 (0.967) \u00b7 12,277 avg tokens"}, {"x": 21209, "y": 0.0, "label": "Ling-3.0-tiny-Q4_K_M: 0/30 (0.000) \u00b7 21,209 avg tokens"}, {"x": 19978, "y": 0.0, "label": "MiniCPM5-2B: 0/30 (0.000) \u00b7 19,978 avg tokens"}, {"x": 14683, "y": 0.8333, "label": "Qwen3.8-27B-Q8: 50/60 (0.833) \u00b7 14,683 avg tokens"}, {"x": 28397, "y": 0.5167, "label": "Qwen3.6-35B-A3B-UD-Q6_K_XL: 31/60 (0.517) \u00b7 28,397 avg tokens"}, {"x": 7945, "y": 0.55, "label": "Gemma4-31B-it-QAT-UD-Q4_K_XL: 33/60 (0.550) \u00b7 7,945 avg tokens"}, {"x": 12819, "y": 0.7667, "label": "Qwen4-35B-NVFP4-Quench6K: 46/60 (0.767) \u00b7 12,819 avg tokens"}, {"x": 13224, "y": 0.8, "label": "Qwen4-35B-NVFP4: 48/60 (0.800) \u00b7 13,224 avg tokens"}, {"x": 24216, "y": 0.3333, "label": "MiniCPM5-15B-A2.5B: 10/30 (0.333) \u00b7 24,216 avg tokens"}, {"x": 4, "y": 0.0, "label": "Gemma3-1B-Q4_0: 0/30 (0.000) \u00b7 4 avg tokens"}, {"x": 7716, "y": 0.7667, "label": "Mistral-5-Nano-MXFP4-Quench6K: 46/60 (0.767) \u00b7 7,716 avg tokens"}, {"x": 8864, "y": 1.0, "label": "Hy4-Flash-NVFP4-Quench6K: 30/30 (1.000) \u00b7 8,864 avg tokens"}, {"x": 7981, "y": 0.6833, "label": "Mistral-5-Nano-MXFP4-Basalt: 41/60 (0.683) \u00b7 7,981 avg tokens"}, {"x": 12325, "y": 0.95, "label": "Muse-Glimmer-1.5-NVFP4-Basalt: 57/60 (0.950) \u00b7 12,325 avg tokens"}, {"x": 27249, "y": 0.5, "label": "Nanbeige4.2-3B-Q4_K_M: 15/30 (0.500) \u00b7 27,249 avg tokens"}, {"x": 17694, "y": 0.7833, "label": "Qwen3.8-Flash-Next-NVFP4-Quench6K: 47/60 (0.783) \u00b7 17,694 avg tokens"}],
      "pointRadius": 5,
      "pointBackgroundColor": ["rgba(124,92,252,0.65)", "rgba(124,92,252,0.65)", "rgba(255,107,156,0.65)", "rgba(124,92,252,0.65)", "rgba(124,92,252,0.65)", "rgba(92,214,224,0.65)", "rgba(92,214,224,0.65)", "rgba(92,214,224,0.65)", "rgba(255,107,156,0.65)", "rgba(255,107,156,0.65)", "rgba(255,107,156,0.65)", "rgba(255,107,156,0.65)", "rgba(124,92,252,0.65)", "rgba(124,92,252,0.65)", "rgba(124,92,252,0.65)", "rgba(124,92,252,0.65)", "rgba(124,92,252,0.65)", "rgba(92,214,224,0.65)", "rgba(92,214,224,0.65)", "rgba(92,214,224,0.65)", "rgba(92,214,224,0.65)", "rgba(92,214,224,0.65)", "rgba(92,214,224,0.65)", "rgba(92,214,224,0.65)", "rgba(92,214,224,0.65)", "rgba(124,92,252,0.65)", "rgba(92,214,224,0.65)", "rgba(92,214,224,0.65)", "rgba(124,92,252,0.65)", "rgba(124,92,252,0.65)", "rgba(124,92,252,0.65)", "rgba(124,92,252,0.65)", "rgba(124,92,252,0.65)", "rgba(92,214,224,0.65)", "rgba(92,214,224,0.65)", "rgba(255,107,156,0.65)", "rgba(255,107,156,0.65)", "rgba(255,107,156,0.65)", "rgba(124,92,252,0.65)", "rgba(92,214,224,0.65)", "rgba(255,107,156,0.65)"],
      "pointBorderColor": ["rgba(124,92,252,1)", "rgba(124,92,252,1)", "rgba(255,107,156,1)", "rgba(124,92,252,1)", "rgba(124,92,252,1)", "rgba(92,214,224,1)", "rgba(92,214,224,1)", "rgba(92,214,224,1)", "rgba(255,107,156,1)", "rgba(255,107,156,1)", "rgba(255,107,156,1)", "rgba(255,107,156,1)", "rgba(124,92,252,1)", "rgba(124,92,252,1)", "rgba(124,92,252,1)", "rgba(124,92,252,1)", "rgba(124,92,252,1)", "rgba(92,214,224,1)", "rgba(92,214,224,1)", "rgba(92,214,224,1)", "rgba(92,214,224,1)", "rgba(92,214,224,1)", "rgba(92,214,224,1)", "rgba(92,214,224,1)", "rgba(92,214,224,1)", "rgba(124,92,252,1)", "rgba(92,214,224,1)", "rgba(92,214,224,1)", "rgba(124,92,252,1)", "rgba(124,92,252,1)", "rgba(124,92,252,1)", "rgba(124,92,252,1)", "rgba(124,92,252,1)", "rgba(92,214,224,1)", "rgba(92,214,224,1)", "rgba(255,107,156,1)", "rgba(255,107,156,1)", "rgba(255,107,156,1)", "rgba(124,92,252,1)", "rgba(92,214,224,1)", "rgba(255,107,156,1)"]
    }
  ],
  "title": {"display": true, "text": "Word500 accuracy vs average completion tokens (41 models)", "font": {"size": 13, "weight": 600}, "padding": {"top": 2, "bottom": 10}},
  "legend": {"display": false},
  "scales": {
    "y": {"min": 0, "max": 1.05, "ticks": {"color": "#9898a8"}, "grid": {"color": "rgba(42,42,58,0.5)"}, "title": {"display": true, "text": "Word500 accuracy", "color": "#9898a8"}},
    "x": {"min": 0, "max": 52000, "ticks": {"color": "#9898a8"}, "grid": {"color": "rgba(42,42,58,0.5)"}, "title": {"display": true, "text": "Average completion tokens per sample", "color": "#9898a8"}}
  }
}
{{< /chart >}}

Three things stand out:

- **Mistral-5-Nano-MXFP4-Quench6K is the efficiency pick.** 46/60 at 7,716 average tokens, the lowest token count of any model above 0.75. Flash-Next NVFP4 gets 56/60 but burns 17,067 tokens per sample to do it. Both are 95B and 125B models. The Quench6K build just thinks less and gets more right.
- **Hy4 sits alone at the top** with 30/30 and 8,864 tokens, with the NoVision caveat from above. Muse-Glimmer-1.5-BF16 (58/60, 12,277 tokens) is the best vision-capable result.
- **The bottom row is real.** Nine models scored exactly 0, verified from raw output with zero errors. Two different ways to fail: Gemma4-E2B quit fast (3,904 tokens per sample, just wrong), while LFM2.5-2.6B burned 49,989 tokens per sample with 12 truncations and still got nothing. Gemma3-1B averaged 3.8 tokens per sample. It answered immediately, every time, and was wrong every time. A model that gives up instantly is at least cheap.

Doom-loop aborts are worth watching in general. Gemma4-12B, Qwen3.6-27B-INT4, and Qwen3.8-9B-Distill each looped 41 times across their runs. The benchmarks page shows the loop and truncation counts next to every Word500 score, because a 0.25 with 41 loops is a different failure than a 0.25 with clean reasoning.

## Oddities and traps

**Arena-Hard is saturated.** Inkling-2-Mini and GLM-5.3-Flash both score 0.9976, and Mistral-5-Nano-MXFP4-Basalt is at 0.9926. The top of this benchmark cannot rank the top of the fleet anymore. It still separates the middle and bottom from the top, which is something, but if two models both clear 0.99 here, the benchmark has nothing more to say about them.

**SimpleQA is everyone's weakest bench.** The top score in the fleet is 0.3240. The top eight models by Overall all have SimpleQA as their lowest benchmark. This is a 250-question sample of a much larger set, and low absolute scores are expected. Read it as a ranking among models, not a measure of knowledge in any absolute sense. Qwen3.5-122B leads it and still only gets a third of the answers right.

**AIME 2026 versus 2025 is mostly noise at this sample size.** Thirty problems means one problem is 3.3 points. Most models are flat or slightly down. Swift-1.5 is the big mover up (+0.10, from 0.6333 to 0.7333), while Qwen3.6-35B and Qwen3.8-9B-Distill both dropped 0.1333. With 30 problems, a swing of two or three questions is not a trend.

**AA-LCR is a latency massacre.** Nanbeige4.2-3B-Q4_K_M averaged 1,356 seconds per sample, about 22 minutes. Gemma4-31B-it-QAT averaged 985. Muse-Glimmer-1.5-BF16 averaged 530. The 128k-token prompts are the main cost, and the smaller models pay it most dearly. The accuracy numbers are worth reading, but latency is just big.

**A good traditional score does not guarantee Word500.** Qwen3.8-9B-Distill posts a respectable 0.5487 Overall and then scores 3/60 on Word500. Gemma4-31B-Q8 is 6th overall at 0.8153 and manages 28/60 while using only 7,411 tokens per sample, which is efficient in the worst way: it decides quickly and decides wrong. Word500 is measuring something the other twelve do not, and the correlation is weaker than I expected.


## Caveats

- **Serving parameters are tuned per model by design.** Temperature, context, batch size, and tool parser vary. The suite does not pin them, because a batch size that is fine for a 3B model will kill a 320B one. Scores are comparable and latencies are a hint rather than an actual test.
- **Overall is an average, not a measurement.** It is the equal-weight mean of the benchmark columns shown. Check fewer columns and the ranking changes. The benchmarks page recomputes it live.
- **Gemma3-1B BFCL:** one of 300 samples errored with context overflow (32,793 tokens against a 32,768 context) and counts as incorrect. Impact is at most 0.3 points.
- **Parameter counts exclude engram tables.** Hy4-Flash is listed at 157B, not 220B. Same convention I use everywhere else on this site.

## Conclusion

{{< verdict >}}
<p class="verdict-lead">Conclusion</p>
If I had to pick one model to leave running on this card all day, it would be Muse-Glimmer-1.5. It leads the fleet, it leads Word500 among vision models, and it does it at 30B. Mistral-5-Nano is the pick if knowledge and math are the priority, and I'd lean toward running it in Quench6K if tokens per answer matter. For a small card, Nanbeige4.2-3B-Q8 is still the one that feels like a complete model rather than a demo, and MiniCPM5-15B-A2.5B leads the Small class if 15B fits.

The bigger lesson from rerunning everything is that a lot of what I thought I knew from piecemeal runs survived, and some of it did not. Quants matter less than I already knew. Fine-tuning matters more than I expected. A few models turned out to surprise me, and a few I trusted turned out to be exactly as good as their size suggested and no better.

The full results, with per-benchmark latencies, Word500 failure flags, and the ability to compare up to four models head to head, are on the [benchmarks page](/benchmarks/). Uncheck the benchmarks you do not care about and watch the Overall change. That is the part of this rerun I am most happy with: the numbers are finally all from the same two weeks.
{{< /verdict >}}

