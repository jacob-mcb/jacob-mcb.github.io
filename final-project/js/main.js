/* =====================================================
   PLAY BALL, UTAH - main.js
   Three small features, each explained below:
   1. Mobile menu button
   2. Countdown to the bid group's 2030 target (home page)
   3. Team Builder: jersey and cap designer (Team Builder page)
   Each feature first checks that its HTML exists on the page,
   so this one file can be shared by every page.
   ===================================================== */

/* ---------- 1. MOBILE MENU ---------- */
// Find the button and the list of links.
const menuButton = document.querySelector(".nav-toggle");
const menuLinks = document.querySelector(".nav-links");

if (menuButton && menuLinks) {
  menuButton.addEventListener("click", function () {
    // Toggle the "open" class, which the CSS uses to show the menu.
    const isOpen = menuLinks.classList.toggle("open");
    // Tell screen readers whether the menu is expanded.
    menuButton.setAttribute("aria-expanded", isOpen);
  });
}

/* ---------- 2. COUNTDOWN ---------- */
const countdownEl = document.getElementById("cd-days");

if (countdownEl) {
  // Months start at 0 in JavaScript, so 2 means March. This date is approximate.
  const target = new Date(2030, 2, 28);
  const today = new Date();
  const msPerDay = 1000 * 60 * 60 * 24;
  const daysLeft = Math.ceil((target - today) / msPerDay);
  // toLocaleString adds the comma, e.g. 1,203
  countdownEl.textContent = daysLeft.toLocaleString();
}

/* ---------- 3. TEAM BUILDER ---------- */
// The preview box holds both the cap and the jersey. We set three CSS
// variables on it (--body, --trim, --cap) and the stylesheet does the coloring.
const preview = document.getElementById("preview");

if (preview) {
  const jersey = document.getElementById("jersey");
  const nameEl = document.getElementById("jersey-name");
  const numEl = document.getElementById("jersey-num");
  const customName = document.getElementById("name-custom");
  const numberInput = document.getElementById("num");
  const pinstripe = document.getElementById("pinstripe");
  const statusEl = document.getElementById("builder-status");

  // Helper: find the radio button that is checked in a group (name, body, trim or cap).
  function checkedInput(groupName) {
    return document.querySelector('input[name="' + groupName + '"]:checked');
  }

  // Redraw the cap and jersey from the current form choices.
  function updatePreview() {
    // The typed name wins if there is one; otherwise use the chosen idea.
    const typed = customName.value.trim();
    const name = typed !== "" ? typed : checkedInput("name").value;
    nameEl.textContent = name;

    // Longer names get smaller lettering so they fit on the chest.
    const size = name.length <= 7 ? "2rem" : name.length <= 9 ? "1.6rem" : "1.25rem";
    preview.style.setProperty("--name-size", size);

    // Keep the number between 0 and 99.
    let num = parseInt(numberInput.value, 10);
    if (isNaN(num)) num = 0;
    num = Math.min(99, Math.max(0, num));
    numEl.textContent = num;

    // Setting CSS variables here lets the stylesheet do the coloring.
    preview.style.setProperty("--body", checkedInput("body").value);
    preview.style.setProperty("--trim", checkedInput("trim").value);
    preview.style.setProperty("--cap", checkedInput("cap").value);
    jersey.classList.toggle("pinstripes", pinstripe.checked);

    // Keep the screen-reader description up to date too.
    preview.setAttribute("aria-label", "Preview: " + name + " number " + num + ", " +
      checkedInput("body").dataset.name + " jersey, " + checkedInput("trim").dataset.name +
      " trim, " + checkedInput("cap").dataset.name + " cap");
  }

  // Run updatePreview whenever anything in the form changes or is typed.
  const form = document.getElementById("builder-form");
  form.addEventListener("input", updatePreview);

  // "Copy my design" puts a text description on the clipboard.
  document.getElementById("copy-btn").addEventListener("click", function () {
    const text = "My Utah MLB team: " + nameEl.textContent + " #" + numEl.textContent +
      " (" + checkedInput("body").dataset.name + " jersey, " +
      checkedInput("trim").dataset.name + " trim, " +
      checkedInput("cap").dataset.name + " cap)";
    navigator.clipboard.writeText(text).then(
      function () { statusEl.textContent = "Copied!"; },
      function () { statusEl.textContent = "Could not copy on this browser."; }
    );
  });

  // "Surprise me" picks random options.
  document.getElementById("shuffle-btn").addEventListener("click", function () {
    ["name", "body", "trim", "cap"].forEach(function (group) {
      const options = document.querySelectorAll('input[name="' + group + '"]');
      options[Math.floor(Math.random() * options.length)].checked = true;
    });
    // A random pick shouldn't hide the lettering, so if the trim matches the jersey, move to the next trim color.
    if (checkedInput("body").value === checkedInput("trim").value) {
      const trims = Array.from(document.querySelectorAll('input[name="trim"]'));
      const current = trims.findIndex(function (t) { return t.checked; });
      trims[(current + 1) % trims.length].checked = true;
    }
    customName.value = "";
    numberInput.value = Math.floor(Math.random() * 100);
    statusEl.textContent = "";
    updatePreview();
  });

  updatePreview(); // draw once when the page loads
}
