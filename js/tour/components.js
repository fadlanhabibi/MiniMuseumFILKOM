/* ==========================================================
   KOMPONEN A-FRAME untuk hotspot
   ========================================================== */
(function () {
  "use strict";
  if (!window.AFRAME) return;

  /** Membuat entity selalu menghadap kamera (billboard). */
  AFRAME.registerComponent("face-camera", {
    init: function () {
      this.target = new THREE.Vector3();
    },
    tick: function () {
      var cam = this.el.sceneEl.camera;
      if (!cam) return;
      cam.getWorldPosition(this.target);
      this.el.object3D.lookAt(this.target);
    }
  });

  /** Efek hover: membesar saat ditunjuk mouse / gaze / controller. */
  AFRAME.registerComponent("hover-scale", {
    schema: { to: { default: 1.14 } },
    init: function () {
      var el = this.el;
      var base = el.object3D.scale.clone();
      var to = this.data.to;
      this.onEnter = function () {
        el.setAttribute("animation__hover", { property: "scale", to: { x: base.x * to, y: base.y * to, z: base.z * to }, dur: 180, easing: "easeOutQuad" });
      };
      this.onLeave = function () {
        el.setAttribute("animation__hover", { property: "scale", to: { x: base.x, y: base.y, z: base.z }, dur: 180, easing: "easeOutQuad" });
      };
      el.addEventListener("mouseenter", this.onEnter);
      el.addEventListener("mouseleave", this.onLeave);
    },
    remove: function () {
      this.el.removeEventListener("mouseenter", this.onEnter);
      this.el.removeEventListener("mouseleave", this.onLeave);
    }
  });
})();
