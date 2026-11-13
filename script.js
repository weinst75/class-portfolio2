/*
AI prompt (JavaScript lab):
Using a separate local script.js, create an accessible dark/light mode toggle
for the portfolio that remembers the visitor's choice (localStorage), falls
back to their system color-scheme preference, and updates the button's icon,
label, and aria attributes. Then initialize the 3rd-party ScrollReveal library
(loaded from a CDN) to fade the sections and project cards in on scroll,
without conflicting with the theme toggle or the cards' CSS hover transform,
and skip the animation for visitors who prefer reduced motion.
*/

(function () {
    "use strict";

    var STORAGE_KEY = "theme";
    var root = document.documentElement;

    /* ---------- Dark / light mode ---------- */

    function getSavedTheme() {
        try {
            return localStorage.getItem(STORAGE_KEY);
        } catch (e) {
            return null; // storage blocked (private mode, etc.)
        }
    }

    function saveTheme(theme) {
        try {
            localStorage.setItem(STORAGE_KEY, theme);
        } catch (e) {
            /* ignore */
        }
    }

    function getPreferredTheme() {
        var saved = getSavedTheme();
        if (saved === "dark" || saved === "light") {
            return saved;
        }
        return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }

    function updateToggle(theme) {
        var button = document.getElementById("theme-toggle");
        if (!button) {
            return;
        }
        var isDark = theme === "dark";
        var label = button.querySelector(".theme-toggle-label");
        button.setAttribute("aria-pressed", String(isDark));
        button.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
        if (label) {
            label.textContent = isDark ? "Light mode" : "Dark mode";
        }
    }

    function applyTheme(theme) {
        root.setAttribute("data-theme", theme);
        updateToggle(theme);
    }

    // Runs immediately (script is in <head>) so the page never flashes the wrong theme.
    applyTheme(getPreferredTheme());

    // Follow system changes only if the visitor hasn't picked a theme themselves.
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function (event) {
        if (!getSavedTheme()) {
            applyTheme(event.matches ? "dark" : "light");
        }
    });

    /* ---------- ScrollReveal (3rd-party library) ---------- */

    function initScrollReveal() {
        var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (typeof ScrollReveal === "undefined" || reduceMotion) {
            return; // library failed to load or user prefers less motion: content simply shows normally
        }

        var sr = ScrollReveal({
            distance: "24px",
            duration: 700,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            origin: "bottom",
            reset: false,
            // Remove ScrollReveal's inline styles after revealing so the
            // cards' CSS hover lift (transform) keeps working.
            cleanup: true
        });

        sr.reveal("main > section:first-child", { origin: "left", distance: "32px" });
        sr.reveal("#about, #contact");
        sr.reveal("#projects h2");
        sr.reveal("#projects article", { interval: 120 });
        sr.reveal("footer", { distance: "0px" });
    }

    /* ---------- Wire up once the page has loaded ---------- */

    document.addEventListener("DOMContentLoaded", function () {
        var button = document.getElementById("theme-toggle");

        updateToggle(root.getAttribute("data-theme"));

        if (button) {
            button.addEventListener("click", function () {
                var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
                applyTheme(next);
                saveTheme(next);
            });
        }

        initScrollReveal();
    });
})();
