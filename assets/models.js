// Shared by the guided paths, the parameter lab and the numerical checks.
const PhotoModels = (() => {
  const rad = angle => angle * Math.PI / 180;
  const ci = Object.freeze({origin:2, curvature:0.30, tilt:0, heading:0, a:1, b:1, delta:0, angle:0, probe:0});
  const wells = Object.freeze({e0:0, x0:-1, k0:.35, l0:.25, e1:3, x1:.8, k1:.35, l1:.30,
    e2:2.8, x2:0, k2:.30, l2:.30, angle:0, probe:0});
  const rates = Object.freeze({kr:1, kic:.6, kisc:.4, time:5});

  function cone(p, state, g, h) {
    const phi = rad(p.heading);
    const mean = p.origin + p.curvature*(g*g+h*h) + p.tilt*(g*Math.cos(phi)+h*Math.sin(phi));
    const half = Math.hypot(p.a*g, p.b*h, p.delta);
    return mean + (state === 0 ? -half : half);
  }
  function classify(p) {
    const phi = rad(p.heading);
    const rho = p.tilt*Math.hypot(Math.cos(phi)/p.a, Math.sin(phi)/p.b);
    const label = p.delta > 0 ? 'Gapped' : Math.abs(rho-1)<1e-9 ? 'Critical tilt' : rho>1 ? 'Sloped CI' : 'Peaked CI';
    return {rho,label};
  }
  function well(p, state, x, y) {
    return p['e'+state] + p['k'+state]*(x-p['x'+state])**2 + p['l'+state]*y*y;
  }
  function cut(p, distance) {
    return [distance*Math.cos(rad(p.angle)), distance*Math.sin(rad(p.angle))];
  }
  function kinetics(p) {
    // Rates are entered in units of 10^8 per second, time in ns.
    const sum=p.kr+p.kic+p.kisc;
    return {tau:10/sum, radiative:10/p.kr, yield:p.kr/sum, population:Math.exp(-p.time*sum/10)};
  }
  return {ci,wells,rates,cone,well,classify,cut,kinetics,rad};
})();
if (typeof module !== 'undefined') module.exports=PhotoModels;
