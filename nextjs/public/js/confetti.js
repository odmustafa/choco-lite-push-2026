/**
 * Confetti animation that emits toward center
 * Respects prefers-reduced-motion and low-performance devices
 */
(function() {
  var t = document.getElementById("footer-confetti-trigger"),
      c = document.getElementById("confetti-canvas");
  
  if (!t || !c) return;
  
  // Check for reduced motion, save data, or low memory
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      save = navigator.connection && navigator.connection.saveData === true,
      lowmem = navigator.deviceMemory && Number(navigator.deviceMemory) <= 2;
  
  if (reduce || save || lowmem) return;
  
  var cx, cy, ctx = c.getContext("2d");
  
  function resize() { 
    c.width = innerWidth; 
    c.height = innerHeight; 
    cx = c.width / 2; 
    cy = c.height / 2;
  }
  
  resize(); 
  addEventListener("resize", resize);
  
  function Particle(x, y) {
    // Calculate angle toward center with some randomness
    var ang = Math.atan2(cy - y, cx - x) + (Math.random() - .5) * .5, 
        sp = 7 + Math.random() * 5;
    
    this.x = x; 
    this.y = y; 
    this.vx = Math.cos(ang) * sp; 
    this.vy = Math.sin(ang) * sp;
    this.s = 7 + Math.random() * 7; 
    this.r = Math.random() * Math.PI; 
    this.vr = (Math.random() - .5) * .25;
    this.c = ["#fff", "#f8e16b", "#9d7cff", "#8ad5ff", "#ff8a8a"][Math.random() * 5 | 0]; 
    this.a = 1; 
    this.tri = Math.random() < .5;
  }
  
  Particle.prototype.upd = function() {
    var dx = cx - this.x, 
        dy = cy - this.y, 
        d = Math.hypot(dx, dy) || 1, 
        n = Math.min(.015, .0009 * d);
    
    this.vx += dx / d * n; 
    this.vy += dy / d * n; 
    this.vx *= .985; 
    this.vy *= .985; 
    this.x += this.vx; 
    this.y += this.vy;
    this.r += this.vr; 
    this.a *= .986;
  }
  
  Particle.prototype.draw = function() {
    ctx.globalAlpha = this.a > 0 ? this.a : 0; 
    ctx.save(); 
    ctx.translate(this.x, this.y); 
    ctx.rotate(this.r); 
    ctx.fillStyle = this.c;
    
    if (this.tri) { 
      ctx.beginPath(); 
      ctx.moveTo(0, -this.s / 2); 
      ctx.lineTo(this.s / 2, this.s / 2); 
      ctx.lineTo(-this.s / 2, this.s / 2); 
      ctx.closePath(); 
      ctx.fill(); 
    } else {
      ctx.fillRect(-this.s / 2, -this.s / 2, this.s, this.s * .7);
    }
    
    ctx.restore();
  }
  
  function confetti(opts) {
    var start = performance.now(), 
        dur = (opts && opts.duration) || 1000, 
        parts = [], 
        n = (opts && opts.particleCount) || 200,
        x = (opts && opts.x) || c.width / 2, 
        y = (opts && opts.y) || c.height - 80;
    
    for (var i = 0; i < n; i++) parts.push(new Particle(x, y));
    
    function frame(ts) {
      ctx.clearRect(0, 0, c.width, c.height);
      for (var i = 0; i < parts.length; i++) { 
        parts[i].upd(); 
        parts[i].draw(); 
      }
      if (ts - start < dur) requestAnimationFrame(frame); 
      else ctx.clearRect(0, 0, c.width, c.height);
    }
    
    requestAnimationFrame(frame);
  }
  
  t.addEventListener("click", function() {
    var b = t.getBoundingClientRect(); 
    confetti({
      x: b.left + b.width / 2,
      y: b.top + b.height / 2
    });
  });
})();
