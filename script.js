/* =========================================================
   BOOK MY JOURNEY — interaction layer
   No frameworks. State kept in plain JS objects.
   ========================================================= */

(() => {
  "use strict";

  /* ---------- Mobile nav toggle ---------- */
  const navToggle = document.getElementById("navToggle");
  const navList = document.getElementById("navList");
  navToggle.addEventListener("click", () => {
    const open = navList.classList.toggle("is-open");
    navToggle.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
  });
  navList.querySelectorAll("a").forEach(a =>
    a.addEventListener("click", () => {
      navList.classList.remove("is-open");
      navToggle.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    })
  );

  /* ---------- Liquid-glass nav indicator ----------
     Tracks whichever nav link corresponds to the section
     currently in view, and slides a frosted pill under it.
     Uses getBoundingClientRect so it keeps working across
     section changes (search -> results -> seat -> payment -> tickets),
     not just plain page scroll. */
  const navGlass = document.getElementById("navGlass");
  const navLinks = Array.from(navList.querySelectorAll("a[data-nav]"));
  const navSections = navLinks.map(a => ({
    link: a,
    el: document.getElementById(a.dataset.nav),
  })).filter(s => s.el);

  function moveGlassTo(link) {
    if (!link) { navGlass.classList.remove("is-visible"); return; }
    const navRect = navList.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    navGlass.style.left = `${linkRect.left - navRect.left - 14}px`;
    navGlass.style.width = `${linkRect.width + 28}px`;
    navGlass.style.top = `${linkRect.top - navRect.top - 2}px`;
    navGlass.classList.add("is-visible");
    navLinks.forEach(a => a.classList.toggle("is-active", a === link));
  }

  function updateActiveNav() {
    let current = null;
    for (const s of navSections) {
      const rect = s.el.getBoundingClientRect();
      if (rect.top <= 140 && rect.bottom > 140) current = s.link;
    }
    if (current) moveGlassTo(current);
  }

  navLinks.forEach(a => {
    a.addEventListener("click", () => {
      // immediate feedback; scroll listener will refine once landed
      setTimeout(() => moveGlassTo(a), 60);
    });
  });

  window.addEventListener("scroll", () => {
    if (!ticking2) {
      requestAnimationFrame(() => { updateActiveNav(); ticking2 = false; });
      ticking2 = true;
    }
  });
  let ticking2 = false;
  window.addEventListener("resize", updateActiveNav);
  setTimeout(updateActiveNav, 200);

  /* ---------- Animated highway: scroll-linked parallax ---------- */
  const bus = document.querySelector(".bus");
  const hillBack = document.querySelector(".hill--back");
  const hillFront = document.querySelector(".hill--front");
  const dashes = document.querySelector(".road__dashes");

  let busX = -260;
  const BUS_MIN = -260;
  const BUS_MAX = 1700;
  let lastScrollY = window.scrollY;
  let ticking = false;

  function updateHighway() {
    const scrollY = window.scrollY;
    const docHeight = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    const progress = Math.min(scrollY / docHeight, 1);

    // bus position driven by scroll progress (loops across the whole page)
    busX = BUS_MIN + progress * (BUS_MAX - BUS_MIN) * 1.4 % (BUS_MAX - BUS_MIN) + BUS_MIN;
    bus.setAttribute("transform", `translate(${busX},300)`);

    // parallax hills move slower than scroll for depth
    hillBack.style.transform = `translateX(${-progress * 60}px)`;
    hillFront.style.transform = `translateX(${-progress * 140}px)`;

    ticking = false;
  }

  window.addEventListener("scroll", () => {
    if (!ticking) {
      requestAnimationFrame(updateHighway);
      ticking = true;
    }
  });
  updateHighway();

  /* ---------- Scroll-reveal for feature cards ---------- */
  const revealEls = document.querySelectorAll(".feature-card");
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add("is-visible"), i * 70);
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach(el => revealObserver.observe(el));

  /* =========================================================
     DATA — operators, comfort modeling, routes
     ========================================================= */
  const OPERATORS = [
    { id: "op1", name: "Sasiri Express", type: "Super Luxury AC · 2+2", class: "super-luxury", ac: true, base: 1450, dep: "06:30", arr: "10:45", sleep: 8.2, eco: 78, seatsLeft: 11, suspension: "air" },
    { id: "op2", name: "SLTB Sisu Sariya", type: "Normal · 2+3", class: "normal", ac: false, base: 480, dep: "07:15", arr: "12:30", sleep: 4.1, eco: 60, seatsLeft: 26, suspension: "leaf" },
    { id: "op3", name: "Citi Express Luxury", type: "Luxury AC · 2+2", class: "luxury", ac: true, base: 980, dep: "13:00", arr: "17:15", sleep: 6.9, eco: 83, seatsLeft: 8, suspension: "air" },
    { id: "op4", name: "Rosairis Travels", type: "Semi-Luxury · 2+2", class: "semi-luxury", ac: true, base: 720, dep: "16:30", arr: "21:00", sleep: 6.0, eco: 70, seatsLeft: 4, suspension: "air" },
    { id: "op5", name: "Ranform Travels", type: "Semi-Luxury Non-AC · 2+2", class: "semi-luxury", ac: false, base: 640, dep: "09:45", arr: "14:10", sleep: 5.4, eco: 64, seatsLeft: 17, suspension: "leaf" },
    { id: "op6", name: "Lanka Super Liner", type: "Normal AC · 2+3", class: "normal", ac: true, base: 560, dep: "18:00", arr: "23:00", sleep: 4.8, eco: 66, seatsLeft: 20, suspension: "leaf" },
  ];

  const POPULAR_ROUTES = [
    { from: "Colombo", to: "Kandy", price: 480 },
    { from: "Colombo", to: "Galle", price: 320 },
    { from: "Colombo", to: "Jaffna", price: 1450 },
    { from: "Colombo", to: "Anuradhapura", price: 780 },
    { from: "Kandy", to: "Nuwara Eliya", price: 360 },
    { from: "Colombo", to: "Trincomalee", price: 950 },
    { from: "Colombo", to: "Matara", price: 420 },
    { from: "Colombo", to: "Badulla", price: 680 },
  ];

  /* ---------- Render popular routes ---------- */
  const routeStrip = document.getElementById("routeStrip");
  routeStrip.innerHTML = POPULAR_ROUTES.map(r => `
    <button class="route-chip" type="button" data-from="${r.from}" data-to="${r.to}">
      <div class="route-chip__cities">${r.from} <span class="arrow">→</span> ${r.to}</div>
      <div class="route-chip__price">from Rs. ${r.price}</div>
    </button>
  `).join("");

  routeStrip.querySelectorAll(".route-chip").forEach(chip => {
    chip.addEventListener("click", () => {
      document.getElementById("fromCity").value = chip.dataset.from;
      document.getElementById("toCity").value = chip.dataset.to;
      document.getElementById("searchForm").requestSubmit();
      document.getElementById("search").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  /* =========================================================
     SEARCH FORM
     ========================================================= */
  const searchForm = document.getElementById("searchForm");
  const searchHint = document.getElementById("searchHint");
  const resultsSection = document.getElementById("results");
  const resultsTitle = document.getElementById("resultsTitle");
  const busListEl = document.getElementById("busList");
  const sortBy = document.getElementById("sortBy");

  document.getElementById("swapBtn").addEventListener("click", () => {
    const from = document.getElementById("fromCity");
    const to = document.getElementById("toCity");
    [from.value, to.value] = [to.value, from.value];
  });

  function ecoSaved(km) {
    // rough: bus ~0.04kg CO2/km/passenger vs car ~0.17kg CO2/km
    return Math.round(km * (0.17 - 0.04));
  }

  let currentRoute = null;
  let activeFilters = new Set(["all"]);

  const filterChips = Array.from(document.querySelectorAll(".filter-chip"));
  const filterEmpty = document.getElementById("filterEmpty");

  filterChips.forEach(chip => {
    chip.addEventListener("click", () => {
      const key = chip.dataset.filter;
      if (key === "all") {
        activeFilters = new Set(["all"]);
      } else {
        activeFilters.delete("all");
        if (activeFilters.has(key)) activeFilters.delete(key);
        else activeFilters.add(key);
        if (activeFilters.size === 0) activeFilters.add("all");
      }
      filterChips.forEach(c => c.classList.toggle("is-active", activeFilters.has(c.dataset.filter)));
      renderBusList();
    });
  });

  function matchesFilters(op) {
    if (activeFilters.has("all")) return true;
    const classFilters = ["super-luxury", "luxury", "semi-luxury", "normal"];
    const activeClassFilters = classFilters.filter(f => activeFilters.has(f));
    const classOk = activeClassFilters.length === 0 || activeClassFilters.includes(op.class);
    const wantsAc = activeFilters.has("ac");
    const wantsNonAc = activeFilters.has("non-ac");
    let acOk = true;
    if (wantsAc && !wantsNonAc) acOk = op.ac === true;
    if (wantsNonAc && !wantsAc) acOk = op.ac === false;
    return classOk && acOk;
  }

  function renderBusList() {
    const filtered = OPERATORS.filter(matchesFilters);
    const sorted = [...filtered].sort((a, b) => {
      if (sortBy.value === "price") return a.base - b.base;
      if (sortBy.value === "sleep") return b.sleep - a.sleep;
      if (sortBy.value === "eco") return b.eco - a.eco;
      return a.dep.localeCompare(b.dep);
    });

    filterEmpty.hidden = sorted.length > 0;
    busListEl.hidden = sorted.length === 0;

    busListEl.innerHTML = sorted.map(op => `
      <li class="bus-card" data-op="${op.id}">
        <div>
          <p class="bus-card__operator">${op.name}</p>
          <p class="bus-card__type">${op.type}</p>
          <div class="bus-card__times">
            <span>${op.dep}</span> <span class="dur">→</span> <span>${op.arr}</span>
          </div>
          <div class="bus-card__badges">
            <span class="badge badge--sleep">🛣️ Comfort score ${op.sleep}/10</span>
            <span class="badge badge--eco">🌱 ${op.eco}% eco rating</span>
          </div>
        </div>
        <div>
          <div class="bus-card__badges">
            <span class="badge">${op.suspension === "air" ? "Air suspension" : "Standard suspension"}</span>
            <span class="badge">${op.ac ? "❄️ AC" : "Non-AC"}</span>
          </div>
        </div>
        <div class="bus-card__price">
          <span class="amount">Rs. ${op.base}</span>
          <span class="seats-left">${op.seatsLeft} seats left</span>
          <button class="select-seat-btn" type="button" data-op="${op.id}">Select seat</button>
        </div>
      </li>
    `).join("");

    busListEl.querySelectorAll(".select-seat-btn").forEach(btn => {
      btn.addEventListener("click", () => openSeatMap(btn.dataset.op));
    });
  }

  sortBy.addEventListener("change", renderBusList);

  searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const from = document.getElementById("fromCity").value.trim();
    const to = document.getElementById("toCity").value.trim();
    const date = document.getElementById("travelDate").value;

    if (!from || !to) {
      searchHint.textContent = "Enter both a departure and destination city.";
      return;
    }
    if (from.toLowerCase() === to.toLowerCase()) {
      searchHint.textContent = "Departure and destination can't be the same city.";
      return;
    }

    currentRoute = { from, to, date, km: 80 + Math.round(Math.random() * 320) };
    searchHint.textContent = `Showing buses · approx ${currentRoute.km} km journey · est. CO₂ saved per seat: ${ecoSaved(currentRoute.km)} kg`;
    resultsTitle.textContent = `${from} → ${to}${date ? " · " + new Date(date).toDateString() : ""}`;
    resultsSection.hidden = false;
    document.getElementById("seatSection").hidden = true;
    renderBusList();
    resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  /* =========================================================
     SEAT MAP — comfort modeling, counter-style 01–51 numbering
     Real floor plan: 13 rows of 2+2, final row is a 3-seat bench
     across the back (12 x 4 + 3 = 51 seats), numbered sequentially
     front-to-back the way physical SL/India bus counters print tickets.
     Comfort factors:
       - row 1 and the back bench -> "vent" zone (near AC outlet) on window seats
       - rows over the rear wheel arch (rows 9-10) -> "mid" (vibration)
       - everything else -> "good"
     ========================================================= */
  const seatSection = document.getElementById("seatSection");
  const busDeck = document.getElementById("busDeck");
  const seatBusName = document.getElementById("seatBusName");
  const farePerSeat = document.getElementById("farePerSeat");

  let activeOperator = null;
  let selectedSeat = null;
  const TOTAL_SEATS = 51;
  const SEAT_ROWS = 12; // 12 rows of 4 + 1 back bench of 3 = 51

  function comfortFor(row, colIndex) {
    const isWheelArch = row === 9 || row === 10;
    const isVentZone = row === 1;
    if (isWheelArch) return "mid";
    if (isVentZone && (colIndex === 0 || colIndex === 3)) return "vent";
    return "good";
  }

  function buildSeatMap(op) {
    busDeck.innerHTML = "";
    const takenSet = new Set();
    while (takenSet.size < TOTAL_SEATS - op.seatsLeft) {
      takenSet.add(Math.floor(Math.random() * TOTAL_SEATS) + 1);
    }
    let seatNum = 1;

    for (let row = 1; row <= SEAT_ROWS; row++) {
      [0, 1, "gap", 2, 3].forEach((colIndex) => {
        if (colIndex === "gap") {
          const gap = document.createElement("div");
          gap.className = "seat is-aisle-gap";
          busDeck.appendChild(gap);
          return;
        }
        renderSeatBtn(seatNum, row, colIndex);
        seatNum++;
      });
    }
    // back bench: 3 seats spanning the full width, still numbered sequentially
    for (let i = 0; i < 3; i++) {
      renderSeatBtn(seatNum, SEAT_ROWS + 1, i, true);
      seatNum++;
    }

    function renderSeatBtn(id, row, colIndex, isBench) {
      const comfort = comfortFor(row, colIndex);
      const taken = takenSet.has(id);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "seat" + (isBench ? " is-back-bench" : "");
      btn.dataset.comfort = comfort;
      btn.dataset.taken = String(taken);
      const label = String(id).padStart(2, "0");
      btn.dataset.seatId = label;
      btn.textContent = label;
      btn.disabled = taken;
      btn.addEventListener("click", () => selectSeat(btn));
      busDeck.appendChild(btn);
    }
  }

  function selectSeat(btn) {
    busDeck.querySelectorAll(".seat.is-selected").forEach(s => s.classList.remove("is-selected"));
    btn.classList.add("is-selected");
    selectedSeat = btn.dataset.seatId;
    updateSplit();
  }

  function openSeatMap(opId) {
    activeOperator = OPERATORS.find(o => o.id === opId);
    seatBusName.textContent = `${activeOperator.name} — pick your seat`;
    farePerSeat.textContent = `Rs. ${activeOperator.base}`;
    buildSeatMap(activeOperator);
    selectedSeat = null;
    splitCount = 1;
    document.getElementById("splitCount").textContent = "1";
    updateSplit();
    seatSection.hidden = false;
    seatSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ---------- Fare splitter ---------- */
  let splitCount = 1;
  const splitCountEl = document.getElementById("splitCount");
  const splitBreakdown = document.getElementById("splitBreakdown");

  document.getElementById("splitMinus").addEventListener("click", () => {
    splitCount = Math.max(1, splitCount - 1);
    splitCountEl.textContent = String(splitCount);
    updateSplit();
  });
  document.getElementById("splitPlus").addEventListener("click", () => {
    splitCount = Math.min(8, splitCount + 1);
    splitCountEl.textContent = String(splitCount);
    updateSplit();
  });

  function updateSplit() {
    if (!activeOperator) return;
    const total = activeOperator.base;
    const each = (total / splitCount).toFixed(2);
    splitBreakdown.innerHTML = Array.from({ length: splitCount }, (_, i) =>
      `<li><span>Rider ${i + 1}</span><span>Rs. ${each}</span></li>`
    ).join("");
  }

  document.getElementById("confirmSeatBtn").addEventListener("click", () => {
    if (!selectedSeat) {
      seatBusName.textContent = `${activeOperator.name} — please tap a seat first`;
      return;
    }
    openPayment();
  });

  /* =========================================================
     PAYMENT PORTAL
     ========================================================= */
  const paymentSection = document.getElementById("paymentSection");
  const paymentSummary = document.getElementById("paymentSummary");
  const payForm = document.getElementById("payForm");
  const payResult = document.getElementById("payResult");
  const payTabs = Array.from(document.querySelectorAll(".pay-tab"));
  const payMethodPanels = Array.from(document.querySelectorAll(".pay-method"));
  let activeMethod = "card";

  payTabs.forEach(tab => {
    tab.addEventListener("click", () => {
      activeMethod = tab.dataset.method;
      payTabs.forEach(t => {
        t.classList.toggle("is-active", t === tab);
        t.setAttribute("aria-selected", String(t === tab));
      });
      payMethodPanels.forEach(p => {
        p.hidden = p.dataset.methodPanel !== activeMethod;
      });
      payResult.textContent = "";
    });
  });

  document.querySelectorAll(".bank-chip").forEach(chip => {
    chip.addEventListener("click", () => {
      document.querySelectorAll(".bank-chip").forEach(c => c.classList.remove("is-active"));
      chip.classList.add("is-active");
    });
  });

  function totalFareForBooking() {
    return activeOperator ? activeOperator.base : 0;
  }

  function openPayment() {
    const total = totalFareForBooking();
    paymentSummary.textContent = `Seat ${selectedSeat} on ${activeOperator.name} · ${currentRoute ? currentRoute.from + " → " + currentRoute.to : ""}`;
    document.getElementById("receiptOperator").textContent = activeOperator.name;
    document.getElementById("receiptSeat").textContent = selectedSeat;
    document.getElementById("receiptRoute").textContent = currentRoute ? `${currentRoute.from} → ${currentRoute.to}` : "—";
    document.getElementById("receiptRiders").textContent = String(splitCount);
    document.getElementById("receiptTotal").textContent = `Rs. ${total.toFixed(2)}`;
    payResult.textContent = "";
    seatSection.hidden = true;
    paymentSection.hidden = false;
    paymentSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function generateTicketCode() {
    const rand = Math.floor(1000 + Math.random() * 9000);
    const suffix = Math.random().toString(36).slice(2, 4).toUpperCase();
    return `BMJ-${rand}-${suffix}`;
  }

  payForm.addEventListener("submit", (e) => {
    e.preventDefault();

    if (activeMethod === "card") {
      const num = document.getElementById("cardNumber").value.trim();
      const expiry = document.getElementById("cardExpiry").value.trim();
      const cvv = document.getElementById("cardCvv").value.trim();
      if (num.replace(/\s/g, "").length < 12 || !expiry || cvv.length < 3) {
        payResult.textContent = "Check your card details and try again.";
        payResult.style.color = "var(--orange-soft)";
        return;
      }
    }
    if (activeMethod === "ezcash") {
      const mobile = document.getElementById("ezMobile").value.trim();
      if (mobile.length < 9) {
        payResult.textContent = "Enter a valid mobile number for eZ Cash.";
        payResult.style.color = "var(--orange-soft)";
        return;
      }
    }

    const code = generateTicketCode();
    const total = totalFareForBooking();
    addTicket({
      code,
      operator: activeOperator.name,
      route: currentRoute ? `${currentRoute.from} → ${currentRoute.to}` : "—",
      seat: selectedSeat,
      date: currentRoute && currentRoute.date ? currentRoute.date : "",
      total,
      status: "confirmed",
    });

    payResult.style.color = "var(--teal)";
    payResult.textContent = `Payment successful via ${activeMethod === "card" ? "card" : activeMethod === "bank" ? "bank app" : "eZ Cash"} — ticket ${code} is in My Tickets.`;

    setTimeout(() => {
      document.getElementById("myTickets").scrollIntoView({ behavior: "smooth", block: "start" });
    }, 900);
  });

  /* =========================================================
     MY TICKETS + CANCELLATION
     ========================================================= */
  const ticketListEl = document.getElementById("ticketList");
  const ticketEmpty = document.getElementById("ticketEmpty");
  let tickets = [];

  function renderTickets() {
    ticketEmpty.hidden = tickets.length > 0;
    ticketListEl.innerHTML = tickets.map((t, i) => `
      <li class="ticket-card ${t.status === "cancelled" ? "is-cancelled" : ""}" data-index="${i}">
        <span class="ticket-card__code">${t.code}</span>
        <div>
          <p class="ticket-card__route">${t.route}</p>
          <p class="ticket-card__meta">Seat ${t.seat} · ${t.operator} · Rs. ${t.total.toFixed(2)}</p>
        </div>
        <div class="ticket-card__actions">
          <span class="ticket-card__status">${t.status === "cancelled" ? "Cancelled" : "Confirmed"}</span>
          <button type="button" class="cancel-btn" data-index="${i}" ${t.status === "cancelled" ? "disabled" : ""}>
            ${t.status === "cancelled" ? "Cancelled" : "Cancel ticket"}
          </button>
        </div>
      </li>
    `).join("");

    ticketListEl.querySelectorAll(".cancel-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.index);
        const ticket = tickets[idx];
        if (!ticket || ticket.status === "cancelled") return;
        openCancelModal(ticket);
      });
    });
  }

  function addTicket(ticket) {
    tickets.unshift(ticket);
    renderTickets();
  }

  /* ---------- Cancellation confirmation modal ---------- */
  const cancelModal = document.getElementById("cancelModal");
  const cancelModalText = document.getElementById("cancelModalText");
  let ticketPendingCancel = null;

  function openCancelModal(ticket) {
    ticketPendingCancel = ticket;
    cancelModalText.textContent = `Cancel ticket ${ticket.code}? A refund-eligible cancellation is allowed up to 4 hours before departure.`;
    cancelModal.hidden = false;
  }

  document.getElementById("cancelModalConfirm").addEventListener("click", () => {
    if (ticketPendingCancel) {
      ticketPendingCancel.status = "cancelled";
      renderTickets();
    }
    cancelModal.hidden = true;
    ticketPendingCancel = null;
  });
  document.getElementById("cancelModalDismiss").addEventListener("click", () => {
    cancelModal.hidden = true;
    ticketPendingCancel = null;
  });
  cancelModal.addEventListener("click", (e) => {
    if (e.target === cancelModal) {
      cancelModal.hidden = true;
      ticketPendingCancel = null;
    }
  });

  renderTickets();

  /* =========================================================
     LIVE TRACK — simulated boarding ETA
     ========================================================= */
  const trackForm = document.getElementById("trackForm");
  const trackResult = document.getElementById("trackResult");
  const miniBus = document.getElementById("miniBus");

  trackForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const code = document.getElementById("ticketCode").value.trim();
    if (!code) {
      trackResult.textContent = "Enter a ticket code to track your bus.";
      return;
    }
    const etaMinutes = 6 + Math.floor(Math.random() * 34);
    const km = (etaMinutes * 0.7).toFixed(1);
    trackResult.textContent = `${code.toUpperCase()} is ${km} km from your boarding point — arriving in about ${etaMinutes} min.`;
    miniBus.style.animationDuration = `${Math.max(2.4, 6 - etaMinutes / 12)}s`;
  });

  /* ---------- Set min date on date picker to today ---------- */
  const dateInput = document.getElementById("travelDate");
  dateInput.min = new Date().toISOString().split("T")[0];

})();
