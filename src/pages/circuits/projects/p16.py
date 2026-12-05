# Project 16 · 🔀 Transistors & relays   (rendered by pages/circuits/page.py; order and theme: themes.py)
ID = 'p16'
NUM = '16'
TITLE = 'Two-LED flip-flop (no chip!)'
MENU = 'LED flip-flop'
# the top of the section: intro, demo controls and canvas (free HTML)
TOP = '''<p><span class="qtopic">Transistors only</span> Two LEDs that blink in turn, made from just <b>2 transistors, 2 capacitors and 4 resistors</b>. No chip at all: this is the circuit hidden inside the 555 and every blinker, built from loose parts so you can see how an <b>oscillator</b> works.</p>
  <div class="controls"><label class="slider">Capacitor C1 <select class="fsel" id="m16c1"><option value="1">1 µF</option><option value="10" selected>10 µF</option><option value="100">100 µF</option></select></label><label class="slider">Capacitor C2 <select class="fsel" id="m16c2"><option value="1">1 µF</option><option value="10" selected>10 µF</option><option value="100">100 µF</option></select></label></div>
  <canvas id="m16" width="800" height="300"></canvas>
  <p class="hint">Left: the circuit, with each capacitor's charge. Right: the voltage on each transistor's base. It dives below 0 V when the other transistor switches on, then climbs back up through 47 kΩ; at 0.6 V the transistor switches on and the LEDs swap. Try different C1 and C2. Want to see why it works? The <a class="navlink" href="#s16b">part-by-part section below</a> builds it one step at a time.</p>'''
# "You need" list
NEED = [
    '2 × BC547',
    '2 × 10 µF electrolytic capacitors',
    '2 × 47 kΩ, 2 × 470 Ω',
    '2 LEDs (one red, one green)',
    '9 V battery + clip, breadboard + jumpers',
]
# "How it works" paragraphs
HOW = [
    '''Two transistors, each one able to switch the other <b>off</b> for a moment. When Q1 turns on, its collector drops from ~9 V to ~0 V. The capacitor linking it to Q2's base passes that sudden drop on, and pushes Q2's base <b>below 0 V</b>: Q2 is slammed off.''',
    '''Then Q2's base slowly climbs back up as its 47 kΩ resistor refills the capacitor. When it reaches ~0.6 V, Q2 turns on, its collector drops, and the other capacitor slams <b>Q1</b> off. And so on, forever: a <b>see-saw</b> that tips itself.''',
    '''<b>Water analogy:</b> two buckets on a see-saw, each slowly filled by a thin pipe (the 47 kΩ). When one is full it tips the see-saw, which empties the other bucket. Time per side ≈ 0.7 × R × C = 0.7 × 47 kΩ × 10 µF ≈ <b>0.33 s</b>.''',
    '''This is exactly the job a 555 does (project 8), but built from loose parts. It's also the oldest oscillator in electronics: the "astable multivibrator" from 1917, then with vacuum tubes.''',
]
# optional extra HTML after "How it works"
EXTRA = '''<div id="s16b">
  <h3>🪜 Part by part: building the flip-flop one step at a time</h3>
  <p class="tldr">The whole trick uses two ideas. <b>1.</b> A transistor is a <b>valve</b>: a tiny current into its base lets a big current flow through its collector. <b>2.</b> A capacitor is a <b>stiff membrane</b>: if one side suddenly drops by 7 V, the other side drops by 7 V too, even below 0 V. Cross two transistors with two capacitors, and each one keeps switching the other off.</p>
  <p>Each step below is a real circuit you can build on the breadboard, adding parts as you go. The schematic shows the live voltage at each point and colours the wires by voltage: <b>grey = 0 V</b>, <span class="amber">red</span> = up to +9 V, and <b>blue = below 0 V</b> (watch the bases in steps 1 to 3). The chart on the right shows the last few seconds, newest on the right. Use slow motion to watch a switch happen.</p>
  <div class="controls" id="f16Steps"></div>
  <div class="controls">
    <button id="f16Btn" data-steps="0 1">👆 BUTTON (hold): feeds Q1's base</button>
    <span data-steps="3" class="hint">C1:</span><span id="f16C1" data-steps="3"></span>
    <span data-steps="3" class="hint">C2:</span><span id="f16C2" data-steps="3"></span>
    <span data-steps="3" class="hint">Both base resistors:</span><span id="f16R" data-steps="3"></span>
    <button id="f16Pow">🔌 Power off and on</button>
    <button id="f16Pause">⏸ Pause</button>
    <span class="hint">Speed:</span><span id="f16Spd"></span>
  </div>
  <canvas id="c16s" width="800" height="470"></canvas>

  <div class="box f16step" data-step="0">
    <h4>Step 0 · One transistor = a switch worked by a tiny current</h4>
    <p><b>Build</b> (only the left half of the final circuit):</p>
    <ol>
      <li><b>Q1</b> (BC547, flat side facing you: C B E) with its <b>emitter to ground</b>. <i>Why:</i> the current that the transistor lets through leaves by the emitter.</li>
      <li>From +9 V: a <b>470 Ω</b>, then the <b>red LED</b> (long leg up), to Q1's <b>collector</b>. <i>Why the 470 Ω:</i> it sets the LED current to about 14 mA, like in any LED circuit.</li>
      <li>From +9 V: a <b>push button</b>, then a <b>47 kΩ</b>, to Q1's <b>base</b>. <i>Why 47 kΩ:</i> the base only needs a trickle. Straight to 9 V, the base would take a huge current and burn.</li>
    </ol>
    <p><b>What happens:</b> press the button and LED 1 lights. Only about <b>0.18 mA</b> flows into the base, but it lets about <b>14 mA</b> through the LED: the transistor is a valve opened by a small current. Release it: no base current, the valve closes, LED off.</p>
    <p><b>Look at the base voltage:</b> it never goes above about <b>0.65 V</b>, whatever you do. The base-emitter junction is a diode: it holds its 0.65 V, and the 47 kΩ takes the remaining 8.35 V. Remember that 0.65 V: in the flip-flop, a transistor switches on <b>exactly when its base climbs back to 0.65 V</b>.</p>
    <p><b>Water analogy:</b> a big pipe (collector → emitter) with a valve, and a thin control pipe (the base). A trickle in the thin pipe holds the big valve wide open.</p>
  </div>
  <div class="box f16step" data-step="1">
    <h4>Step 1 · The capacitor kick: one transistor switches the other off</h4>
    <p><b>Build</b> (keep step 0 and add the right half):</p>
    <ol>
      <li><b>Q2</b> with its emitter to ground, the green LED and a <b>470 Ω</b> from +9 V to its collector, exactly like Q1.</li>
      <li>A <b>47 kΩ from +9 V to Q2's base</b>, with no button: Q2 is always fed, so <b>LED 2 is on</b>.</li>
      <li><b>C1</b> (10 µF): <b>+ leg on Q1's collector</b>, − leg on <b>Q2's base</b>.</li>
    </ol>
    <p><b>What happens:</b> at rest, LED 2 is on and Q1 is off. Q1's collector sits at about 7 V (9 V minus the LED's 1.9 V), Q2's base at 0.65 V, so C1 holds about <b>6.4 V</b>.</p>
    <p><b>Press the button:</b> Q1 switches on and its collector falls from ~7 V to ~0.1 V in a fraction of a millisecond. A capacitor can't change its voltage that fast: it keeps its 6.4 V. So its other leg, Q2's base, falls by the same 7 V: from +0.65 V to about <b>−6.3 V</b>. A base below 0.65 V means Q2 is <b>off</b>: LED 2 goes dark.</p>
    <p><b>Then it comes back by itself:</b> the 47 kΩ slowly refills C1 and Q2's base climbs (watch the blue turn grey on the schematic). After about <b>0.3 s</b> it reaches 0.65 V and Q2 switches back on, <b>even if you keep holding the button</b>. One press = one dark blink of a fixed length. This circuit has a name: a <b>monostable</b> (one-shot), the same job as the 555 in its "one-shot" mode.</p>
    <p><b>Release the button:</b> Q1's collector goes back up to ~7 V and refills C1 through LED 1 in a few milliseconds. Look closely: LED 1 gives a very short flash. On the chart, the "LED 1 current" lane shows a thin spike.</p>
    <p><b>Water analogy:</b> C1 is a rubber membrane between two pipes. Drop the pressure suddenly on one side and the other side is sucked below zero for a moment, until the thin pipe (47 kΩ) refills it.</p>
  </div>
  <div class="box f16step" data-step="2">
    <h4>Step 2 · Close the loop: the flip-flop</h4>
    <p><b>Build:</b></p>
    <ol>
      <li>Remove the button: Q1's 47 kΩ goes <b>straight to +9 V</b>, like Q2's.</li>
      <li>Add <b>C2</b> (10 µF): <b>+ leg on Q2's collector</b>, − leg on <b>Q1's base</b>. Now the two capacitors make an "X".</li>
    </ol>
    <p><b>What happens:</b> step 1 happens again and again, alternating sides:</p>
    <ol>
      <li>Q1 switches on → its collector drops → C1 kicks <b>Q2's base</b> down to −6 V → Q2 off, LED 2 dark, LED 1 lit.</li>
      <li>Q2's base climbs back through its 47 kΩ (≈ 0.3 s) → reaches 0.65 V → Q2 switches on.</li>
      <li>Q2's collector drops → C2 kicks <b>Q1's base</b> down to −6 V → Q1 off, LED 1 dark, LED 2 lit.</li>
      <li>Q1's base climbs back through its 47 kΩ → at 0.65 V Q1 switches on → back to 1.</li>
    </ol>
    <p>On the chart, each base draws a <b>saw tooth</b>: a sudden dive to −6 V, a slow climb, and a flat line at 0.65 V while that transistor is on. The two bases take turns.</p>
    <p><b>Why does a switch happen so fast?</b> It feeds itself. As Q2 starts to conduct, its collector starts to fall, which starts to push Q1's base down, which makes Q1 conduct less, which lets Q1's collector rise, which pushes more current into Q2's base… In a few microseconds one transistor is fully on and the other fully off. Try speed <b>1/200×</b> and pause just after a swap.</p>
    <p><b>Why does it start by itself?</b> Press 🔌: at power-on both transistors begin to switch on. The two halves are never perfectly equal (one transistor has a bit more gain, one capacitor is a bit bigger), so one wins within milliseconds and the see-saw starts.</p>
  </div>
  <div class="box f16step" data-step="3">
    <h4>Step 3 · Timing: what sets the speed</h4>
    <p><b>Build:</b> the circuit of step 2, with other values for C1, C2 and the two base resistors.</p>
    <p><b>The rule:</b> each side stays on for about <b>0.7 × R × C</b>. With 47 kΩ and 10 µF: 0.7 × 47 000 × 0.00001 ≈ <b>0.33 s</b> (a bit less here, about 0.29 s, because the LED makes the kick ~7 V instead of 9 V). One full blink (both sides) is twice that.</p>
    <p><b>Which capacitor sets which LED?</b> LED 1 stays lit while Q2 is held off, and Q2 is held off by <b>C1</b> (the capacitor on Q1's collector). So <b>C1 sets how long LED 1 stays on</b>, C2 sets LED 2. Try C1 = 100 µF and C2 = 1 µF: LED 1 stays on and LED 2 only flashes.</p>
    <p><b>The surprise:</b> LED 1 then stays on about <b>1.2 s</b>, not the 0.7 × 47 kΩ × 100 µF ≈ 3 s of the rule. During LED 2's short flash (0.03 s), Q1 is off and C1 must refill through LED 1 and its 470 Ω, which takes about 5 × 470 Ω × 100 µF ≈ 0.2 s. It doesn't have time, so the next kick is smaller (look at Q2's base on the chart: it only dives to about −1 V) and the base has less far to climb. The rule assumes each capacitor has time to refill: true as long as the two sides are not too different.</p>
    <p><b>Where does 0.7 come from?</b> After the kick, the base starts near −6 V and heads towards +9 V through R. It switches on at 0.65 V, a bit more than halfway. A capacitor charging through a resistor covers half the distance in 0.69 × R × C (that's ln 2). <a class="navlink" href="#cocap">Core ideas: the capacitor</a></p>
    <p><b>R or C to go slower?</b> Change C. The base resistor must stay small enough to switch the transistor fully on: it must deliver at least the LED current divided by the gain. Here 100 kΩ still works (just), but with 470 kΩ the transistors would only half-open: the LEDs glow dimly and the blinking becomes weak and unreliable. 22 kΩ is fine, just faster.</p>
  </div>

  <div class="box">
    <h4>❓ Questions you might have</h4>
    <details class="qa"><summary>How can a base be at −6 V when the battery only goes from 0 to 9 V?</summary>
      <p>Because a capacitor keeps the voltage <b>between its legs</b>, not the voltage of each leg. Just before the kick, C1 holds 6.4 V (collector at 7 V, base at 0.65 V). The collector suddenly drops to 0.1 V. The capacitor still holds about 6.4 V, so the base must be at 0.1 − 6.4 ≈ <b>−6.3 V</b>. It's like holding a 6 m pole by its top: lower your hand to the ground and the bottom end goes 6 m below ground (into a hole). The 47 kΩ then slowly brings it back up.</p>
    </details>
    <details class="qa"><summary>Is −6 V on the base safe for the BC547?</summary>
      <p>Just about. The datasheet allows <b>5 to 6 V reversed</b> between base and emitter. At 9 V the kick goes slightly beyond, and the junction starts to leak a little (like a zener diode). It doesn't damage the transistor at these tiny currents (0.2 mA), but it shortens the timing a bit. With a 12 V supply it matters more: add a <b>1N4148 in series with each base</b> (band towards the base) so the diode takes the reverse voltage.</p>
    </details>
    <details class="qa"><summary>Why 47 kΩ and not 4.7 kΩ or 470 kΩ?</summary>
      <p>Two limits. <b>Upper limit:</b> to light the LED fully, the base current × the gain must be more than the LED current. The BC547's gain is at least ~110, so the base needs at least 14 mA ÷ 110 ≈ 0.13 mA, which means R at most about 8.35 V ÷ 0.13 mA ≈ <b>65 kΩ</b>. 47 kΩ gives a safety margin. <b>Lower limit:</b> a smaller R makes the blinking faster, so you need a bigger C for the same speed. 47 kΩ with 10 µF gives a visible blink with common parts.</p>
    </details>
    <details class="qa"><summary>Which way do the electrolytic capacitors go, and why?</summary>
      <p>The <b>+ leg on the collector</b>. The collector side is almost always the higher one: up to 6.4 V more than the base. For a short moment just after a switch the capacitor sees about 0.5 V the wrong way, which electrolytics accept without trouble (below about 1 V).</p>
    </details>
    <details class="qa"><summary>Why does the LED of the OFF transistor flash briefly?</summary>
      <p>When a transistor turns off, its collector climbs back from 0.1 V to ~7 V. Its capacitor must be refilled, and the only way in is <b>through that LED and its 470 Ω</b>: about 10 mA at first, dropping to nothing in ~5 ms. It's too short to see at normal speed, but it's on the chart. It's also why the LED side must not be left out: without it (or a resistor), the collector couldn't refill the capacitor.</p>
    </details>
    <details class="qa"><summary>Could it get stuck with both LEDs on?</summary>
      <p>In theory yes: if both transistors were exactly equal and the power rose very slowly, both could stay on, each holding its own base at 0.65 V. In practice, parts are never equal and the battery connects instantly, so one side always wins. If you ever see both LEDs stuck on, disconnect and reconnect the battery.</p>
    </details>
    <details class="qa"><summary>Is this the same as a "flip-flop" in a computer?</summary>
      <p>A close cousin. This circuit is an <b>astable</b> (never stable: it keeps swapping). Replace both capacitors by resistors and it becomes <b>bistable</b>: it stays in either state until you push it, and remembers it. That's a memory bit, the ancestor of the D flip-flop in the CD4013 (project 26). With one capacitor and one resistor, you get step 1's <b>monostable</b>.</p>
    </details>
  </div>
</div>'''
# wiring hint (None = the standard one)
WIRING = '''Follow the steps in order and tick each one. Always wire with the power <b>disconnected</b>, and connect the battery <b>last</b>.'''
# numbered wiring steps (ticked by the reader)
STEPS = [
    '''Battery disconnected. Two <b>BC547</b> in the top half, flat side facing you (C B E): <b>Q1</b> in <b>c10–c12</b>, <b>Q2</b> in <b>c30–c32</b>. Emitters to the top − rail: jumpers <b>a12 → tn13</b> and <b>a32 → tn33</b>.''',
    '''The LEDs and their resistors. <b>470 Ω</b> from top + to <b>a7</b>, red LED from <b>b7</b> (long leg) to <b>b10</b> (short leg, Q1's collector). <b>470 Ω</b> from top + to <b>a27</b>, green LED from <b>b27</b> (long leg) to <b>b30</b> (Q2's collector).''',
    '''Base resistors, the "refill pipes": <b>47 kΩ</b> from top + to <b>a11</b> (Q1 base) and <b>47 kΩ</b> from top + to <b>a31</b> (Q2 base).''',
    '''Cross-link 1: <b>10 µF</b> with its <b>+ leg in e10</b> (Q1 collector) and − leg in <b>e14</b>. Jumper <b>d14 → d31</b> (Q2 base).''',
    '''Cross-link 2: <b>10 µF</b> with its <b>+ leg in e30</b> (Q2 collector) and − leg in <b>e26</b>. Jumper <b>d26 → d11</b> (Q1 base). The two capacitors make an "X" between the transistors.''',
    '''Connect the battery (red → top +, black → top −). The LEDs take turns, about 1.5 times per second.''',
]
# "Variants to try": (name, what to do)
VARIANTS = [
    ('Change both 10 µF to 100 µF', '10 × slower: about one swap every 3 seconds.'),
    ('Use 1 µF for one and 100 µF for the other', '''Uneven blinking: one LED flashes, the other stays on long. The time on each side depends on ITS capacitor.'''),
    ('Use 1 µF for both', '''~15 swaps per second: both LEDs seem on at the same time. That's persistence of vision, the trick behind multiplexed displays (project 12).'''),
    ('Replace an LED with a speaker + 100 nF capacitors', 'Much faster swaps (~150 Hz): you hear a buzzy tone.'),
]
# optional HTML at the very end (warnings)
AFTER = ''
