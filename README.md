# 🧪💻 Chemputing

**Why choose between Chemistry and Computing when you can have both?**

Too often, students are asked to pick a side: the lab coat or the laptop, test tubes or code. But the world doesn't work in separate boxes. The phone in your pocket is a mini periodic table running billions of lines of code. New medicines are designed with AI, batteries are traced with blockchains, and tomorrow's fertilisers may be discovered on quantum computers. **You don't need to choose chemistry *or* computing. Chemputing gives you the best of both worlds**, so you can understand the stuff your world is made of, the code that runs it, and how to use both to make life better, safer and kinder for everyone.

👉 **Start exploring:** https://gisc.github.io/chemputing/

![Children and Cheo the lion cub climbing the Chemputing learning ladder](assets/img/hero.webp)

## What is it?

A free, playful K-12 learning ladder that stands on two big pillars, **Chemistry** and **Computing**. Computing covers computational thinking, coding and data, plus emerging technologies such as AI, robotics and physical intelligence, blockchain and quantum computing (a growing, non-exhaustive list). It's built for appreciation, curiosity and lifelong learning, not for high-stakes exams.

| Stage | Who | Theme |
|---|---|---|
| 1 · Little Explorers | Grades 1–3 · Primary 1–3 | Notice, sort, follow steps and play safe at home |
| 2 · Young Investigators | Grades 4–6 · Primary 4–6 | Test, measure, code with conditions, ask "what if?" |
| 3 · Makers & Modellers | Grades 7–8 · Secondary 1–2 | Build models of atoms and code, find patterns in data |
| 4 · Analysts & Problem Solvers | Grades 9–10 · Secondary 3–4/5 | Simulate, analyse and train models for real problems |
| 5 · Innovators & Changemakers | Grades 11–12 · JC · Polytechnic · ITE | Design responsible solutions with chemistry and emerging computing technologies |

Four **spiral strands** return at every stage, deeper each time: *Matter & Data*, *Change & Code*, *Patterns & Predictions*, and *Trust & Tomorrow*. Each module links to the same strand at the other stages, so learners can look back or climb ahead.

Every module has:
- 🏠 a big question from daily life (ice pops, swimming pools, haze, phone batteries…)
- 🎮 an interactive activity (sorting, robot coding, cabbage pH lab, decision trees, molecule builder, code labs, blockchain mining, particle simulation, AI training, a lab robot that titrates, qubits & BB84, green-chemistry optimiser, AI molecule design, quantum chemistry)
- 🛠️ a hands-on "learn by doing" try-it
- 🧩 real-life "think it through" challenges that turn exam-style ideas into authentic problems
- 🌏 real-world and industry links, plus careers
- 💗 a "Do good, stay safe" card: benefit, risk, safeguard (learning with **HEART**: Honesty, Empathy, Accountability, Respect, Thoughtful stewardship)
- 💡 random **"Do you know?"** facts that marry chemistry and computing, each with its own illustration, plus "Tell me another!"
- 🔊 a "Read to me" button, so younger learners and new readers can listen
- 🌗 a living sky: the page light shifts gradually from dawn to noon to dusk to night with the visitor's device clock, with a sun/moon dial to preview any hour

Learners track their own progress, badges and reflections on the **My Journey** page. Everything is stored only in their browser, with backup/restore and a printable portfolio.

## For educators

See the [research & design page](https://gisc.github.io/chemputing/educators.html) for the curriculum scan (CSTA, AI4K12, UNESCO AI competencies, Singapore MOE, England, NGSS, RSC, quantum-informatics research), progression tables, pedagogy, assessment rubric and an implementation roadmap.

## Tech

Plain HTML, CSS and JavaScript, no build step. Hosted on GitHub Pages. Responsive for laptops, tablets and phones. Anonymous page-view analytics with [GoatCounter](https://chemputing.goatcounter.com) (no cookies). Illustrations made with Canva, starring Cheo, our curious lion-cub mascot who loves chemistry and computing equally.

Run locally: `python3 -m http.server` in this folder, then open http://localhost:8000.

```
index.html        home: ladder, spiral map, values, Do you know?
stage.html?s=1-5  stage pages with 4 modules each
journey.html      learner progress (localStorage)
educators.html    research, design and roadmap
assets/js/data.js       stages and modules content
assets/js/engines.js    interactive activity engines
assets/js/transfer.js   real-life challenge questions
assets/js/facts.js      Do you know? facts
```
