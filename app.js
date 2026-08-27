/* ============================================================
   Pstyled AI — app logic
   ============================================================ */
(function () {
  "use strict";

  /* ---------- theme ---------- */
  (function initTheme() {
    var root = document.documentElement;
    var toggle = document.querySelector("[data-theme-toggle]");
    var dark = matchMedia("(prefers-color-scheme:dark)").matches;
    var current = dark ? "dark" : "light";
    root.setAttribute("data-theme", current);
    function paintIcon() {
      toggle.innerHTML =
        current === "dark"
          ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>'
          : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
      toggle.setAttribute("aria-label", "Switch to " + (current === "dark" ? "light" : "dark") + " mode");
    }
    paintIcon();
    toggle.addEventListener("click", function () {
      current = current === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", current);
      paintIcon();
    });
  })();

  /* ---------- nav ---------- */
  var VIEWS = ["home", "assessment", "profile", "recs"];
  function showView(name) {
    VIEWS.forEach(function (v) {
      document.getElementById("view-" + v).classList.toggle("active", v === name);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  document.querySelectorAll("[data-nav]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var target = btn.getAttribute("data-nav");
      if (target === "science") {
        showView("home");
        setTimeout(function () {
          document.getElementById("view-science-anchor").scrollIntoView({ behavior: "smooth" });
        }, 30);
        return;
      }
      if (target === "assessment") {
        renderAssessmentIntro();
      }
      showView(target);
    });
  });
  document.getElementById("logoHome").addEventListener("click", function () {
    showView("home");
  });

  /* ---------- data: pillars ---------- */
  var PILLAR_ORDER = ["expression", "body", "emotion", "goals", "social"];
  var PILLAR_LABEL = {
    expression: "Self-Expression",
    body: "Understanding the Body",
    emotion: "Identifying & Illustrating Emotions",
    goals: "Targeting Goals",
    social: "Social Unity"
  };
  var PILLAR_SHORT = {
    expression: "Self-Expression",
    body: "Body",
    emotion: "Emotion",
    goals: "Goals",
    social: "Social"
  };

  var QUESTIONS = [
    { pillar: "expression", text: "My clothes are a direct expression of my personality and values.", options: [
      { label: "Strongly agree — that's exactly how I dress", val: 1 },
      { label: "Not really — my clothes are mostly practical", val: 0 }
    ]},
    { pillar: "body", text: "I choose clothes based on how they feel against my skin and how my body moves.", options: [
      { label: "Yes — comfort and movement come first", val: 1 },
      { label: "No — I choose based on how it looks, comfort second", val: 0 }
    ]},
    { pillar: "emotion", text: "I use clothing to actively shift my mood — dressing 'up' when I need a lift.", options: [
      { label: "Often — it genuinely changes how I feel", val: 1 },
      { label: "Rarely — my mood and my outfit aren't really linked", val: 0 }
    ]},
    { pillar: "goals", text: "Before an important day, I plan my outfit deliberately around the outcome I want.", options: [
      { label: "Always — the outfit is part of the strategy", val: 1 },
      { label: "Not usually — I dress fairly similarly regardless", val: 0 }
    ]},
    { pillar: "social", text: "I consider how my outfit will make the people around me feel, not just myself.", options: [
      { label: "Yes — context and audience shape my choices", val: 1 },
      { label: "No — what others think doesn't factor in much", val: 0 }
    ]},
    { pillar: "expression", text: "I feel most 'myself' when my outfit is unconventional or distinctly mine.", options: [
      { label: "True — I'd rather stand out than blend in", val: 1 },
      { label: "False — I feel most like myself when it's simple and understated", val: 0 }
    ]},
    { pillar: "body", text: "I dress in a way that makes me feel physically at home in my body, as it is today.", options: [
      { label: "Yes — I dress for the body I have, not the one I wish I had", val: 1 },
      { label: "No — I often dress to camouflage or reshape my body", val: 0 }
    ]},
    { pillar: "emotion", text: "I can tell how I'm feeling by noticing what I reached for in my closet that day.", options: [
      { label: "Definitely — my choices give my mood away", val: 1 },
      { label: "Not really — there's little connection", val: 0 }
    ]},
    { pillar: "goals", text: "Certain 'power' pieces in my wardrobe genuinely change how capable I feel.", options: [
      { label: "Yes — specific pieces measurably shift my performance", val: 1 },
      { label: "No — no single outfit changes how capable I feel", val: 0 }
    ]},
    { pillar: "social", text: "Dressing appropriately for a group, room, or occasion matters a lot to me.", options: [
      { label: "A lot — I read the room before I get dressed", val: 1 },
      { label: "Not much — I dress the same no matter who I'll be with", val: 0 }
    ]}
  ];

  var PROFILES = {
    expression: { name: "The Storyteller", tag: "Self-Expression Dominant", desc: "You dress to tell the truth about who you are. Clothing is your most honest form of communication — specific, considered, and rarely borrowed from a trend you didn't choose yourself." },
    body: { name: "The Embodied", tag: "Body-Understanding Dominant", desc: "You dress from the body outward. Comfort, movement, and how fabric actually feels against your skin matter more than how an outfit photographs — body neutrality is your baseline." },
    emotion: { name: "The Alchemist", tag: "Emotion Dominant", desc: "You use clothing as an emotional lever — reaching for specific pieces to shift a mood, quiet anxiety, or manufacture confidence before it naturally arrives." },
    goals: { name: "The Architect", tag: "Goal-Targeting Dominant", desc: "You dress with intention toward outcomes. Every important day gets a deliberate uniform, chosen for the effect it needs to produce — not just how it looks in the mirror." },
    social: { name: "The Connector", tag: "Social-Unity Dominant", desc: "You dress with the room in mind. Context, occasion, and how your presence lands with others shape your choices as much as your own taste does." }
  };

  var ICONS = {
    top: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4l4 2 4-2 3 4-3 2v10H5V10L2 8z"/></svg>',
    bottom: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12l1 8-3 10h-3l-1-9-1 9H8L5 11z"/></svg>',
    shoe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 19c0-3 1-5 3-6l4-3 3 2 5-1 3 3v5z"/></svg>',
    accessory: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l4 6-4 6-4-6z"/><path d="M12 14l4 4-4 4-4-4z"/></svg>'
  };

  var RECS = {
    men: {
      expression: [
        { icon: "top", name: "Print Silk-Blend Shirt", why: "A distinctive pattern that reads as unmistakably yours — self-expression without saying a word.", price: "$$" },
        { icon: "accessory", name: "Signet Ring", why: "A small, permanent statement piece — identity you carry, not just wear.", price: "$" },
        { icon: "shoe", name: "Colour-Block Leather Sneaker", why: "Distinct enough to be recognisably you, versatile enough for daily rotation.", price: "$$" }
      ],
      body: [
        { icon: "top", name: "Relaxed Merino Knit", why: "Soft, grounded, and forgiving — dressing for how your body feels, not just how it looks.", price: "$$" },
        { icon: "bottom", name: "Unstructured Cotton Trouser", why: "Room to move without sacrificing shape — comfort as the starting point.", price: "$$" },
        { icon: "shoe", name: "Cushioned Suede Loafer", why: "All-day wearability that respects the body over the photograph.", price: "$$" }
      ],
      emotion: [
        { icon: "top", name: "Bold-Colour Overshirt", why: "A deliberate mood-lift piece — proven 'dopamine dressing' logic in a wearable layer.", price: "$$" },
        { icon: "accessory", name: "Woven Bracelet Stack", why: "Small, tactile pieces you can reach for on a lower-energy day.", price: "$" },
        { icon: "bottom", name: "Textured Corduroy Trouser", why: "Tactile fabric that rewards touch — a subtle emotional-regulation tool.", price: "$$" }
      ],
      goals: [
        { icon: "top", name: "Structured Wool Blazer", why: "Sharp shoulder line reinforces the controlled, competent impression you're dressing toward.", price: "$$$" },
        { icon: "bottom", name: "Monochrome Tailored Trouser", why: "Clean silhouette built for the outcome, not the occasion.", price: "$$" },
        { icon: "accessory", name: "Minimalist Leather Watch", why: "One deliberate, goal-signalling accessory — impact without noise.", price: "$$" }
      ],
      social: [
        { icon: "top", name: "Versatile Knit Polo", why: "Reads as put-together across contexts — built for the room, not just the mirror.", price: "$$" },
        { icon: "bottom", name: "Neutral Chino", why: "Occasion-flexible base that adapts to whoever you're dressing for.", price: "$$" },
        { icon: "shoe", name: "Classic Leather Derby", why: "Appropriate across most social contexts — considerate dressing made easy.", price: "$$" }
      ]
    },
    women: {
      expression: [
        { icon: "top", name: "Structured Dress, Bold Print", why: "Tailored shape with expressive pattern — structure with unmistakable personality.", price: "$$$" },
        { icon: "accessory", name: "Sculptural Statement Earrings", why: "A single expressive detail that says something specific about you.", price: "$" },
        { icon: "shoe", name: "Colour-Pop Block Heel", why: "Distinct enough to be recognisably yours, wearable enough for daily rotation.", price: "$$" }
      ],
      body: [
        { icon: "top", name: "Soft Knit Wrap Top", why: "Moves with you rather than against you — comfort-first, quietly confident.", price: "$$" },
        { icon: "bottom", name: "Relaxed Wide-Leg Trouser", why: "Fluid movement with an understated, body-neutral finish.", price: "$$" },
        { icon: "shoe", name: "Minimal Leather Flat", why: "Comfortable but considered — dressing for the body you have today.", price: "$$" }
      ],
      emotion: [
        { icon: "top", name: "Colour-Pop Blouse", why: "A deliberate mood-lift piece grounded in 'dopamine dressing' research.", price: "$$" },
        { icon: "accessory", name: "Layered Pendant Necklace", why: "A tactile, low-effort piece to reach for on a lower-energy day.", price: "$" },
        { icon: "bottom", name: "Flowing Midi Skirt", why: "Movement-driven fabric that rewards how it feels, not just how it photographs.", price: "$$" }
      ],
      goals: [
        { icon: "top", name: "Tailored Sheath Dress", why: "Sharp lines reinforce the controlled, competent impression you're dressing toward.", price: "$$$" },
        { icon: "top", name: "Structured Blazer", why: "Adds authority to any base outfit — built for the outcome, not the occasion.", price: "$$$" },
        { icon: "shoe", name: "Pointed Block Heel", why: "Polished and deliberate — a goal-signalling finish.", price: "$$" }
      ],
      social: [
        { icon: "top", name: "Versatile Knit Set", why: "Reads as put-together across contexts — dressed for the room, not just the mirror.", price: "$$" },
        { icon: "accessory", name: "Structured Top-Handle Bag", why: "Occasion-flexible and considerate of whoever you're meeting.", price: "$$$" },
        { icon: "shoe", name: "Classic Leather Loafer", why: "Appropriate across most social settings — thoughtful dressing made effortless.", price: "$$" }
      ]
    }
  };

  /* ---------- state ---------- */
  var state = { gender: "women", answers: {}, qIndex: 0, feedback: null };

  /* ---------- assessment ---------- */
  function renderAssessmentIntro() {
    state = { gender: state.gender || "women", answers: {}, qIndex: -1, feedback: null };
    renderAssessment();
  }

  function renderAssessment() {
    var shell = document.getElementById("assessmentShell");
    if (state.qIndex === -1) {
      shell.innerHTML =
        '<p class="qmeta"><span>Before we begin</span><span>0 of ' + QUESTIONS.length + '</span></p>' +
        '<h2 class="question-text">Discover your Fashion Psychology Profile</h2>' +
        '<p class="intro-copy">Answer 10 short questions mapped to the five S.U.I.T.S. pillars — not just what looks good, but how you think and feel when getting dressed. We\'ll map your answers to a psychological profile, then recommend pieces that fit who you are.</p>' +
        '<p class="intro-copy" style="margin-top:var(--space-4);"><strong>Shopping for:</strong></p>' +
        '<div class="gender-toggle" id="genderToggle">' +
        '<button data-g="women" class="' + (state.gender === "women" ? "active" : "") + '">Women\u2019s</button>' +
        '<button data-g="men" class="' + (state.gender === "men" ? "active" : "") + '">Men\u2019s</button>' +
        '</div>' +
        '<div class="nav-row"><span></span><button class="btn btn-primary" id="startBtn">Begin Assessment</button></div>';
      shell.querySelectorAll("#genderToggle button").forEach(function (b) {
        b.addEventListener("click", function () {
          state.gender = b.getAttribute("data-g");
          renderAssessment();
        });
      });
      shell.querySelector("#startBtn").addEventListener("click", function () {
        state.qIndex = 0;
        renderAssessment();
      });
      return;
    }

    var q = QUESTIONS[state.qIndex];
    var pct = Math.round((state.qIndex / QUESTIONS.length) * 100);
    var selected = state.answers[state.qIndex];

    shell.innerHTML =
      '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
      '<p class="qmeta"><span>Question ' + (state.qIndex + 1) + ' of ' + QUESTIONS.length + '</span><span class="pillar-tag">Pillar: ' + PILLAR_LABEL[q.pillar] + '</span></p>' +
      '<h2 class="question-text">' + q.text + '</h2>' +
      '<div class="options" id="optWrap"></div>' +
      '<div class="nav-row">' +
      '<button class="link-btn" id="backBtn"' + (state.qIndex === 0 ? ' style="visibility:hidden"' : '') + '>\u2190 Back</button>' +
      '<button class="btn btn-primary" id="nextBtn" ' + (selected === undefined ? "disabled" : "") + '>' + (state.qIndex === QUESTIONS.length - 1 ? "See My Profile" : "Continue") + '</button>' +
      '</div>';

    var wrap = shell.querySelector("#optWrap");
    q.options.forEach(function (opt, i) {
      var btn = document.createElement("button");
      btn.className = "opt" + (selected === i ? " selected" : "");
      btn.textContent = opt.label;
      btn.addEventListener("click", function () {
        state.answers[state.qIndex] = i;
        renderAssessment();
      });
      wrap.appendChild(btn);
    });

    shell.querySelector("#backBtn").addEventListener("click", function () {
      if (state.qIndex > 0) { state.qIndex--; renderAssessment(); }
      else { state.qIndex = -1; renderAssessment(); }
    });
    shell.querySelector("#nextBtn").addEventListener("click", function () {
      if (state.answers[state.qIndex] === undefined) return;
      if (state.qIndex < QUESTIONS.length - 1) { state.qIndex++; renderAssessment(); }
      else { computeProfile(); renderProfile(); showView("profile"); }
    });
  }

  /* ---------- scoring ---------- */
  function computeProfile() {
    var raw = { expression: 0, body: 0, emotion: 0, goals: 0, social: 0 };
    QUESTIONS.forEach(function (q, i) {
      var ansIdx = state.answers[i];
      var val = q.options[ansIdx].val;
      raw[q.pillar] += val;
    });
    var scores = {};
    PILLAR_ORDER.forEach(function (p) { scores[p] = raw[p] / 2; }); // 0, 0.5, 1
    var dominant = PILLAR_ORDER.reduce(function (best, p) {
      return scores[p] > scores[best] ? p : best;
    }, PILLAR_ORDER[0]);
    state.scores = scores;
    state.dominant = dominant;
    state.profile = PROFILES[dominant];
  }

  /* ---------- profile view ---------- */
  function renderProfile() {
    var shell = document.getElementById("profileShell");
    shell.innerHTML =
      '<p class="qmeta center" style="justify-content:center;">Your Result</p>' +
      '<div class="center">' +
      '<p class="profile-tag">Your Fashion Psychology Profile</p>' +
      '<h2 class="profile-name">' + state.profile.name + '</h2>' +
      '</div>' +
      '<p class="profile-desc center">' + state.profile.desc + '</p>' +
      '<div class="radar-wrap"><canvas id="radar" width="300" height="270"></canvas></div>' +
      '<div class="pillar-bars" id="pillarBars"></div>' +
      '<div class="driver-box">' +
      '<div class="label">Your Dominant Pillar</div>' +
      '<div class="val">' + PILLAR_LABEL[state.dominant] + '</div>' +
      '<div class="desc">' + state.profile.tag + ' \u2014 this pillar scored highest across your ten answers, shaping the recommendations ahead.</div>' +
      '</div>' +
      '<div class="nav-row"><button class="link-btn" id="retakeBtn">\u2190 Retake</button><button class="btn btn-primary" id="toRecs">See My Recommendations</button></div>';

    var barsWrap = shell.querySelector("#pillarBars");
    PILLAR_ORDER.forEach(function (p) {
      var pct = Math.round(state.scores[p] * 100);
      var row = document.createElement("div");
      row.className = "pillar-bar-row";
      row.innerHTML =
        '<span class="name">' + PILLAR_SHORT[p] + '</span>' +
        '<span class="pillar-bar-track"><span class="pillar-bar-fill" style="width:' + pct + '%"></span></span>' +
        '<span class="pct">' + pct + '%</span>';
      barsWrap.appendChild(row);
    });

    drawRadar();

    shell.querySelector("#retakeBtn").addEventListener("click", function () {
      renderAssessmentIntro();
      showView("assessment");
    });
    shell.querySelector("#toRecs").addEventListener("click", function () {
      renderRecs();
      showView("recs");
    });
  }

  function drawRadar() {
    var canvas = document.getElementById("radar");
    var ctx = canvas.getContext("2d");
    var cx = 150, cy = 132, R = 82;
    var n = PILLAR_ORDER.length;
    var styles = getComputedStyle(document.documentElement);
    var lineColor = styles.getPropertyValue("--color-border").trim();
    var fillColor = styles.getPropertyValue("--color-primary").trim();
    var textColor = styles.getPropertyValue("--color-text-muted").trim();

    ctx.clearRect(0, 0, 300, 270);
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 1;
    [0.33, 0.66, 1.0].forEach(function (ring) {
      ctx.beginPath();
      for (var i = 0; i <= n; i++) {
        var ang = Math.PI / 2 + (2 * Math.PI * (i % n)) / n;
        var x = cx + R * ring * Math.cos(ang), y = cy - R * ring * Math.sin(ang);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    });

    ctx.beginPath();
    for (var i = 0; i <= n; i++) {
      var ang = Math.PI / 2 + (2 * Math.PI * (i % n)) / n;
      var s = state.scores[PILLAR_ORDER[i % n]];
      var x = cx + R * s * Math.cos(ang), y = cy - R * s * Math.sin(ang);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = colorMixAlpha(fillColor, 0.35);
    ctx.strokeStyle = fillColor;
    ctx.lineWidth = 1.6;
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = textColor;
    ctx.font = "11px 'Work Sans', sans-serif";
    ctx.textAlign = "center";
    for (var j = 0; j < n; j++) {
      var a2 = Math.PI / 2 + (2 * Math.PI * j) / n;
      var lx = cx + (R + 34) * Math.cos(a2), ly = cy - (R + 34) * Math.sin(a2);
      ctx.fillText(PILLAR_SHORT[PILLAR_ORDER[j]], lx, ly);
    }
  }

  function colorMixAlpha(hexOrColor, alpha) {
    // best-effort: draw with globalAlpha instead of parsing arbitrary color formats
    var c = document.createElement("canvas").getContext("2d");
    c.fillStyle = hexOrColor;
    var computed = c.fillStyle; // normalizes to rgb/hex
    if (computed.charAt(0) === "#") {
      var r = parseInt(computed.slice(1, 3), 16), g = parseInt(computed.slice(3, 5), 16), b = parseInt(computed.slice(5, 7), 16);
      return "rgba(" + r + "," + g + "," + b + "," + alpha + ")";
    }
    return computed;
  }

  /* ---------- recommendations ---------- */
  function renderRecs() {
    var shell = document.getElementById("recsShell");
    var list = RECS[state.gender][state.dominant];
    shell.innerHTML =
      '<div class="recs-header">' +
      '<p class="profile-tag">Curated for: ' + state.profile.name + '</p>' +
      '<h2 class="section-title" style="font-size:var(--text-xl);">Recommended Pieces</h2>' +
      '</div>' +
      '<div class="rec-grid" id="recGrid"></div>' +
      '<p class="section-label">How did this feel?</p>' +
      '<div class="feedback-row" id="feedbackRow">' +
      '<button data-f="confident">Confident</button>' +
      '<button data-f="comfortable">Comfortable</button>' +
      '<button data-f="unsure">Not quite right</button>' +
      '</div>' +
      '<p class="feedback-thanks" id="feedbackThanks" style="display:none;">Thanks \u2014 this is the feedback loop that would train the real matching engine over time.</p>' +
      '<div class="restart-row"><button class="link-btn" id="restartLink">Start over</button></div>';

    var grid = shell.querySelector("#recGrid");
    list.forEach(function (item) {
      var card = document.createElement("div");
      card.className = "rec-card";
      card.innerHTML =
        '<div class="rec-swatch">' + ICONS[item.icon] + '</div>' +
        '<div class="rec-body">' +
        '<div class="name">' + item.name + '</div>' +
        '<div class="why">' + item.why + '</div>' +
        '<div class="price">' + item.price + '</div>' +
        '</div>';
      grid.appendChild(card);
    });

    shell.querySelectorAll("#feedbackRow button").forEach(function (b) {
      b.addEventListener("click", function () {
        shell.querySelectorAll("#feedbackRow button").forEach(function (x) { x.classList.remove("picked"); });
        b.classList.add("picked");
        state.feedback = b.getAttribute("data-f");
        shell.querySelector("#feedbackThanks").style.display = "block";
      });
    });

    shell.querySelector("#restartLink").addEventListener("click", function () {
      renderAssessmentIntro();
      showView("assessment");
    });
  }

})();
