/* About intro. Plays once per browser session. Timings follow the reference: drop in 2.8s, hold 0.1s, drop to the bottom 1.4s,
   line rises at 4.3s. Then a WebGL ripple, blurred at its front, opens from the name onto the page.
   ?pace=0.6 plays the name sequence faster. No dependencies. */
{
  const root = document.documentElement;
  const ai = document.querySelector('.ai'), skip = document.querySelector('.ai-skip');
  const release = () => { root.classList.remove('ai-hold'); };
  if (!ai || root.classList.contains('ai-seen') || matchMedia('(prefers-reduced-motion: reduce)').matches) { ai && ai.remove(); skip && skip.remove(); release(); }
  else {
    const pace = Math.min(2, Math.max(.3, parseFloat(new URLSearchParams(location.search).get('pace')) || 1));
    ai.style.setProperty('--k', pace);
    const wrap = ai.querySelector('.ai__wrap'), title = ai.querySelector('.ai__title'), name = ai.querySelector('.ai__name'), role = ai.querySelector('.ai__role');
    const cv = ai.querySelector('.ai__gl');
    let started = false, ripping = false, holdT;

    // Fit the name to 90% of the viewport width on one line, then work out where "centre of the screen" is.
    // Measured on a hidden copy, so it can re-run at any time (late web font, resize) without touching the animation.
    const probe = name.cloneNode(true);
    probe.style.cssText = 'position:absolute;left:0;top:0;visibility:hidden;transform:none;animation:none;width:max-content;--fs:100px';
    probe.classList.add('ai__probe'); ai.append(probe);
    const fit = () => {
      if (ripping) return;
      const w = probe.getBoundingClientRect().width;
      name.style.setProperty('--fs', (100 * innerWidth * .9 / w).toFixed(2) + 'px');
      const vh = innerHeight, pb = parseFloat(getComputedStyle(wrap).paddingBottom) || 0;
      // the name sits at the bottom of the wrap; layout size ignores transforms
      ai.style.setProperty('--o2', Math.round(vh / 2 - (vh - pb - name.offsetHeight / 2)) + 'px'); // name centred on screen, at 60%
      ai.style.setProperty('--o1', Math.round(-vh * .57) + 'px'); // and the whole title starts well above that
    };

    const go = () => { if (started) return; started = true; fit(); requestAnimationFrame(() => ai.classList.add('go')); };
    // Chillax arrives through a late-loading stylesheet, so wait (briefly) until its face has actually loaded.
    const hasChillax = () => !document.fonts || [...document.fonts].some(f => f.family.replace(/["']/g, '') === 'Chillax' && f.status === 'loaded');
    const t0 = performance.now();
    const wait = () => {
      if (hasChillax() || performance.now() - t0 > 1500) return go();
      if (document.fonts) document.fonts.load('600 100px Chillax').catch(() => {});
      setTimeout(wait, 50);
    };
    wait();
    // If the font lands after we've started, or the window changes size, fit again.
    if (document.fonts) document.fonts.addEventListener('loadingdone', fit);
    addEventListener('resize', fit);

    role.addEventListener('animationend', () => { holdT = setTimeout(ripple, 450 * pace); });
    const toSkip = () => { clearTimeout(holdT); ripple(); };
    skip.addEventListener('click', toSkip);
    addEventListener('keydown', e => { if (['Escape', 'Enter', ' ', 'ArrowDown', 'PageDown'].includes(e.key) && !ripping) { e.preventDefault(); toSkip(); } });
    addEventListener('wheel', e => { if (!ripping && Math.abs(e.deltaY) > 8) toSkip(); }, { passive: true });
    addEventListener('touchmove', () => { if (!ripping) toSkip(); }, { passive: true });

    const done = () => { ai.remove(); skip.remove(); };

    // Draw the intro's final frame into a 2D canvas, so the shader can bend it.
    const paint = dpr => {
      const c = document.createElement('canvas');
      c.width = Math.round(innerWidth * dpr); c.height = Math.round(innerHeight * dpr);
      const x = c.getContext('2d'); x.scale(dpr, dpr);
      x.fillStyle = '#0d0d0f'; x.fillRect(0, 0, innerWidth, innerHeight);
      const draw = (spans, el) => {
        const cs = getComputedStyle(el), ls = parseFloat(cs.letterSpacing) || 0;
        x.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; x.fillStyle = cs.color; x.textBaseline = 'alphabetic';
        const native = 'letterSpacing' in x; if (native) x.letterSpacing = ls + 'px';
        spans.forEach(s => {
          const t = cs.textTransform === 'uppercase' ? s.textContent.toUpperCase() : s.textContent;
          const r = s.getBoundingClientRect(), m = x.measureText(t);
          const y = r.top + (m.fontBoundingBoxAscent ?? r.height * .8);
          if (native || !ls) x.fillText(t, r.left, y);
          else { let px = r.left; for (const ch of (window.Intl && Intl.Segmenter ? [...new Intl.Segmenter().segment(t)].map(g => g.segment) : Array.from(t))) { x.fillText(ch, px, y); px += x.measureText(ch).width + ls; } }
        });
      };
      draw([...role.querySelectorAll('.l>span')], role);
      draw([...name.querySelectorAll('.l>span')], name);
      return c;
    };

    const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const FS = `precision highp float;
      uniform sampler2D t;uniform vec2 res,c;uniform float r,w,amp;
      void main(){
        vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);
        vec2 d=p-c;float L=length(d);vec2 dir=L>.5?d/L:vec2(0.);
        float x=L-r;                       // distance past the wave front (negative = already opened)
        float band=exp(-x*x/(w*w));        // strongest right at the front
        float wave=sin(x*6.2831/(w*.55))*band;
        vec2 o=dir*wave*amp;
        float bl=band*amp*.9;              // blur along the ripple's direction
        vec4 col=vec4(0.);
        for(int i=-4;i<=4;i++){col+=texture2D(t,clamp((p+o+dir*float(i)*bl*.25)/res,0.,1.));}
        col/=9.;
        col.rgb+=vec3(.9,.97,1.)*max(wave,0.)*.05;   // a faint sheen on each crest
        float a=smoothstep(-w*.7,w*.35,x);
        gl_FragColor=vec4(col.rgb*a,a);
      }`;

    const ripple = () => {
      if (ripping) return; ripping = true; skip.hidden = true;
      try { sessionStorage.setItem('uxba-intro', '1'); } catch (e) {}
      ai.classList.add('end');
      const nr = name.getBoundingClientRect();
      const cx = nr.left + nr.width / 2, cy = nr.top + nr.height / 2;
      const gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
      if (!gl) { // CSS fallback
        ai.style.setProperty('--cx', cx + 'px'); ai.style.setProperty('--cy', cy + 'px');
        ai.classList.add('rip', 'css'); release();
        ai.addEventListener('animationend', e => { if (e.animationName === 'ai-open') done(); });
        return;
      }
      const dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr);
      const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
      const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { ai.classList.add('rip', 'css'); release(); setTimeout(done, 1500); return; }
      gl.useProgram(pr);
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx);
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paint(dpr));
      const U = n => gl.getUniformLocation(pr, n);
      const W = cv.width, H = cv.height, C = [cx * dpr, cy * dpr];
      const far = Math.max(...[[0, 0], [W, 0], [0, H], [W, H]].map(([x, y]) => Math.hypot(x - C[0], y - C[1])));
      const wd = Math.min(W, H) * .2;
      gl.uniform2f(U('res'), W, H); gl.uniform2f(U('c'), C[0], C[1]); gl.uniform1f(U('w'), wd); gl.uniform1f(U('amp'), 26 * dpr);
      gl.viewport(0, 0, W, H);
      const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const DUR = 1500; let t0;
      const frame = now => {
        t0 ??= now; const k = Math.min(1, (now - t0) / DUR);
        gl.uniform1f(U('r'), -wd + ease(k) * (far + wd * 2));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        if (k === 1) done(); else requestAnimationFrame(frame);
      };
      // first frame drawn before the swap, so there is no flash
      gl.uniform1f(U('r'), -wd); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      ai.classList.add('rip');
      setTimeout(release, 120); // the hero starts its own blur-in just behind the front
      requestAnimationFrame(frame);
    };
  }
}
