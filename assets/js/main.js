/**
 * Awtad Almunomah Pest Control & Cleaning Services
 * Interactive UI, Bilingual EN/AR RTL Engine, WhatsApp Routing & Form Validation
 */
(function () {
  "use strict";

  var WHATSAPP_NUMBER = "96872745888";
  var LANG_STORAGE_KEY = "awtad_lang";

  function getNested(obj, path) {
    if (!obj || !path) return undefined;
    var parts = path.split(".");
    var current = obj;
    for (var i = 0; i < parts.length; i++) {
      if (current == null) return undefined;
      current = current[parts[i]];
    }
    return current;
  }

  function buildWhatsAppUrl(message) {
    return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(message || "");
  }

  function getInitialLang() {
    var params = new URLSearchParams(window.location.search);
    var urlLang = params.get("lang");
    if (urlLang === "ar" || urlLang === "en") {
      try {
        localStorage.setItem(LANG_STORAGE_KEY, urlLang);
      } catch (e) {}
      return urlLang;
    }
    try {
      var saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === "ar" || saved === "en") return saved;
    } catch (e) {}
    return "en";
  }

  var currentLang = getInitialLang();

  function applyTranslations(lang) {
    var dict = window.AWTAD_I18N && window.AWTAD_I18N[lang];
    if (!dict) return;

    currentLang = lang;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch (e) {}

    var htmlEl = document.documentElement;
    htmlEl.lang = lang;
    htmlEl.dir = lang === "ar" ? "rtl" : "ltr";

    // Update page title & meta description
    var pageKey = document.body.getAttribute("data-page") || "home";
    var pageMeta = dict.meta && dict.meta[pageKey];
    if (pageMeta) {
      document.title = pageMeta.title;
      var descMeta = document.querySelector('meta[name="description"]');
      if (descMeta) descMeta.setAttribute("content", pageMeta.description);
      var ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) ogTitle.setAttribute("content", pageMeta.title);
      var ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogDesc) ogDesc.setAttribute("content", pageMeta.description);
    }

    // Update language toggle button states
    var langBtns = document.querySelectorAll("[data-lang-btn]");
    for (var i = 0; i < langBtns.length; i++) {
      var btnLang = langBtns[i].getAttribute("data-lang-btn");
      langBtns[i].setAttribute("aria-pressed", btnLang === lang ? "true" : "false");
    }

    // Text content translations
    var textNodes = document.querySelectorAll("[data-i18n]");
    for (var j = 0; j < textNodes.length; j++) {
      var key = textNodes[j].getAttribute("data-i18n");
      var value = getNested(dict, key);
      if (typeof value === "string") {
        textNodes[j].textContent = value;
      }
    }

    // Placeholder translations
    var placeholderNodes = document.querySelectorAll("[data-i18n-placeholder]");
    for (var k = 0; k < placeholderNodes.length; k++) {
      var pKey = placeholderNodes[k].getAttribute("data-i18n-placeholder");
      var pVal = getNested(dict, pKey);
      if (typeof pVal === "string") {
        placeholderNodes[k].setAttribute("placeholder", pVal);
      }
    }

    // Image alt translations
    var altNodes = document.querySelectorAll("[data-i18n-alt]");
    for (var a = 0; a < altNodes.length; a++) {
      var aKey = altNodes[a].getAttribute("data-i18n-alt");
      var aVal = getNested(dict, aKey);
      if (typeof aVal === "string") {
        altNodes[a].setAttribute("alt", aVal);
      }
    }

    // Aria-label translations
    var ariaNodes = document.querySelectorAll("[data-i18n-aria]");
    for (var r = 0; r < ariaNodes.length; r++) {
      var rKey = ariaNodes[r].getAttribute("data-i18n-aria");
      var rVal = getNested(dict, rKey);
      if (typeof rVal === "string") {
        ariaNodes[r].setAttribute("aria-label", rVal);
      }
    }

    // WhatsApp links
    var waNodes = document.querySelectorAll("[data-wa-key]");
    for (var w = 0; w < waNodes.length; w++) {
      var waKey = waNodes[w].getAttribute("data-wa-key");
      var areaName = waNodes[w].getAttribute("data-wa-area");
      var msg = dict.whatsapp && dict.whatsapp[waKey];
      if (waKey === "areaPrefix" && areaName) {
        msg = (dict.whatsapp.areaPrefix || "") + areaName + ".";
      }
      if (msg) {
        waNodes[w].setAttribute("href", buildWhatsAppUrl(msg));
      }
    }

    // Dynamic area chips if present
    var areaChipLinks = document.querySelectorAll("[data-area-index]");
    if (areaChipLinks.length && dict.home && dict.home.areasList) {
      for (var c = 0; c < areaChipLinks.length; c++) {
        var idx = parseInt(areaChipLinks[c].getAttribute("data-area-index"), 10);
        var label = dict.home.areasList[idx];
        if (label) {
          var span = areaChipLinks[c].querySelector(".area-chip__name");
          if (span) span.textContent = label;
          areaChipLinks[c].setAttribute(
            "href",
            buildWhatsAppUrl((dict.whatsapp.areaPrefix || "") + label + ".")
          );
        }
      }
    }

    // Update Contact Page Select Options while preserving selection
    syncContactSelectOptions(dict);
  }

  function syncContactSelectOptions(dict) {
    var areaSelect = document.getElementById("inquiry-area");
    if (areaSelect && dict.home && dict.home.areasList) {
      var prevAreaIdx = areaSelect.selectedIndex;
      var defaultOpt = areaSelect.options[0];
      if (defaultOpt) defaultOpt.textContent = dict.contactPage.selectAreaDefault;
      for (var i = 0; i < dict.home.areasList.length; i++) {
        if (areaSelect.options[i + 1]) {
          areaSelect.options[i + 1].textContent = dict.home.areasList[i];
          areaSelect.options[i + 1].value = dict.home.areasList[i];
        }
      }
      areaSelect.selectedIndex = prevAreaIdx;
    }

    var serviceSelect = document.getElementById("inquiry-service");
    if (serviceSelect && dict.contactPage && dict.contactPage.serviceOptions) {
      var prevSvcIdx = serviceSelect.selectedIndex;
      var defSvc = serviceSelect.options[0];
      if (defSvc) defSvc.textContent = dict.contactPage.selectServiceDefault;
      for (var j = 0; j < dict.contactPage.serviceOptions.length; j++) {
        if (serviceSelect.options[j + 1]) {
          serviceSelect.options[j + 1].textContent = dict.contactPage.serviceOptions[j];
          serviceSelect.options[j + 1].value = dict.contactPage.serviceOptions[j];
        }
      }
      serviceSelect.selectedIndex = prevSvcIdx;
    }

    var propSelect = document.getElementById("inquiry-property");
    if (propSelect && dict.contactPage && dict.contactPage.propertyOptions) {
      var prevPropIdx = propSelect.selectedIndex;
      for (var k = 0; k < dict.contactPage.propertyOptions.length; k++) {
        if (propSelect.options[k]) {
          propSelect.options[k].textContent = dict.contactPage.propertyOptions[k];
          propSelect.options[k].value = dict.contactPage.propertyOptions[k];
        }
      }
      propSelect.selectedIndex = prevPropIdx;
    }
  }

  function initLanguageSwitcher() {
    var langBtns = document.querySelectorAll("[data-lang-btn]");
    for (var i = 0; i < langBtns.length; i++) {
      langBtns[i].addEventListener("click", function () {
        var nextLang = this.getAttribute("data-lang-btn");
        if (nextLang && nextLang !== currentLang) {
          applyTranslations(nextLang);
        }
      });
    }
  }

  function initHeaderScroll() {
    var header = document.querySelector(".site-header");
    if (!header) return;
    function onScroll() {
      if (window.scrollY > 16) {
        header.classList.add("is-scrolled");
      } else {
        header.classList.remove("is-scrolled");
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function initMobileNav() {
    var drawer = document.getElementById("mobile-nav");
    var openBtn = document.getElementById("menu-toggle-btn");
    var closeBtn = document.getElementById("mobile-nav-close");
    var backdrop = drawer ? drawer.querySelector(".mobile-nav__backdrop") : null;
    if (!drawer || !openBtn) return;

    function openDrawer() {
      drawer.classList.add("is-open");
      drawer.setAttribute("aria-hidden", "false");
      openBtn.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
      if (closeBtn) closeBtn.focus();
    }

    function closeDrawer() {
      drawer.classList.remove("is-open");
      drawer.setAttribute("aria-hidden", "true");
      openBtn.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
      openBtn.focus();
    }

    openBtn.addEventListener("click", openDrawer);
    if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
    if (backdrop) backdrop.addEventListener("click", closeDrawer);

    var drawerLinks = drawer.querySelectorAll("a");
    for (var i = 0; i < drawerLinks.length; i++) {
      drawerLinks[i].addEventListener("click", function () {
        drawer.classList.remove("is-open");
        drawer.setAttribute("aria-hidden", "true");
        openBtn.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      });
    }

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) {
        closeDrawer();
      }
    });
  }

  function initFaqAccordion() {
    var triggers = document.querySelectorAll(".faq-trigger");
    if (!triggers.length) return;

    for (var i = 0; i < triggers.length; i++) {
      triggers[i].addEventListener("click", function () {
        var expanded = this.getAttribute("aria-expanded") === "true";
        var panelId = this.getAttribute("aria-controls");
        var panel = panelId ? document.getElementById(panelId) : null;

        // Close sibling open panels for clean focus
        for (var j = 0; j < triggers.length; j++) {
          if (triggers[j] !== this) {
            triggers[j].setAttribute("aria-expanded", "false");
            var otherId = triggers[j].getAttribute("aria-controls");
            var otherPanel = otherId ? document.getElementById(otherId) : null;
            if (otherPanel) otherPanel.hidden = true;
          }
        }

        this.setAttribute("aria-expanded", expanded ? "false" : "true");
        if (panel) panel.hidden = expanded;
      });
    }
  }

  function initRevealObserver() {
    var items = document.querySelectorAll("[data-reveal]");
    if (!items.length) return;

    var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion || !("IntersectionObserver" in window)) {
      for (var i = 0; i < items.length; i++) {
        items[i].classList.add("is-visible");
      }
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting) {
            entries[i].target.classList.add("is-visible");
            observer.unobserve(entries[i].target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );

    for (var j = 0; j < items.length; j++) {
      observer.observe(items[j]);
    }
  }

  function initContactForm() {
    var form = document.getElementById("inquiry-form");
    if (!form) return;

    var nameInput = document.getElementById("inquiry-name");
    var phoneInput = document.getElementById("inquiry-phone");
    var areaSelect = document.getElementById("inquiry-area");
    var serviceSelect = document.getElementById("inquiry-service");
    var propertySelect = document.getElementById("inquiry-property");
    var notesInput = document.getElementById("inquiry-notes");
    var statusBox = document.getElementById("form-status");

    function setFieldError(inputEl, message) {
      var wrapper = inputEl.closest(".form-field");
      var errEl = wrapper ? wrapper.querySelector(".field-error") : null;
      if (message) {
        if (wrapper) wrapper.classList.add("has-error");
        inputEl.setAttribute("aria-invalid", "true");
        if (errEl) errEl.textContent = message;
      } else {
        if (wrapper) wrapper.classList.remove("has-error");
        inputEl.removeAttribute("aria-invalid");
        if (errEl) errEl.textContent = "";
      }
    }

    function clearLiveErrors(el) {
      el.addEventListener("input", function () {
        setFieldError(el, "");
      });
      el.addEventListener("change", function () {
        setFieldError(el, "");
      });
    }

    [nameInput, phoneInput, areaSelect, serviceSelect].forEach(clearLiveErrors);

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var dict = window.AWTAD_I18N[currentLang].contactPage;
      var valid = true;

      var nameVal = nameInput.value.trim();
      var phoneDigits = phoneInput.value.replace(/\D/g, "");
      var areaVal = areaSelect.value.trim();
      var serviceVal = serviceSelect.value.trim();
      var propertyVal = propertySelect ? propertySelect.value.trim() : "";
      var notesVal = notesInput ? notesInput.value.trim() : "";

      if (nameVal.length < 2) {
        setFieldError(nameInput, dict.errName);
        valid = false;
      } else {
        setFieldError(nameInput, "");
      }

      if (phoneDigits.length < 8) {
        setFieldError(phoneInput, dict.errPhone);
        valid = false;
      } else {
        setFieldError(phoneInput, "");
      }

      if (!areaVal) {
        setFieldError(areaSelect, dict.errArea);
        valid = false;
      } else {
        setFieldError(areaSelect, "");
      }

      if (!serviceVal) {
        setFieldError(serviceSelect, dict.errService);
        valid = false;
      } else {
        setFieldError(serviceSelect, "");
      }

      if (!valid) {
        statusBox.hidden = false;
        statusBox.className = "form-status form-status--error";
        statusBox.textContent = dict.errBanner;
        var firstErr = form.querySelector('[aria-invalid="true"]');
        if (firstErr) firstErr.focus();
        return;
      }

      var lines =
        currentLang === "ar"
          ? [
              "مرحباً أوتاد المنامة، طلب خدمة جديد:",
              "الاسم: " + nameVal,
              "رقم الهاتف: " + phoneInput.value.trim(),
              "المنطقة: " + areaVal,
              "الخدمة: " + serviceVal,
              "نوع العقار: " + propertyVal,
              notesVal ? "ملاحظات: " + notesVal : ""
            ]
          : [
              "Hello Awtad Almunomah, new service inquiry:",
              "Name: " + nameVal,
              "Phone: " + phoneInput.value.trim(),
              "Area: " + areaVal,
              "Service: " + serviceVal,
              "Property Type: " + propertyVal,
              notesVal ? "Notes: " + notesVal : ""
            ];

      var summaryText = lines.filter(Boolean).join("\n");
      var waUrl = buildWhatsAppUrl(summaryText);

      // Render honest status with direct WhatsApp link & copy fallback
      statusBox.hidden = false;
      statusBox.className = "form-status form-status--success";
      statusBox.innerHTML = "";

      var titleEl = document.createElement("strong");
      titleEl.textContent = dict.successTitle;
      var descEl = document.createElement("p");
      descEl.style.marginTop = "0.4rem";
      descEl.textContent = dict.successDesc;

      var actionsEl = document.createElement("div");
      actionsEl.className = "form-status__actions";

      var waLink = document.createElement("a");
      waLink.href = waUrl;
      waLink.target = "_blank";
      waLink.rel = "noopener noreferrer";
      waLink.className = "btn btn--whatsapp btn--sm";
      waLink.textContent = dict.openWaAgain;

      var copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "btn btn--outline btn--sm";
      copyBtn.textContent = dict.copySummary;
      copyBtn.addEventListener("click", function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(summaryText).then(function () {
            copyBtn.textContent = dict.copiedNotice;
          });
        }
      });

      actionsEl.appendChild(waLink);
      actionsEl.appendChild(copyBtn);
      statusBox.appendChild(titleEl);
      statusBox.appendChild(descEl);
      statusBox.appendChild(actionsEl);

      window.open(waUrl, "_blank", "noopener,noreferrer");
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    applyTranslations(currentLang);
    initLanguageSwitcher();
    initHeaderScroll();
    initMobileNav();
    initFaqAccordion();
    initRevealObserver();
    initContactForm();
  });
})();
