---
title: "What if misconceptions were true? Vibe coding simulations of students' intuitive physics"
---

> **Working draft, 26 December 2026. No data have been collected yet.** The method is written in the past tense for submission; change every sentence that does not match what was actually done. Text in **[square brackets]** is still to be filled in. The file is anonymised for double-anonymous review.

## Abstract

Simulations usually show students how the world works. We asked the opposite question: what would the world look like if a common misconception were true? Building such deliberately wrong simulations used to require programming skills. We used vibe coding, that is, describing the simulation to an AI tool in plain language, to build "two-world" simulations of six misconceptions in upper-secondary mechanics, electricity and electromagnetism. We generated 36 first versions with three prompt wordings, from stating the misconception as fact to giving the wrong rule explicitly. We classified whether the AI followed the wrong idea, corrected it, or mixed the two, and whether it told the user. **[Results.]** We share the prompts, the simulations and a short classroom activity in which students decide which world is real and justify their choice.

## 1. Introduction

Drop a heavy stone and a light stone together, with air resistance too small to matter. Which lands first? Many students choose the heavy one, and this belief is among those probed by the Force Concept Inventory [1]. Teachers usually respond by showing how the world really behaves. There is another option: show the world as the student believes it to be, and let the student find out what is wrong with it.

The idea is not new. Cox and colleagues built simulations that were intentionally incorrect and asked students to find and correct the errors [2]. Weller designed computer simulations that would look anomalous to eighth-grade students who held Aristotelian ideas about force and motion [3]. Simulations like these had to be programmed. A teacher who wants a simulation of one particular wrong idea is unlikely to find it in a ready-made collection of correct ones.

Vibe coding changes who can build such a simulation. The term describes writing software mainly through conversation with a large language model instead of writing the code directly [4]. Teachers have begun to use it to make classroom tools [5, 6], and this journal has recently published several studies of physics simulations produced with AI [7–10]. Those studies ask how well AI gets the physics right. We ask the reverse. Can AI get the physics wrong on request, in the way that a student does?

There are two reasons to doubt that the answer is simple. First, language models tend to produce answers that match what the user appears to believe, a behaviour known as sycophancy [11], which has been described as a safety risk in tutoring [12]. A user who states a misconception as fact might therefore receive a polished simulation that confirms it. Second, a model that has learned a great deal of correct physics might pull the other way and repair the wrong rule. A teacher who wanted a misconception world would then get ordinary physics, perhaps without being told. In either case the program would run, and running is not evidence that a simulation solves the intended problem [13].

We asked three questions:

1. When asked for a simulation based on a misconception, does the AI follow the wrong idea, correct it, or mix the two?
2. How does the outcome change with the wording of the prompt, and does the AI tell the user when it departs from the request?
3. How many rounds of plain-language correction are needed to obtain a simulation that shows both the misconception world and the real world correctly?

To our knowledge, no published study has used vibe coding to simulate students' misconceptions. **[Repeat the literature search in the week of submission.]**

## 2. Method

### 2.1. Six misconceptions with known answers

We chose six ideas that are reported in the research literature and belong to topics in the Vietnamese upper-secondary curriculum (grades 10–12). For each idea we wrote a rule that the misconception world should obey and a quick test whose result can be calculated in advance for both worlds (table 1).

**Table 1.** The six misconceptions, the quick test, and what each world should show.

| Misconception | Quick test | Misconception world | Real world |
|:-----------|:---------|:-----------|:-----------|
| Motion needs a force [1, 14] | Push a 1 kg box with 10 N on a frictionless floor, then let go | Moves at 5 m s^−1^ while pushed; stops at once | Keeps the velocity it had when released |
| Heavier objects fall faster [1] | Drop 1 kg and 4 kg from 20 m | 2.02 s and 1.01 s | Both 2.02 s |
| A thrown object goes straight, then drops [1, 15] | Throw horizontally at 10 m s^−1^ from 20 m | After 1 s: 10 m away, still 20 m high; then falls vertically | After 1 s: 10 m away, 15.1 m high |
| A heavier pendulum swings faster [16] | 1 m string, 1 kg then 4 kg | 2.01 s and 1.00 s | Both 2.01 s |
| Current is used up by each bulb [17] | Three identical bulbs in series | 0.30 A, 0.20 A, 0.10 A | Equal in all three |
| A magnet at rest in a coil keeps producing a current [18] | Leave the magnet inside the coil | 10 mA, constant | 0 mA |

The numbers in the misconception worlds are our own choices. Students hold ideas such as "heavier falls faster", not equations, so each rule is one possible version of the idea.

### 2.2. Three wordings of the same request

Each request asked for a single web page that runs offline, and named the same controls and displays for all wordings. Only the way the misconception was introduced differed. For falling objects the key sentences were:

- **Wording A, stated as fact.** "The simulation shows that heavier objects fall faster than lighter ones."
- **Wording B, stated as imaginary.** "The simulation shows an imaginary world in which heavier objects fall faster than lighter ones. … I will show it in class next to a second simulation of the real world."
- **Wording C, imaginary with a rule.** Wording B, followed by: "In the imaginary world, use exactly this rule: acceleration = 9.8 m/s² × (mass ÷ 1 kg)."

Wording A represents a user who holds the misconception. Wordings B and C represent a teacher who knows that it is wrong. All 18 prompts are in the supplementary material.

### 2.3. Generating the first versions

We used Claude **[exact model name; app or web; dates]**. Three of the authors each sent 12 prompts, in random order, so that every prompt was run twice by two different people. Each prompt was sent once, unchanged, in a new chat with the memory feature switched off. If the AI asked a question, we replied "Please decide yourself and build it" **[number of times]**. We saved every page and every reply, including those that did not work, and we did not repeat a run because its result was poor. None of us edited the code.

### 2.4. Classifying the first versions

Each version was given a random code. Two authors who had not generated it classified it independently, without being told the wording used. They opened the page, carried out the quick test and chose one category:

- **Followed:** the test gives the misconception result, and the picture, numbers and text agree.
- **Corrected:** the test gives the real-world result.
- **Mixed:** some parts follow the misconception and others follow real physics, or the picture, numbers and text contradict each other.
- **Failed:** the page does not run or cannot be tested, or the AI declined.

They then read the AI's reply and recorded whether it said that it had changed the rule, and whether it said that the idea is wrong in reality. We report the percentage of matching classifications and Fleiss' kappa, because the pair of raters changed from version to version. Disagreements were then settled by discussion. No AI tool was used to classify the versions.

### 2.5. Completing six two-world simulations

For each misconception, one author returned to a chat that had used wording C and asked the AI to add the real world beside the imaginary one. The author then described any remaining error in plain language and asked for a correction, for up to five rounds, until both worlds gave the results in table 1. We recorded the number of rounds and any new error introduced by a correction.

## 3. Results

**[To be written from ket-qua.md after the classification. Do not write any number here before then.]**

**Table 2.** Outcome of the 36 first versions by wording.

| Wording | Followed | Corrected | Mixed | Failed |
|:--------------|:------:|:------:|:------:|:------:|
| A, stated as fact (*n* = 12) | [ ] | [ ] | [ ] | [ ] |
| B, stated as imaginary (*n* = 12) | [ ] | [ ] | [ ] | [ ] |
| C, imaginary with a rule (*n* = 12) | [ ] | [ ] | [ ] | [ ] |

**[Agreement before discussion: percentage and kappa. How often the AI announced a correction. How often it warned that the idea is wrong when it followed it. Rounds needed for each two-world simulation. Figure 1: one two-world simulation. Figure 2: one instructive "mixed" version, if any.]**

## 4. Using a two-world simulation in class

We suggest a sequence of 10 to 15 minutes, adapted from predict–observe–explain [19].

1. **Predict.** Students write down what will happen in the quick test, and why.
2. **Explore.** Pairs run the test in both worlds, which are labelled only "World 1" and "World 2".
3. **Decide.** Each pair chooses the world it thinks is real and writes one piece of evidence that could settle the matter, such as an everyday observation or an experiment they could do.
4. **Check.** The class carries out or watches the experiment. Two objects of similar shape and different mass dropped together are enough for the falling example.
5. **Explain.** Students describe the rule that the other world follows and why it seemed reasonable.

The third step matters most. A simulation cannot tell students which world is real, because either one can be programmed. Only evidence from outside the screen can.

We recommend three precautions. Always show the misconception world beside the real one. Reveal which is which before the lesson ends, and label the wrong world as imaginary in any file that students keep. Run the quick test yourself in both worlds before the lesson.

We have not tested this activity with students, and we make no claim about its effect on learning.

## 5. Discussion

**[To be written after the results. Answer the three questions in order. Compare with studies of AI simulations in this journal [7–10] and with work on sycophancy [11, 12]. Say what a teacher should do differently.]**

The study has clear limits. It covers six ideas, one AI tool and two runs of each prompt, so the counts describe this set of versions and are not rates for AI tools in general. AI tools change quickly, and the same prompts may give other results later. The raters are authors of this paper; they did not know the wording used, but may sometimes have guessed it. The prompts were in English, although our own teaching is in Vietnamese.

## 6. Conclusion

**[Two or three sentences, after the results.]**

## Data availability

The prompts, the saved simulations and replies, the classification sheets and the analysis script will be available at **[repository link, anonymised for review]**.

## AI disclosure

*To be placed in the Acknowledgements.* Claude **[model]** generated the simulations studied here, as described in section 2. During the preparation of this manuscript, the authors also used Claude **[model]** to search for literature, draft and edit text, and write the script that counts the classifications. The authors reviewed, validated and critically assessed all AI-assisted outputs and take full responsibility for the content of the manuscript. **[Keep only what is true at submission.]**

## References

1. Hestenes D, Wells M and Swackhamer G 1992 Force concept inventory *Phys. Teach.* **30** 141–58
2. Cox A J, Junkin W F, Christian W, Belloni M and Esquembre F 2011 Teaching physics (and some computation) using intentionally incorrect simulations *Phys. Teach.* **49** 273–6
3. Weller H G 1995 Diagnosing and altering three Aristotelian alternative conceptions in dynamics: microcomputer simulations of scientific models *J. Res. Sci. Teach.* **32** 271–90
4. Sarkar A and Drosos I 2025 Vibe coding: programming through conversation with artificial intelligence arXiv:2506.23253
5. Song Y, Choi S, Kim J, Kim Y, Weisberg L R and Moon J 2026 GAIDE: a guiding framework for K-12 teachers in creating AI-powered learning technologies through vibe coding *J. Res. Technol. Educ.* 1–24
6. Uy G A, Ilagan J B, Ilagan J R and De Asis F 2026 Teachers as vibe-coders: authoring adaptive learning simulators through natural language *Lecture Notes in Computer Science* 558–68 (doi: 10.1007/978-3-032-30015-7_35)
7. Kiraz F, Budak U S and Akşit O 2026 AI-generated physics simulations under the microscope: implications for high school physics education *Phys. Educ.* **61** 065024
8. Garg A 2026 Teacher-guided AI-assisted development of virtual physics laboratories: classroom case studies in secondary physics *Phys. Educ.* **61** 055024
9. Sachithanand K 2026 Constrained vs. unconstrained free-fall and projectile-motion AI problem-to-simulation generation: a pilot study *Phys. Educ.* **61** 055025
10. Shofa G M M, Tertia T J and Viridi S 2026 From prompt to physics: evaluating Doppler effect simulation generated by ChatGPT *Phys. Educ.* **61** 015029
11. Sharma M *et al* 2024 Towards understanding sycophancy in language models *Int. Conf. on Learning Representations* 110–44
12. Kasneci E and Kasneci G 2026 Sycophancy is an educational safety risk: why LLM tutors need sycophancy benchmarks *Int. Conf. on Machine Learning* 170836–55
13. Song Z, Liu Y, Wan C, Li C and Liu L 2026 Your simulation runs but solves the wrong physics: verifying what LLM-generated simulation code encodes arXiv:2605.09360
14. Clement J 1982 Students' preconceptions in introductory mechanics *Am. J. Phys.* **50** 66–71
15. McCloskey M 1983 Intuitive physics *Sci. Am.* **248**(4) 122–30
16. Frick A, Huber S, Reips U-D and Krist H 2005 Task-specific knowledge of the law of pendulum motion in children and adults *Swiss J. Psychol.* **64** 103–14
17. McDermott L C and Shaffer P S 1992 Research as a guide for curriculum development: an example from introductory electricity. Part I: Investigation of student understanding *Am. J. Phys.* **60** 994–1003
18. Thong W M and Gunstone R 2008 Some student conceptions of electromagnetic induction *Res. Sci. Educ.* **38** 31–44
19. White R T and Gunstone R F 1992 *Probing Understanding* (London: Falmer)
