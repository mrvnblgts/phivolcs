/* Local homepage replica behaviour. */
(function () {
  "use strict";

  /* ------------------------------------------------------------------------
   * Notification bar
   * --------------------------------------------------------------------- */
  function initNotificationBar() {
    var bar = document.getElementById("ph-notification-bar");
    if (!bar) {
      document.body.classList.remove("ph-notification-open");
      return;
    }

    var closeButton = bar.querySelector(".ph-notification-close");
    var closed = false;

    function closeBar() {
      if (closed) {
        return;
      }
      closed = true;
      bar.classList.add("is-closing");

      window.setTimeout(function () {
        bar.style.display = "none";
        document.body.classList.remove("ph-notification-open");
      }, 320);
    }

    if (closeButton) {
      closeButton.addEventListener("click", closeBar);
    }

    // Match the live site's 10 second auto-close.
    window.setTimeout(closeBar, 10000);
  }

  /* ------------------------------------------------------------------------
   * Homepage slider (5 second autoplay, arrows, bullets and swipe)
   * --------------------------------------------------------------------- */
  function initSlider() {
    var slider = document.getElementById("ph-slider");
    if (!slider) {
      return;
    }

    var slides = Array.prototype.slice.call(
      slider.querySelectorAll(".ph-slider__slide")
    );
    if (slides.length === 0) {
      return;
    }

    var prev = slider.querySelector(".ph-slider__arrow--prev");
    var next = slider.querySelector(".ph-slider__arrow--next");
    var dotsWrap = slider.querySelector(".ph-slider__dots");
    var dots = [];
    var current = 0;
    var timer = null;
    var startX = 0;
    var startY = 0;
    var tracking = false;

    if (dotsWrap) {
      slides.forEach(function (slide, index) {
        var dot = document.createElement("button");
        dot.type = "button";
        dot.className = "ph-slider__dot" + (index === 0 ? " is-active" : "");
        dot.setAttribute("aria-label", "Go to slide " + (index + 1));
        dot.addEventListener("click", function () {
          show(index, true);
        });
        dotsWrap.appendChild(dot);
        dots.push(dot);
      });
    }

    function show(index, restart) {
      current = (index + slides.length) % slides.length;

      slides.forEach(function (slide, i) {
        slide.classList.toggle("is-active", i === current);
        slide.setAttribute("aria-hidden", i === current ? "false" : "true");
      });

      dots.forEach(function (dot, i) {
        dot.classList.toggle("is-active", i === current);
        if (i === current) {
          dot.setAttribute("aria-current", "true");
        } else {
          dot.removeAttribute("aria-current");
        }
      });

      if (restart) {
        schedule();
      }
    }

    function schedule() {
      if (timer) {
        window.clearInterval(timer);
      }
      timer = window.setInterval(function () {
        show(current + 1, false);
      }, 5000);
    }

    if (prev) {
      prev.addEventListener("click", function () {
        show(current - 1, true);
      });
    }

    if (next) {
      next.addEventListener("click", function () {
        show(current + 1, true);
      });
    }

    slider.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        show(current - 1, true);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        show(current + 1, true);
      }
    });

    slider.addEventListener("pointerdown", function (event) {
      if (event.pointerType === "mouse" && event.button !== 0) {
        return;
      }
      tracking = true;
      startX = event.clientX;
      startY = event.clientY;
    });

    slider.addEventListener("pointerup", function (event) {
      if (!tracking) {
        return;
      }
      tracking = false;

      var deltaX = event.clientX - startX;
      var deltaY = event.clientY - startY;

      if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY)) {
        show(current + (deltaX < 0 ? 1 : -1), true);
      }
    });

    slider.addEventListener("pointercancel", function () {
      tracking = false;
    });

    slider.addEventListener("mouseenter", function () {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    });

    slider.addEventListener("mouseleave", function () {
      schedule();
    });

    show(0, false);
    schedule();
  }

  /* ------------------------------------------------------------------------
   * Philippine Standard Time
   * --------------------------------------------------------------------- */
  function initPstClock() {
    var target = document.getElementById("pst-time");
    if (!target) {
      return;
    }

    var formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Manila",
      weekday: "long",
      month: "long",
      day: "2-digit",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit",
      hour12: true
    });

    function update() {
      var parts = formatter.formatToParts(new Date());
      var values = {};
      parts.forEach(function (part) {
        values[part.type] = part.value;
      });

      var hour = values.hour === "24" ? "12" : values.hour;
      target.textContent =
        values.weekday +
        ", " +
        values.month +
        " " +
        values.day +
        ", " +
        values.year +
        ", " +
        hour +
        ":" +
        values.minute +
        ":" +
        values.second +
        " " +
        (values.dayPeriod || "").toUpperCase();
    }

    update();
    window.setInterval(update, 1000);
  }

  /* ------------------------------------------------------------------------
   * Accessibility statement modal
   * --------------------------------------------------------------------- */
  function initAccessibilityModal() {
    var modal = document.getElementById("a11y-modal");
    if (!modal) {
      return;
    }

    var closeButton = modal.querySelector(".a11y-modal__close");
    var lastFocus = null;

    function openModal(event) {
      if (event) {
        event.preventDefault();
      }
      lastFocus = document.activeElement;
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.body.classList.add("a11y-modal-open");

      if (closeButton) {
        closeButton.focus();
      }
    }

    function closeModal() {
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      document.body.classList.remove("a11y-modal-open");

      if (lastFocus && typeof lastFocus.focus === "function") {
        lastFocus.focus();
      }
    }

    Array.prototype.forEach.call(
      document.querySelectorAll(".toggle-statement"),
      function (trigger) {
        trigger.addEventListener("click", openModal);
      }
    );

    if (closeButton) {
      closeButton.addEventListener("click", closeModal);
    }

    modal.addEventListener("click", function (event) {
      if (event.target === modal) {
        closeModal();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && modal.classList.contains("is-open")) {
        closeModal();
      }
    });
  }

  function onReady(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback);
    } else {
      callback();
    }
  }

  onReady(function () {
    initNotificationBar();
    initSlider();
    initPstClock();
    initAccessibilityModal();
  });
})();
